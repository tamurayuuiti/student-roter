import { useEffect, useState } from "react";
import { type Backend, type SessionUser, SignInError, type SignInFailure } from "../../backend";

export type Session =
  | { status: "checking" }
  | { status: "signedOut" }
  | { status: "signedIn"; user: SessionUser };

const signInMessages: Record<SignInFailure, string> = {
  cancelled: "",
  "popup-blocked":
    "ログイン画面を開けませんでした。ブラウザでポップアップを許可してから、もう一度お試しください。",
  "unauthorized-domain":
    "この URL からのログインは許可されていません。Firebase の承認済みドメインを確認してください。",
  network: "通信できませんでした。接続を確認してから、もう一度お試しください。",
  unknown: "ログインに失敗しました。時間をおいて、もう一度お試しください。",
};

export function useSession(backend: Backend) {
  const [session, setSession] = useState<Session>({ status: "checking" });
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(
    () =>
      backend.observeUser((user) => {
        setErrorMessage("");
        setSession(user ? { status: "signedIn", user } : { status: "signedOut" });
      }),
    [backend],
  );

  const signIn = async () => {
    setErrorMessage("");
    setIsSigningIn(true);
    try {
      await backend.signIn();
    } catch (error) {
      const kind = error instanceof SignInError ? error.kind : "unknown";
      if (kind !== "cancelled") console.error(error);
      setErrorMessage(signInMessages[kind]);
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = async () => {
    setErrorMessage("");
    try {
      await backend.signOut();
    } catch (error) {
      console.error(error);
      setErrorMessage("ログアウトに失敗しました。もう一度お試しください。");
    }
  };

  return { session, isSigningIn, errorMessage, signIn, signOut };
}
