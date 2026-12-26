import { useDeferredValue, useMemo, useState } from "react";
import { listGroups, queryStudents, type RosterQuery } from "../../domain/query";
import type { ParsedRoster } from "../../domain/student";
import { GroupJump } from "./GroupJump";
import { RosterControls } from "./RosterControls";
import { StudentCard } from "./StudentCard";

const anchorIdOf = (groupLabel: string) => `group-${groupLabel}`;

function jumpToGroup(groupLabel: string) {
  const target = document.getElementById(anchorIdOf(groupLabel));
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  target.focus({ preventScroll: true });
}

export function RosterView({ roster }: { roster: ParsedRoster }) {
  const { students, issueCount } = roster;
  const [query, setQuery] = useState<RosterQuery>({
    search: "",
    sortKey: "class",
    ascending: true,
  });
  // 一覧の描画が重いときも、検索欄への入力を遅らせない
  const deferredQuery = useDeferredValue(query);

  const visible = useMemo(() => queryStudents(students, deferredQuery), [students, deferredQuery]);
  const groups = useMemo(() => listGroups(students), [students]);
  const isGrouped = deferredQuery.sortKey === "class" && deferredQuery.search.trim() === "";

  return (
    <>
      <RosterControls
        query={query}
        onChange={(changes) => setQuery((current) => ({ ...current, ...changes }))}
      />

      {issueCount > 0 && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {issueCount} 件のデータに問題があります（クラス・番号・氏名のいずれかを読み取れません）。
        </p>
      )}

      {isGrouped && <GroupJump groups={groups} onJump={jumpToGroup} />}

      <p className="mb-2 text-right text-sm font-medium text-slate-500" aria-live="polite">
        表示件数: <span className="text-slate-900">{visible.length}</span> / {students.length}
      </p>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((student, index) => {
            const isFirstOfGroup =
              isGrouped && visible[index - 1]?.groupLabel !== student.groupLabel;
            return (
              <StudentCard
                key={student.id}
                student={student}
                anchorId={isFirstOfGroup ? anchorIdOf(student.groupLabel) : undefined}
              />
            );
          })}
        </ul>
      ) : (
        <p className="py-16 text-center text-slate-500">条件に合う人が見つかりません。</p>
      )}
    </>
  );
}
