/**
 * 由本地时间戳生成流水线 runId，用作 logs/<runId>/ 目录名。
 * 格式 YYYYMMDD-HHMMSS，与字典序一致于时间先后。
 */
export function createRunIdFromTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}
