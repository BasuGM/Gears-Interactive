"use client";

import { useState } from "react";
import { SelectControl } from "./simulator";
import { GearPreview } from "./preview-art";
import { gearEntries } from "@/lib/gears";

const attributes = ["Shaft orientation", "Reduction capability", "Smoothness", "Noise characteristics", "Axial load", "Typical efficiency", "Manufacturing complexity", "Common applications"];

export function Comparison() {
  const [first, setFirst] = useState("spur");
  const [second, setSecond] = useState("helical");
  const entries = [first, second].map((slug) => gearEntries.find((gear) => gear.slug === slug) ?? gearEntries[0]);
  const selectors = [setFirst, setSecond];
  return <div className="comparison">
    <div className="comparison-selectors">
      {entries.map((entry, i) => <div key={i}>
        <SelectControl label={i === 0 ? "First gear type" : "Second gear type"} value={entry.slug} onChange={selectors[i]}>
          {gearEntries.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </SelectControl>
        <GearPreview slug={entry.slug}/>
      </div>)}
    </div>
    <table>
      <caption className="sr-only">Qualitative gear comparison</caption>
      <thead><tr><th scope="col">Property</th>{entries.map((entry, i) => <th scope="col" key={i}>{entry.name}</th>)}</tr></thead>
      <tbody>{attributes.map((attribute, index) => <tr key={attribute}>
        <th scope="row">{attribute}</th>
        {entries.map((entry, i) => <td key={i}>{index === 7 ? entry.applications : entry.comparison[index]}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
