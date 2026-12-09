/** localStorage key, `"off"` once the visitor has switched sound off; cuelume keeps nothing itself. */
export const SOUND_STORAGE_KEY = "sound";

/**
 * Inlined in `<head>`, so it runs before first paint: marks `<html data-sound="off">` for a visitor who switched
 * sound off, and the header shows the muted icon from the first frame. The pages are prerendered, so the server
 * can't know. Storage can be disabled; then sound stays on, as `SoundToggle` assumes too.
 */
export const soundPrepaintScript = `try{if(localStorage.getItem(${JSON.stringify(SOUND_STORAGE_KEY)})==="off")document.documentElement.dataset.sound="off"}catch{}`;
