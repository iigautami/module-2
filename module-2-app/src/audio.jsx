import { createContext, useContext } from "react";

export const AUDIO_ENABLED = false;

export const AudioContext = createContext({
  muted: false,
  toggle: () => {},
  speak: () => {},
});

export const useAudio = () => useContext(AudioContext);

export function stopAudio() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function readAloud() {
  // Audio is currently disabled.
}