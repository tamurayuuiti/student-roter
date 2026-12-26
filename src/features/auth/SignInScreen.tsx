import { GoogleLogo } from "./GoogleLogo";

type SignInScreenProps = {
  onSignIn: () => void;
  isSigningIn: boolean;
  errorMessage: string;
};

export function SignInScreen({ onSignIn, isSigningIn, errorMessage }: SignInScreenProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-gray-900/5 sm:p-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">ログイン</h1>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            このページを利用するには、Googleアカウントでサインインしてください。
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          {/* 形・色・文字は Google のログインボタンの指定に合わせている */}
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="flex h-10 w-65 cursor-pointer items-center rounded-[20px] border border-[#747775] bg-white px-3 font-[Roboto,Arial,sans-serif] text-sm font-medium tracking-[0.25px] text-[#1f1f1f] transition hover:bg-gray-50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-accent-ring focus-visible:outline-none disabled:cursor-default disabled:opacity-40 motion-reduce:transition-none"
          >
            <GoogleLogo className="mr-3 size-5 shrink-0" />
            <span className="grow">Sign in with Google</span>
          </button>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-6 rounded-md bg-red-50 p-4 text-center text-sm font-medium wrap-break-word text-red-600 ring-1 ring-red-500/10 ring-inset"
          >
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  );
}
