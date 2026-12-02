"use client";

import { useState } from "react";
import { tr } from "../../engine/style";
import { RsvpForm } from "../live";
import type { SectionProps } from "../shared";

export function AndaazRsvp(p: SectionProps) {
  const [choice, setChoice] = useState<"attending" | "declined" | null>(null);
  if (!p.data.rsvp.enabled) return null;
  const description = tr(p.data.events[0]?.description, p.locale);

  return (
    <section id="rsvp" className="andaaz-rsvp-section andaaz-paper-bg relative overflow-hidden px-5 py-12 text-center">
      <h2 className="andaaz-rsvp-heading">Will You Celebrate With Us?</h2>
      <p className="andaaz-rsvp-copy mt-2">{description || p.t.invite}</p>
      {p.live && choice ? (
        <div className="andaaz-rsvp-form mx-auto mt-6 max-w-md">
          <RsvpForm
            slug={p.live.slug}
            events={p.data.events.map((event) => ({ id: event.id, name: tr(event.name, p.locale) }))}
            t={p.t}
            initialStatus={choice}
          />
        </div>
      ) : (
        <div className="andaaz-rsvp-actions mx-auto mt-6 grid max-w-md gap-3">
          <button
            type="button"
            className={`andaaz-rsvp-yes ${choice === "attending" ? "is-selected" : ""}`}
            onClick={() => setChoice("attending")}
          >
            I’ll Be There <span aria-hidden="true">❤️</span>
          </button>
          <button
            type="button"
            className={`andaaz-rsvp-no ${choice === "declined" ? "is-selected" : ""}`}
            onClick={() => setChoice("declined")}
          >
            Will Miss It <span aria-hidden="true">😔</span>
          </button>
        </div>
      )}
      {!p.live && choice && <p className="andaaz-rsvp-thanks mt-4" role="status">{choice === "attending" ? p.t.rsvpThanks : "Thank you for letting us know."}</p>}
    </section>
  );
}
