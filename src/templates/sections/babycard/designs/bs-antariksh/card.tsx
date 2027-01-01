/* eslint-disable @next/next/no-img-element -- card art is placed by cqw, not by a layout size */
import type { CSSProperties } from "react";
import type { CardDesignProps } from "../../card";
import { fit } from "../../fields";

const size = (text: string, room: number) => fit(text, room) as CSSProperties;

/** Night sky: star figures above, a capsule over the moon below, the words flush left between them like a flight plan. */
export function Card({ f, s }: CardDesignProps) {
  const long = f.first.length + f.second.length > 28;
  return (
    <div className="ant" data-long={long ? "" : undefined}>
      <img className="ant-art" src="/templates/babycard/bs-antariksh/space.webp" width={1080} height={2160} alt="" loading="eager" />
      <div className="ant-text">
        {f.blessing && <p className="ant-blessing">{f.blessing}</p>}
        <div>
          <p className="ant-open">{s.littleOne}</p>
          <p className="ant-name" style={size(f.first, long ? 15 : 9)}>{f.first}</p>
          {f.second && <p className="ant-name ant-two" style={size(f.second, long ? 15 : 9)}><span className="ant-and">&amp;</span>{f.second}</p>}
        </div>
        <p className="ant-ceremony" style={size(f.ceremony, 20)}>{f.ceremony}</p>
        {(f.date || f.venue || f.address) && (
          <div className="ant-plan">
            {f.date && (
              <div className="ant-when">
                <p className="ant-day">{f.date.day}</p>
                <p>{f.date.month} {f.date.year}</p>
                <p>{f.date.weekday}{f.time && <>, {f.time}</>}</p>
              </div>
            )}
            {(f.venue || f.address) && (
              <div className="ant-where">
                {f.venue && <p className="ant-venue" style={size(f.venue, 16)}>{f.venue}</p>}
                {f.address && <p>{f.address}</p>}
                {f.hosts && <p className="ant-hosts">{s.hosts} {f.hosts}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
