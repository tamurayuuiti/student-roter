import type { RosterQuery, SortKey } from "../../domain/query";
import { Button } from "../../ui/Button";

type RosterControlsProps = {
  query: RosterQuery;
  onChange: (changes: Partial<RosterQuery>) => void;
};

export function RosterControls({ query, onChange }: RosterControlsProps) {
  return (
    <div className="mb-4 flex flex-col gap-4 rounded-2xl border border-slate-900/5 bg-white p-4 shadow-md transition-shadow hover:shadow-lg lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div className="relative w-full lg:w-1/3">
        <input
          type="search"
          value={query.search}
          onChange={(event) => onChange({ search: event.target.value })}
          aria-label="名簿を検索"
          placeholder="名前、番号、クラスで検索"
          autoComplete="off"
          className="w-full rounded-lg border border-slate-400 bg-white py-2 pr-4 pl-10 shadow-sm transition duration-150 focus:border-accent focus:ring-2 focus:ring-accent-ring focus:outline-none"
        />
        <svg
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0 1 14 0z" />
        </svg>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <label className="flex items-center gap-3 text-sm font-medium whitespace-nowrap">
          ソート基準:
          <select
            value={query.sortKey}
            onChange={(event) => onChange({ sortKey: event.target.value as SortKey })}
            className="grow rounded-lg border border-slate-300 bg-white p-2 text-base font-normal transition duration-150 focus:border-accent focus:ring-2 focus:ring-accent-ring focus:outline-none"
          >
            <option value="class">クラス（番号順）</option>
            <option value="reading">氏名（ふりがな順）</option>
          </select>
        </label>

        <Button
          onClick={() => onChange({ ascending: !query.ascending })}
          className="flex cursor-pointer items-center justify-center gap-0.5"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`size-5 transition duration-300 motion-reduce:transition-none ${query.ascending ? "" : "rotate-180"}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
          {query.ascending ? "昇順" : "降順"}
        </Button>
      </div>
    </div>
  );
}
