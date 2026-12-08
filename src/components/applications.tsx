"use client";

import { useState } from "react";
import { SelectControl, Simulator } from "./simulator";
import { defaults, type Settings } from "@/lib/engine";

const shifts = [
  { label: "First gear · 4 : 1", driver: 18, driven: 72 },
  { label: "Second gear · 2.5 : 1", driver: 20, driven: 50 },
  { label: "Third gear · 1.5 : 1", driver: 24, driven: 36 },
  { label: "Cruising gear · 1 : 1", driver: 36, driven: 36 },
];

export function Transmission() {
  const [index, changeGear] = useState(0);
  function settingsFor(gear: number) {
    const { driver, driven } = shifts[gear];
    return { ...defaults, driver, driven, rpm: 240 };
  }

  function ratio(selectSettings: (settings: Settings) => void) {
    return <SelectControl label="Representative transmission ratio" value={String(index)} onChange={(value) => {
      const gear = Number(value);
      changeGear(gear);
      selectSettings(settingsFor(gear));
    }}>
      {shifts.map(({ label }, i) => <option key={label} value={i}>{label}</option>)}
    </SelectControl>;
  }

  return <Simulator mechanism="spur" title="Transmission" initial={settingsFor(index)}
    application={{ example: "transmission", primaryControl: ratio }}/>;
}
