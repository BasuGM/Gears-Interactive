"use client";

import { useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useAutoplay } from "@/lib/use-autoplay";
import { initialSettings, solve, type Mechanism } from "@/lib/engine";
import { ToothEngagement } from "./product-art";
import { Sketch } from "./preview-art";

const jobs = [
  { label: "Change speed", title: "Less speed. More torque.", summary: "Every tooth on the driver advances a tooth on its partner. With twice as many teeth, the driven gear turns at half the speed.", mechanism: "spur", slug: "spur" },
  { label: "Multiply torque", title: "Turn with more force.", summary: "A speed reduction increases the turning force at the output in an ideal transmission. That’s how machines start moving heavy loads.", mechanism: "planetary", slug: "planetary" },
  { label: "Redirect rotation", title: "Take power around a corner.", summary: "Bevel gears pass motion between intersecting shafts. A right-angle pair turns power through 90°.", mechanism: "bevel", slug: "bevel" },
  { label: "Move in a line", title: "Turn a wheel. Move a bar.", summary: "A rotating pinion pushes a straight rack, converting angular motion into linear travel. The same idea turns your car’s front wheels.", mechanism: "rack-and-pinion", slug: "rack-and-pinion" },
  { label: "Transmit power", title: "Carry power between shafts.", summary: "Meshing teeth carry torque and rotation. Angled helical teeth pass the load gradually from one tooth to the next.", mechanism: "helical", slug: "helical" },
] satisfies { label: string; title: string; summary: string; mechanism: Mechanism; slug: string }[];

const speedRatio = solve("spur", initialSettings.spur).ratio;

export function Mechanics() {
  const [active, setActive] = useState(0);
  const [override, setOverride] = useState<boolean>();
  const autoplay = useAutoplay();
  const playing = override ?? autoplay;
  const job = jobs[active];
  const macro = job.mechanism === "spur";

  return <div className="mechanics-lesson">
    <div className="job-tabs" role="group" aria-label="Explore what gears do">
      {jobs.map(({ label }, index) =>
        <button className="job-tab" type="button" key={label} aria-pressed={index === active} onClick={() => setActive(index)}>{label}</button>)}
    </div>
    <div className="job-result">
      <div className={macro ? "lesson-visual macro-visual" : "lesson-visual"}>
        {macro ? <ToothEngagement playing={playing}/> : <Sketch key={job.mechanism} mechanism={job.mechanism} animate={playing} allowManualPlayback/>}
        <button type="button" className="art-play" onClick={() => setOverride(!playing)}
          aria-label={playing ? "Pause mechanics animation" : "Play mechanics animation"}>
          {playing ? <Pause size={16}/> : <Play size={16}/>}
        </button>
      </div>
      <div className="job-copy">
        {macro && <dl className="lesson-ratio"><dt>Reduction ratio</dt><dd>{speedRatio}:1</dd></dl>}
        <h3>{job.title}</h3><p>{job.summary}</p>
        <Link href={`/gears/${job.slug}/`} className="text-link">Explore this mechanism</Link>
      </div>
    </div>
  </div>;
}
