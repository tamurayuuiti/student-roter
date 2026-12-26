import type { ComponentProps } from "react";

export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-900 transition duration-150 hover:border-slate-400 hover:bg-slate-50 focus:border-accent focus:ring-2 focus:ring-accent-ring focus:outline-none ${className}`}
      {...props}
    />
  );
}
