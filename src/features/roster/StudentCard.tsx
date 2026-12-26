import type { CSSProperties } from "react";
import { type Student, UNKNOWN_LABEL } from "../../domain/student";
import { groupColor } from "./groupColor";

type StudentCardProps = {
  student: Student;
  /** クラスへのジャンプの移動先にするときの id。 */
  anchorId?: string;
};

export function StudentCard({ student, anchorId }: StudentCardProps) {
  const { group, groupLabel, number, name, reading } = student;

  return (
    <li
      id={anchorId}
      tabIndex={anchorId ? -1 : undefined}
      style={{ "--card-color": groupColor(group) } as CSSProperties}
      className="flex flex-col justify-between rounded-xl border-l-8 border-l-(--card-color) bg-(--card-color)/6 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none max-sm:min-h-30"
    >
      <div className="mb-2 flex items-start justify-between">
        <span className="inline-block rounded-full border border-slate-900/5 bg-white px-2.5 py-1 text-[0.72rem] leading-none font-bold shadow-sm">
          {groupLabel}
        </span>
        <span className="font-mono text-lg font-bold text-slate-600">
          {number === null ? UNKNOWN_LABEL : String(number).padStart(3, "0")}
        </span>
      </div>
      <div>
        <h2 className="text-xl leading-tight font-extrabold">{name || UNKNOWN_LABEL}</h2>
        <p className="mt-0.5 text-sm text-slate-600 italic">{reading}</p>
      </div>
    </li>
  );
}
