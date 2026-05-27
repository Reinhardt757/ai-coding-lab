import { readFileSync } from 'node:fs';

/** 读取 prompts 目录下的 Markdown 模板文件（UTF-8） */
export function loadPrompt(path: string): string {
  return readFileSync(path, 'utf-8');
}

/** 将模板中的 `{{key}}` 占位符替换为 vars 中的字符串值 */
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
