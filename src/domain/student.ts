import { normalizeText } from "./text";

export type Student = {
  id: string;
  /** クラス番号。読み取れないときは null。 */
  group: number | null;
  /** 画面に出すクラス名（例: "3組"）。 */
  groupLabel: string;
  /** 出席番号。読み取れないときは null。 */
  number: number | null;
  name: string;
  reading: string;
  /** 検索対象の文字列。normalizeText 済み。 */
  searchTexts: string[];
};

export type ParsedRoster = {
  students: Student[];
  /** クラス・番号・氏名のいずれかを読み取れなかった人数。 */
  issueCount: number;
};

export const UNKNOWN_LABEL = "不明";

function toText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
}

function toPositiveInteger(text: string): number | null {
  const normalized = text.normalize("NFKC");
  if (!/^\d+$/.test(normalized)) return null;
  const value = Number(normalized);
  return value > 0 ? value : null;
}

function parseStudent(raw: unknown, index: number): Student {
  const item = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;

  const groupText = toText(item.class);
  const group = toPositiveInteger(groupText.replace(/\s*組$/, ""));
  const groupLabel = group !== null ? `${group}組` : groupText || UNKNOWN_LABEL;
  const numberText = toText(item.number);
  const name = toText(item.name);
  const reading = toText(item.kana) || toText(item.reading);

  return {
    id: String(index),
    group,
    groupLabel,
    number: toPositiveInteger(numberText),
    name,
    reading,
    searchTexts: [name, reading, groupLabel, numberText].map(normalizeText),
  };
}

/**
 * Firestore の名簿文書を読み取る。一覧の配列が見つからないときは null を返す。
 * 値に問題がある人も除外せず、issueCount に数える。
 */
export function parseRoster(raw: unknown): ParsedRoster | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { students: primary, list: legacy } = raw as Record<string, unknown>;
  const items: unknown = Array.isArray(primary) ? primary : legacy;
  if (!Array.isArray(items)) return null;

  const students = items.map(parseStudent);
  const issueCount = students.filter(
    (s) => s.group === null || s.number === null || s.name === "",
  ).length;
  return { students, issueCount };
}
