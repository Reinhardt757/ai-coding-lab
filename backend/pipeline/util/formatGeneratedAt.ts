/** 流水线产出时间展示格式：YYYY-MM-DD HH:mm:ss（服务器本地时区，无 T/Z/毫秒） */
export function formatGeneratedAt(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
