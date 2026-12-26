/** 検索用に表記の違い（全角半角、ひらがなとカタカナ、大文字小文字、空白）をそろえる。 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .toLowerCase();
}
