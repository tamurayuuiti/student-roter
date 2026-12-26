import { describe, expect, it } from "vitest";
import { parseRoster } from "./student";

const first = (item: unknown) => parseRoster({ students: [item] })!.students[0]!;

describe("parseRoster", () => {
  it("標準の形を読み取る", () => {
    expect(first({ class: 3, number: 12, name: "架空 花子", kana: "カクウ ハナコ" })).toEqual({
      id: "0",
      group: 3,
      groupLabel: "3組",
      number: 12,
      name: "架空 花子",
      reading: "カクウ ハナコ",
      searchTexts: ["架空 花子", "かくう はなこ", "3組", "12"],
    });
  });

  it.each([3, "3", "3組", "３組", "3 組"])("クラス %j を 3組 として扱う", (value) => {
    expect(first({ class: value })).toMatchObject({ group: 3, groupLabel: "3組" });
  });

  it("別名の list と reading も受け付ける", () => {
    const roster = parseRoster({ list: [{ class: 1, number: "7", name: "あ", reading: "い" }] });
    expect(roster).toMatchObject({ issueCount: 0, students: [{ number: 7, reading: "い" }] });
  });

  it("値に問題がある人も残し、人数を数える", () => {
    const roster = parseRoster({
      students: [
        { class: 1, number: 1, name: "正常" },
        { class: "A組", number: 1, name: "クラスが数字でない" },
        { class: 1, number: "x", name: "番号が不正" },
        { class: 1, number: 0, name: "番号が 0" },
        { class: 1, number: 2 },
        null,
      ],
    })!;
    expect(roster.students).toHaveLength(6);
    expect(roster.issueCount).toBe(5);
    expect(roster.students[1]).toMatchObject({ group: null, groupLabel: "A組" });
    expect(roster.students[5]).toMatchObject({ group: null, groupLabel: "不明", number: null });
  });

  it("一覧の配列がなければ null を返す", () => {
    expect(parseRoster({})).toBeNull();
    expect(parseRoster({ students: "x" })).toBeNull();
    expect(parseRoster(undefined)).toBeNull();
  });
});
