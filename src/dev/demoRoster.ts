const FAMILY_NAMES = [
  ["青木", "アオキ"], ["石川", "イシカワ"], ["上田", "ウエダ"], ["岡本", "オカモト"],
  ["加藤", "カトウ"], ["小林", "コバヤシ"], ["佐藤", "サトウ"], ["鈴木", "スズキ"],
  ["高橋", "タカハシ"], ["中村", "ナカムラ"], ["林", "ハヤシ"], ["松本", "マツモト"],
  ["山田", "ヤマダ"], ["吉田", "ヨシダ"], ["渡辺", "ワタナベ"],
] as const;

const GIVEN_NAMES = [
  ["葵", "アオイ"], ["一郎", "イチロウ"], ["花子", "ハナコ"], ["健", "ケン"],
  ["咲", "サキ"], ["太郎", "タロウ"], ["翼", "ツバサ"], ["直美", "ナオミ"],
  ["光", "ヒカル"], ["結衣", "ユイ"], ["涼", "リョウ"],
] as const;

/** 機械的に組み合わせた架空の名簿。Firestore の roster/current と同じ形で返す。 */
export function createDemoRoster({ withIssues = false } = {}): { students: object[] } {
  const students: object[] = [];
  for (let group = 1; group <= 8; group++) {
    FAMILY_NAMES.forEach(([family, familyKana], index) => {
      const [given, givenKana] = GIVEN_NAMES[(index * 3 + group) % GIVEN_NAMES.length]!;
      students.push({
        class: group,
        number: index + 1,
        name: `${family} ${given}`,
        kana: `${familyKana} ${givenKana}`,
      });
    });
  }
  if (withIssues) {
    students.push({ class: "", number: 1, name: "組 なし", kana: "クミ ナシ" });
    students.push({ class: 9, number: "?", name: "番号 なし", kana: "バンゴウ ナシ" });
    students.push({ class: 1, number: 99 });
  }
  return { students };
}
