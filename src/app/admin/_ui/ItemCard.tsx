"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton, Panel, Pill, Thumb, Toggle } from "./kit";

/** Card used by every content list: picture, title, details, visibility switch and actions. */
export function ItemCard({
  image, imageClass = "aspect-[16/10]", media, title, subtitle, meta, badge, active,
  onToggle, onEdit, onDelete, onMove, isFirst, isLast, children,
}: {
  image?: string | null;
  imageClass?: string;
  media?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  onToggle?: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMove?: (dir: -1 | 1) => void;
  isFirst?: boolean;
  isLast?: boolean;
  children?: ReactNode;
}) {
  return (
    <Panel className={cn("group flex flex-col overflow-hidden p-2 transition-shadow hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.25)]", active === false && "opacity-70")}>
      {media ?? (image !== undefined && (
        <button type="button" onClick={onEdit} className="relative block overflow-hidden rounded-[18px]" aria-label="Tahrirlash">
          <Thumb src={image} className={cn("w-full transition-transform duration-300 group-hover:scale-[1.02]", imageClass)} />
          {active === false && (
            <span className="absolute left-2.5 top-2.5"><Pill tone="dark">Yashirin</Pill></span>
          )}
          {badge && <span className="absolute right-2.5 top-2.5">{badge}</span>}
        </button>
      ))}

      <div className="flex flex-1 flex-col px-3 pb-2 pt-3">
        <button type="button" onClick={onEdit} className="text-left">
          <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-neutral-900">{title}</p>
          {subtitle && <p className="mt-1 line-clamp-2 text-[13px] text-neutral-500">{subtitle}</p>}
        </button>
        {meta && <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">{meta}</div>}
        {children}

        <div className="mt-auto flex items-center gap-2 pt-4">
          {onToggle && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-500">
              <Toggle checked={!!active} onChange={onToggle} label={active ? "Saytda ko'rinadi" : "Yashirilgan"} />
              {active ? "Saytda" : "Yashirin"}
            </label>
          )}
          <div className="ml-auto flex items-center gap-1.5">
            {onMove && <IconButton label="Oldinga surish" disabled={isFirst} onClick={() => onMove(-1)} className="h-8 w-8"><ArrowUp className="h-3.5 w-3.5" /></IconButton>}
            {onMove && <IconButton label="Orqaga surish" disabled={isLast} onClick={() => onMove(1)} className="h-8 w-8"><ArrowDown className="h-3.5 w-3.5" /></IconButton>}
            <IconButton label="O'chirish" onClick={onDelete} className="h-8 w-8 hover:!bg-red-50 hover:!text-red-600"><Trash2 className="h-3.5 w-3.5" /></IconButton>
            <IconButton label="Tahrirlash" onClick={onEdit} active className="h-8 w-8"><Pencil className="h-3.5 w-3.5" /></IconButton>
          </div>
        </div>
      </div>
    </Panel>
  );
}

export function CardGrid({ children, cols = 3 }: { children: ReactNode; cols?: 3 | 4 }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", cols === 3 ? "xl:grid-cols-3" : "lg:grid-cols-3 2xl:grid-cols-4")}>
      {children}
    </div>
  );
}
