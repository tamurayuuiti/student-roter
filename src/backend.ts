/** 画面が必要とする外部サービスの窓口。本番は Firebase、開発専用モードは架空データで実装する。 */
export type Backend = {
  /** ログイン状態を監視する。戻り値を呼ぶと監視をやめる。 */
  observeUser: (onChange: (user: SessionUser | null) => void) => () => void;
  /** 失敗したら SignInError を投げる。 */
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  /** 名簿文書を未検査のまま返す。文書がなければ null。失敗したら RosterFetchError を投げる。 */
  fetchRoster: () => Promise<unknown>;
};

export type SessionUser = { uid: string; email: string | null };

export type SignInFailure =
  | "cancelled"
  | "popup-blocked"
  | "unauthorized-domain"
  | "network"
  | "unknown";
export type RosterFetchFailure = "denied" | "network" | "unknown";

export class SignInError extends Error {
  readonly kind: SignInFailure;

  constructor(kind: SignInFailure, options?: ErrorOptions) {
    super(`ログインに失敗しました (${kind})`, options);
    this.name = "SignInError";
    this.kind = kind;
  }
}

export class RosterFetchError extends Error {
  readonly kind: RosterFetchFailure;

  constructor(kind: RosterFetchFailure, options?: ErrorOptions) {
    super(`名簿の取得に失敗しました (${kind})`, options);
    this.name = "RosterFetchError";
    this.kind = kind;
  }
}
