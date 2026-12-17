// 작은 날짜·숫자 도우미들
export const pad2 = (n) => String(n).padStart(2, '0');

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function ymdUTC(s) {
  const p = String(s).split('-').map(Number);
  return Date.UTC(p[0], p[1] - 1, p[2]);
}

export function diffDays(a, b) {
  return Math.round((ymdUTC(a) - ymdUTC(b)) / 86400000);
}

export function addDays(s, n) {
  const d = new Date(ymdUTC(s) + n * 86400000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export const WD = ['일', '월', '화', '수', '목', '금', '토'];

export function weekday(s) {
  return WD[new Date(ymdUTC(s)).getUTCDay()];
}

export function fmtKo(s) {
  const p = String(s).split('-').map(Number);
  return `${p[0]}.${pad2(p[1])}.${pad2(p[2])} (${weekday(s)})`;
}

export function fmtShort(s) {
  const p = String(s).split('-').map(Number);
  return `${pad2(p[1])}.${pad2(p[2])}`;
}

export function ddayLabel(dateStr) {
  const d = diffDays(dateStr, todayStr());
  if (d === 0) return 'D-DAY';
  return d > 0 ? `D-${d}` : `D+${-d}`;
}

export function hexToRgb(hex) {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return { r: 0, g: 0, b: 0 };
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

export function rgbToHex(r, g, b) {
  const t = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${t(r)}${t(g)}${t(b)}`.toUpperCase();
}

export function isLightColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

export function hexToGlass(hex) {
  if (!hex || hex[0] !== '#') return '';
  const { r, g, b } = hexToRgb(hex);
  if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex)) return '';
  return `rgba(${r},${g},${b},0.42)`;
}

export function contrastForHex(hex) {
  // 미니앱 contrastForHex와 같은 기준: 어두운 배경 → 흰 글자
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 < 150 ? '#FFFFFF' : '#000000';
}

export function cleanRegionText(str) {
  return String(str || '').replace(/(^|\s|\()([가-힣]+)\s+\2(?=\s|\)|$)/g, '$1$2');
}

export function uid(prefix = 'id') {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
