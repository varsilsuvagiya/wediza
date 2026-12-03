"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { submitRsvp } from "@/features/site/guest-actions";
import type { SiteStrings } from "../../engine/strings";
import { sfx } from "../dsi/audio";
import { Lines } from "../dsi/culture/sections";
import { downloadIcs } from "../dsi/ics";
import { dsiToast } from "../dsi/toast";
import type { FilmyCopy } from "./strings";

export type Track = {
  day: string;
  time: string;
  name: string;
  note: string;
  venue: string;
  dress: string;
  mapUrl: string;
  start: string | null;
  end: string | null;
  /** Title and place of the .ics file. */
  title: string;
  location: string;
};

const two = (n: number) => ("0" + (n + 1)).slice(-2);

/** The original soundtrack: the events as numbered tracks. Picking one spins the vinyl, shows the track's details and plays a click. */
export function Soundtrack({ tracks, initial, labels }: { tracks: Track[]; initial: number; labels: Pick<FilmyCopy, "track" | "directions" | "addCal" | "calendarReady"> }) {
  const [sel, setSel] = useState(initial);
  const e = tracks[sel];
  return (
    <div className="deck rv">
      <div className="vinyl on" id="vinyl">
        <div className="label" id="vlabel">{`${labels.track} ${two(sel)}`}</div>
      </div>
      <ol className="tracks" id="tracks">
        {tracks.map((t, i) => (
          <li key={i}>
            <button type="button" data-i={i} className={i === sel ? "on" : undefined} onClick={() => { setSel(i); sfx("click"); }}>
              <span className="no">{two(i)}</span>
              <span className="nm">{t.name}</span>
              <span className="dt">
                {t.day}
                <br />
                {t.time}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="tdetail" id="tdetail" aria-live="polite">
        {e && (
          <>
            {e.note && (
              <p>
                <Lines text={e.note} />
              </p>
            )}
            <div className="meta">
              {e.venue && <span>📍 {e.venue}</span>}
              {e.dress && <span>👗 {e.dress}</span>}
            </div>
            <div className="acts">
              <a href={e.mapUrl} target="_blank" rel="noopener">{labels.directions}</a>
              {e.start && (
                <button type="button" id="ics" onClick={() => { if (downloadIcs({ title: e.title, start: e.start!, end: e.end, location: e.location, description: e.note })) dsiToast(labels.calendarReady); }}>
                  {labels.addCal}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type Ticket = { yes: true; name: string; seats: string[] } | { yes: false; name: string };

export type BoxOfficeProps = {
  slug: string | null;
  rows: string;
  reserved: string[];
  maxSeats: number;
  filmTitle: string;
  show: { name: string; time: string; screen: string };
  /** "KR-0206" printed on the ticket stub. */
  stub: string;
  labels: Pick<FilmyCopy, "screenLabel" | "namePh" | "phonePh" | "book" | "cant" | "free" | "yours" | "vip" | "seatsAria" | "seat" | "reserved" | "toastBooked" | "noTitle" | "noText" | "toastMax" | "toastPick" | "toastName" | "admit" | "guest" | "screen" | "seats" | "admitBig" | "producers" | "preview"> & { show: string };
  t: Pick<SiteStrings, "rsvpClosed" | "tooMany" | "rsvpError">;
};

const first = (s: string) => s.trim().split(/\s+/)[0] ?? "";

/**
 * The box office: a cinema seat map (rows A to F of eight seats with an aisle after the fourth; reserved seats are disabled), the name
 * on the ticket, "BOOK TICKETS" (prints a ticket) and "CAN'T MAKE IT". Replies are saved only on a published site; elsewhere the booking is
 * only pretended, as in the original demo. The chosen seats go to the host in the reply's message ("Seats: A1, A4").
 */
export function BoxOffice({ slug, rows, reserved, maxSeats, filmTitle, show, stub, labels, t }: BoxOfficeProps) {
  const [sel, setSel] = useState<string[]>([]);
  const [ticket, setTicket] = useState<(Ticket & { n: number }) | null>(null);
  const [busy, setBusy] = useState(false);
  const name = useRef<HTMLInputElement>(null);
  const phone = useRef<HTMLInputElement>(null);
  const web = useRef<HTMLInputElement>(null);
  const tk = useRef<HTMLDivElement>(null);
  const taken = new Set(reserved);

  // a new ticket scrolls into view (and its print animation restarts: the element is re-created by its key)
  useEffect(() => { if (ticket) tk.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [ticket]);

  const toggle = (id: string) => {
    if (sel.includes(id)) { setSel(sel.filter((x) => x !== id)); sfx("click"); return; }
    if (sel.length >= maxSeats) { dsiToast(labels.toastMax.replace("{n}", String(maxSeats))); return; }
    setSel([...sel, id]);
    sfx("click");
  };

  async function send(attending: boolean, ok: () => void) {
    const nm = name.current?.value.trim() ?? "";
    const done = () => { ok(); };
    if (!slug) { done(); return; }
    setBusy(true);
    const r = await submitRsvp(slug, {
      name: nm,
      phone: phone.current?.value.trim() || undefined,
      guests: attending ? sel.length : 1,
      status: attending ? "attending" : "declined",
      eventIds: [],
      message: attending ? `Seats: ${sel.join(", ")}` : undefined,
      website: web.current?.value || undefined,
    });
    setBusy(false);
    if (r.ok) done();
    else dsiToast(r.error === "closed" ? t.rsvpClosed : r.error === "rate_limited" ? t.tooMany : t.rsvpError);
  }

  const book = () => {
    const nm = name.current?.value.trim() ?? "";
    if (!nm) return;
    if (!sel.length) { dsiToast(labels.toastPick); return; }
    const seats = sel.slice();
    send(true, () => {
      setTicket({ yes: true, name: nm, seats, n: Date.now() });
      sfx("chime");
      dsiToast(labels.toastBooked);
    });
  };
  const cant = () => {
    const nm = name.current?.value.trim() ?? "";
    if (!nm) { name.current?.focus(); dsiToast(labels.toastName); return; }
    send(false, () => setTicket({ yes: false, name: nm, n: Date.now() }));
  };

  return (
    <>
      <div className="screen rv">{labels.screenLabel}</div>
      <div className="seats rv" id="seats" aria-label={labels.seatsAria}>
        {Array.from(rows).map((row) => (
          <SeatRow key={row} row={row} taken={taken} sel={sel} labels={labels} onToggle={toggle} />
        ))}
      </div>
      <div className="legend">
        <span><i style={{ background: "#3A1A1E" }} />{labels.free}</span>
        <span><i style={{ background: "var(--pink)" }} />{labels.yours}</span>
        <span><i style={{ background: "#2a2a2a" }} />{labels.vip}</span>
      </div>
      <form className="bo" id="bo" onSubmit={(e) => { e.preventDefault(); book(); }}>
        <input ref={name} name="n" required autoComplete="name" maxLength={36} placeholder={labels.namePh} />
        <input ref={web} name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
        <input ref={phone} name="p" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} id="phoneIn" placeholder={labels.phonePh} />
        <div className="row">
          <button className="btn" type="submit" disabled={busy}>{labels.book}</button>
          <button className="btn ghost" type="button" id="cant" disabled={busy} onClick={cant}>{labels.cant}</button>
        </div>
      </form>
      <div className={ticket ? "ticket show" : "ticket"} id="ticket" aria-live="polite" ref={tk} key={ticket?.n ?? 0}>
        {ticket?.yes && (
          <>
            <div className="main">
              <small>{labels.admit.replace("{n}", String(ticket.seats.length)).replace("{show}", show.name)}</small>
              <h4>{filmTitle}</h4>
              <div className="grid">
                <div>{labels.guest}<b className="gn">{ticket.name.toUpperCase()}</b></div>
                <div>{labels.show}<b>{show.time}</b></div>
                <div>{labels.screen}<b>{show.screen}</b></div>
                <div>{labels.seats}<b>{ticket.seats.join(", ")}</b></div>
              </div>
            </div>
            <div className="stub">
              <b>{labels.admitBig}<br />{ticket.seats.length}</b>
              <div className="bars" />
              <small style={{ fontSize: 9, letterSpacing: ".1em" }}>{stub}</small>
            </div>
          </>
        )}
        {ticket && !ticket.yes && (
          <div className="main" style={{ gridColumn: "1/-1", border: 0 }}>
            <small>{labels.producers}</small>
            <h4>{labels.noTitle}</h4>
            <p style={{ margin: 0 }} className="gm">{labels.noText.replace(/\{name\}/g, first(ticket.name))}</p>
          </div>
        )}
      </div>
      {!slug && <p className="note">{labels.preview}</p>}
    </>
  );
}

function SeatRow({ row, taken, sel, labels, onToggle }: { row: string; taken: Set<string>; sel: string[]; labels: BoxOfficeProps["labels"]; onToggle: (id: string) => void }) {
  return (
    <>
      <span className="rl">{row}</span>
      {Array.from({ length: 8 }, (_, i) => {
        const id = `${row}${i + 1}`;
        const t = taken.has(id);
        return (
          <Fragment key={id}>
            {i === 4 && <span />}
            <button
              type="button"
              className={`seat${t ? " taken" : ""}${sel.includes(id) ? " sel" : ""}`}
              data-s={id}
              aria-label={`${labels.seat} ${id}${t ? ` (${labels.reserved})` : ""}`}
              disabled={t}
              onClick={() => onToggle(id)}
            />
          </Fragment>
        );
      })}
    </>
  );
}
