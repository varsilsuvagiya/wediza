"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { submitRsvp } from "@/features/site/guest-actions";
import { downloadIcs } from "../dsi/ics";
import { sfx } from "../dsi/audio";
import { dsiToast } from "../dsi/toast";

/** A new headline for the top of the news ticker (sent by the letters form). */
const NEWS_EVENT = "times:news";

/** The black news ticker: scrolls the headlines; a headline added by an RSVP goes first and is highlighted. */
export function Ticker({ items, label }: { items: string[]; label: string }) {
  const [news, setNews] = useState(items);
  const [hot, setHot] = useState(false);
  useEffect(() => {
    const on = (e: Event) => {
      setNews((n) => [String((e as CustomEvent).detail ?? ""), ...n]);
      setHot(true);
    };
    window.addEventListener(NEWS_EVENT, on);
    return () => window.removeEventListener(NEWS_EVENT, on);
  }, []);
  return (
    <div className="ticker" aria-label={label}>
      <div className="tt" id="tt">
        {news.map((n, i) => (
          <span key={`${i}-${n}`} className={hot && i === 0 ? "hot" : undefined}>{`✦ ${n}`}</span>
        ))}
      </div>
    </div>
  );
}

/** "+ Calendar": builds and downloads an .ics file for one classified ad. */
export function CalendarButton({ label, ready, title, start, end, location, description }: { label: string; ready: string; title: string; start: string; end?: string | null; location: string; description: string }) {
  return (
    <button type="button" onClick={() => { if (downloadIcs({ title, start, end, location, description })) dsiToast(ready); }}>
      {label}
    </button>
  );
}

type Word = { scrambled: string; answer: string; clue: string };

/** Word jumble: each word is checked on its own; a wrong answer shakes the row, all right shows the champion line. */
export function Jumble({ words, solved, labels }: { words: Word[]; solved: string; labels: { check: string; notQuite: string; unscramble: string } }) {
  const [ok, setOk] = useState<boolean[]>(() => words.map(() => false));
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const champion = ok.length > 0 && ok.every(Boolean);

  function check(i: number) {
    if (ok[i]) return;
    const guess = (inputs.current[i]?.value ?? "").trim().toUpperCase().replace(/\s+/g, "");
    if (guess === words[i].answer) {
      setOk((o) => o.map((v, j) => (j === i ? true : v)));
      sfx("chime");
      return;
    }
    const row = rows.current[i];
    if (row) {
      row.classList.remove("no");
      void row.offsetWidth; // restart the shake
      row.classList.add("no");
    }
    dsiToast(labels.notQuite);
  }

  return (
    <>
      <div className="jum" id="jumble">
        {words.map((w, i) => (
          <div className={ok[i] ? "jw ok" : "jw"} data-i={i} key={i} ref={(el) => { rows.current[i] = el; }}>
            <div className="scr">{w.scrambled}</div>
            <div className="clue">{w.clue}</div>
            <div className="in">
              <input
                ref={(el) => { inputs.current[i] = el; }}
                maxLength={w.answer.length}
                aria-label={labels.unscramble.replace("{word}", w.scrambled)}
                autoComplete="off"
                spellCheck={false}
                disabled={ok[i]}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); check(i); } }}
              />
              <button type="button" onClick={() => check(i)}>{ok[i] ? "✓" : labels.check}</button>
            </div>
          </div>
        ))}
      </div>
      <p className="champ" id="champ" aria-live="polite">{champion ? solved : ""}</p>
    </>
  );
}

type Letter = { text: string; by: string };

type LettersProps = {
  /** Present only on a published site; elsewhere the form only pretends to send (as the original demo does). */
  slug: string | null;
  eventIds: string[];
  maxGuests: number;
  published: Letter[];
  errors: { closed: string; tooMany: string; failed: string };
  labels: {
    name: string; yes: string; no: string; guests: string; justMe: string; phone: string; letter: string; placeholder: string; send: string; preview: string;
    published: string; stamp: string; breakingYes: string; breakingNo: string; defaultYes: string; defaultNo: string; toast: string;
  };
};

const firstWord = (s: string) => s.trim().split(/\s+/)[0] ?? "";

/**
 * Letters to the editor = the RSVP. A send slams the STOP THE PRESS stamp, puts a BREAKING headline at the top of the ticker,
 * publishes the guest's letter first in the list, resets the form and takes the guest back to the front page.
 */
export function Letters({ slug, eventIds, maxGuests, published, errors, labels }: LettersProps) {
  const [letters, setLetters] = useState(published);
  const [pending, start] = useTransition();
  const stamp = useRef<HTMLDivElement>(null);
  const stampTimer = useRef<number | undefined>(undefined);
  const max = Math.max(1, Math.min(20, maxGuests));

  useEffect(() => () => window.clearTimeout(stampTimer.current), []);

  function done(name: string, yes: boolean, message: string, form: HTMLFormElement) {
    const first = firstWord(name);
    const headline = (yes ? labels.breakingYes : labels.breakingNo).replace(/\{NAME\}/g, first.toUpperCase()).replace(/\{name\}/g, first);
    window.dispatchEvent(new CustomEvent(NEWS_EVENT, { detail: headline }));
    const s = stamp.current;
    if (s) {
      s.classList.remove("go");
      void s.offsetWidth;
      s.classList.add("go");
      window.clearTimeout(stampTimer.current);
      stampTimer.current = window.setTimeout(() => s.classList.remove("go"), 4000);
    }
    sfx("stamp");
    setLetters((l) => [{ text: message || (yes ? labels.defaultYes : labels.defaultNo), by: name }, ...l]);
    form.reset();
    dsiToast(labels.toast);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="row two" style={{ border: 0, padding: 0 }}>
      <div className="stamp" id="stamp" ref={stamp}>{labels.stamp}</div>
      <form
        className="lform"
        id="lform"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          const name = String(fd.get("n") ?? "").trim();
          if (!name) return;
          const yes = fd.get("a") !== "no";
          const message = String(fd.get("m") ?? "").trim();
          start(async () => {
            if (!slug) { done(name, yes, message, form); return; }
            const r = await submitRsvp(slug, {
              name,
              phone: String(fd.get("p") ?? "").trim() || undefined,
              guests: yes ? Number(fd.get("g") ?? 1) : 1,
              status: yes ? "attending" : "declined",
              eventIds: yes ? eventIds : [],
              message: message || undefined,
              website: String(fd.get("website") ?? "") || undefined,
            });
            if (r.ok) done(name, yes, message, form);
            else dsiToast(r.error === "closed" ? errors.closed : r.error === "rate_limited" ? errors.tooMany : errors.failed);
          });
        }}
      >
        <label><span>{labels.name}</span><input name="n" required maxLength={36} autoComplete="name" /></label>
        <input name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
        <div className="seg">
          <label><input type="radio" name="a" value="yes" defaultChecked /><span>{labels.yes}</span></label>
          <label><input type="radio" name="a" value="no" /><span>{labels.no}</span></label>
        </div>
        <label>
          <span>{labels.guests}</span>
          <select name="g" id="guestSel" defaultValue="1">
            {Array.from({ length: max }, (_, i) => (
              <option key={i} value={i + 1}>{i === 0 ? labels.justMe : i + 1}</option>
            ))}
          </select>
        </label>
        <label id="phoneWrap"><span>{labels.phone}</span><input name="p" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} /></label>
        <label><span>{labels.letter}</span><textarea name="m" maxLength={160} placeholder={labels.placeholder} /></label>
        <button className="btn" type="submit" disabled={pending}>{labels.send}</button>
        {!slug && <p style={{ margin: 0, fontSize: "12.5px", fontStyle: "italic" }}>{labels.preview}</p>}
        <div id="waSlot" />
      </form>
      <div>
        <div className="kick">{labels.published}</div>
        <div className="published" id="published">
          {letters.map((l, i) => (
            <div className="letter" key={`${i}-${l.by}`}>
              {l.text}
              <b>— {l.by}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
