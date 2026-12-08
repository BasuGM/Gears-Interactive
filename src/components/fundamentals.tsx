"use client";

import { useId, useState, type ReactNode } from "react";
import { GearFace, MetalDefs } from "./gear-art";
import { Range } from "./simulator";
import { defaults, involute, mechanicalPower, meshPhase, polar, solve } from "@/lib/engine";

export function LiveMath({ equations }: { equations: ReactNode[] }) {
  const [driver, setDriver] = useState(24);
  const [driven, setDriven] = useState(48);
  const [speed, setSpeed] = useState(120);
  const [torque, setTorque] = useState(10);
  const result = solve("spur", { ...defaults, driver, driven, rpm: speed, torque });
  const power = mechanicalPower(torque, speed);
  const format = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return <div className="lesson-interactive">
    <div className="equation-results">
      {equations.map((equation, i) => <div key={i}>{equation}<output>{[
        `${format(result.ratio)} : 1 · ${format(Math.abs(result.outputRPM))} rpm output`,
        `${format(result.outputTorque)} N·m ideal output`,
        `${format(power)} W transmitted ideally`,
      ][i]}</output></div>)}
    </div>
    <div className="lesson-controls">
      <Range label="Driver teeth" value={driver} min={18} max={72} onChange={setDriver}/>
      <Range label="Driven teeth" value={driven} min={18} max={72} onChange={setDriven}/>
      <Range label="Input speed" value={speed} min={0} max={600} unit=" rpm" onChange={setSpeed}/>
      <Range label="Input torque" value={torque} min={0} max={50} step={.5} unit=" N·m" onChange={setTorque}/>
    </div>
  </div>;
}

const labels = [
  { name: "Pitch circle", description: "An imaginary circle that rolls against the mating gear’s pitch circle at the same speed as the tooth mesh." },
  { name: "Pitch diameter", description: "The diameter of the pitch circle. This 24-tooth, module 2 gear has a pitch diameter of 48 mm." },
  { name: "Gear module", description: "Pitch diameter divided by tooth count. The highlighted pitch arc spans one tooth; its length is π times the module." },
  { name: "Addendum", description: "The radial height from the pitch circle to the tooth tip." },
  { name: "Dedendum", description: "The radial depth from the pitch circle to the tooth root." },
  { name: "Pressure angle", description: "The angle between the line of action and the tangent to the pitch circles at their point of contact. The standard example uses 20°." },
  { name: "Involute tooth profile", description: "The curved flank of a tooth. It follows the path traced by the end of a taut line unwinding from the base circle." },
  { name: "Center distance", description: "The distance between the shafts. For this standard external pair it equals the sum of the pitch radii." },
  { name: "Backlash", description: "Clearance between mating tooth flanks. It lets an assembled gear shift slightly before driving the opposite flank. The inset exaggerates this gap." },
];

export function GeometryLesson() {
  const [active, setActive] = useState(0);
  const id = useId();
  const x = 252, y = 177, radius = 84, center = 406;
  const guide = "#0066cc";
  return <div className="geometry-lesson">
    <div className="gear-preview geometry-art">
      <svg viewBox="0 0 570 370" role="img" aria-label={`Gear geometry highlighting ${labels[active].name.toLowerCase()}`}>
        <MetalDefs id={id}/>
        <g opacity=".62" transform={`translate(${center} ${y}) rotate(${meshPhase(0, 20) * 180 / Math.PI})`}><GearFace id={id} teeth={20} size={7}/></g>
        <g transform={`translate(${x} ${y})`}><GearFace id={id} teeth={24} size={7} metal="copper"/></g>
        <line x1="96" x2="507" y1={y} y2={y} stroke="#89929e" strokeDasharray="3 5" opacity=".45"/>
        <g fill="none" stroke={guide} strokeWidth="2">
          {active === 0 && <circle cx={x} cy={y} r={radius} strokeDasharray="5 4"/>}
          {active === 1 && <><line x1={x} x2={x} y1={y - radius} y2={y + radius}/><path d="M245 102l7-9 7 9m-14 150 7 9 7-9"/></>}
          {active === 2 && <><circle cx={x} cy={y} r={radius} strokeDasharray="3 5" opacity=".5"/><path d="M241 94a84 84 0 0 1 22 0" strokeWidth="6"/></>}
          {(active === 3 || active === 4) && <><circle cx={x} cy={y} r={radius} strokeDasharray="5 4"/><circle cx={x} cy={y} r={radius + (active === 3 ? 7 : -8.75)} strokeDasharray="2 4"/><path d="M252 88V111" strokeWidth="3"/></>}
          {active === 5 && <><path d="M336 97v158M308.6 101.8l54.8 150.4" strokeDasharray="4 4"/><path d="M323.7 143.2a36 36 0 0 1 12.3-2.2"/></>}
          {active === 6 && <path d="M327 169q10 3 15 6" strokeWidth="4"/>}
          {active === 7 && <path d="M252 177v121m154-121v121m-154-14H406m-145-6-9 6 9 6m136-12 9 6-9 6"/>}
          {active === 8 && <>
            <path d="M336 177l86 96" strokeDasharray="4 4"/>
            <rect x="390" y="262" width="150" height="77" rx="10" fill="#fff" stroke="#a6adb9"/>
            <path d="M405 310h22l16-33h13l-12 33h-18m98-20h-23l-15 35h-15l12-35h17" stroke="#45546a"/>
            <path d="M448 301h36m-30-5-6 5 6 5m24-10 6 5-6 5"/>
          </>}
        </g>
      </svg>
    </div>
    <div className="geometry-options">
      <div className="geometry-buttons" role="group" aria-label="Tooth geometry labels">
        {labels.map(({ name }, index) => <button key={name} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{name}</button>)}
      </div>
      <p>{labels[active].description}</p>
    </div>
  </div>;
}

export function InvoluteLesson() {
  const [degrees, setDegrees] = useState(48);
  const theta = degrees * Math.PI / 180;
  const radius = 73;
  const tip = involute(radius, theta);
  const touch = polar(radius, theta);
  const path = Array.from({ length: 45 }, (_, i) => {
    const p = involute(radius, theta * i / 44);
    return `${i ? "L" : "M"}${p.x} ${-p.y}`;
  }).join(" ");
  return <div className="involute-lesson">
    <div className="gear-preview geometry-art">
      <svg viewBox="0 0 500 295" role="img" aria-label="A line unwinds from the base circle, tracing an involute">
        <g transform="translate(218 170)">
          <path d="M-151 0H168M0 -136V108" stroke="#b0b5c0" strokeDasharray="4 6"/>
          <circle cx="0" cy="0" r={radius} fill="#e2e6ed" stroke="#8791a0" strokeWidth="2"/>
          <text x="-38" y="22" fill="#444d5c" fontSize="12">BASE CIRCLE</text>
          <path d={path} fill="none" stroke="#965428" strokeWidth="3"/>
          <line x1={touch.x} y1={-touch.y} x2={tip.x} y2={-tip.y} stroke="#0066cc" strokeWidth="2"/>
          <line x1="0" y1="0" x2={touch.x} y2={-touch.y} stroke="#0066cc" strokeDasharray="5 5"/>
          <circle cx={touch.x} cy={-touch.y} r="4" fill="#0066cc"/>
          <circle cx={tip.x} cy={-tip.y} r="5" fill="#965428"/>
        </g>
      </svg>
    </div>
    <div className="involute-controls">
      <Range label="Unwinding angle" min={0} max={115} value={degrees} onChange={setDegrees} unit="°"/>
      <p>The blue line stays tangent to the circle. Its free end traces the copper involute, a curve that lets mating gear teeth transmit motion at a constant ratio.</p>
    </div>
  </div>;
}
