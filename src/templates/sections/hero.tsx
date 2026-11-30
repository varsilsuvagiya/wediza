import { longDate, safeUrl, tr } from "../engine/style";
import { GaneshMark, Monogram, Ornament, type SectionProps } from "./shared";

/** Five genuinely different openings, one per house design. */
export function Hero(props: SectionProps) {
  const V = { rajwada: Royal, kesariya: Traditional, gulbahar: Floral, shwet: Editorial, noor: Cinematic }[props.variant];
  return <V {...props} />;
}

function names(p: SectionProps) {
  return { groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) };
}

function Royal(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <header id="hero" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 py-16 text-center">
      <svg viewBox="0 0 200 300" preserveAspectRatio="none" className="absolute inset-x-[6%] top-[4%] h-[92%] w-[88%] text-[var(--w-accent)] sm:inset-x-[22%] sm:w-[56%]" fill="none" aria-hidden>
        <path d="M6 300V118C6 58 58 14 100 4c42 10 94 54 94 114v182" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M18 300V122C18 70 62 30 100 18c38 12 82 52 82 104v178" stroke="currentColor" strokeWidth="0.5" vectorEffect="non-scaling-stroke" opacity="0.6" />
      </svg>
      <div className="relative max-w-md">
        <p className="w-label">{p.t.saveTheDate}</p>
        <Ornament className="mt-6" />
        <h1 className="mt-8">
          <span className="w-script block text-[calc(4.2rem*var(--w-scale))] leading-none text-[var(--w-accent)]">{groom}</span>
          <span className="w-display my-3 block text-lg w-track opacity-70">{p.t.weds}</span>
          <span className="w-script block text-[calc(4.2rem*var(--w-scale))] leading-none text-[var(--w-accent)]">{bride}</span>
        </h1>
        <Ornament kind="diamond" className="mt-10" />
        <p className="w-display mt-6 text-xl">{longDate(p.data.date, p.locale)}</p>
        <p className="w-muted mt-1 text-sm">{tr(p.data.city, p.locale)}</p>
      </div>
    </header>
  );
}

function Traditional(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <header id="hero" className="relative px-4 pt-10 pb-6">
      <div className="mx-auto max-w-xl border-2 border-[var(--w-accent2)] p-2">
        <div className="w-surface border border-[var(--w-accent)] px-6 py-14 text-center">
          <GaneshMark className="mx-auto" />
          <p lang="gu" className="mt-4 text-sm text-[var(--w-accent)]">॥ શ્રી ગણેશાય નમઃ ॥</p>
          <p className="w-muted mt-10 text-sm">{p.t.invite}</p>
          <h1 className="w-display mt-8 text-[calc(3rem*var(--w-scale))] leading-tight text-[var(--w-text)]">
            {groom}
            <span className="w-script mx-auto my-2 block text-2xl text-[var(--w-accent)]">{p.t.weds}</span>
            {bride}
          </h1>
          <div className="mx-auto mt-10 flex max-w-xs items-center gap-3 text-[var(--w-accent2)]">
            <span className="h-px flex-1 bg-current opacity-50" />
            <span className="w-display text-lg">{longDate(p.data.date, p.locale)}</span>
            <span className="h-px flex-1 bg-current opacity-50" />
          </div>
          <p className="w-muted mt-2 text-sm">{tr(p.data.city, p.locale)}</p>
        </div>
      </div>
    </header>
  );
}

function Floral(p: SectionProps) {
  const { groom, bride } = names(p);
  return (
    <header id="hero" className="relative flex min-h-[92svh] items-center justify-center overflow-hidden px-6 text-center">
      <div className="absolute -top-24 -left-24 size-80 rounded-full bg-[var(--w-accent)] opacity-20 blur-3xl" aria-hidden />
      <div className="absolute -right-28 bottom-0 size-96 rounded-full bg-[var(--w-accent2)] opacity-20 blur-3xl" aria-hidden />
      <svg viewBox="0 0 160 160" className="absolute top-6 right-2 w-40 text-[var(--w-accent2)] sm:right-[12%] sm:w-56" aria-hidden>
        <path d="M150 10C110 25 80 60 65 110" fill="none" stroke="currentColor" strokeWidth="1" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} cx={138 - i * 13} cy={18 + i * 15} rx="11" ry="4.5" transform={`rotate(${-38 + i * 9} ${138 - i * 13} ${18 + i * 15})`} fill="currentColor" opacity="0.5" />
        ))}
        <circle cx="66" cy="108" r="12" fill="var(--w-accent)" opacity="0.7" />
        <circle cx="66" cy="108" r="5" fill="var(--w-accent)" />
      </svg>
      <div className="relative">
        <p className="w-label">{p.t.withFamilies}</p>
        <h1 className="mt-10">
          <span className="w-script block text-[calc(5rem*var(--w-scale))] leading-[0.95]">{groom}</span>
          <span className="w-display block py-2 text-2xl italic text-[var(--w-accent)]">{p.t.and}</span>
          <span className="w-script block text-[calc(5rem*var(--w-scale))] leading-[0.95]">{bride}</span>
        </h1>
        <Ornament kind="leaf" className="mt-10" />
        <p className="w-display mt-5 text-xl">{longDate(p.data.date, p.locale)}</p>
        <p className="w-muted text-sm">{tr(p.data.city, p.locale)}</p>
      </div>
    </header>
  );
}

function Editorial(p: SectionProps) {
  const { groom, bride } = names(p);
  const [y, m, d] = (p.data.date ?? "").split("-");
  return (
    <header id="hero" className="relative flex min-h-[100svh] flex-col px-6 py-8 sm:px-12">
      <div className="flex justify-between text-xs">
        <span>{tr(p.data.city, p.locale)}</span>
        <span>{y}</span>
      </div>
      <div className="mt-[14vh] h-px bg-[var(--w-text)]" />
      {d && (
        <p className="w-display mt-4 text-[calc(clamp(6rem,26vw,15rem)*var(--w-scale))] leading-[0.8] tracking-tight" aria-hidden>
          {d}
          <span className="text-[var(--w-accent)]">.</span>
          {m}
        </p>
      )}
      <div className="mt-auto grid gap-6 pt-12 sm:grid-cols-2 sm:items-end">
        <h1 className="text-[calc(clamp(2rem,6vw,3.4rem)*var(--w-scale))] leading-[1.05] font-medium">
          {groom}
          <br />
          <span className="w-muted">
            {p.t.and} {bride}
          </span>
        </h1>
        <p className="w-muted text-sm sm:text-right">{longDate(p.data.date, p.locale)}</p>
      </div>
    </header>
  );
}

function Cinematic(p: SectionProps) {
  const { groom, bride } = names(p);
  const img = safeUrl(p.data.heroImage);
  return (
    <header id="hero" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-black text-center">
      <div className="h-[9vh] bg-black" />
      <div className="relative flex-1">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element -- storage URL, optimised at upload
          <img src={img} alt="" className="absolute inset-0 size-full object-cover opacity-70" />
        ) : (
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, color-mix(in oklab, var(--w-accent) 35%, transparent), transparent 60%), linear-gradient(180deg, color-mix(in oklab, var(--w-accent) 18%, #000) 0%, var(--w-bg) 100%)" }} aria-hidden />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--w-bg)] via-transparent to-transparent" aria-hidden />
        {!img && <Monogram a={groom} b={bride} className="absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 text-3xl" />}
      </div>
      <div className="relative bg-[var(--w-bg)] px-6 pt-8 pb-[9vh]">
        <p className="w-label">{p.t.saveTheDate}</p>
        <h1 className="w-display w-h1 mt-4">
          {groom} <span className="text-[var(--w-accent)]">{p.t.and}</span> {bride}
        </h1>
        <p className="w-muted mt-4 text-sm">
          {longDate(p.data.date, p.locale)} · {tr(p.data.city, p.locale)}
        </p>
      </div>
    </header>
  );
}
