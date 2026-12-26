import type { Backend, SessionUser } from "../../backend";
import { Button } from "../../ui/Button";
import { Loading } from "../../ui/Loading";
import { Notice } from "../../ui/Notice";
import { RosterView } from "./RosterView";
import { useRoster } from "./useRoster";

const failureMessages = {
  network: "通信できませんでした。接続を確認してから、もう一度お試しください。",
  invalid: "名簿のデータの形式が想定と異なるため、表示できません。",
  unknown: "時間をおいて、もう一度お試しください。",
};

type RosterPageProps = { backend: Backend; user: SessionUser; onSignOut: () => void };

export function RosterPage({ backend, user, onSignOut }: RosterPageProps) {
  const { state, retry } = useRoster(backend);

  switch (state.status) {
    case "loading":
      return <Loading label="名簿を読み込んでいます" />;
    case "ready":
      return <RosterView roster={state.roster} />;
    case "empty":
      return (
        <Notice role="status" title="名簿が登録されていません">
          <Button onClick={retry}>再読み込み</Button>
        </Notice>
      );
    case "denied":
      return (
        <Notice role="alert" title="このアカウントでは閲覧できません">
          <p className="text-sm wrap-anywhere text-slate-600">
            {user.email && `${user.email} でログインしています。`}
            閲覧できるアカウントでログインし直してください。
          </p>
          <Button onClick={onSignOut}>ログアウト</Button>
        </Notice>
      );
    case "failed":
      return (
        <Notice role="alert" title="名簿を読み込めませんでした">
          <p className="text-sm text-slate-600">{failureMessages[state.reason]}</p>
          <Button onClick={retry}>再試行</Button>
        </Notice>
      );
  }
}
