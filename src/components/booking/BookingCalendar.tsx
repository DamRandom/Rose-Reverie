"use client";

import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LocalDateString } from "@/booking";

interface BookingCalendarProps {
  selectedDate: LocalDateString;
  onSelectDate: (date: LocalDateString) => void;
  minDate: LocalDateString;
  maxDate: LocalDateString;
  viewYear: number;
  viewMonth: number; // 0-indexed (0 = Jan)
  onChangeMonth: (year: number, month: number) => void;
  availabilityByDate: Record<string, number>;
  weekdaysShort: readonly [string, string, string, string, string, string, string];
  locale: "fr" | "en" | "es";
  prevLabel: string;
  nextLabel: string;
}

function toIsoDate(year: number, monthIndex: number, day: number): LocalDateString {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function BookingCalendar({
  selectedDate,
  onSelectDate,
  minDate,
  maxDate,
  viewYear,
  viewMonth,
  onChangeMonth,
  availabilityByDate,
  weekdaysShort,
  locale,
  prevLabel,
  nextLabel,
}: BookingCalendarProps) {
  const monthLabel = useMemo(() => {
    const intlLocale =
      locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-US";
    const label = new Intl.DateTimeFormat(intlLocale, {
      month: "long",
      year: "numeric",
    }).format(new Date(Date.UTC(viewYear, viewMonth, 15)));
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [locale, viewYear, viewMonth]);

  const cells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const result: Array<{ date: LocalDateString; day: number } | null> = [];

    for (let i = 0; i < firstWeekday; i++) {
      result.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      result.push({ date: toIsoDate(viewYear, viewMonth, day), day });
    }
    return result;
  }, [viewYear, viewMonth]);

  const [minY, minM] = minDate.split("-").map(Number);
  const [maxY, maxM] = maxDate.split("-").map(Number);

  const canGoPrev = viewYear > minY || (viewYear === minY && viewMonth + 1 > minM);
  const canGoNext = viewYear < maxY || (viewYear === maxY && viewMonth + 1 < maxM);

  const handlePrev = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) onChangeMonth(viewYear - 1, 11);
    else onChangeMonth(viewYear, viewMonth - 1);
  };

  const handleNext = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) onChangeMonth(viewYear + 1, 0);
    else onChangeMonth(viewYear, viewMonth + 1);
  };

  return (
    <div
      className="rounded-2xl p-2.5 sm:p-5"
      style={{
        background: "rgba(24, 37, 38, 0.45)",
        border: "1px solid var(--color-border)",
      }}
    >
      {/* Month Header */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <button
          type="button"
          onClick={handlePrev}
          disabled={!canGoPrev}
          aria-label={prevLabel}
          className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-colors hover:border-primary disabled:opacity-25 disabled:pointer-events-none"
          style={{ borderColor: "var(--color-border)", color: "var(--color-fg)" }}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>

        <p
          className="font-serif text-base sm:text-lg font-light tracking-wide"
          style={{ color: "var(--color-fg)" }}
        >
          {monthLabel}
        </p>

        <button
          type="button"
          onClick={handleNext}
          disabled={!canGoNext}
          aria-label={nextLabel}
          className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-colors hover:border-primary disabled:opacity-25 disabled:pointer-events-none"
          style={{ borderColor: "var(--color-border)", color: "var(--color-fg)" }}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1.5 sm:mb-2">
        {weekdaysShort.map((wd) => (
          <div
            key={wd}
            className="text-center font-sans text-[0.62rem] sm:text-[0.65rem] uppercase tracking-[0.08em] sm:tracking-[0.18em] py-1"
            style={{ color: "var(--color-muted)" }}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Day Grid */}
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} aria-hidden="true" />;
          }

          const outOfRange = cell.date < minDate || cell.date > maxDate;
          const slotCount = availabilityByDate[cell.date];
          const knownUnavailable = slotCount === 0;
          const disabled = outOfRange || knownUnavailable;
          const isSelected = selectedDate === cell.date;

          return (
            <button
              key={cell.date}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDate(cell.date)}
              aria-pressed={isSelected}
              aria-label={cell.date}
              className="relative min-h-[38px] sm:min-h-[42px] rounded-xl font-sans text-[0.8rem] sm:text-xs flex flex-col items-center justify-center transition-all disabled:opacity-25 disabled:cursor-not-allowed"
              style={{
                background: isSelected
                  ? "linear-gradient(135deg, #A66565, #733848)"
                  : "transparent",
                border: isSelected
                  ? "1px solid var(--color-primary)"
                  : "1px solid transparent",
                color: isSelected
                  ? "var(--color-fg)"
                  : disabled
                  ? "var(--color-muted)"
                  : "var(--color-fg)",
              }}
            >
              <span>{cell.day}</span>
              {!disabled && slotCount !== undefined && slotCount > 0 && !isSelected && (
                <span
                  aria-hidden="true"
                  className="w-1 h-1 rounded-full mt-0.5"
                  style={{ background: "var(--color-primary)" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
