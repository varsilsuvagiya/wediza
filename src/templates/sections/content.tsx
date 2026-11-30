import { tr } from "../engine/style";
import { GaneshMark, Heading, Ornament, PersonPhoto, Shell, type SectionProps } from "./shared";
import { cn } from "@/lib/utils";

type Layout = "ornate" | "soft" | "editorial" | "film";
const layoutOf = (v: SectionProps["variant"]): Layout =>
  ({ rajwada: "ornate", kesariya: "ornate", gulbahar: "soft", shwet: "editorial", noor: "film" })[v] as Layout;

export function Welcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  const l = layoutOf(p.variant);
  if (l === "editorial")
    return (
      <Shell id="welcome">
        <div className="grid gap-8 sm:grid-cols-[1fr_2fr]">
          <p className="w-label">{p.t.welcome}</p>
          <p className="w-display text-[calc(clamp(1.6rem,4vw,2.4rem)*var(--w-scale))] leading-snug">{text}</p>
        </div>
      </Shell>
    );
  return (
    <Shell id="welcome" narrow className="text-center">
      <Ornament kind={l === "soft" ? "leaf" : l === "film" ? "line" : "lotus"} />
      <p className={cn("mt-8 text-[calc(1.5rem*var(--w-scale))] leading-relaxed", l === "film" ? "w-display italic" : "w-display")}>{text}</p>
    </Shell>
  );
}

export function Story(p: SectionProps) {
  const text = tr(p.data.story, p.locale);
  if (!text) return null;
  const l = layoutOf(p.variant);
  if (l === "film")
    return (
      <Shell id="story" narrow className="text-center">
        <p className="w-label">{p.t.ourStory}</p>
        <p className="w-display mt-8 text-[calc(1.9rem*var(--w-scale))] leading-snug italic">“{text}”</p>
      </Shell>
    );
  if (l === "editorial")
    return (
      <Shell id="story">
        <div className="grid gap-8 border-t border-[var(--w-text)] pt-8 sm:grid-cols-[1fr_2fr]">
          <h2 className="w-display w-h3">{p.t.ourStory}</h2>
          <p className="text-lg leading-relaxed">{text}</p>
        </div>
      </Shell>
    );
  return (
    <Shell id="story" narrow className="text-center">
      <Heading label={p.t.ourStory} title={`${tr(p.data.groom.name, p.locale)} ${p.t.and} ${tr(p.data.bride.name, p.locale)}`} />
      <p className="w-muted mt-8 text-lg leading-relaxed">{text}</p>
    </Shell>
  );
}

export function Invitation(p: SectionProps) {
  const text = tr(p.data.invitation, p.locale);
  if (!text && !p.data.blessing) return null;
  const l = layoutOf(p.variant);
  return (
    <Shell id="invitation" narrow className="text-center">
      {l === "ornate" && <GaneshMark className="mx-auto size-12" />}
      {p.data.blessing && (
        <p lang="sa" className="w-display mt-6 text-lg leading-loose whitespace-pre-line text-[var(--w-accent)]">
          {p.data.blessing}
        </p>
      )}
      {p.data.blessing && text && <Ornament kind="diamond" className="my-8" />}
      {text && <p className={cn("leading-relaxed", l === "editorial" ? "text-left text-lg" : "w-display text-[calc(1.35rem*var(--w-scale))]")}>{text}</p>}
    </Shell>
  );
}

export function Couple(p: SectionProps) {
  const l = layoutOf(p.variant);
  const people = [
    { role: p.t.groom, of: p.t.sonOf, person: p.data.groom },
    { role: p.t.bride, of: p.t.daughterOf, person: p.data.bride },
  ];

  if (l === "editorial")
    return (
      <Shell id="couple">
        <div className="grid gap-px border border-[var(--w-line)] bg-[var(--w-line)] sm:grid-cols-2">
          {people.map(({ role, of, person }) => (
            <div key={role} className="bg-[var(--w-bg)] p-8">
              <PersonPhoto src={person.photo} name={tr(person.name, p.locale)} className="aspect-[4/5] w-full" />
              <p className="w-label mt-6">{role}</p>
              <h3 className="w-display w-h3 mt-2">{tr(person.name, p.locale)}</h3>
              {person.parents && <p className="w-muted mt-2 text-sm">{of} {tr(person.parents, p.locale)}</p>}
              {person.bio && <p className="mt-3 text-sm leading-relaxed">{tr(person.bio, p.locale)}</p>}
            </div>
          ))}
        </div>
      </Shell>
    );

  return (
    <Shell id="couple">
      <div className="grid items-start gap-14 sm:grid-cols-2">
        {people.map(({ role, of, person }) => (
          <div key={role} className="text-center">
            <PersonPhoto
              src={person.photo}
              name={tr(person.name, p.locale)}
              className={cn("mx-auto size-48", l === "ornate" ? "rounded-t-full border border-[var(--w-accent)] p-1" : l === "film" ? "aspect-[3/4] h-auto w-56 grayscale-[30%]" : "rounded-full")}
            />
            <p className="w-label mt-6">{role}</p>
            <h3 className={cn("mt-2", l === "soft" ? "w-script text-5xl" : "w-display w-h3")}>{tr(person.name, p.locale)}</h3>
            {person.parents && (
              <p className="w-muted mx-auto mt-3 max-w-xs text-sm">
                {of} {tr(person.parents, p.locale)}
              </p>
            )}
            {person.bio && <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed">{tr(person.bio, p.locale)}</p>}
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function Family(p: SectionProps) {
  if (p.data.families.length === 0) return null;
  const l = layoutOf(p.variant);
  return (
    <Shell id="family" className={l === "ornate" ? "text-center" : undefined}>
      <Heading label={p.t.family} title={p.t.withFamilies} align={l === "editorial" ? "left" : "center"} />
      <div className={cn("mt-12 grid gap-10", p.data.families.length > 1 && "sm:grid-cols-2")}>
        {p.data.families.map((f, i) => (
          <div key={i} className={cn(l === "ornate" ? "w-surface w-radius border border-[var(--w-line)] p-8" : "border-t border-[var(--w-line)] pt-6")}>
            <h3 className="w-display text-2xl text-[var(--w-accent)]">{tr(f.title, p.locale)}</h3>
            <ul className="mt-4 space-y-1.5">
              {f.members.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Shell>
  );
}
