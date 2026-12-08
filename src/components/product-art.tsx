"use client";

import { useId, useRef } from "react";
import { gearPath, initialSettings, meshPhase, planetaryAssembly, polar, solve, TAU } from "@/lib/engine";
import { useArtClock } from "./gear-art";

type Finish = "copper" | "steel" | "graphite";

const finishes = {
  copper: { face: ["#f4d2a9", "#c48658", "#9c5e39", "#e8ad79", "#603c2c"], side: "#704027", bevel: "#f8d6b2" },
  steel: { face: ["#e9edf0", "#9aa6ae", "#657078", "#d6dee0", "#3e4851"], side: "#56616a", bevel: "#f5f7f8" },
  graphite: { face: ["#939fa5", "#545e66", "#32383d", "#737c82", "#20282d"], side: "#383c40", bevel: "#cad4d6" },
} as const;

function ring(radius: number) {
  return `M${radius} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0a${radius} ${radius} 0 1 0 ${radius * 2} 0Z`;
}

function FinishDefs({ id, finish }: { id: string; finish: Finish }) {
  const colors = finishes[finish];
  return <>
    <linearGradient id={id + "-face"} x1=".1" y1="0" x2=".91" y2=".98">
      <stop stopColor={colors.face[1]}/><stop offset=".18" stopColor={colors.face[0]}/>
      <stop offset=".34" stopColor={colors.face[1]}/><stop offset=".49" stopColor={colors.face[2]}/>
      <stop offset=".58" stopColor={colors.face[1]}/><stop offset=".73" stopColor={colors.face[3]}/>
      <stop offset=".89" stopColor={colors.face[1]}/><stop offset="1" stopColor={colors.face[4]}/>
    </linearGradient>
    <linearGradient id={id + "-wall"} x1="0" y1="0" x2="0" y2="1">
      <stop stopColor={colors.bevel}/><stop offset=".23" stopColor={colors.face[1]}/>
      <stop offset=".63" stopColor={colors.side}/><stop offset=".88" stopColor={colors.face[4]}/>
      <stop offset="1" stopColor={colors.face[2]}/>
    </linearGradient>
    <linearGradient id={id + "-edge"} x1=".14" y1=".02" x2=".7" y2="1">
      <stop stopColor={colors.bevel}/><stop offset=".4" stopColor={colors.face[0]}/>
      <stop offset=".57" stopColor={colors.side}/><stop offset=".78" stopColor={colors.face[3]}/>
      <stop offset="1" stopColor={colors.face[4]}/>
    </linearGradient>
    <radialGradient id={id + "-recess"} cx=".46" cy=".69" r=".76">
      <stop stopColor={colors.face[2]}/><stop offset=".65" stopColor={colors.face[4]}/>
      <stop offset="1" stopColor="#151618"/>
    </radialGradient>
  </>;
}

function Machining({ radius, fine }: { radius: number; fine: boolean }) {
  const count = fine ? 72 : 23;
  const tracks = Array.from({ length: count }, (_, i) => {
    const noise = Math.sin(i * 43.7) * .18;
    return ring(+(radius * (.29 + .61 * (i + noise) / count)).toFixed(3));
  });
  const light = tracks.filter((_, i) => i % 3 !== 1).join("");
  const dark = tracks.filter((_, i) => i % 3 === 1).join("");
  return <g fill="none" aria-hidden="true">
    <path d={light} stroke="#fff" strokeOpacity={fine ? ".19" : ".24"} strokeWidth=".046"/>
    <path d={dark} stroke="#221a14" strokeOpacity=".19" strokeWidth=".065"/>
  </g>;
}

function MachinedGear({ x, y, teeth, scale, finish, phase = 0, factor, detailed = false }: {
  x: number; y: number; teeth: number; scale: number; finish: Finish;
  phase?: number; factor?: number; detailed?: boolean;
}) {
  const id = useId();
  const radius = teeth / 2;
  const tooth = gearPath(teeth);
  const thickness = Math.min(2.2, radius * .16);
  const hub = radius * .29;
  const dish = radius * .76;
  const pockets = teeth >= 24 ? 6 : 5;
  const fill = `url(#${id}-face)`;
  const edge = `url(#${id}-edge)`;
  const recess = `url(#${id}-recess)`;
  const spin = { "data-spin": factor, "data-phase": phase, transform: `rotate(${phase * 180 / Math.PI})` };

  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <defs>
      <FinishDefs id={id} finish={finish}/>
      <path id={id + "-outline"} d={tooth} {...spin}/>
      <clipPath id={id + "-silhouette"}><use href={`#${id}-outline`}/></clipPath>
    </defs>
    <use href={`#${id}-outline`} x={thickness * .5} y={thickness + .13}
      fill="#201e1c" opacity=".19" stroke="#201e1c" strokeWidth=".7"/>
    {Array.from({ length: 13 }, (_, i) => {
      const z = thickness * (1 - i / 13);
      return <use key={i} href={`#${id}-outline`} x={z * .42} y={z} fill={`url(#${id}-wall)`}/>;
    })}
    <g clipPath={`url(#${id}-silhouette)`}>
      <rect x={-radius - 2} y={-radius - 2} width={(radius + 2) * 2} height={(radius + 2) * 2} fill={fill}/>
      <Machining radius={radius} fine={detailed}/>
      <use href={`#${id}-outline`} fill="none" stroke={edge} strokeWidth=".42"/>
    </g>
    <circle r={radius - 1.62} fill="none" stroke={edge} strokeWidth=".22"/>
    <circle r={dish + .32} fill="none" stroke={finishes[finish].side} strokeOpacity=".48" strokeWidth=".18"/>
    <circle r={dish} fill={recess} stroke={edge} strokeWidth=".48"/>
    <circle r={dish - .48} fill={fill} opacity=".71"/>
    <circle r={dish - .82} fill="none" stroke={edge} strokeWidth=".13"/>
    <g {...spin}>
      {Array.from({ length: pockets }, (_, i) => {
        const center = polar(radius * .556, (i + .5) * TAU / pockets);
        const opening = radius * .119;
        return <g key={i} transform={`translate(${center.x} ${center.y})`}>
          <circle r={opening + .45} fill={edge}/>
          <circle r={opening} fill={recess} stroke={finishes[finish].side} strokeWidth=".13"/>
          <circle r={opening * .74} cy=".14" fill="#242629" opacity=".39"/>
          <path d={`M${-opening * .75} ${opening * .52}Q0 ${opening * 1.1} ${opening * .75} ${opening * .52}`}
            fill="none" stroke={finishes[finish].bevel} opacity=".43" strokeWidth=".15"/>
        </g>;
      })}
    </g>
    <circle r={hub + .8} cy=".24" fill={recess}/>
    <circle r={hub + .34} fill={edge}/>
    <circle r={hub} fill={fill}/>
    <circle r={hub * .74} fill="none" stroke={edge} strokeWidth=".16"/>
    <circle r={hub * .55} fill={recess} stroke={edge} strokeWidth=".32"/>
    <g {...spin}><path d={`M${-hub * .45} ${hub * .11}L${hub * .44} ${-hub * .12}`}
      stroke={finishes[finish].bevel} opacity=".44" strokeWidth=".16" strokeLinecap="round"/></g>
  </g>;
}

export function HeroGears({ playing }: { playing: boolean }) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const angle = useRef(0);
  useArtClock(svg, { playback: { rpm: 28, direction: 1, playing, speed: .52 }, angle });

  const center = { x: 540, y: 181 };
  const driver = 42;
  const scale = 7.2;
  const satellites = [
    { teeth: 20, contact: 2.98, finish: "graphite" as const },
    { teeth: 28, contact: -.18, finish: "steel" as const },
  ];
  const anchor = satellites[1].contact;
  return <svg ref={svg} className="hero-svg" viewBox="157 29 755 322" role="img" aria-label="Three machined gears in copper, graphite, and steel, turning in mesh">
    <defs>
      <radialGradient id={id + "-shadow"}>
        <stop stopColor="#33251b" stopOpacity=".23"/><stop offset=".57" stopColor="#44382e" stopOpacity=".11"/>
        <stop offset="1" stopColor="#44382e" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="524" cy="286" rx="365" ry="59" fill={`url(#${id}-shadow)`}/>
    <g transform="matrix(1 0 .17 .78 -43 29)">
      {satellites.map(({ teeth, contact, finish }) => {
        const offset = polar((driver + teeth) * scale / 2, contact);
        const delta = (contact - anchor) * driver;
        const phase = meshPhase(contact, teeth) + (delta - Math.round(delta / TAU) * TAU) / teeth;
        return <MachinedGear key={teeth} x={center.x + offset.x} y={center.y + offset.y} teeth={teeth}
          scale={scale} finish={finish} phase={phase} factor={-driver / teeth} detailed/>;
      })}
      <MachinedGear x={center.x} y={center.y} teeth={driver} scale={scale} finish="copper" phase={anchor} factor={1} detailed/>
    </g>
  </svg>;
}

export function ToothEngagement({ playing }: { playing: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const angle = useRef(0);
  const settings = initialSettings.spur;
  const scale = 18;
  const input = -settings.driver * scale / 2;
  const output = settings.driven * scale / 2;
  const { outputFactor } = solve("spur", settings);
  useArtClock(svg, { playback: { rpm: 16, direction: 1, playing, speed: .55 }, angle });

  return <svg ref={svg} viewBox="-306 -120 612 280" className="tooth-art" role="img"
    aria-label="A close view of two interlocking spur gear teeth at the pitch point">
    <g transform="matrix(1 0 .17 .9 0 2)">
      <MachinedGear x={input} y={0} teeth={settings.driver} scale={scale} finish="copper" factor={1} detailed/>
      <MachinedGear x={output} y={0} teeth={settings.driven} scale={scale} finish="steel"
        factor={outputFactor} phase={meshPhase(0, settings.driven)} detailed/>
    </g>
    <path d="M0 2L-37 73H-131" fill="none" stroke="#f7f7f7" strokeWidth="3.8" opacity=".88"/>
    <path d="M0 2L-37 73H-131" fill="none" stroke="#214a6c" strokeWidth="1.35"/>
    <circle cx="0" cy="2" r="4.2" fill="#eaf5ff" stroke="#214a6c" strokeWidth="1.3"/>
    <rect x="-223" y="60" width="101" height="26" rx="3" fill="#f3f0e9"/>
    <text x="-173" y="77" textAnchor="middle" className="art-label">Pitch point</text>
  </svg>;
}

export function PlanetPortrait() {
  const id = useId();
  const { driver, driven } = initialSettings.planetary;
  const { ring: ringTeeth, orbit } = planetaryAssembly(driver, driven);
  const outer = ringTeeth / 2 + 5.3;
  const edge = `url(#${id}-edge)`;
  const rim = ring(outer) + gearPath(ringTeeth, true);

  return <svg viewBox="-43 -42 86 87" className="planet-portrait" role="img"
    aria-label="A planetary gear assembly with a copper sun, three steel planet gears, and a toothed outer ring">
    <defs>
      <FinishDefs id={id} finish="graphite"/>
      <radialGradient id={id + "-floor-shadow"}>
        <stop stopColor="#000" stopOpacity=".47"/><stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="3" cy="35" rx="36" ry="8" fill={`url(#${id}-floor-shadow)`}/>
    <g transform="matrix(1 0 .09 .94 0 0)">
      <path d={rim} transform="translate(1 2)" fill={`url(#${id}-wall)`} fillRule="evenodd" stroke="#191d20" strokeWidth=".45"/>
      <path d={rim} fill={`url(#${id}-face)`} fillRule="evenodd" stroke={edge} strokeWidth=".45"/>
      <circle r={outer - .9} fill="none" stroke={edge} strokeOpacity=".64" strokeWidth=".32"/>
      <circle r={outer - 1.45} fill="none" stroke="#282c30" strokeWidth=".23"/>
      <circle r={outer - 2.12} fill="none" stroke={edge} strokeOpacity=".53" strokeWidth=".2"/>
      {Array.from({ length: 12 }, (_, i) => {
        const hole = polar(outer - 2.75, i * TAU / 12);
        return <circle key={i} cx={hole.x} cy={hole.y} r=".62" fill="#1d2225" stroke={edge} strokeWidth=".17"/>;
      })}
      <path d="M21 0 -10.5 18.2 -10.5 -18.2Z" fill="#465055" fillOpacity=".46" stroke={edge} strokeWidth=".36"/>
      <MachinedGear x={0} y={0} teeth={driver} scale={1} finish="copper" detailed/>
      {Array.from({ length: 3 }, (_, i) => {
        const azimuth = i * TAU / 3;
        const point = polar(orbit, azimuth);
        const phase = azimuth + Math.PI - Math.PI / driven + azimuth * driver / driven;
        return <MachinedGear key={i} x={point.x} y={point.y} teeth={driven} scale={1} finish="steel" phase={phase}/>;
      })}
    </g>
  </svg>;
}
