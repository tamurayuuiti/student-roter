import { type Backend, RosterFetchError, type SessionUser } from "../backend";
import { createDemoRoster } from "./demoRoster";

const DEMO_USER: SessionUser = { uid: "demo", email: "demo@example.com" };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 架空の名簿で動くバックエンド（npm run dev:demo）。
 * URL に ?state=<名前> を付けると、signedOut / loading / empty / denied / network /
 * invalid / issues の各画面を確認できる。
 */
export function createDemoBackend(): Backend {
  const scenario = new URLSearchParams(window.location.search).get("state");
  let user = scenario === "signedOut" ? null : DEMO_USER;
  let notify: (user: SessionUser | null) => void = () => {};

  const setUser = (next: SessionUser | null) => {
    user = next;
    notify(user);
  };

  return {
    observeUser(onChange) {
      notify = onChange;
      const timer = setTimeout(() => onChange(user), 200);
      return () => {
        clearTimeout(timer);
        notify = () => {};
      };
    },
    async signIn() {
      await wait(300);
      setUser(DEMO_USER);
    },
    async signOut() {
      await wait(100);
      setUser(null);
    },
    async fetchRoster() {
      await wait(300);
      switch (scenario) {
        case "loading":
          return new Promise(() => {});
        case "empty":
          return null;
        case "denied":
        case "network":
          throw new RosterFetchError(scenario);
        case "invalid":
          return {};
        case "issues":
          return createDemoRoster({ withIssues: true });
        default:
          return createDemoRoster();
      }
    },
  };
}
