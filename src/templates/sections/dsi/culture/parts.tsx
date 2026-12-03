"use client";

import { useState, useTransition } from "react";
import { submitRsvp } from "@/features/site/guest-actions";
import type { SiteStrings } from "../../../engine/strings";
import { downloadIcs } from "../ics";
import { dsiToast } from "../toast";

/** "Add to calendar +": builds and downloads an .ics file for one celebration. */
export function CalendarButton({ label, ready, title, start, end, location, description }: { label: string; ready: string; title: string; start: string; end?: string | null; location: string; description: string }) {
  return (
    <button type="button" onClick={() => { if (downloadIcs({ title, start, end, location, description })) dsiToast(ready); }}>
      {label}
    </button>
  );
}

/** The map loads only when the guest taps it (no third-party request until then). */
export function MapEmbed({ query, button, title, className = "wmap rv" }: { query: string; button: string; title: string; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={className} id="map">
      {loaded ? (
        <iframe title={title} loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`} />
      ) : (
        <button type="button" id="loadMap" onClick={() => setLoaded(true)}>
          {button}
        </button>
      )}
    </div>
  );
}

type RsvpProps = {
  /** Present only on a published site; elsewhere the form only pretends to send (as the original demo does). */
  slug: string | null;
  events: { id: string; name: string }[];
  maxGuests: number;
  t: SiteStrings;
  labels: {
    name: string; yes: string; no: string; guests: string; justMe: string; nGuests: string; phone: string; functions: string; message: string; button: string;
    thanksYes: string; thanksNo: string; thankYou: string; missYou: string;
  };
  preview: string;
  /** Name of a window event dispatched once a reply was sent ({ name, yes, guests } as detail), for a template's own animation. */
  sentEvent?: string;
};

const first = (s: string) => s.trim().split(/\s+/)[0] ?? "";

/** The RSVP form of the regional templates. Replies are saved only on a published site. */
export function RsvpForm({ slug, events, maxGuests, t, labels, preview, sentEvent }: RsvpProps) {
  const [sent, setSent] = useState<{ yes: boolean; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [selected, setSelected] = useState<string[]>(events.map((e) => e.id));
  const max = Math.max(1, Math.min(20, maxGuests));
  const n = sent ? first(sent.name) : "";

  return (
    <div className={sent ? "sent" : undefined}>
      <form
        className="wform rv"
        id="rsvpForm"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const name = String(fd.get("n") ?? "").trim();
          if (!name) return;
          const yes = fd.get("a") !== "no";
          const guests = yes ? Number(fd.get("g") ?? 1) : 1;
          const done = () => {
            setSent({ yes, name });
            if (sentEvent) window.dispatchEvent(new CustomEvent(sentEvent, { detail: { name, yes, guests } }));
          };
          setError(null);
          start(async () => {
            if (!slug) { done(); return; }
            const r = await submitRsvp(slug, {
              name,
              phone: String(fd.get("p") ?? "").trim() || undefined,
              guests,
              status: yes ? "attending" : "declined",
              eventIds: yes ? selected : [],
              message: String(fd.get("m") ?? "").trim() || undefined,
              website: String(fd.get("website") ?? "") || undefined,
            });
            if (r.ok) done();
            else setError(r.error === "closed" ? t.rsvpClosed : r.error === "rate_limited" ? t.tooMany : t.rsvpError);
          });
        }}
      >
        <label><span>{labels.name}</span><input name="n" required autoComplete="name" maxLength={60} /></label>
        <label hidden aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <div className="choice">
          <label><input type="radio" name="a" value="yes" defaultChecked /><span>{labels.yes}</span></label>
          <label><input type="radio" name="a" value="no" /><span>{labels.no}</span></label>
        </div>
        <label>
          <span>{labels.guests}</span>
          <select name="g" id="guestSel" defaultValue="1">
            {Array.from({ length: max }, (_, i) => (
              <option key={i} value={i + 1}>{i === 0 ? labels.justMe : labels.nGuests.replace("{n}", String(i + 1))}</option>
            ))}
          </select>
        </label>
        <label><span>{labels.phone}</span><input name="p" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} /></label>
        {events.length > 0 && (
          <div id="fnWrap">
            <label>{labels.functions}</label>
            <div className="fns" id="fns" style={{ marginTop: 8 }}>
              {events.map((ev) => (
                <label key={ev.id}>
                  <input type="checkbox" value={ev.id} checked={selected.includes(ev.id)} onChange={(c) => setSelected((s) => (c.target.checked ? [...s, ev.id] : s.filter((x) => x !== ev.id)))} />
                  <span>{ev.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}
        <label><span>{labels.message}</span><input name="m" maxLength={200} /></label>
        <button className="btn" type="submit" disabled={pending}>{labels.button}</button>
        {error && <p className="err" id="rsvpErr" role="alert" style={{ color: "#b3261e", fontSize: 13, margin: 0 }}>{error}</p>}
      </form>
      <div className="wthx" id="thanks">
        {sent && (
          <>
            <h3 id="thxH">{(sent.yes ? labels.thankYou : labels.missYou).replace("{name}", n)}</h3>
            <p id="thxP">{(sent.yes ? labels.thanksYes : labels.thanksNo).replace(/\{name\}/g, n)}</p>
            {!slug && <p style={{ marginTop: 14, fontSize: 12 }}>{preview}</p>}
          </>
        )}
      </div>
    </div>
  );
}
