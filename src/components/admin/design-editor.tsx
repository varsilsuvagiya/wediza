"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { fontAlsoScripts, fontLabels, fontScripts } from "@/templates/engine/fonts-meta";
import { fontKeys, themeKeys, variantKeys, type FontKey, type Palette, type SectionKey, type TemplateConfig, type ThemeKey, type VariantKey } from "@/templates/engine/types";
import { inputClass } from "./ui";
import { cn } from "@/lib/utils";

const themeNames: Record<ThemeKey, string> = { rajwada: "Rajwada", kesariya: "Kesariya", gulbahar: "Gulbahar", shwet: "Shwet", noor: "Noor", mahal: "Mahal", toran: "Toran", patola: "Patola", emerald: "Emerald Mahal", midnight: "Midnight Royale", ivory: "Ivory Dynasty", velvet: "Velvet Maharaja", rose: "Rose Garden", orchid: "Orchid Elegance", peony: "Blush Bloom", glasshouse: "Garden Romance", lavender: "Lavender Dreams", minimal: "The Minimal Edit", terra: "Terra Modern", mono: "Monochrome Love", sage: "Sage & Silk", andaaz: "Andaaz", bellissimo: "Bellissimo", cathedral: "Cathedral", dakshin: "Dakshin", vrindavan: "Vrindavan", kesar: "Kesar", palace: "Royal Palace", filmy: "Filmy Forever", safedrann: "Safed Rann · White Desert of Kutch", sheeshmahal: "Sheesh Mahal · Palace of Mirrors", velvetbox: "The Velvet Box", ayodhya: "Ayodhya · Siya Ram", jannatbagh: "Jannat Bagh", haveli: "Haveli Gramophone", times: "The Shaadi Times", garba: "Garba Nights" };
const sectionNames: Record<SectionKey, string> = {
  hero: "Hero", welcome: "Welcome message", couple: "Bride & groom", story: "Couple story", countdown: "Countdown", timeline: "Event timeline",
  venue: "Venue & map", gallery: "Gallery", family: "Families", invitation: "Invitation & blessing", rsvp: "RSVP", contact: "Contacts", footer: "Footer",
  rituals: "Rituals explained", dresscode: "Dress code & colours", travel: "Travel & stay",
};
const paletteLabels: Record<keyof Palette, string> = { bg: "Background", surface: "Cards", text: "Text", muted: "Secondary text", accent: "Accent", accent2: "Second accent", line: "Lines" };

export function ThemeSelect({ value, onChange, allowEmpty, label, id }: { value: ThemeKey | undefined; onChange: (v: ThemeKey | undefined) => void; allowEmpty?: string; label: string; id: string }) {
  return (
    <label htmlFor={id} className="block text-sm">
      <span className="font-medium">{label}</span>
      <select id={id} value={value ?? ""} onChange={(e) => onChange((e.target.value || undefined) as ThemeKey | undefined)} className={cn(inputClass, "mt-1.5")}>
        {allowEmpty && <option value="">{allowEmpty}</option>}
        {themeKeys.map((k) => (
          <option key={k} value={k}>
            {themeNames[k]}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Edits tokens and sections of a full TemplateConfig. Used for templates and per-project designs. */
export function TokenSectionEditor({ value, onChange }: { value: TemplateConfig; onChange: (v: TemplateConfig) => void }) {
  const set = <K extends keyof TemplateConfig>(k: K, v: TemplateConfig[K]) => onChange({ ...value, [k]: v });

  const fontSelect = (k: "display" | "body" | "script" | "gu" | "hi", script: "latin" | "gu" | "hi", label: string) => (
    <label className="block text-sm" key={k}>
      <span className="text-black/60">{label}</span>
      <select value={value.typography[k]} onChange={(e) => set("typography", { ...value.typography, [k]: e.target.value as FontKey })} className={cn(inputClass, "mt-1")}>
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

  const move = (i: number, d: -1 | 1) => {
    const next = [...value.sections];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    set("sections", next);
  };

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-medium">Colours</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(Object.keys(paletteLabels) as (keyof Palette)[]).map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input type="color" value={value.palette[k]} onChange={(e) => set("palette", { ...value.palette, [k]: e.target.value })} className="h-9 w-10 cursor-pointer rounded border border-black/10 bg-white p-0.5" aria-label={paletteLabels[k]} />
              <span className="text-black/60">{paletteLabels[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">Typography</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {fontSelect("display", "latin", "Headings")}
          {fontSelect("body", "latin", "Body")}
          {fontSelect("script", "latin", "Script / names")}
          {fontSelect("gu", "gu", "Gujarati")}
          {fontSelect("hi", "hi", "Hindi / Sanskrit")}
          <label className="block text-sm">
            <span className="text-black/60">Heading size</span>
            <input type="range" min={0.8} max={1.3} step={0.05} value={value.typography.scale} onChange={(e) => set("typography", { ...value.typography, scale: Number(e.target.value) })} className="mt-3 w-full accent-kumkum" />
          </label>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm text-black/60">
          <input type="checkbox" checked={value.typography.labelCase === "upper"} onChange={(e) => set("typography", { ...value.typography, labelCase: e.target.checked ? "upper" : "normal" })} className="accent-kumkum" />
          Uppercase small labels (English only)
        </label>
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-4">
        <legend className="mb-2 text-sm font-medium">Style</legend>
        <Select label="Corners" value={value.radius} options={{ none: "Sharp", soft: "Soft", round: "Round" }} onChange={(v) => set("radius", v as TemplateConfig["radius"])} />
        <Select label="Pattern" value={value.background.pattern} options={{ none: "None", dots: "Dots", bandhani: "Bandhani", jaali: "Jaali", grain: "Film grain", petals: "Petals" }} onChange={(v) => set("background", { ...value.background, pattern: v as TemplateConfig["background"]["pattern"] })} />
        <Select label="Frame" value={value.background.frame} options={{ none: "None", arch: "Arch", border: "Border", double: "Double border" }} onChange={(v) => set("background", { ...value.background, frame: v as TemplateConfig["background"]["frame"] })} />
        <Select label="Motion" value={value.motion.preset} options={{ none: "None", gentle: "Gentle", royal: "Royal", cinematic: "Cinematic", petals: "Petals", weave: "Weave (thread wipe)" }} onChange={(v) => set("motion", { ...value.motion, preset: v as TemplateConfig["motion"]["preset"] })} />
        <Select label="Layout" value={value.layout ?? "scroll"} options={{ scroll: "Scrolling page", storybook: "Storybook (turn pages)" }} onChange={(v) => set("layout", v as TemplateConfig["layout"])} />
        <Select label="Header menu" value={value.nav ? "on" : "off"} options={{ off: "No header", on: "Sticky header with menu" }} onChange={(v) => set("nav", v === "on")} />
        {value.look !== undefined && <Select label="Look" value={value.look} options={{ royal: "Royal", minimal: "Minimal", romantic: "Romantic", destination: "Destination" }} onChange={(v) => set("look", v as TemplateConfig["look"])} />}
        <Select label="Opening animation" value={value.motion.intro} options={{ none: "None", celestial: "Celestial (midnight)", card: "Folding card (ivory)", velvetbox: "Velvet box", roseenvelope: "Rose envelope", orchidenvelope: "Orchid envelope", bloom: "Blooming peony (3D)", glassdoors: "Glasshouse doors", nightfall: "Lavender nightfall", typeset: "Typographic reveal (minimal)", sunarch: "Sunlit arch (terra)", weddingfilm: "Wedding film (monochrome)", silkribbon: "Silk ribbon (sage)", waxenvelope: "Wax-sealed envelope (bellissimo)", noirenvelope: "Black envelope, gold seal (cathedral)", maroonenvelope: "Maroon envelope (dakshin)", pichwaienvelope: "Pichwai envelope (vrindavan)", sageenvelope: "Sage rose envelope (kesar)", palacedoors: "Palace doors with monogram (royal palace)", dandiya: "Dandiya strike game (garba nights)", newsflash: "Spinning newspaper (shaadi times)", needledrop: "Drop the needle (haveli gramophone)", wheelturn: "Turn the fountain wheel (jannat bagh)", aartithali: "Circle the aarti thali (ayodhya)", unboxing: "Untie the ribbon, lift the lid (the velvet box)", candlehold: "Press and hold the candle (sheesh mahal)", moonrise: "Raise the moon, open the bhunga's door (safed rann)", filmleader: "Film leader countdown, curtains part (filmy forever)",arch: "Mughal arch (emerald)", loom: "Loom (woven)", invite: "Invite + wax seal", seal: "Wax seal", doors: "Palace doors", envelope: "Envelope", curtain: "Curtain", title: "Title card" }} onChange={(v) => set("motion", { ...value.motion, intro: v as TemplateConfig["motion"]["intro"] })} />
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">Sections</legend>
        <p className="text-xs text-black/45">Order, visibility, and which design each section uses.</p>
        <ol className="mt-2 divide-y divide-black/[0.05] rounded-lg border border-black/[0.06]">
          {value.sections.map((s, i) => (
            <li key={s.key} className="flex items-center gap-2 px-3 py-2">
              <input type="checkbox" checked={s.enabled} onChange={(e) => set("sections", value.sections.map((x) => (x.key === s.key ? { ...x, enabled: e.target.checked } : x)))} className="accent-kumkum" aria-label={`Show ${sectionNames[s.key]}`} />
              <span className={cn("flex-1 text-sm", !s.enabled && "text-black/35")}>{sectionNames[s.key]}</span>
              <select
                value={s.variant}
                onChange={(e) => set("sections", value.sections.map((x) => (x.key === s.key ? { ...x, variant: e.target.value as VariantKey } : x)))}
                className="h-8 rounded-md border border-black/10 bg-white px-2 text-xs"
                aria-label={`${sectionNames[s.key]} design`}
              >
                {variantKeys.map((k) => (
                  <option key={k} value={k}>
                    {themeNames[k]}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-7 place-items-center rounded text-black/45 hover:bg-black/[0.05] disabled:opacity-30" aria-label="Move up">
                <ArrowUp className="size-3.5" />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.sections.length - 1} className="grid size-7 place-items-center rounded text-black/45 hover:bg-black/[0.05] disabled:opacity-30" aria-label="Move down">
                <ArrowDown className="size-3.5" />
              </button>
            </li>
          ))}
        </ol>
      </fieldset>
    </div>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: Record<string, string>; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="text-black/60">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "mt-1")}>
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
