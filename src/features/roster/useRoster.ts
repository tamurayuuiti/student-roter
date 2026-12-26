import { useEffect, useState } from "react";
import { type Backend, RosterFetchError } from "../../backend";
import { type ParsedRoster, parseRoster } from "../../domain/student";

export type RosterState =
  | { status: "loading" }
  | { status: "ready"; roster: ParsedRoster }
  | { status: "empty" }
  | { status: "denied" }
  | { status: "failed"; reason: "network" | "invalid" | "unknown" };

async function loadRoster(backend: Backend): Promise<RosterState> {
  try {
    const raw = await backend.fetchRoster();
    if (raw === null) return { status: "empty" };

    const roster = parseRoster(raw);
    if (!roster) {
      console.error("名簿の文書に students または list の配列がありません");
      return { status: "failed", reason: "invalid" };
    }
    return roster.students.length > 0 ? { status: "ready", roster } : { status: "empty" };
  } catch (error) {
    console.error(error);
    const kind = error instanceof RosterFetchError ? error.kind : "unknown";
    return kind === "denied" ? { status: "denied" } : { status: "failed", reason: kind };
  }
}

/**
 * 名簿を 1 回取得する。ログイン中のユーザーごとに状態を分けるため、
 * 使う側のコンポーネントには key としてユーザーの uid を渡すこと。
 */
export function useRoster(backend: Backend) {
  const [state, setState] = useState<RosterState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    void loadRoster(backend).then((next) => {
      if (isCurrent) setState(next);
    });
    return () => {
      isCurrent = false;
    };
  }, [backend, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  return { state, retry };
}
