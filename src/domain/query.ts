import type { Student } from "./student";
import { normalizeText } from "./text";

export type SortKey = "class" | "reading";

export type RosterQuery = {
  search: string;
  sortKey: SortKey;
  ascending: boolean;
};

const collator = new Intl.Collator("ja", { sensitivity: "base", numeric: true });

/** 読み取れなかった値は末尾に並べる。 */
function compareNumbers(a: number | null, b: number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

const comparators: Record<SortKey, (a: Student, b: Student) => number> = {
  class: (a, b) =>
    compareNumbers(a.group, b.group) ||
    collator.compare(a.groupLabel, b.groupLabel) ||
    compareNumbers(a.number, b.number) ||
    collator.compare(a.reading, b.reading),
  reading: (a, b) =>
    collator.compare(a.reading, b.reading) || compareNumbers(a.number, b.number),
};

/** 空白で区切った語をすべて含む人に絞り込み、並べ替える。 */
export function queryStudents(students: Student[], query: RosterQuery): Student[] {
  const tokens = normalizeText(query.search).split(" ").filter(Boolean);
  const direction = query.ascending ? 1 : -1;
  const compare = comparators[query.sortKey];

  return students
    .filter((s) => tokens.every((token) => s.searchTexts.some((text) => text.includes(token))))
    .sort((a, b) => direction * compare(a, b));
}

export type Group = Pick<Student, "group" | "groupLabel">;

/** 名簿にあるクラスを昇順で返す。 */
export function listGroups(students: Student[]): Group[] {
  const groups = new Map<string, Group>();
  for (const { group, groupLabel } of students) groups.set(groupLabel, { group, groupLabel });
  return [...groups.values()].sort(
    (a, b) =>
      compareNumbers(a.group, b.group) || collator.compare(a.groupLabel, b.groupLabel),
  );
}
