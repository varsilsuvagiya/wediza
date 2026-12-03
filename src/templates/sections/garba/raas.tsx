"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "../dsi/audio";
import { dsiToast } from "../dsi/toast";

type Props = {
  kicker: string;
  title: string;
  lead: string;
  core: string;
  coreSub: string;
  placeholder: string;
  button: string;
  added: string;
  names: string[];
};

/**
 * "Raas garba": the guests' names dance round the couple's names. A guest adds their own name and joins the circle.
 * Names are not saved anywhere; the circle only lives on the page (as in the original).
 */
export function Raas({ kicker, title, lead, core, coreSub, placeholder, button, added, names: seed }: Props) {
  const ring = useRef<HTMLDivElement>(null);
  const [names, setNames] = useState(seed);
  const [radius, setRadius] = useState(196);
  const [value, setValue] = useState("");

  useEffect(() => {
    const size = () => setRadius(Math.min(200, (ring.current?.offsetWidth ?? 420) / 2) - 14);
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  return (
    <section className="raas-sec" id="raas">
      <div className="wrap narrow center">
        <div className="kick center">{kicker}</div>
        <h2 className="title">{title}</h2>
        <p className="lead center" style={{ marginTop: 14, color: "rgba(255,243,227,.78)" }}>{lead}</p>
        <div className="raas">
          <div className="spin" ref={ring}>
            {names.map((n, i) => (
              <span key={i} className="who" style={{ transform: `rotate(${(i / names.length) * 360}deg) translate(${radius}px) rotate(90deg) translate(-50%,0)` }}>
                {n}
              </span>
            ))}
          </div>
          <div className="core"><b>{core}</b><span>{coreSub}</span></div>
        </div>
        <form
          className="raas-add"
          onSubmit={(e) => {
            e.preventDefault();
            const v = value.trim();
            if (!v) return;
            setNames((s) => [...s, v]);
            setValue("");
            sfx("chime");
            dsiToast(added.replace("{name}", v));
          }}
        >
          <input value={value} onChange={(e) => setValue(e.target.value)} maxLength={22} placeholder={placeholder} aria-label={placeholder} />
          <button type="submit">{button}</button>
        </form>
      </div>
    </section>
  );
}
