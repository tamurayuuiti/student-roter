import type { ReactNode } from "react";

type NoticeProps = {
  title: string;
  children?: ReactNode;
  /** 失敗を知らせるときは "alert"、通常の案内は "status"。 */
  role: "alert" | "status";
};

/** 一覧の代わりに表示する、状況の説明と次の操作。 */
export function Notice({ title, children, role }: NoticeProps) {
  return (
    <section
      role={role}
      className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-slate-900/5 bg-white p-8 text-center text-balance shadow-md [word-break:auto-phrase]"
    >
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}
