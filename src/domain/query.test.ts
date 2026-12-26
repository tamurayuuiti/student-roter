import { describe, expect, it } from "vitest";
import { listGroups, queryStudents, type RosterQuery } from "./query";
import { parseRoster } from "./student";

const { students } = parseRoster({
  students: [
    { class: 2, number: 1, name: "山田 太郎", kana: "ヤマダ タロウ" },
    { class: 10, number: 3, name: "青木 花", kana: "あおき はな" },
    { class: 1, number: 10, name: "佐藤 Ken", kana: "さとう けん" },
    { class: "?", number: 1, name: "渡辺 不明", kana: "わたなべ ふめい" },
    { class: 1, number: 2, name: "山本 花", kana: "やまもと はな" },
  ],
})!;

const run = (query: Partial<RosterQuery>) =>
  queryStudents(students, { search: "", sortKey: "class", ascending: true, ...query }).map(
    (s) => s.name.split(" ")[0],
  );

describe("queryStudents", () => {
  it("クラス、番号の順に数値で並べ、不明なクラスを末尾に置く", () => {
    expect(run({})).toEqual(["山本", "佐藤", "山田", "青木", "渡辺"]);
  });

  it("ふりがな順ではひらがなとカタカナを区別しない", () => {
    expect(run({ sortKey: "reading" })).toEqual(["青木", "佐藤", "山田", "山本", "渡辺"]);
  });

  it("降順は昇順の逆になる", () => {
    expect(run({ ascending: false })).toEqual(run({}).reverse());
  });

  it.each([
    ["ヤマ", ["山本", "山田"]],
    ["ﾔﾏﾀﾞ", ["山田"]],
    ["ＫＥＮ", ["佐藤"]],
    ["1組", ["山本", "佐藤"]],
    ["　やま　 花 ", ["山本"]],
    ["該当なし", []],
  ])("%j で絞り込む", (search, expected) => {
    expect(run({ search })).toEqual(expected);
  });

  it("元の配列を変更しない", () => {
    const before = [...students];
    run({ sortKey: "reading" });
    expect(students).toEqual(before);
  });
});

describe("listGroups", () => {
  it("重複なく昇順で返す", () => {
    expect(listGroups(students).map((g) => g.groupLabel)).toEqual(["1組", "2組", "10組", "?"]);
  });
});
