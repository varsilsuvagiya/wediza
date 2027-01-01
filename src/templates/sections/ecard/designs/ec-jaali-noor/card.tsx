import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const ART = "/templates/ecard/ec-jaali-noor/plate.webp";

/** A teal night seen through a pierced brass jaali; the lattice thins out to the plaster panel that holds the text. */
export function JaaliNoorCard({ f, s, locale }: CardDesignProps) {
  const photo = f.photos[0];
  const length = [f.hosts, f.firstParents, f.secondParents, f.message, f.venue, f.address].join("").length;
  const room = length > 330 ? "tight" : length < 60 ? "open" : "normal";
  const name = (text: string, parents: string) => (
    <div className="jn-person">
      <p className="jn-name" style={fit(text, locale === "en" ? 9 : 7)}>{text}</p>
      {parents && <p className="jn-parents">{parents}</p>}
    </div>
  );

  return (
    <div className="jn" data-room={room} data-script={locale}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="jn-plate" src={ART} alt="" width={1080} height={2160} loading="eager" fetchPriority="high" />
      <div className="jn-window">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" width={540} height={540} loading="eager" />
        ) : (
          <p className="jn-initials" aria-hidden="true">
            <span>{f.initials[0]}</span>
            <i />
            <span>{f.initials[1]}</span>
          </p>
        )}
      </div>

      <div className="jn-text">
        <header>
          {f.blessing && <p className="jn-blessing">{f.blessing}</p>}
          {f.hosts && <p className="jn-hosts">{f.hosts}</p>}
          <p className="jn-invite">{f.hosts ? s.inviteLine : s.togetherInvite}</p>
          <p className="jn-ceremony" style={fit(f.ceremony, 20)}>{f.ceremony}</p>
        </header>

        <div className="jn-couple">
          {name(f.first, f.firstParents)}
          <p className="jn-and"><span>&amp;</span></p>
          {name(f.second, f.secondParents)}
        </div>

        {f.message && <p className="jn-message">{f.message}</p>}

        {f.date && (
          <div className="jn-date">
            <p><span>{f.date.weekday}</span>{f.time && <span>{f.time}</span>}</p>
            <p className="jn-day">{f.date.day}</p>
            <p><span>{f.date.month}</span><span>{f.date.year}</span></p>
          </div>
        )}

        {(f.venue || f.address) && (
          <address className="jn-place">
            {f.venue && <p className="jn-venue">{f.venue}</p>}
            {f.address && <p className="jn-address">{f.address}</p>}
          </address>
        )}
      </div>
    </div>
  );
}
