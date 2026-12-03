"use client";

import { useEffect, useRef, useState } from "react";

const EVENT = "dsi:toast";

/** Shows a short message at the bottom of the screen (rendered by <DsiToast/>, which must be on the page). */
export function dsiToast(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

/** The toast pill: listens for dsiToast() and hides itself after about two seconds. */
export function DsiToast() {
  const [text, setText] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      setText(String((e as CustomEvent).detail ?? ""));
      setShow(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setShow(false), 1900);
    };
    window.addEventListener(EVENT, on);
    return () => {
      window.removeEventListener(EVENT, on);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className={show ? "kit-toast show" : "kit-toast"} role="status" aria-live="polite">
      {text}
    </div>
  );
}
