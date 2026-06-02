import { AppState } from './types';

const API_URL = '/api/state/';

export async function loadState(): Promise<AppState | null> {
  try {
    const res = await fetch(API_URL, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json() as AppState;
  } catch {
    return null;
  }
}

export async function saveState(state: AppState): Promise<void> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  const text = await res.text();
  let data: { ok?: boolean; error?: string } = {};
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `服务器返回了非 JSON 数据，可能是 Apache/PHP 配置有问题（如 .htaccess 未生效、PHP 未执行）。\n返回内容前 200 字：${text.slice(0, 200)}`
    );
  }
  if (!res.ok || data.error) {
    throw new Error(`保存失败 (${res.status}): ${data.error || JSON.stringify(data)}`);
  }
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
