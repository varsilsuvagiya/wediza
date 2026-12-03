import type { SiteStrings } from "../../engine/strings";

/** The dark band under the paper; it leaves room for the dock. Drawn outside the page sheet, after it. */
export function TimesCredit({ t }: { t: SiteStrings }) {
  return (
    <footer className="kit-credit">
      <span>{t.madeWith}</span>
    </footer>
  );
}
