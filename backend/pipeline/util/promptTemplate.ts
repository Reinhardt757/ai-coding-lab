/** Prompt 模板加载与 {{var}} 占位符渲染（用于 extract/analyze 的 .md 文件） */
import { readFileSync } from 'node:fs';

export function loadPrompt(path: string): string {
  return readFileSync(path, 'utf-8');
}

export function renderTemplate(
  template: string,
  vars: Record<string, string>,
): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) =>
      acc.replaceAll(`{{${key}}}`, value),
    template,
  );
}
