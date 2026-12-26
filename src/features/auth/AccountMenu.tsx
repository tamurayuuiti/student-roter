import { useEffect, useRef, useState } from "react";

type AccountMenuProps = { email: string | null; onSignOut: () => void };

export function AccountMenu({ email, onSignOut }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };

    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        // Tab キーでメニューの外へ移ったときに閉じる
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="アカウント"
        aria-expanded={isOpen}
        aria-controls="account-menu"
        className="flex size-10 cursor-pointer items-center justify-center rounded-full text-blue-900 transition-colors duration-150 hover:bg-gray-100 motion-reduce:transition-none"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-7"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </button>

      {isOpen && (
        <div
          id="account-menu"
          className="absolute top-full right-0 z-30 mt-2 w-64 origin-top-right rounded-xl border border-gray-200 bg-white shadow-xl transition duration-200 ease-out motion-reduce:transition-none starting:scale-90 starting:opacity-0"
        >
          <p className="truncate border-b border-gray-100 p-4 text-sm font-semibold text-gray-900">
            {email ?? "(no email)"}
          </p>
          <div className="py-2">
            <button
              type="button"
              onClick={onSignOut}
              className="w-full cursor-pointer px-4 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
            >
              ログアウト
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
