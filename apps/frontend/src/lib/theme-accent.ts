const supportedAccents = new Set(["indigo", "emerald", "sky", "rose"]);

export function applyThemeAccent(accent: string) {
  document.documentElement.dataset.accent = supportedAccents.has(accent)
    ? accent
    : "indigo";
}
