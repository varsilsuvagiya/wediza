import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

/** Chameli: a blue porcelain plaque. The day is raised out of the plaque itself and a jasmine vine climbs through it, behind at the top and in front at its foot. */
export function ChameliCard({ f, s, locale }: CardDesignProps) {
  const art = "/templates/ecard/ec-chameli";
  const indic = locale !== "en";
  const both = `${f.first} & ${f.second}`.length;
  const invite = f.hosts ? `${f.hosts} ${s.inviteLine}` : s.togetherInvite;
  const words = [f.firstParents, f.secondParents, f.venue, f.address, f.message].join("").length;
  const big = f.date?.day ?? f.initials[0];
  const when = f.date && [f.date.weekday, `${f.date.day} ${f.date.month} ${f.date.year}`, f.time].filter(Boolean);
  return (
    <div className="chm" lang={locale} data-fill={words > 260 ? "full" : words > 0 ? "easy" : "bare"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="chm-art" src={`${art}/ground.webp`} alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <svg className="chm-day" viewBox="0 0 100 112" aria-hidden="true">
        <defs>
          <filter id="ec-chameli-relief" x="-10%" y="-10%" width="125%" height="130%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.55" result="h" />
            <feDiffuseLighting in="h" surfaceScale="2.6" diffuseConstant="1.18" lightingColor="#89afda" result="d"><feDistantLight azimuth="230" elevation="58" /></feDiffuseLighting>
            <feComposite in="d" in2="SourceAlpha" operator="in" result="lit" />
            <feComponentTransfer in="lit" result="face"><feFuncR type="linear" slope="0.7" intercept="0.12" /><feFuncG type="linear" slope="0.7" intercept="0.2" /><feFuncB type="linear" slope="0.7" intercept="0.28" /></feComponentTransfer>
            <feComposite in="face" in2="SourceAlpha" operator="in" result="face" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b" />
            <feOffset in="b" dx="1.1" dy="1.5" result="o" />
            <feFlood floodColor="#0d2143" floodOpacity="0.5" />
            <feComposite in2="o" operator="in" result="shade" />
            <feMerge><feMergeNode in="shade" /><feMergeNode in="face" /></feMerge>
          </filter>
        </defs>
        <text x="50" y={indic && !f.date ? 76 : 83} textAnchor="middle" fontSize={indic ? 56 : 76} filter="url(#ec-chameli-relief)">{big}</text>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="chm-vine" src={`${art}/vine.webp`} alt="" width={1080} height={1210} loading="eager" />
      <div className="chm-top" data-long={invite.length > 46 || undefined}>
        <p>{invite}</p>
        <h2 className="chm-ceremony" style={fit(f.ceremony, 22)}>{f.ceremony}</h2>
      </div>
      <div className="chm-foot">
        <div className="chm-couple" data-stack={both > 20 || undefined}>
          <h1 className="chm-names" style={both > 20 ? fit(f.first.length > f.second.length ? f.first : f.second, indic ? 9 : 12) : fit(`${f.first} & ${f.second}`, indic ? 12 : 14.5)}>
            <span>{f.first}</span>{f.second && <> <span><i>&amp;</i> {f.second}</span></>}
          </h1>
          {(f.firstParents || f.secondParents) && <div className="chm-parents">{f.firstParents && <p>{f.firstParents}</p>}{f.secondParents && <p>{f.secondParents}</p>}</div>}
        </div>
        {when && <p className="chm-when">{when.join(", ")}</p>}
        {(f.venue || f.address) && <div>{f.venue && <p className="chm-venue">{f.venue}</p>}{f.address && <p>{f.address}</p>}</div>}
        {f.message && <p className="chm-message">{f.message}</p>}
      </div>
    </div>
  );
}
