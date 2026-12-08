import { useEffect, useState } from 'react';

// 学习进度只存在浏览器本地（localStorage），不上传任何地方。
const KEY = 'chip-tour-progress';
const empty = () => ({ seen: {}, quiz: {} });
const read = () => {
  try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return empty(); }
};
const write = (p) => {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* 隐私模式等 */ }
  window.dispatchEvent(new Event('ct-progress'));
};

export function markSeen(path) {
  const p = read();
  if (!p.seen[path]) { p.seen[path] = Date.now(); write(p); }
}
export function saveQuiz(path, score, total) {
  const p = read();
  const old = p.quiz[path];
  if (!old || score >= old[0]) { p.quiz[path] = [score, total]; write(p); }
}
export const resetProgress = () => write(empty());

export function useProgress() {
  const [p, setP] = useState(read);
  useEffect(() => {
    const on = () => setP(read());
    window.addEventListener('ct-progress', on);
    window.addEventListener('storage', on);
    return () => { window.removeEventListener('ct-progress', on); window.removeEventListener('storage', on); };
  }, []);
  return p;
}
