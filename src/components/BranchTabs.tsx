"use client";

/** Segmented switch between the three branches: one light-grey track, the active branch raised. */
export default function BranchTabs<T extends string>({ items, active, onChange, className = "" }: {
  items: readonly T[];
  active: T;
  onChange: (item: T) => void;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-fit max-w-full overflow-x-auto ${className}`}>
      <div role="tablist" className="inline-flex gap-1 p-1 rounded-[8px] bg-sr-text/[0.06]">
        {items.map((item) => {
          const on = item === active;
          return (
            <button
              key={item}
              role="tab"
              aria-selected={on}
              onClick={() => onChange(item)}
              className={`shrink-0 px-3 sm:px-5 h-9 rounded-[8px] text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${
                on
                  ? "bg-sr-text text-sr-bg"
                  : "text-sr-text/55 hover:text-sr-text"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
