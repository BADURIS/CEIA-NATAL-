import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type TextSize = "normal" | "large" | "xlarge";

interface StoredPrefs {
  textSize: TextSize;
  highContrast: boolean;
  reduceMotion: boolean;
  tutorialSeen: boolean;
}

interface PrefsCtx extends StoredPrefs {
  tutorialOpen: boolean;
  setTextSize: (v: TextSize) => void;
  setHighContrast: (v: boolean) => void;
  setReduceMotion: (v: boolean) => void;
  openTutorial: () => void;
  closeTutorial: () => void;
}

const STORAGE = "ceia-facil:prefs:v1";
const defaults: StoredPrefs = { textSize: "normal", highContrast: false, reduceMotion: false, tutorialSeen: false };

function load(): StoredPrefs {
  try {
    const raw = localStorage.getItem(STORAGE);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

const Ctx = createContext<PrefsCtx | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPrefs>(load);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.textSize = prefs.textSize;
    el.dataset.contrast = prefs.highContrast ? "high" : "normal";
    el.dataset.reduceMotion = prefs.reduceMotion ? "true" : "false";
    try {
      localStorage.setItem(STORAGE, JSON.stringify(prefs));
    } catch {
      /* segue em memória */
    }
  }, [prefs]);

  const closeTutorial = () => {
    setTutorialOpen(false);
    setPrefs((p) => (p.tutorialSeen ? p : { ...p, tutorialSeen: true }));
  };

  const value: PrefsCtx = {
    ...prefs,
    tutorialOpen,
    setTextSize: (textSize) => setPrefs((p) => ({ ...p, textSize })),
    setHighContrast: (highContrast) => setPrefs((p) => ({ ...p, highContrast })),
    setReduceMotion: (reduceMotion) => setPrefs((p) => ({ ...p, reduceMotion })),
    openTutorial: () => setTutorialOpen(true),
    closeTutorial,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrefs() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePrefs fora do PrefsProvider");
  return c;
}
