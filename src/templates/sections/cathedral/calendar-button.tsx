"use client";

import { CalendarPlus } from "lucide-react";
import { buildIcs, type IcsEvent } from "./ics";

/** Downloads a .ics file for one event (built in the browser; nothing is sent anywhere). */
export function AddToCalendar({ event, label, className }: { event: IcsEvent; label: string; className?: string }) {
  const onClick = () => {
    const ics = buildIcs(event);
    if (!ics) return;
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "wedding"}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  return (
    <button type="button" onClick={onClick} className={className}>
      <CalendarPlus className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}
