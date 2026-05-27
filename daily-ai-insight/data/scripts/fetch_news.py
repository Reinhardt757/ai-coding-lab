#!/usr/bin/env python3
"""
抓取 AI 相关新闻/信息，输出统一格式的原始 JSON。
数据源：Hacker News、arXiv、Reddit、TechCrunch/The Verge RSS
"""

from __future__ import annotations

import json
import re
import sys
import time
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

USER_AGENT = "DailyAIInsight/1.0 (edu project; contact: local)"
REQUEST_TIMEOUT = 25
AI_KEYWORDS = re.compile(
    r"\b(ai|artificial intelligence|machine learning|llm|gpt|claude|gemini|"
    r"openai|anthropic|deepseek|neural|transformer|diffusion|agent|"
    r"大模型|人工智能|机器学习|深度学习|智谱|通义|文心)\b",
    re.I,
)

DATA_DIR = Path(__file__).resolve().parent.parent
OUTPUT_PATH = DATA_DIR / "raw" / "news_raw.json"


@dataclass
class NewsItem:
    id: str
    title: str
    content: str
    source: str
    published_at: str
    url: str
    language: str


def http_get(url: str, retries: int = 2) -> bytes:
    last_error: Exception | None = None
    for attempt in range(retries + 1):
        try:
            req = Request(url, headers={"User-Agent": USER_AGENT})
            with urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
                return resp.read()
        except (HTTPError, URLError, TimeoutError) as exc:
            last_error = exc
            if attempt < retries:
                time.sleep(1.5 * (attempt + 1))
    assert last_error is not None
    raise last_error


def http_get_json(url: str) -> Any:
    return json.loads(http_get(url).decode("utf-8", errors="replace"))


def strip_html(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def detect_language(title: str, content: str) -> str:
    sample = f"{title} {content}"
    if re.search(r"[\u4e00-\u9fff]", sample):
        return "zh"
    return "en"


def is_ai_related(title: str, content: str) -> bool:
    return bool(AI_KEYWORDS.search(f"{title} {content}"))


def to_iso(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat()


def fetch_hacker_news(limit: int = 8) -> list[NewsItem]:
    """HN Algolia：近期 AI 相关热门故事"""
    url = (
        "https://hn.algolia.com/api/v1/search?"
        f"query={quote('AI OR LLM OR OpenAI')}&tags=story&hitsPerPage={limit}"
    )
    data = http_get_json(url)
    items: list[NewsItem] = []
    for hit in data.get("hits", []):
        title = hit.get("title") or ""
        story_url = hit.get("url") or f"https://news.ycombinator.com/item?id={hit.get('objectID')}"
        ts = hit.get("created_at_i")
        published = (
            datetime.fromtimestamp(ts, tz=timezone.utc).isoformat()
            if ts
            else datetime.now(timezone.utc).isoformat()
        )
        points = hit.get("points") or 0
        comments = hit.get("num_comments") or 0
        content = (
            f"Hacker News 讨论帖。得分 {points}，评论 {comments}。"
            f"HN 链接: https://news.ycombinator.com/item?id={hit.get('objectID')}"
        )
        if not is_ai_related(title, content):
            continue
        items.append(
            NewsItem(
                id=f"hn-{hit.get('objectID')}",
                title=title,
                content=content,
                source="Hacker News",
                published_at=published,
                url=story_url,
                language=detect_language(title, content),
            )
        )
    return items


def fetch_arxiv(limit: int = 6) -> list[NewsItem]:
    """arXiv cs.AI 最新论文"""
    url = (
        "http://export.arxiv.org/api/query?"
        f"search_query=cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results={limit}"
    )
    raw = http_get(url).decode("utf-8", errors="replace")
    root = ET.fromstring(raw)
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    items: list[NewsItem] = []
    for entry in root.findall("atom:entry", ns):
        arxiv_id = entry.find("atom:id", ns)
        arxiv_id_text = (arxiv_id.text if arxiv_id is not None else "").split("/")[-1]
        title_el = entry.find("atom:title", ns)
        summary_el = entry.find("atom:summary", ns)
        published_el = entry.find("atom:published", ns)
        title = strip_html((title_el.text if title_el is not None else "").replace("\n", " "))
        summary = strip_html((summary_el.text if summary_el is not None else "").replace("\n", " "))
        published = published_el.text if published_el is not None else ""
        link = f"https://arxiv.org/abs/{arxiv_id_text}"
        items.append(
            NewsItem(
                id=f"arxiv-{arxiv_id_text}",
                title=title,
                content=summary[:2000],
                source="arXiv (cs.AI)",
                published_at=published,
                url=link,
                language="en",
            )
        )
    return items


def fetch_reddit(subreddit: str, limit: int = 6) -> list[NewsItem]:
    """Reddit JSON API（无需 OAuth，限流友好）"""
    url = f"https://www.reddit.com/r/{subreddit}/hot.json?limit={limit}"
    data = http_get_json(url)
    items: list[NewsItem] = []
    for child in data.get("data", {}).get("children", []):
        post = child.get("data", {})
        if post.get("stickied"):
            continue
        title = post.get("title") or ""
        selftext = strip_html(post.get("selftext") or "")
        if not selftext:
            selftext = f"Reddit r/{subreddit} 热帖，score={post.get('score', 0)}。"
        if not is_ai_related(title, selftext):
            continue
        created = post.get("created_utc")
        published = (
            datetime.fromtimestamp(created, tz=timezone.utc).isoformat()
            if created
            else datetime.now(timezone.utc).isoformat()
        )
        items.append(
            NewsItem(
                id=f"reddit-{post.get('id')}",
                title=title,
                content=selftext[:2000],
                source=f"Reddit r/{subreddit}",
                published_at=published,
                url=f"https://www.reddit.com{post.get('permalink', '')}",
                language=detect_language(title, selftext),
            )
        )
    return items


def parse_rss_feed(
    feed_url: str,
    source_name: str,
    limit: int = 5,
    *,
    skip_ai_filter: bool = False,
) -> list[NewsItem]:
    """通用 RSS 解析"""
    raw = http_get(feed_url).decode("utf-8", errors="replace")
    root = ET.fromstring(raw)
    channel = root.find("channel")
    entries = list(root.findall("channel/item")) if channel is not None else list(root.findall("{*}entry"))
    if not entries and channel is None:
        entries = list(root.findall("item"))

    items: list[NewsItem] = []
    for entry in entries[: limit * 2]:
        def first_child(*tags: str) -> ET.Element | None:
            for tag in tags:
                el = entry.find(tag)
                if el is not None:
                    return el
            return None

        title_el = first_child("title", "{*}title")
        link_el = first_child("link", "{*}link")
        desc_el = first_child(
            "description",
            "content:encoded",
            "{*}summary",
            "{*}content",
        )
        pub_el = first_child("pubDate", "{*}published", "{*}updated")
        guid_el = first_child("guid", "{*}id")

        title = strip_html((title_el.text if title_el is not None and title_el.text else "") or "")
        if not title:
            continue
        content = strip_html((desc_el.text if desc_el is not None and desc_el.text else "") or "")
        if not content:
            content = title

        if not skip_ai_filter and not is_ai_related(title, content):
            continue

        url = ""
        if link_el is not None:
            url = link_el.text or link_el.get("href") or ""
        published = ""
        if pub_el is not None and pub_el.text:
            try:
                published = to_iso(parsedate_to_datetime(pub_el.text))
            except (TypeError, ValueError):
                published = pub_el.text

        guid = (guid_el.text if guid_el is not None and guid_el.text else "") or url or title
        item_id = re.sub(r"[^a-zA-Z0-9_-]", "_", guid)[:80]

        items.append(
            NewsItem(
                id=f"rss-{source_name.lower().replace(' ', '-')}-{item_id}"[:100],
                title=title,
                content=content[:2000],
                source=source_name,
                published_at=published or datetime.now(timezone.utc).isoformat(),
                url=url,
                language=detect_language(title, content),
            )
        )
        if len(items) >= limit:
            break
    return items


def dedupe_by_url(items: list[NewsItem]) -> list[NewsItem]:
    seen: set[str] = set()
    result: list[NewsItem] = []
    for item in items:
        key = (item.url or item.title).strip().lower()
        if key in seen:
            continue
        seen.add(key)
        result.append(item)
    return result


def main() -> int:
    all_items: list[NewsItem] = []
    errors: list[str] = []

    fetchers = [
        ("Hacker News", lambda: fetch_hacker_news(10)),
        ("arXiv", lambda: fetch_arxiv(6)),
        ("Reddit ML", lambda: fetch_reddit("MachineLearning", 8)),
        ("Reddit LocalLLaMA", lambda: fetch_reddit("LocalLLaMA", 6)),
        (
            "TechCrunch AI",
            lambda: parse_rss_feed(
                "https://techcrunch.com/category/artificial-intelligence/feed/",
                "TechCrunch AI",
                5,
            ),
        ),
        (
            "The Verge AI",
            lambda: parse_rss_feed(
                "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
                "The Verge AI",
                5,
            ),
        ),
        (
            "量子位",
            lambda: parse_rss_feed(
                "https://www.qbitai.com/feed",
                "量子位",
                6,
                skip_ai_filter=True,
            ),
        ),
    ]

    for name, fn in fetchers:
        try:
            batch = fn()
            print(f"[ok] {name}: {len(batch)} 条")
            all_items.extend(batch)
            time.sleep(0.8)
        except (HTTPError, URLError, ET.ParseError, json.JSONDecodeError, TimeoutError) as e:
            msg = f"[skip] {name}: {e}"
            print(msg, file=sys.stderr)
            errors.append(msg)

    all_items = dedupe_by_url(all_items)
    all_items.sort(key=lambda x: x.published_at, reverse=True)

    target_count = 20
    if len(all_items) > target_count:
        all_items = all_items[:target_count]

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "count": len(all_items),
        "sources_attempted": [n for n, _ in fetchers],
        "fetch_errors": errors,
        "items": [asdict(i) for i in all_items],
    }
    OUTPUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n已保存 {len(all_items)} 条 -> {OUTPUT_PATH}")
    return 0 if len(all_items) >= 10 else 1


if __name__ == "__main__":
    raise SystemExit(main())
