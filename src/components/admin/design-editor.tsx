"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { fontAlsoScripts, fontLabels, fontScripts } from "@/templates/engine/fonts-meta";
import { fontKeys, themeKeys, variantKeys, type FontKey, type KnownThemeKey, type Palette, type SectionKey, type TemplateConfig, type ThemeKey, type VariantKey } from "@/templates/engine/types";
import type { BabycardKey } from "@/templates/sections/babycard/keys";
import { babycardMeta } from "@/templates/sections/babycard/themes";
import type { BirthcardKey } from "@/templates/sections/birthcard/keys";
import { birthcardMeta } from "@/templates/sections/birthcard/themes";
import type { BizcardKey } from "@/templates/sections/bizcard/keys";
import { bizcardMeta } from "@/templates/sections/bizcard/themes";
import type { EcardKey } from "@/templates/sections/ecard/keys";
import { ecardMeta } from "@/templates/sections/ecard/themes";
import { Badge, Button, labelClass, selectClass } from "./ui";
import { Tip } from "./overlays";
import { cn } from "@/lib/utils";

/*
 * Design token and section controls. Shared by the project Design Studio (each group in its own card)
 * and the Template editor (TokenSectionEditor, all groups stacked). Controls only: the config shape,
 * values and option keys are unchanged.
 */

const themeNames: Record<VariantKey | EcardKey | BabycardKey | BizcardKey | BirthcardKey, string> = { ...Object.fromEntries(Object.entries(birthcardMeta).map(([k, m]) => [k, m.name])) as Record<BirthcardKey, string>, birthcard: "Birth announcement eCard", ...Object.fromEntries(Object.entries(bizcardMeta).map(([k, m]) => [k, m.name])) as Record<BizcardKey, string>, bizcard: "Grand opening eCard", ...Object.fromEntries(Object.entries(babycardMeta).map(([k, m]) => [k, m.name])) as Record<BabycardKey, string>, babycard: "Baby shower eCard", ...Object.fromEntries(Object.entries(ecardMeta).map(([k, m]) => [k, m.name])) as Record<EcardKey, string>, ecard: "Engagement eCard", rajwada: "Rajwada", kesariya: "Kesariya", gulbahar: "Gulbahar", shwet: "Shwet", noor: "Noor", toran: "Toran", patola: "Patola", emerald: "Emerald Mahal", midnight: "Midnight Royale", ivory: "Ivory Dynasty", velvet: "Velvet Maharaja", rose: "Rose Garden", orchid: "Orchid Elegance", peony: "Blush Bloom", glasshouse: "Garden Romance", lavender: "Lavender Dreams", minimal: "The Minimal Edit", terra: "Terra Modern", mono: "Monochrome Love", sage: "Sage & Silk", andaaz: "Andaaz", bellissimo: "Bellissimo", cathedral: "Cathedral", dakshin: "Dakshin", vrindavan: "Vrindavan", kesar: "Kesar", palace: "Royal Palace", filmy: "Filmy Forever", safedrann: "Safed Rann · White Desert of Kutch", sheeshmahal: "Sheesh Mahal · Palace of Mirrors", velvetbox: "The Velvet Box", ayodhya: "Ayodhya · Siya Ram", jannatbagh: "Jannat Bagh", haveli: "Haveli Gramophone", times: "The Shaadi Times", garba: "Garba Nights", meenakari: "Meenakari", aaras: "Aaras", gharcholu: "Gharcholu", saptapadi: "Saptapadi", mandvo: "Mandvo", kankavati: "Kankavati", varghodo: "Varghodo", mameru: "Mameru", mehndi: "Mehndi", rangoli: "Rangoli", patang: "Patang", gaja: "Gaja", mogra: "Mogra", agni: "Agni", pithi: "Pithi", mor: "Mor", diva: "Diva", kamal: "Kamal", abhla: "Abhla" };
const sectionNames: Record<SectionKey, string> = {
  hero: "Hero", welcome: "Welcome message", couple: "Bride & groom", story: "Couple story", countdown: "Countdown", timeline: "Event timeline",
  venue: "Venue & map", gallery: "Gallery", family: "Families", invitation: "Invitation & blessing", rsvp: "RSVP", contact: "Contacts", footer: "Footer",
  rituals: "Rituals explained", dresscode: "Dress code & colours", travel: "Travel & stay",
};
const paletteLabels: Record<keyof Palette, string> = { bg: "Background", surface: "Cards", text: "Text", muted: "Secondary text", accent: "Accent", accent2: "Second accent", line: "Lines" };

type IntroKey = TemplateConfig["motion"]["intro"];
/** Opening animations, grouped for the picker. Keys and labels are the same as before; only the grouping is new. */
const introGeneral: Partial<Record<IntroKey, string>> = { none: "None", title: "Title card", curtain: "Curtain", envelope: "Envelope", doors: "Palace doors", seal: "Wax seal", invite: "Invite + wax seal" };
const introDesign: Partial<Record<IntroKey, string>> = {
  celestial: "Celestial (midnight)", card: "Folding card (ivory)", velvetbox: "Velvet box", roseenvelope: "Rose envelope", orchidenvelope: "Orchid envelope", bloom: "Blooming peony (3D)",
  glassdoors: "Glasshouse doors", nightfall: "Lavender nightfall", typeset: "Typographic reveal (minimal)", sunarch: "Sunlit arch (terra)", weddingfilm: "Wedding film (monochrome)",
  silkribbon: "Silk ribbon (sage)", waxenvelope: "Wax-sealed envelope (bellissimo)", noirenvelope: "Black envelope, gold seal (cathedral)", maroonenvelope: "Maroon envelope (dakshin)",
  pichwaienvelope: "Pichwai envelope (vrindavan)", sageenvelope: "Sage rose envelope (kesar)", palacedoors: "Palace doors with monogram (royal palace)", dandiya: "Dandiya strike game (garba nights)",
  newsflash: "Spinning newspaper (shaadi times)", needledrop: "Drop the needle (haveli gramophone)", wheelturn: "Turn the fountain wheel (jannat bagh)", aartithali: "Circle the aarti thali (ayodhya)",
  unboxing: "Untie the ribbon, lift the lid (the velvet box)", candlehold: "Press and hold the candle (sheesh mahal)", moonrise: "Raise the moon, open the bhunga's door (safed rann)",
  filmleader: "Film leader countdown, curtains part (filmy forever)", pearlveil: "Pearl veil, the lamp lights (meenakari)", templedoors: "Temple doors of light (aaras)", silkties: "Tied silk pulled open (gharcholu)", sevensteps: "Sacred fire and seven steps (saptapadi)", leafmandvo: "Leaf mandvo goes up (mandvo)", threadopen: "Red thread unties and the letter opens (kankavati)", gateopen: "Gates open and the procession arrives (varghodo)", trunkopen: "The gift trunk unlatches and opens (mameru)", hennadraw: "Henna draws itself round the names (mehndi)", powderdraw: "Coloured powder draws a rangoli ring by ring (rangoli)", kitelift: "Kites lift the names into the sky (patang)", elephantgarland: "Two elephants raise a garland arch (gaja)", jasmineparting: "Jasmine strings parting to the moon (mogra)", sacredfire: "Havan fire and seven sparks (agni)", pithishower: "Marigold and haldi shower from the bowl (pithi)", featherfan: "Folded feathers spread into a peacock's tail (mor)", lampslight: "Lamps light round the names (diva)", lotusbloom: "Lotus bud blooms on still water (kamal)", mirrorcurtain: "Mirror curtains part, the mirrors glint (abhla)", arch: "Mughal arch (emerald)", loom: "Loom (woven)",
};

type EditorProps = { value: TemplateConfig; onChange: (v: TemplateConfig) => void };
const setter = ({ value, onChange }: EditorProps) => <K extends keyof TemplateConfig>(k: K, v: TemplateConfig[K]) => onChange({ ...value, [k]: v });

export function ThemeSelect({ value, onChange, allowEmpty, label, id, keys = themeKeys }: { value: KnownThemeKey | undefined; onChange: (v: ThemeKey | undefined) => void; allowEmpty?: string; label: string; id: string; keys?: readonly KnownThemeKey[] }) {
  return (
    <label htmlFor={id} className="block">
      <span className={labelClass}>{label}</span>
      <select id={id} value={value ?? ""} onChange={(e) => onChange((e.target.value || undefined) as ThemeKey | undefined)} className={cn(selectClass, "mt-1.5")}>
        {allowEmpty && <option value="">{allowEmpty}</option>}
        {keys.map((k) => (
          <option key={k} value={k}>
            {(themeNames as Partial<Record<KnownThemeKey, string>>)[k] ?? k}
          </option>
        ))}
      </select>
    </label>
  );
}

function Select({ label, value, options, onChange, groups }: { label: string; value: string; options?: Record<string, string>; groups?: { label: string; options: Record<string, string> }[]; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={cn(selectClass, "mt-1.5")}>
        {options &&
          Object.entries(options).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        {groups?.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {Object.entries(g.options).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

/** Colour tokens: a swatch that opens the colour picker, the token name and its hex value. */
export function ColoursEditor(props: EditorProps) {
  const set = setter(props);
  const { value } = props;
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 2xl:grid-cols-4">
      {(Object.keys(paletteLabels) as (keyof Palette)[]).map((k) => (
        <label key={k} className="group flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface p-2 pr-3 transition-colors hover:border-line-strong has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <input
            type="color"
            value={value.palette[k]}
            onChange={(e) => set("palette", { ...value.palette, [k]: e.target.value })}
            className="size-9 shrink-0 cursor-pointer appearance-none rounded-md border border-line-strong bg-transparent p-0 [&::-moz-color-swatch]:rounded-[5px] [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-[5px] [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
            aria-label={paletteLabels[k]}
          />
          <span className="min-w-0">
            <span className="block truncate text-[0.82rem] font-medium">{paletteLabels[k]}</span>
            <span className="block font-mono text-xs text-fg-subtle uppercase">{value.palette[k]}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

export function TypographyEditor(props: EditorProps) {
  const set = setter(props);
  const { value } = props;
  const fontSelect = (k: "display" | "body" | "script" | "gu" | "hi", script: "latin" | "gu" | "hi", label: string) => (
    <label className="block" key={k}>
      <span className={labelClass}>{label}</span>
      <select value={value.typography[k]} onChange={(e) => set("typography", { ...value.typography, [k]: e.target.value as FontKey })} className={cn(selectClass, "mt-1.5")}>
        {fontKeys
          .filter((f) => fontScripts[f] === script || fontAlsoScripts[f]?.includes(script))
          .map((f) => (
            <option key={f} value={f}>
              {fontLabels[f]}
            </option>
          ))}
      </select>
    </label>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fontSelect("display", "latin", "Headings")}
        {fontSelect("body", "latin", "Body")}
        {fontSelect("script", "latin", "Script / names")}
        {fontSelect("gu", "gu", "Gujarati")}
        {fontSelect("hi", "hi", "Hindi / Sanskrit")}
        <label className="block">
          <span className="flex items-center justify-between">
            <span className={labelClass}>Heading size</span>
            <output className="text-xs font-medium text-fg-muted tabular-nums">{value.typography.scale.toFixed(2)}×</output>
          </span>
          <input
            type="range"
            min={0.8}
            max={1.3}
            step={0.05}
            value={value.typography.scale}
            onChange={(e) => set("typography", { ...value.typography, scale: Number(e.target.value) })}
            className="mt-3.5 w-full accent-primary"
            aria-valuetext={`${value.typography.scale.toFixed(2)} times`}
          />
        </label>
      </div>
      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-fg-muted">
        <input type="checkbox" checked={value.typography.labelCase === "upper"} onChange={(e) => set("typography", { ...value.typography, labelCase: e.target.checked ? "upper" : "normal" })} className="size-4 accent-primary" />
        Uppercase small labels (English only)
      </label>
    </div>
  );
}

export function StyleEditor(props: EditorProps) {
  const set = setter(props);
  const { value } = props;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Select label="Layout" value={value.layout ?? "scroll"} options={{ scroll: "Scrolling page", storybook: "Storybook (turn pages)" }} onChange={(v) => set("layout", v as TemplateConfig["layout"])} />
      <Select label="Header menu" value={value.nav ? "on" : "off"} options={{ off: "No header", on: "Sticky header with menu" }} onChange={(v) => set("nav", v === "on")} />
      <Select label="Corners" value={value.radius} options={{ none: "Sharp", soft: "Soft", round: "Round" }} onChange={(v) => set("radius", v as TemplateConfig["radius"])} />
      {value.look !== undefined && <Select label="Look" value={value.look} options={{ royal: "Royal", minimal: "Minimal", romantic: "Romantic", destination: "Destination" }} onChange={(v) => set("look", v as TemplateConfig["look"])} />}
      <Select label="Pattern" value={value.background.pattern} options={{ none: "None", dots: "Dots", bandhani: "Bandhani", jaali: "Jaali", grain: "Film grain", petals: "Petals" }} onChange={(v) => set("background", { ...value.background, pattern: v as TemplateConfig["background"]["pattern"] })} />
      <Select label="Frame" value={value.background.frame} options={{ none: "None", arch: "Arch", border: "Border", double: "Double border" }} onChange={(v) => set("background", { ...value.background, frame: v as TemplateConfig["background"]["frame"] })} />
      <Select label="Motion" value={value.motion.preset} options={{ none: "None", gentle: "Gentle", royal: "Royal", cinematic: "Cinematic", petals: "Petals", weave: "Weave (thread wipe)" }} onChange={(v) => set("motion", { ...value.motion, preset: v as TemplateConfig["motion"]["preset"] })} />
      <Select
        label="Opening animation"
        value={value.motion.intro}
        groups={[
          { label: "General", options: introGeneral as Record<string, string> },
          { label: "From a design", options: introDesign as Record<string, string> },
        ]}
        onChange={(v) => set("motion", { ...value.motion, intro: v as IntroKey })}
      />
    </div>
  );
}

/** Section order, visibility and which design each section uses. */
export function SectionsEditor(props: EditorProps) {
  const set = setter(props);
  const { value } = props;
  const move = (i: number, d: -1 | 1) => {
    const next = [...value.sections];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    set("sections", next);
  };
  const shown = value.sections.filter((s) => s.enabled).length;
  return (
    <div>
      <p className="mb-3 text-xs text-fg-subtle">
        {shown} of {value.sections.length} sections shown. Order, visibility and the design each section uses.
      </p>
      <ol className="divide-y divide-line overflow-hidden rounded-lg border border-line">
        {value.sections.map((s, i) => (
          <li key={s.key} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 transition-colors sm:flex-nowrap", !s.enabled && "bg-surface-2")}>
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
              <input type="checkbox" checked={s.enabled} onChange={(e) => set("sections", value.sections.map((x) => (x.key === s.key ? { ...x, enabled: e.target.checked } : x)))} className="size-4 shrink-0 accent-primary" aria-label={`Show ${sectionNames[s.key]}`} />
              <span className="w-5 shrink-0 text-right text-xs text-fg-subtle tabular-nums" aria-hidden>
                {i + 1}
              </span>
              <span className={cn("truncate text-sm", s.enabled ? "font-medium" : "text-fg-subtle")}>{sectionNames[s.key]}</span>
              {!s.enabled && <Badge tone="muted">Hidden</Badge>}
            </label>
            <div className="flex w-full items-center gap-1 sm:w-auto">
              <select
                value={s.variant}
                onChange={(e) => set("sections", value.sections.map((x) => (x.key === s.key ? { ...x, variant: e.target.value as VariantKey } : x)))}
                className={cn(selectClass, "h-8 flex-1 text-[0.82rem] sm:w-48 sm:flex-none")}
                aria-label={`${sectionNames[s.key]} design`}
              >
                {variantKeys.map((k) => (
                  <option key={k} value={k}>
                    {themeNames[k]}
                  </option>
                ))}
              </select>
              <Tip label="Move up">
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${sectionNames[s.key]} up`}>
                  <ArrowUp />
                </Button>
              </Tip>
              <Tip label="Move down">
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => move(i, 1)} disabled={i === value.sections.length - 1} aria-label={`Move ${sectionNames[s.key]} down`}>
                  <ArrowDown />
                </Button>
              </Tip>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** All groups stacked: used by the Template editor. */
export function TokenSectionEditor(props: EditorProps) {
  const group = (title: string, children: React.ReactNode) => (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-[0.9rem] font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
  return (
    <div className="space-y-8">
      {group("Colours", <ColoursEditor {...props} />)}
      {group("Typography", <TypographyEditor {...props} />)}
      {group("Style", <StyleEditor {...props} />)}
      {group("Sections", <SectionsEditor {...props} />)}
    </div>
  );
}
