"use client";

import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value: string;
  onChange: (val: string) => void;
  min?: string;
  /** Trigger styling override and placeholder text. */
  className?: string;
  placeholder?: string;
}

export default function DatePicker({ value, onChange, min, className, placeholder = "Выберите дату" }: DatePickerProps) {
  const selected = value ? new Date(value) : undefined;
  const minDate = min ? new Date(min) : new Date();

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-[8px] border border-sr-border bg-transparent px-3.5 text-[13.5px] transition-colors hover:border-sr-text/30 focus:outline-none",
          !selected && "text-sr-text",
          className
        )}
      >
        <span>{selected ? format(selected, "d MMMM yyyy", { locale: ru }) : placeholder}</span>
        <CalendarIcon size={14} className="text-sr-text shrink-0" />
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 rounded-[8px] border border-sr-border shadow-[0_8px_32px_rgba(0,0,0,0.10)] bg-sr-bg"
        align="start"
        side="bottom"
        sideOffset={6}
      >
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (date) onChange(format(date, "yyyy-MM-dd"));
          }}
          disabled={(date) => date < minDate}
          locale={ru}
          className="p-3"
        />
      </PopoverContent>
    </Popover>
  );
}
