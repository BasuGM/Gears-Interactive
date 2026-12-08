"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { initialSettings, presets, type Preset, type Settings } from "./engine";

export const studioOptions: Preset[] = [
  ...presets,
  { id: "helical", title: "Helical gears", description: "See how angled teeth enter contact.", mechanism: "helical", settings: initialSettings.helical },
  { id: "bevel", title: "Bevel gears", description: "Transmit rotation between perpendicular shafts.", mechanism: "bevel", settings: initialSettings.bevel },
];

export const defaultDisplay = { pitch: true, labels: true, directions: true, speed: 1 };
export type Display = typeof defaultDisplay;
export type Configuration = { id: string; settings: Settings };

interface StudioState {
  config: Configuration;
  display: Display;
  setConfig: (config: Configuration) => void;
  setDisplay: (display: Display) => void;
}

const initial = studioOptions[1];

export const useStudioStore = create<StudioState>()(
  persist((set) => ({
    config: { id: initial.id, settings: initial.settings },
    display: defaultDisplay,
    setConfig: (config) => set({ config }),
    setDisplay: (display) => set({ display }),
  }), {
    name: "gearlab-studio",
    version: 1,
    storage: createJSONStorage(() => localStorage),
    skipHydration: true,
    partialize: ({ config, display }) => ({ config, display }),
  }),
);
