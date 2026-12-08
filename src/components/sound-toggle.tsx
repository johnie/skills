"use client";

import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { bind, play, setEnabled, setTheme, unlock } from "cuelume";
import { useEffect, useState } from "react";

/** `"off"` once the visitor has switched sound off; cuelume keeps nothing itself, so the choice lives here. */
const STORAGE_KEY = "sound";

/** Storage can be disabled or full; the switch still works for the page's lifetime without it. */
const store = (on: boolean) => {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Not persisted.
  }
};

const stored = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
};

/**
 * The site's interaction sounds, in cuelume's `mech` theme: binds every `data-cuelume-*` attribute in the document
 * and owns the switch that turns them off. Mounted once, in the header on every page.
 */
export const SoundToggle = ({ className }: { className?: string }) => {
  const [on, setOn] = useState(true);

  useEffect(() => {
    setTheme("mech");
    const restored = stored();
    setEnabled(restored);
    setOn(restored);

    return bind();
  }, []);

  const toggle = async () => {
    if (on) {
      setEnabled(false);
      setOn(false);
      store(false);

      return;
    }

    setEnabled(true);
    // The browser has the final say: a blocked or missing audio context leaves the switch off.
    const ready = await unlock();
    setEnabled(ready);
    setOn(ready);

    if (ready) {
      store(true);
      play("tap");
    }
  };

  return (
    <button
      type="button"
      aria-pressed={on}
      title={on ? "Sound on" : "Sound off"}
      onClick={toggle}
      className={className}
    >
      <HugeiconsIcon
        icon={on ? VolumeHighIcon : VolumeOffIcon}
        className="size-4"
      />
      <span className="sr-only">Sound</span>
    </button>
  );
};
