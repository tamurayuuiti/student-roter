import type { Backend } from "./backend";
import { AccountMenu } from "./features/auth/AccountMenu";
import { SignInScreen } from "./features/auth/SignInScreen";
import { useSession } from "./features/auth/useSession";
import { RosterPage } from "./features/roster/RosterPage";
import { Loading } from "./ui/Loading";

export function App({ backend }: { backend: Backend }) {
  const { session, isSigningIn, errorMessage, signIn, signOut } = useSession(backend);

  if (session.status === "checking") return <Loading label="ログイン状態を確認しています" />;

  if (session.status === "signedOut") {
    return (
      <SignInScreen
        onSignIn={() => void signIn()}
        isSigningIn={isSigningIn}
        errorMessage={errorMessage}
      />
    );
  }

  const { user } = session;
  const handleSignOut = () => void signOut();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="mb-4 bg-white shadow-sm md:mb-6">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold tracking-wide text-gray-900">
            <a href="#">3学年名簿</a>
          </h1>
          <AccountMenu email={user.email} onSignOut={handleSignOut} />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {errorMessage && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
          >
            {errorMessage}
          </p>
        )}
        <RosterPage key={user.uid} backend={backend} user={user} onSignOut={handleSignOut} />
      </main>
    </div>
  );
}
