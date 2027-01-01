import type { ReactNode } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Letters of a name that fit across the burst at full size. */
const ROOM = { en: 8.8, gu: 6.2, hi: 6.2 };

/** Speech bubbles, drawn in card units: [width, height, outline]. The tails meet the two receivers of the picture. */
const BUBBLE = {
  a: [62, 36, "M12 2C26 .6 46 .8 55 2.6C60 3.8 60.6 9 60.5 17C60.6 27 60 32 54 33.6C42 35.6 24 35.4 13 33.8C7.5 32.6 7 27 7 21L.8 15L7.1 12.5C7.2 6 7.6 2.8 12 2Z"],
  b: [66, 30, "M8 1.8C24 .4 42 .6 52 2.4C58 3.6 58 8 57.9 13.6L65 21.4L56.9 20.8C56 25.6 54 27 49 27.8C36 29 18 28.8 8 27.4C2 26.4 1.2 21 1.2 14.5C1.2 7 2 2.8 8 1.8Z"],
  c: [84, 29, "M7 1.6C26 .5 56 .6 72 1.8C77 2.4 77.8 4.6 78 7L83.4 5.8L78.1 12.6C78.3 20 77.5 25.6 71 26.4C52 27.8 24 27.7 7.5 26.2C1.8 25.4 1.2 20 1.2 13.5C1.2 6.6 1.8 2.4 7 1.6Z"],
} as const;

function Bubble({ shape, children }: { shape: keyof typeof BUBBLE; children: ReactNode }) {
  const [w, h, d] = BUBBLE[shape];
  return (
    <div className={`mst-bubble mst-${shape}`}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={d} transform="translate(1.1 1.5)" fill="#17120f" />
        <path d={d} fill="#fffaf0" stroke="#17120f" strokeWidth=".85" strokeLinejoin="round" />
      </svg>
      <div>{children}</div>
    </div>
  );
}

/** A comic page: the names explode in the first panel, two telephone receivers say the rest. */
export function MastiCard({ f, s, locale }: CardDesignProps) {
  const names = [f.first, f.second].filter(Boolean);
  const longest = names.reduce((a, n) => (n.length > a.length ? n : a), "");
  const parents = [f.firstParents, f.secondParents];
  const say = f.message || s.saveTheDate;
  const place = f.venue || `${names.join(" & ")} ${s.gettingEngaged}`;
  return (
    <div className="mst">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mst-scene" src="/templates/ecard/ec-masti/scene.webp" alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <header>
        <p>{f.hosts ? <><b>{f.hosts}</b> {s.inviteLine}</> : s.youAreInvited}</p>
        <p className="mst-ceremony" style={fit(f.ceremony, 15)}>{f.ceremony}</p>
      </header>
      <h2 style={fit(longest, ROOM[locale])}>
        <span>{names[0]}</span>
        {names[1] && <><i>&amp;</i><span>{names[1]}</span></>}
      </h2>
      {parents.map((p, i) => p && <p key={i} className={`mst-parents mst-p${i}`}>{p}</p>)}
      <Bubble shape="a"><p className="mst-say" data-len={say.length > 90 ? "long" : say.length > 45 ? "mid" : undefined}>{say}</p></Bubble>
      {f.date && (
        <Bubble shape="b">
          <p>{f.date.weekday}</p>
          <p className="mst-date" style={fit(`${f.date.day} ${f.date.month}`, 11)}>{f.date.day} {f.date.month}</p>
          <p>{[f.date.year, f.time].filter(Boolean).join(", ")}</p>
        </Bubble>
      )}
      <Bubble shape="c">
        <p className="mst-venue" data-len={place.length > 26 ? "long" : undefined}>{place}</p>
        {f.address && <p className="mst-address">{f.address}</p>}
      </Bubble>
    </div>
  );
}
