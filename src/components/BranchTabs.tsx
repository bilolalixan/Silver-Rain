"use client";

/** Segmented switch (branches, gift recipients…): one light-grey track, the active branch raised. */
export default function BranchTabs<T extends string>({ items, active, onChange, label, fill = false, className = "" }: {
  items: readonly T[];
  label?: (item: T) => string;
  /** On phones, stretch to full width with equal columns instead of scrolling. */
  fill?: boolean;
  active: T;
  onChange: (item: T) => void;
  className?: string;
}) {
  return (
    <div className={`mx-auto max-w-full ${fill ? "w-full sm:w-fit" : "w-fit overflow-x-auto"} ${className}`}>
      <div
        role="tablist"
        className={`gap-1 p-1 rounded-[8px] bg-sr-text/[0.06] ${fill ? "grid w-full sm:inline-flex sm:w-auto" : "inline-flex"}`}
        style={fill ? { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` } : undefined}
      >
        {items.map((item) => {
          const on = item === active;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onChange(item)}
              className={`shrink-0 px-2 sm:px-5 h-9 rounded-[8px] text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${
                on
                  ? "bg-sr-text text-sr-bg"
                  : "text-sr-text/55 hover:text-sr-text"
              }`}
            >
              {label ? label(item) : item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
