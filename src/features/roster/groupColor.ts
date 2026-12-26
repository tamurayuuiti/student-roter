// 背景が明るく、黒い文字のほうが読みやすいクラス
const LIGHT_GROUPS = [1, 5];

/** クラスの色。色の定義がないクラスは灰色にする。 */
export function groupColor(group: number | null): string {
  return group === null
    ? "var(--color-slate-500)"
    : `var(--color-group-${group}, var(--color-slate-500))`;
}

export function groupTextColor(group: number | null): string {
  return group !== null && LIGHT_GROUPS.includes(group) ? "var(--color-slate-900)" : "#fff";
}
