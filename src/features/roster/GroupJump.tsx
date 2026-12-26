import type { Group } from "../../domain/query";
import { groupColor, groupTextColor } from "./groupColor";

type GroupJumpProps = { groups: Group[]; onJump: (groupLabel: string) => void };

export function GroupJump({ groups, onJump }: GroupJumpProps) {
  return (
    <nav
      aria-label="クラスへ移動"
      className="mb-6 flex flex-wrap justify-center gap-3 rounded-2xl border border-slate-900/5 bg-white p-4 shadow-sm"
    >
      {groups.map(({ group, groupLabel }) => (
        <button
          key={groupLabel}
          type="button"
          onClick={() => onJump(groupLabel)}
          aria-label={`${groupLabel} へジャンプ`}
          style={{ backgroundColor: groupColor(group), color: groupTextColor(group) }}
          className="cursor-pointer rounded-full border border-black/5 px-3.5 py-2 text-[0.9rem] font-bold shadow-sm transition-all duration-150 ease-out hover:-translate-y-0.5 hover:opacity-95 motion-reduce:transform-none motion-reduce:transition-none"
        >
          ▶ {groupLabel}
        </button>
      ))}
    </nav>
  );
}
