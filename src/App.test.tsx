import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { type Backend, RosterFetchError, type SessionUser, SignInError } from "./backend";

const USER: SessionUser = { uid: "u1", email: "u1@example.com" };
const ROSTER = {
  students: [
    { class: 1, number: 1, name: "青木 葵", kana: "アオキ アオイ" },
    { class: 2, number: 1, name: "山田 太郎", kana: "ヤマダ タロウ" },
    { class: 1, number: 2, name: "渡辺 光", kana: "ワタナベ ヒカル" },
  ],
};

function setup(overrides: Partial<Backend> = {}, initialUser: SessionUser | null | "pending" = USER) {
  let notify: (user: SessionUser | null) => void = () => {};
  const backend: Backend = {
    observeUser(onChange) {
      notify = onChange;
      if (initialUser !== "pending") onChange(initialUser);
      return () => {};
    },
    signIn: vi.fn(() => Promise.resolve(notify(USER))),
    signOut: vi.fn(() => Promise.resolve(notify(null))),
    fetchRoster: vi.fn(() => Promise.resolve(ROSTER)),
    ...overrides,
  };
  render(<App backend={backend} />);
  return { backend, user: userEvent.setup(), notify: (u: SessionUser | null) => notify(u) };
}

const names = () => within(screen.getByRole("list")).getAllByRole("heading").map((h) => h.textContent);

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ログイン", () => {
  it("確認中は読み込み表示を出す", () => {
    setup({}, "pending");
    expect(screen.getByRole("status").textContent).toContain("ログイン状態を確認");
  });

  it("ログインすると名簿を、ログアウトするとログイン画面を表示する", async () => {
    const { user, backend } = setup({}, null);
    expect(backend.fetchRoster).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Sign in with Google" }));
    expect(await screen.findByText("青木 葵")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "アカウント" }));
    expect(screen.getByText("u1@example.com")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "ログアウト" }));
    expect(screen.getByRole("heading", { name: "ログイン" })).toBeTruthy();
    expect(screen.queryByText("青木 葵")).toBeNull();
  });

  it("失敗の理由を表示する", async () => {
    const { user } = setup({ signIn: () => Promise.reject(new SignInError("popup-blocked")) }, null);
    await user.click(screen.getByRole("button", { name: "Sign in with Google" }));
    expect((await screen.findByRole("alert")).textContent).toContain("ポップアップ");
  });

  it("本人が取りやめたときはエラーにせず、再び押せる", async () => {
    const { user } = setup({ signIn: () => Promise.reject(new SignInError("cancelled")) }, null);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Sign in with Google" });
    await user.click(button);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(button.disabled).toBe(false);
  });

  it("ログアウトに失敗したら知らせる", async () => {
    const { user } = setup({ signOut: () => Promise.reject(new Error("x")) });
    await user.click(screen.getByRole("button", { name: "アカウント" }));
    await user.click(screen.getByRole("button", { name: "ログアウト" }));
    expect((await screen.findByRole("alert")).textContent).toContain("ログアウトに失敗");
  });

  it("メニューを Escape で閉じ、ボタンへフォーカスを戻す", async () => {
    const { user } = setup();
    const toggle = screen.getByRole("button", { name: "アカウント" });
    await user.click(toggle);
    await user.tab();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "ログアウト" })).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });
});

describe("名簿の取得", () => {
  it("取得中は読み込み表示を出す", () => {
    setup({ fetchRoster: () => new Promise(() => {}) });
    expect(screen.getByRole("status").textContent).toContain("名簿を読み込んで");
  });

  it("権限がないときは、その旨とログアウトを表示する", async () => {
    const { user } = setup({ fetchRoster: () => Promise.reject(new RosterFetchError("denied")) });
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("このアカウントでは閲覧できません");
    await user.click(within(alert).getByRole("button", { name: "ログアウト" }));
    expect(screen.getByRole("heading", { name: "ログイン" })).toBeTruthy();
  });

  it("通信に失敗したら、再試行で読み込み直せる", async () => {
    const fetchRoster = vi
      .fn<Backend["fetchRoster"]>()
      .mockRejectedValueOnce(new RosterFetchError("network"))
      .mockResolvedValueOnce(ROSTER);
    const { user } = setup({ fetchRoster });
    expect((await screen.findByRole("alert")).textContent).toContain("通信できません");
    await user.click(screen.getByRole("button", { name: "再試行" }));
    expect(await screen.findByText("青木 葵")).toBeTruthy();
  });

  it.each([null, { students: [] }])("名簿がないとき (%j) は、その旨を表示する", async (raw) => {
    setup({ fetchRoster: () => Promise.resolve(raw) });
    expect(await screen.findByText("名簿が登録されていません")).toBeTruthy();
  });

  it("形式が想定外なら失敗として表示する", async () => {
    setup({ fetchRoster: () => Promise.resolve({ unexpected: true }) });
    expect((await screen.findByRole("alert")).textContent).toContain("形式が想定と異なる");
  });

  it("アカウントが替わったら、前のアカウントで取得した名簿を捨てる", async () => {
    let resolveFirst: (raw: unknown) => void = () => {};
    const fetchRoster = vi
      .fn<Backend["fetchRoster"]>()
      .mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)))
      .mockRejectedValueOnce(new RosterFetchError("denied"));
    const { notify } = setup({ fetchRoster });
    notify({ uid: "u2", email: null });
    await screen.findByRole("alert");
    resolveFirst(ROSTER);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByText("青木 葵")).toBeNull();
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("読み取れない値があれば件数を知らせ、一覧にも残す", async () => {
    const students = [...ROSTER.students, { name: "値 なし" }];
    setup({ fetchRoster: () => Promise.resolve({ students }) });
    expect(await screen.findByText("値 なし")).toBeTruthy();
    expect(screen.getByText(/1 件のデータに問題/)).toBeTruthy();
  });
});

describe("一覧の操作", () => {
  it("検索で絞り込み、0 件ならその旨を表示する", async () => {
    const { user } = setup();
    await screen.findByText("青木 葵");
    const input = screen.getByRole("searchbox", { name: "名簿を検索" });
    await user.type(input, "やまだ");
    expect(names()).toEqual(["山田 太郎"]);
    expect(screen.getByText(/表示件数/).textContent).toBe("表示件数: 1 / 3");
    expect(screen.queryByRole("navigation")).toBeNull();
    await user.type(input, "zzz");
    expect(screen.getByText("条件に合う人が見つかりません。")).toBeTruthy();
  });

  it("並べ替えの基準と向きを切り替える", async () => {
    const { user } = setup();
    await screen.findByText("青木 葵");
    expect(names()).toEqual(["青木 葵", "渡辺 光", "山田 太郎"]);
    await user.click(screen.getByRole("button", { name: "昇順" }));
    expect(names()).toEqual(["山田 太郎", "渡辺 光", "青木 葵"]);
    await user.click(screen.getByRole("button", { name: "降順" }));
    await user.selectOptions(screen.getByRole("combobox", { name: /ソート基準/ }), "reading");
    expect(names()).toEqual(["青木 葵", "山田 太郎", "渡辺 光"]);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("クラスの先頭の人へジャンプする", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const { user } = setup();
    await user.click(await screen.findByRole("button", { name: "2組 へジャンプ" }));
    expect((scroll.mock.contexts[0] as Element).textContent).toContain("山田 太郎");
  });
});
