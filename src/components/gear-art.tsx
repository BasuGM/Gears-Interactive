"use client";

import { useEffect, useId, useRef, type RefObject } from "react";
import { subscribeFrame } from "@/lib/clock";
import { gearPath, meshPhase, planetaryAssembly, polar, solve, TAU, type Mechanism, type Settings } from "@/lib/engine";

export interface ClockState { rpm: number; direction: 1 | -1; playing: boolean; speed: number }
interface ArtClock {
  playback: ClockState;
  angle: RefObject<number>;
  onAngle?: (angle: number) => void;
  revision?: number;
}

export function useArtClock(element: RefObject<SVGSVGElement | null>, { playback, angle, onAngle, revision }: ArtClock) {
  const current = useRef({ playback, onAngle });

  useEffect(() => { current.current = { playback, onAngle }; }, [playback, onAngle]);

  const { playing } = playback;
  useEffect(() => {
    const svg = element.current;
    if (!svg) return;
    const rotors = svg.querySelectorAll<SVGGraphicsElement>("[data-spin]");
    const slides = svg.querySelectorAll<SVGGElement>("[data-slide]");
    const chains = svg.querySelectorAll<SVGPathElement>("[data-chain]");

    function render() {
      for (const rotor of rotors) {
        const phase = Number(rotor.dataset.phase ?? 0);
        const rotation = (phase + angle.current * Number(rotor.dataset.spin)) % TAU;
        rotor.setAttribute("transform", `rotate(${rotation * 180 / Math.PI})`);
      }
      for (const chain of chains) {
        chain.setAttribute("stroke-dashoffset", String((-angle.current * Number(chain.dataset.chain)) % 8));
      }
      for (const slide of slides) {
        const distance = angle.current * Number(slide.dataset.slide);
        const period = Number(slide.dataset.period);
        slide.setAttribute("transform", `translate(${((distance % period) + period) % period - period} 0)`);
      }
    }
    render();
    if (!playing) return;
    let stop: (() => void) | undefined;
    let visible = false;
    const updateSubscription = () => {
      if (visible && !document.hidden) {
        stop ??= subscribeFrame((seconds) => {
          const { playback: live, onAngle: notify } = current.current;
          if (live.rpm === 0) return;
          // Compress the physical RPM to a legible display rate, preserving all member ratios.
          const turnsPerSecond = Math.log2(1 + live.rpm / 60) * 0.24;
          angle.current += seconds * turnsPerSecond * TAU * live.speed * live.direction;
          render();
          notify?.(angle.current);
        });
      } else {
        stop?.();
        stop = undefined;
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateSubscription();
    });
    observer.observe(svg);
    document.addEventListener("visibilitychange", updateSubscription);
    return () => {
      observer.disconnect();
      stop?.();
      document.removeEventListener("visibilitychange", updateSubscription);
    };
  }, [element, angle, playing, revision]);
}

export type Metal = "copper" | "steel" | "ink";

export function MetalDefs({ id }: { id: string }) {
  return <defs>
    <linearGradient id={id + "-steel"} x1="0" x2="0.9" y1="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0" stopColor="#edf2f3"/><stop offset=".24" stopColor="#aeb8bf"/><stop offset=".49" stopColor="#67737c"/>
      <stop offset=".62" stopColor="#ced8da"/><stop offset="1" stopColor="#565b63"/>
    </linearGradient>
    <linearGradient id={id + "-copper"} x1="0" x2="0.83" y1="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0" stopColor="#f4d2a9"/><stop offset=".25" stopColor="#c88a5c"/><stop offset=".51" stopColor="#8e5536"/>
      <stop offset=".67" stopColor="#e0a777"/><stop offset="1" stopColor="#75442e"/>
    </linearGradient>
    <linearGradient id={id + "-ink"} x1="0" x2="1" y1="0" y2="1">
      <stop stopColor="#a3a8b1"/><stop offset="1" stopColor="#343942"/>
    </linearGradient>
    <linearGradient id={id + "-bezel"} x1="0" x2="1" y1="0" y2="1">
      <stop stopColor="#fff" stopOpacity=".37"/><stop offset=".44" stopColor="#1b1411" stopOpacity=".42"/>
      <stop offset=".67" stopColor="#171414" stopOpacity=".6"/><stop offset="1" stopColor="#fff" stopOpacity=".37"/>
    </linearGradient>
    <radialGradient id={id + "-well"} cx=".4" cy=".34" r=".71">
      <stop stopColor="#4c5056"/><stop offset=".64" stopColor="#1e2229"/><stop offset="1" stopColor="#0e1117"/>
    </radialGradient>
    <radialGradient id={id + "-halo"}>
      <stop stopColor="#d9a07b" stopOpacity=".13"/><stop offset="1" stopColor="#d9a07b" stopOpacity="0"/>
    </radialGradient>
    <marker id={id + "-arrow"} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="var(--art-motion, #83bbff)"/>
    </marker>
  </defs>;
}

export const metalFill = (id: string, metal: Metal) => `url(#${id}-${metal})`;
const well = (id: string) => `url(#${id}-well)`;

interface FaceProps {
  id: string;
  teeth: number;
  size?: number;
  metal?: Metal;
  compact?: boolean;
  shaft?: boolean;
  pitch?: boolean;
  helix?: number;
}

export function GearFace({ id, teeth, size = 1, metal = "steel", compact = false, shaft = true, pitch = false, helix = 0 }: FaceProps) {
  const radius = teeth / 2;
  const fill = metalFill(id, metal);
  const depth = metal === "copper" ? "#613a2b" : "#393d45";
  const outline = metal === "copper" ? "#f3ba93" : "#d2d8e0";
  const profile = gearPath(teeth);
  const hub = radius * .29;
  const spokes = radius > 15 ? 6 : 4;
  return <g transform={`scale(${size})`}>
    <circle cy={compact ? .8 : 2.4} r={radius + 1} fill="#050608" opacity=".36"/>
    {(helix ? [1, 2, 3, 4, 5, 6] : [1, 2]).map((layer) =>
      <path key={layer} d={profile} fill={layer % 2 ? depth : fill}
        stroke={depth} strokeWidth=".22" transform={`translate(0 ${(helix ? 7 - layer : 3 - layer) * .43}) rotate(${helix * (helix ? 7 - layer : 0) / 17})`} />)}
    <path d={profile} fill={fill} stroke={outline} strokeWidth=".16" strokeOpacity=".65"/>
    <circle r={radius - 1.6} fill="none" stroke={`url(#${id}-bezel)`} strokeWidth=".4"/>
    <circle r={radius * .81} fill={well(id)} stroke={outline} strokeOpacity=".63" strokeWidth=".18"/>
    <circle r={radius * .77} fill="none" stroke={fill} strokeWidth={radius * .15}/>
    {!compact && [.68, .71, .74, .81, .86, .89].map((line) =>
      <circle key={line} r={radius * line} stroke={outline} strokeOpacity={line > .8 ? .28 : .48} strokeWidth=".08" fill="none"/>)}
    {Array.from({ length: spokes }, (_, i) => {
      const angle = i * 360 / spokes;
      return <g key={angle} transform={`rotate(${angle})`}>
        <path d={`M${hub * .7} ${-radius * .11} L${radius * .745} ${-radius * .16}
          Q${radius * .83} 0 ${radius * .745} ${radius * .16} L${hub * .7} ${radius * .11}Z`}
          fill={fill} stroke={outline} strokeOpacity=".5" strokeWidth=".15"/>
        {!compact && <><path d={`M${hub} ${radius * .075}L${radius * .69} ${radius * .113}`} stroke={depth} strokeWidth=".31" opacity=".7"/>
          <circle cx={radius * .71} r={radius * .034} fill={depth} stroke={outline} strokeWidth=".11"/></>}
      </g>;
    })}
    <circle r={hub * 1.13} fill={fill} stroke={outline} strokeWidth=".16"/>
    <circle r={hub * .86} fill="none" stroke={depth} strokeOpacity=".65" strokeWidth=".23"/>
    <circle r={hub * .73} fill={well(id)} stroke={outline} strokeWidth=".18"/>
    {shaft && <><circle r={hub * .52} fill={fill} stroke={depth} strokeWidth=".26"/>
      <path d={`M${-hub * .26} 0H${hub * .26}`} stroke={depth} strokeWidth=".19"/></>}
    {pitch && <circle r={radius} stroke="#9cccff" strokeOpacity=".9" strokeDasharray=".55 .48" strokeWidth=".14" fill="none"/>}
  </g>;
}

function Rotor({ x, y, factor, phase = 0, ...face }: FaceProps & { x: number; y: number; factor: number; phase?: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <g data-spin={factor} data-phase={phase} transform={`rotate(${phase * 180 / Math.PI})`}><GearFace {...face}/></g>
  </g>;
}

const VIEW_X = 680;
const VIEW_Y = 390;
const moduleScale = (module: number) => 1 + .09 * Math.log2(module / 2);
type Overlay = { pitch: boolean; labels: boolean; directions: boolean };

function DiagramLabel({ x, y, children, metal = "steel" }: { x: number; y: number; children: React.ReactNode; metal?: Metal }) {
  return <text x={x} y={y} textAnchor="middle" className="diagram-label" fill={metal === "copper" ? "var(--art-input, #efb58d)" : "var(--art-output, #d5dce7)"}>{children}</text>;
}

function RotationArrow({ x, y, radius, sign, id }: { x: number; y: number; radius: number; sign: number; id: string }) {
  if (!sign) return null;
  const start = sign > 0 ? -2.2 : -0.94;
  const end = sign > 0 ? -0.94 : -2.2;
  const a = polar(radius, start);
  const b = polar(radius, end);
  return <path d={`M${x + a.x} ${y + a.y}A${radius} ${radius} 0 0 ${sign > 0 ? 1 : 0} ${x + b.x} ${y + b.y}`}
    fill="none" stroke="var(--art-motion, #83bbff)" strokeWidth="2" markerEnd={`url(#${id}-arrow)`} />;
}

function Parallel({ id, settings, mechanism, overlay, openStage }: { id: string; settings: Settings; mechanism: "spur" | "helical" | "train" | "compound" | "chain"; overlay: Overlay; openStage: boolean }) {
  const { driver, driven, third, fourth, helix, direction, module } = settings;
  const { outputFactor, firstMesh } = solve(mechanism, settings);
  const train = mechanism === "train";
  const compound = mechanism === "compound";
  const chain = mechanism === "chain";
  const total = driver + driven + (train ? third : 0);
  const largest = Math.max(driver, driven, train ? third : 0);
  const size = compound ? Math.min(3.3, 270 / Math.max(driver + driven, third + fourth)) :
    openStage && !chain ? Math.min(5.6 * moduleScale(module), 512 / total, 246 / largest) :
      Math.min(chain ? 3 : 4.1, (chain ? 194 : 478) / total, 224 / largest) * moduleScale(module);
  const across = chain ? 315 : (driver + driven) * size / 2;
  const x1 = (VIEW_X - across - (train ? (driven + third) * size / 2 : 0)) / 2
    + (chain || compound ? 0 : (driver - (train ? third : driven)) * size / 4);
  const x2 = x1 + across;
  const x3 = x2 + (driven + third) * size / 2;
  const y = compound ? 111 : 194;
  const outputX = train ? x3 : x2;
  const wheels: (FaceProps & { x: number; y: number; factor: number; phase?: number })[] = [
    { id, x: x1, y, factor: 1, teeth: driver, size, metal: "copper" },
    { id, x: x2, y, factor: chain ? outputFactor : firstMesh, teeth: driven, size, phase: chain ? 0 : meshPhase(0, driven) },
  ];
  if (train) wheels.push({ id, x: x3, y, factor: outputFactor, teeth: third, size, phase: Math.PI - Math.PI * driven / third });
  if (compound) {
    wheels.push({ id, x: x2, y: 266, factor: firstMesh, teeth: third, size, metal: "ink" });
    wheels.push({ id, x: x2 + (third + fourth) * size / 2, y: 266, factor: outputFactor, teeth: fourth, size, phase: meshPhase(0, fourth) });
  }
  if (mechanism === "helical") {
    wheels[0].helix = helix;
    wheels[1].helix = -helix;
  }
  const r1 = driver * size / 2;
  const r2 = driven * size / 2;
  const chainSlope = (r1 - r2) / across;
  const chainNormal = Math.sqrt(1 - chainSlope ** 2);
  const chainPath = `M${x1 + r1 * chainSlope} ${y - r1 * chainNormal}L${x2 + r2 * chainSlope} ${y - r2 * chainNormal}
    A${r2} ${r2} 0 0 1 ${x2 + r2 * chainSlope} ${y + r2 * chainNormal}L${x1 + r1 * chainSlope} ${y + r1 * chainNormal}
    A${r1} ${r1} 0 1 1 ${x1 + r1 * chainSlope} ${y - r1 * chainNormal}Z`;
  return <>
    <path d={`M38 ${y}H642`} stroke="#768091" strokeOpacity=".6" strokeDasharray="3 8"/>
    {compound && <path d={`M${x2 - 8} ${y}V266H${x2 + 8}V${y}Z`} fill={metalFill(id, "ink")} stroke="#9ba2ae"/>}
    {wheels.map((wheel, index) => <Rotor key={index} {...wheel} pitch={overlay.pitch}/>)}
    {chain && <g fill="none"><path d={chainPath} stroke="#191d24" strokeWidth="9"/>
      <path d={chainPath} stroke="#b2ad9f" strokeWidth="5" strokeDasharray="3 5" data-chain={r1}/></g>}
    {overlay.pitch && !chain && !compound && <circle cx={x1 + r1} cy={y} r="3.7" fill="#dbeaff" stroke="#648ab9" strokeWidth="1"/>}
    {overlay.directions && wheels.map((wheel, index) =>
      <RotationArrow key={index} id={id} x={wheel.x} y={wheel.y} radius={wheel.teeth * size / 2 + 13} sign={direction * wheel.factor}/>)}
    {overlay.directions && mechanism === "helical" && helix !== 0 &&
      <path d={direction > 0 ? "M292 92l-41 -34" : "M251 58l41 34"} fill="none" stroke="var(--art-motion, #83bbff)" strokeWidth="2" markerEnd={`url(#${id}-arrow)`}/>}
    {overlay.labels && <>
      <DiagramLabel x={x1} y={compound ? 25 : 348} metal="copper">{chain ? "FRONT SPROCKET" : "INPUT SHAFT"}</DiagramLabel>
      {train && <DiagramLabel x={x2} y={348}>IDLER</DiagramLabel>}
      <DiagramLabel x={compound ? wheels[3].x : outputX} y={compound ? 407 : 356}>{chain ? "REAR SPROCKET" : "OUTPUT SHAFT"}</DiagramLabel>
      {compound && <DiagramLabel x={x2 - 77} y={211}>SHARED SHAFT</DiagramLabel>}
      {mechanism === "helical" && <DiagramLabel x={202} y={47}>{helix === 0 ? "NO AXIAL THRUST" : "AXIAL THRUST"}</DiagramLabel>}
    </>}
  </>;
}

function Planetary({ id, settings, overlay }: { id: string; settings: Settings; overlay: Overlay }) {
  const { driver, driven, direction, mode } = settings;
  const { ring, orbit } = planetaryAssembly(driver, driven);
  const { planets } = solve("planetary", settings);
  const size = 286 / (ring + 10);
  const hubMetal = mode === "sun-fixed" ? "ink" : "copper";
  const ringMetal = mode === "ring-fixed" ? "ink" : mode === "sun-fixed" || mode === "direct" ? "copper" : "steel";
  const positions = [0, TAU / 3, TAU * 2 / 3];
  const radius = ring / 2 + 4.3;
  const ringPhase = driven % 2 ? Math.PI / ring : 0;
  const rim = `M-${radius},0a${radius},${radius} 0 1,0 ${radius * 2},0a${radius},${radius} 0 1,0 -${radius * 2},0Z`;
  return <g transform="translate(340 190)">
    <circle r={(radius + 2) * size} fill="none" stroke="#626c79" strokeDasharray="3 8"/>
    <g data-spin={planets.ring} data-phase={ringPhase} transform={`rotate(${ringPhase * 180 / Math.PI})`}>
      <g transform={`scale(${size})`}>
        <path d={rim + gearPath(ring, true)} fillRule="evenodd" fill={metalFill(id, ringMetal)} stroke="#b9c1ce" strokeWidth=".22"/>
        <circle r={radius - .64} fill="none" stroke="#cbd3df" strokeWidth=".13"/>
        <circle cy={-radius + 1.4} r=".65" fill="#121419" stroke="#ddd" strokeWidth=".13"/>
        {overlay.pitch && <circle r={ring / 2} stroke="#9cccff" strokeWidth=".16" fill="none" strokeDasharray=".6 .45"/>}
      </g>
    </g>
    <g data-spin={planets.carrier}>
      <circle r={orbit * size} fill="none" stroke="#807f89" strokeWidth="2" strokeDasharray="3 7" opacity=".7"/>
      {positions.map((theta) => {
        const p = polar(orbit * size, theta);
        return <path key={theta} d={`M0 0L${p.x} ${p.y}`} stroke={mode === "carrier-fixed" ? "#626b78" : "#aeb8c9"} strokeWidth="13" strokeLinecap="round" opacity=".51"/>;
      })}
      {positions.map((theta) => {
        const p = polar(orbit * size, theta);
        // Match an external sun/planet mesh at each indexed carrier position.
        const phase = theta + Math.PI - Math.PI / driven + theta * driver / driven;
        return <Rotor key={theta} id={id} x={p.x} y={p.y} teeth={driven} size={size} factor={planets.planet - planets.carrier} phase={phase} pitch={overlay.pitch} compact/>;
      })}
    </g>
    <Rotor id={id} x={0} y={0} factor={planets.sun} teeth={driver} size={size} pitch={overlay.pitch} metal={hubMetal}/>
    {overlay.directions && <RotationArrow id={id} x={0} y={0} radius={(radius + 5.7) * size} sign={direction * planets.output}/>}
    {overlay.labels && <>
      <DiagramLabel x={-214} y={-68} metal={hubMetal}>{mode === "sun-fixed" ? "SUN · FIXED" : "SUN · INPUT"}</DiagramLabel>
      <DiagramLabel x={215} y={-29} metal={ringMetal}>{mode === "ring-fixed" ? "RING · FIXED" : mode === "sun-fixed" ? "RING · INPUT" : mode === "direct" ? "RING · LOCKED" : "RING · OUTPUT"}</DiagramLabel>
      <DiagramLabel x={-222} y={66}>PLANET GEARS</DiagramLabel>
      <DiagramLabel x={214} y={91}>{mode === "carrier-fixed" ? "CARRIER · FIXED" : "CARRIER · OUTPUT"}</DiagramLabel>
    </>}
  </g>;
}

function Rack({ id, settings, overlay }: { id: string; settings: Settings; overlay: Overlay }) {
  const { driver, direction, module } = settings;
  const size = Math.min(5.3, 170 / driver) * moduleScale(module);
  const pitchY = 237;
  const radius = driver * size / 2;
  const center = pitchY - radius;
  const step = Math.PI * size;
  const rack = Array.from({ length: Math.ceil(710 / step) + 4 }, (_, i) => {
    const x = 340 + (i - Math.ceil(340 / step) - 1.75) * step;
    return `L${x} ${pitchY + 1.25 * size}l${step * .16} ${-2.25 * size}h${step * .18}l${step * .16} ${2.25 * size}`;
  }).join("");
  return <>
    <path d="M45 269H635M45 281H635" stroke="#68727e" strokeWidth="2" opacity=".65"/>
    <g data-slide={-radius} data-period={step}>
      <path d={`M-50 ${pitchY + 1.25 * size}${rack}L730 ${pitchY + 1.25 * size}V266H-50Z`}
        fill={metalFill(id, "steel")} stroke="#b4bbc4" strokeWidth="1"/>
      <path d="M-40 258H720" stroke="#464d56" strokeWidth="2" opacity=".8"/>
    </g>
    <Rotor id={id} x={340} y={center} factor={1} phase={Math.PI / 2} teeth={driver} size={size} metal="copper" pitch={overlay.pitch}/>
    {overlay.pitch && <path d={`M45 ${pitchY}H635`} stroke="#9cccff" strokeDasharray="4 5"/>}
    {overlay.directions && <>
      <RotationArrow id={id} x={340} y={center} radius={radius + 16} sign={direction}/>
      <path d={direction === 1 ? "M442 309H251" : "M251 309H442"} stroke="var(--art-motion, #83bbff)" strokeWidth="2" markerEnd={`url(#${id}-arrow)`}/>
    </>}
    {overlay.labels && <><DiagramLabel x={520} y={center} metal="copper">PINION</DiagramLabel><DiagramLabel x={340} y={347}>LINEAR TRAVEL</DiagramLabel></>}
  </>;
}

function Worm({ id, settings, overlay }: { id: string; settings: Settings; overlay: Overlay }) {
  const { driven, starts, direction } = settings;
  const size = 157 / driven;
  const lead = 22 * starts;
  return <>
    <Rotor id={id} x={341} y={218} factor={-starts / driven} phase={-Math.PI / 2} teeth={driven} size={size} pitch={overlay.pitch}/>
    <g transform="translate(179 123)">
      <path d="M-42 -2H337" stroke={metalFill(id, "ink")} strokeWidth="16" strokeLinecap="round"/>
      <rect x="0" y="-21" width="322" height="42" rx="20" fill={metalFill(id, "copper")} stroke="#f5bb96"/>
      <clipPath id={id + "-thread"}><rect x="0" y="-21" width="322" height="42" rx="20"/></clipPath>
      <g clipPath={`url(#${id}-thread)`}>
        <g data-slide={lead / TAU} data-period={22}>
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${i * 22 - 47} -27q${lead * .51} 24 ${lead * .6} 54`} stroke="#553022" strokeWidth="5" fill="none"/>)}
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${i * 22 - 44} -27q${lead * .51} 24 ${lead * .6} 54`} stroke="#f1b58e" strokeWidth="1.3" fill="none"/>)}
        </g>
      </g>
      {overlay.pitch && <path d="M-42 0H364" stroke="#9cccff" strokeDasharray="5 5"/>}
    </g>
    {overlay.directions && <><RotationArrow id={id} x={341} y={218} radius={97} sign={-direction} />
      <path d={direction > 0 ? "M248 81h134" : "M382 81H248"} stroke="var(--art-motion, #83bbff)" markerEnd={`url(#${id}-arrow)`} strokeWidth="2"/></>}
    {overlay.labels && <><DiagramLabel x={342} y={52} metal="copper">{starts} {starts === 1 ? "START" : "STARTS"} · WORM INPUT</DiagramLabel><DiagramLabel x={341} y={343}>WHEEL OUTPUT</DiagramLabel></>}
  </>;
}

function Bevel({ id, settings, overlay }: { id: string; settings: Settings; overlay: Overlay }) {
  const { driver, driven, direction } = settings;
  const size = 207 / Math.max(driver, driven);
  const ratio = -driver / driven;
  const a = Math.atan(driver / driven);
  const near = 65;
  const inputOffset = near + 32 * Math.cos(a);
  const outputOffset = near + 32 * Math.sin(a);
  return <g transform="translate(352 217) rotate(-25)">
    <path d="M-257 0H0V-175" fill="none" stroke={metalFill(id, "ink")} strokeWidth="15" strokeLinejoin="round"/>
    <path d="M-251 0H0V-169" fill="none" stroke="#929ba9" strokeWidth="1" strokeDasharray="3 7"/>
    <path d="M-25 0v-25H0" fill="none" stroke="#8d9aaa"/>
    <path d={`M${-inputOffset} ${-driver * size / 2}L-21 -18v36L${-inputOffset} ${driver * size / 2}Z`} fill={metalFill(id, "copper")} stroke="#e1a77d"/>
    <path d={`M${-driven * size / 2} ${-outputOffset}L-18 -21h36L${driven * size / 2} ${-outputOffset}Z`} fill={metalFill(id, "steel")} stroke="#b7beca"/>
    <g transform={`translate(${-inputOffset} 0) scale(.52 1)`}>
      <Rotor id={id} x={0} y={0} factor={1} teeth={driver} size={size} metal="copper" pitch={overlay.pitch}/>
    </g>
    <g transform={`translate(0 ${-outputOffset}) scale(1 .52)`}>
      <Rotor id={id} x={0} y={0} factor={ratio} teeth={driven} size={size} pitch={overlay.pitch}/>
    </g>
    {overlay.directions && <>
      <path d="M-232 22h87M27 -94v-64" stroke="var(--art-motion, #83bbff)" strokeWidth="2" markerEnd={`url(#${id}-arrow)`}/>
      <g transform={`translate(${-inputOffset} 0) scale(.52 1)`}>
        <RotationArrow id={id} x={0} y={0} radius={driver * size / 2 + 10} sign={direction}/>
      </g>
      <g transform={`translate(0 ${-outputOffset}) scale(1 .52)`}>
        <RotationArrow id={id} x={0} y={0} radius={driven * size / 2 + 10} sign={-direction}/>
      </g>
    </>}
    {overlay.labels && <><DiagramLabel x={-183} y={47} metal="copper">INPUT SHAFT</DiagramLabel><DiagramLabel x={72} y={-137}>OUTPUT SHAFT</DiagramLabel><DiagramLabel x={35} y={25}>90°</DiagramLabel></>}
  </g>;
}

const editorialFraming: Record<Mechanism, string> = {
  spur: "171 78 338 228",
  helical: "198 91 284 210",
  bevel: "138 31 394 320",
  worm: "122 65 436 271",
  planetary: "121 26 438 328",
  "rack-and-pinion": "105 68 470 243",
  train: "52 57 576 285",
  compound: "110 12 460 367",
  chain: "77 77 526 231",
};

export function MechanismArt({ mechanism, settings, overlay, playback, angle, onAngle, revision, label, editorial = false, example }: ArtClock & {
  mechanism: Mechanism; settings: Settings; overlay: Overlay; label: string; editorial?: boolean; example?: ApplicationExample;
}) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  useArtClock(svg, { playback, angle, onAngle, revision });
  const props = { id, settings, overlay };
  const openStage = !editorial && !example && (mechanism === "spur" || mechanism === "helical" || mechanism === "train");
  const frame = editorial ? editorialFraming[mechanism] : openStage ? "31 36 618 335" :
    !example && mechanism === "planetary" ? "24 11 632 365" : `0 0 ${VIEW_X} ${mechanism === "compound" ? 423 : VIEW_Y}`;
  return <svg ref={svg} viewBox={frame} role="img" aria-label={label} className="mechanism-svg">
    <MetalDefs id={id}/>
    {!editorial && !example && <ellipse cx="340" cy="193" rx="300" ry="184" fill={`url(#${id}-halo)`}/>}
    {example && <ApplicationBackdrop example={example}/>}
    {mechanism === "worm" ? <Worm {...props}/> : mechanism === "planetary" ? <Planetary {...props}/> :
      mechanism === "rack-and-pinion" ? <Rack {...props}/> : mechanism === "bevel" ? <Bevel {...props}/> :
      <Parallel {...props} mechanism={mechanism} openStage={openStage}/>}
  </svg>;
}

export function HelicalDetail() {
  const id = useId();
  const teeth = 26;
  const depth = 57;
  const size = 5.05;
  const tilt = .7;
  const twist = 26;
  const profile = gearPath(teeth);
  const depthFace = metalFill(id, "steel");

  return <svg viewBox="75 13 250 185" role="img" aria-label="Helical gear close-up showing angled teeth" className="mechanism-svg">
    <MetalDefs id={id}/>
    <linearGradient id={id + "-flank"} x1="0" x2="1" y1="0" y2=".4">
      <stop stopColor="#676c75"/><stop offset=".24" stopColor="#cdd0d5"/>
      <stop offset=".68" stopColor="#9fa4ad"/><stop offset="1" stopColor="#eeeeef"/>
    </linearGradient>
    <ellipse cx="204" cy="171" rx="80" ry="8" fill="#111722" opacity=".1"/>
    <g transform="translate(190 99) rotate(-25)">
      {Array.from({ length: 21 }, (_, i) => {
        const at = i / 20;
        return <path key={i} d={profile} fill={i === 0 ? depthFace : `url(#${id}-flank)`}
          stroke="#575b64" strokeWidth=".075" transform={`translate(${depth * at} 0) scale(${size * tilt} ${size}) rotate(${twist * at})`}/>;
      })}
      {Array.from({ length: teeth }, (_, tooth) => {
        const angle = tooth * TAU / teeth;
        const end = angle + twist * Math.PI / 180;
        const radius = (teeth / 2 + .65) * size;
        return Math.cos(angle + .22) > .15 &&
          <path key={tooth} d={`M${radius * tilt * Math.cos(angle)} ${radius * Math.sin(angle)}L${depth + radius * tilt * Math.cos(end)} ${radius * Math.sin(end)}`}
            stroke="#eff1f5" strokeWidth="1.2" opacity=".67"/>;
      })}
      <g transform={`translate(${depth} 0) scale(${tilt} 1) rotate(${twist})`}>
        <GearFace id={id} teeth={teeth} size={size} metal="steel"/>
      </g>
    </g>
  </svg>;
}

export type ApplicationExample = "transmission" | "bicycle" | "watch" | "steering";

function ApplicationBackdrop({ example }: { example: ApplicationExample }) {
  return <g fill="none" stroke="var(--art-outline, #99a3b8)" strokeWidth="2" opacity=".3" aria-hidden="true">
    {example === "transmission" && <>
      <path d="M136 111l41-38h306l52 48v144l-34 37H177l-41-38zM79 194h57m399 0h66"/>
      <path d="M167 128l29-29h283l28 29v110l-29 37H194l-27-31z"/>
      <circle cx="187" cy="103" r="4"/><circle cx="492" cy="111" r="4"/><circle cx="190" cy="272" r="4"/><circle cx="491" cy="268" r="4"/>
    </>}
    {example === "bicycle" && <>
      <circle cx="498" cy="194" r="140"/><circle cx="498" cy="194" r="132"/>
      <path d="M179 194l287-84 32 84H179L129 77m337 33-21-43m-30 0h58M498 54v280M358 194h280"/>
    </>}
    {example === "watch" && <>
      <circle cx="340" cy="192" r="150"/><circle cx="340" cy="192" r="158"/>
      <path d="M328 33V22h24v11m-24 318v12h24v-12"/>
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M340 52v13" transform={`rotate(${i * 30} 340 192)`}/>)}
    </>}
    {example === "steering" && <>
      <path d="M340 47v137M85 184h510M102 184l71 54h51m352-54-71 54h-51"/>
      <circle cx="340" cy="70" r="38"/><path d="M306 59l34 15 33-15m-33 15v30"/>
      <rect x="72" y="141" width="42" height="91" rx="11"/><rect x="566" y="141" width="42" height="91" rx="11"/>
    </>}
  </g>;
}

export function GearIllustration({ kind }: { kind: "herringbone" | "hypoid" | "internal" | "harmonic" }) {
  const id = useId();
  return <svg viewBox="80 2 243 216" className="mechanism-svg" role="img" aria-label={`${kind} gear illustration`}>
    <MetalDefs id={id}/>
    {kind === "herringbone" && <>
      <g transform="translate(145 113)"><GearFace id={id} teeth={32} size={3.3} helix={-50} metal="copper"/></g>
      <g transform="translate(250 113)"><GearFace id={id} teeth={32} size={3.3} helix={50}/></g>
      <path d="M125 82l31 27-31 27m17-54 31 27-31 27m82-54 31 27-31 27m17-54 31 27-31 27" fill="none" stroke="#eee0d4" strokeWidth="1.5" opacity=".72"/>
    </>}
    {kind === "hypoid" && <>
      <path d="M218 37v144M63 147h145" stroke="#7891a8" strokeDasharray="4 6"/>
      <g transform="translate(218 81) scale(1 .62)"><GearFace id={id} teeth={43} size={2.8}/></g>
      <g transform="translate(163 146) scale(.62 1)"><GearFace id={id} teeth={25} size={3.1} metal="copper"/></g>
    </>}
    {kind === "internal" && <g transform="translate(211 109) scale(3)">
      <path d={"M-29 0a29 29 0 1 0 58 0a29 29 0 1 0-58 0Z" + gearPath(50, true)} fillRule="evenodd" fill={metalFill(id, "steel")} stroke="#aeb8c6" strokeWidth=".35"/>
      <g transform="translate(-13 0)"><GearFace id={id} teeth={24} metal="copper"/></g>
    </g>}
    {kind === "harmonic" && <>
      <g transform="translate(200 109) scale(3)">
        <path d={"M-31 0a31 31 0 1 0 62 0a31 31 0 1 0-62 0Z" + gearPath(54, true)} fillRule="evenodd" fill={metalFill(id, "steel")} stroke="#aeb8c6" strokeWidth=".35"/>
        <path d={gearPath(52)} transform="scale(1 .83)" fill={metalFill(id, "copper")} stroke="#efbd9d" strokeWidth=".25"/>
        <ellipse rx="19" ry="15.5" fill={well(id)}/><ellipse rx="18" ry="10" fill={metalFill(id, "ink")} stroke="#b0b3b9" strokeWidth=".3"/><circle r="5" fill={well(id)}/>
      </g>
    </>}
  </svg>;
}
