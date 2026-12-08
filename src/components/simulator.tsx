"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Maximize2, Minimize2, MoveHorizontal, Pause, Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useAutoplay } from "@/lib/use-autoplay";
import { MechanismArt, type ApplicationExample } from "./gear-art";
import { Button } from "./ui/button";
import { initialSettings, planetaryAssembly, planetModes, rackDisplacement, solve, TAU, type Mechanism, type Settings } from "@/lib/engine";
import { defaultDisplay, studioOptions, useStudioStore, type Display } from "@/lib/studio-store";

const formatted = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const number = (value: number) => formatted.format(Math.abs(value) < .005 ? 0 : value);
const signedRPM = (value: number) => value === 0 ? "0 rpm" : `${number(Math.abs(value))} rpm ${value > 0 ? "↻" : "↺"}`;

type NumericKey = Exclude<keyof Settings, "mode" | "direction">;

export function Range({ label, value, min, max, step = 1, unit = "", onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (value: number) => void;
}) {
  const id = useId();
  return <div className="control-range">
    <label htmlFor={id}>{label}</label><output htmlFor={id}>{number(value)}{unit}</output>
    <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={`${number(value)}${unit}`}
      style={{ "--range-fill": `${(value - min) / (max - min) * 100}%` } as React.CSSProperties}
      onChange={(event) => onChange(event.target.valueAsNumber)}/>
  </div>;
}

export function SelectControl({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  const id = useId();
  return <div className="select-control"><label htmlFor={id}>{label}</label><div>
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
    <ChevronDown size={15} aria-hidden="true"/>
  </div></div>;
}

interface RangeSpec { key: NumericKey; label: string; min: number; max: number; step?: number; unit?: string }
const driver = { key: "driver", label: "Driver teeth", min: 18, max: 72 } as const;
const driven = { key: "driven", label: "Driven teeth", min: 18, max: 72 } as const;
const rpm = { key: "rpm", label: "Input speed", min: 0, max: 600, unit: " rpm" } as const;
const torque = { key: "torque", label: "Input torque", min: 0, max: 50, step: .5, unit: " N·m" } as const;
const moduleControl = { key: "module", label: "Gear module", min: .5, max: 5, step: .25, unit: " mm" } as const;
const controls: Record<Mechanism, RangeSpec[]> = {
  spur: [driver, driven, rpm, torque, moduleControl],
  helical: [driver, driven, { key: "helix", label: "Helix angle", min: 0, max: 45, unit: "°" }, rpm],
  bevel: [driver, driven, rpm],
  worm: [{ key: "starts", label: "Worm starts", min: 1, max: 4 }, { ...driven, label: "Wheel teeth", min: 20, max: 80 }, rpm],
  planetary: [{ ...driver, label: "Sun teeth", max: 54 }, { ...driven, label: "Planet teeth", max: 72 }, rpm],
  "rack-and-pinion": [{ ...driver, label: "Pinion teeth" }, moduleControl, rpm],
  train: [driver, { ...driven, label: "Idler teeth" }, { ...driven, key: "third", label: "Output teeth" }, rpm, torque],
  compound: [driver, { ...driven, label: "First driven teeth" }, { ...driver, key: "third", label: "Second driver teeth" }, { ...driven, key: "fourth", label: "Output teeth" }, rpm, torque],
  chain: [{ ...driver, label: "Front sprocket teeth", min: 22, max: 56 }, { ...driven, label: "Rear sprocket teeth", min: 11, max: 42 }, { ...rpm, label: "Pedal cadence", max: 140 }],
};

function Measurements({ mechanism, settings, distance }: { mechanism: Mechanism; settings: Settings; distance: React.RefObject<HTMLOutputElement | null> }) {
  const result = solve(mechanism, settings);
  let stats: [string, string][] = [
    ["Gear ratio", `${number(result.ratio)} : 1`],
    [mechanism === "chain" ? "Wheel speed" : "Output speed", mechanism === "bevel" || mechanism === "worm" ? `${number(Math.abs(result.outputRPM))} rpm` : signedRPM(result.outputRPM)],
  ];
  if (mechanism === "spur") stats.push(["Ideal output torque", `${number(result.outputTorque)} N·m`],
    ["Pitch diameters", `${number(result.driverDiameter)} / ${number(result.drivenDiameter)} mm`],
    ["Center distance", `${number(result.center)} mm`]);
  if (mechanism === "helical") stats.push(["Helix angle", `${settings.helix}°`]);
  if (mechanism === "bevel") stats.push(["Shaft angle", "90°"]);
  if (mechanism === "worm" || mechanism === "chain") stats.push(["Ideal torque multiplication", `${number(result.ratio)}×`]);
  if (mechanism === "train" || mechanism === "compound") stats.push(["Ideal output torque", `${number(result.outputTorque)} N·m`]);
  if (mechanism === "planetary") stats.push(["Ring teeth", String(result.ringTeeth)], ["Sun speed", signedRPM(result.inputRPM * result.planets.sun)],
    ["Carrier speed", signedRPM(result.inputRPM * result.planets.carrier)], ["Ring speed", signedRPM(result.inputRPM * result.planets.ring)]);
  if (mechanism === "rack-and-pinion") stats = [
    ["Linear velocity", `${number(Math.abs(result.linearVelocity))} mm/s ${!result.linearVelocity ? "" : result.linearVelocity > 0 ? "←" : "→"}`.trim()],
    ["Pitch diameter", `${number(result.driverDiameter)} mm`], ["Travel per revolution", `${number(result.travelPerTurn)} mm`],
  ];
  return <dl className="measurements">
    {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    {mechanism === "rack-and-pinion" && <div><dt>Linear displacement</dt><dd><output ref={distance} aria-live="off">0 mm</output></dd></div>}
  </dl>;
}

interface ApplicationPresentation {
  example: ApplicationExample;
  primaryControl?: (selectSettings: (settings: Settings) => void) => ReactNode;
}

interface WorkbenchProps {
  mechanism: Mechanism; title: string; settings: Settings; resetSettings: Settings;
  onSettings: (settings: Settings) => void; display: Display; onDisplay: (display: Display) => void;
  studio?: boolean;
  application?: ApplicationPresentation;
  context?: ReactNode;
}

function Workbench({ mechanism, title, settings, resetSettings, onSettings, display, onDisplay, studio = false, application, context }: WorkbenchProps) {
  const autoplay = useAutoplay();
  const [playingChoice, setPlaying] = useState<boolean>();
  const [inspector, setInspector] = useState(true);
  const [draft, setDraft] = useState<Partial<Settings>>({});
  const [planetError, setPlanetError] = useState("");
  const [manual, setManual] = useState(0);
  const [revision, setRevision] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [fallback, setFallback] = useState(false);
  const fullscreenTarget = useRef<HTMLDivElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const angle = useRef(0);
  const manualBase = useRef(0);
  const distance = useRef<HTMLOutputElement>(null);
  const displayedDisplacement = useRef("");
  const playing = playingChoice ?? (autoplay && application?.example !== "steering");
  const inspectorId = useId();
  const displayId = useId();

  useEffect(() => {
    const change = () => setFullscreen(document.fullscreenElement === fullscreenTarget.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  useEffect(() => {
    if (!fallback) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFallback(false);
        fullscreenButton.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [fallback]);

  function updateDistance(value: number, parameters = settings) {
    if (!distance.current) return;
    const next = rackDisplacement(value, parameters.driver, parameters.module);
    const text = `${number(Math.round(Math.abs(next) * 10) / 10)} mm${Math.abs(next) < .05 ? "" : next > 0 ? " ←" : " →"}`;
    if (text !== displayedDisplacement.current) {
      distance.current.value = text;
      displayedDisplacement.current = text;
    }
  }

  function update(changes: Partial<Settings>) {
    const candidate = { ...settings, ...draft, ...changes };
    if (mechanism === "planetary") {
      const fit = planetaryAssembly(candidate.driver, candidate.driven);
      if (!fit.valid) {
        if (changes.driver !== undefined || changes.driven !== undefined) {
          setDraft({ driver: candidate.driver, driven: candidate.driven });
          setPlanetError(fit.validPhase ? "The planet tips overlap. Reduce the planet tooth count or increase the sun tooth count."
            : `A ${fit.ring}-tooth ring and this sun cannot mesh with three equally spaced planets. Adjust the sun or planet teeth by another step.`);
        } else {
          onSettings({ ...settings, ...changes });
        }
        return;
      }
      setDraft({});
      setPlanetError("");
    }
    onSettings(candidate);
    updateDistance(angle.current, candidate);
  }

  function setAngle(degrees: number) {
    if (playing) manualBase.current = angle.current - manual * TAU / 360;
    setPlaying(false);
    setManual(degrees);
    angle.current = manualBase.current + degrees * TAU / 360;
    updateDistance(angle.current);
    setRevision((value) => value + 1);
  }

  function pauseOrPlay() {
    if (playing) {
      const degrees = angle.current * 360 / TAU;
      const sliderDegrees = Math.round((((degrees + 360) % 720 + 720) % 720) - 360);
      manualBase.current = angle.current - sliderDegrees * TAU / 360;
      setManual(sliderDegrees);
    }
    setPlaying(!playing);
  }

  function resetTo(parameters: Settings) {
    angle.current = 0;
    manualBase.current = 0;
    updateDistance(0);
    setDraft({});
    setPlanetError("");
    setManual(0);
    setRevision((value) => value + 1);
    onSettings(parameters);
  }

  async function toggleFullscreen() {
    if (fallback) {
      setFallback(false);
      return;
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    try {
      if (!fullscreenTarget.current?.requestFullscreen) throw new Error("Fullscreen is unavailable");
      await fullscreenTarget.current.requestFullscreen();
    } catch {
      setFallback(true);
    }
  }

  const featuredKey = application?.example === "bicycle" ? "driver" : application?.example === "watch" ? "rpm" : undefined;
  const featuredSpec = controls[mechanism].find(({ key }) => key === featuredKey);
  const manualRotation = <Range label="Manual rotation" value={manual} min={-360} max={360} unit="°" onChange={setAngle}/>;
  const featuredControl = application?.primaryControl?.(resetTo) ??
    (featuredSpec ? renderRange(featuredSpec) : application?.example === "steering" ? manualRotation : null);

  function renderRange({ key, ...spec }: RangeSpec) {
    return <Range key={key} {...spec} value={draft[key] ?? settings[key]} onChange={(value) => update({ [key]: value })}/>;
  }

  const parameters = <>
    {controls[mechanism].filter(({ key }) => key !== featuredKey).map(renderRange)}
    {mechanism === "planetary" && <SelectControl label="Transmission configuration" value={settings.mode}
      onChange={(mode) => update({ mode: mode as Settings["mode"] })}>
      {planetModes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
    </SelectControl>}
    {planetError && <p className="validation" role="alert">{planetError} Showing the last valid assembly.</p>}
    <SelectControl label="Rotation direction" value={String(settings.direction)} onChange={(direction) => update({ direction: direction === "1" ? 1 : -1 })}>
      <option value="1">Clockwise</option><option value="-1">Counterclockwise</option>
    </SelectControl>
    <details className="view-settings">
      <summary id={displayId}>Playback and overlays</summary>
      <div aria-labelledby={displayId}>
        <Range label="Animation speed" value={display.speed} min={.25} max={2} step={.25} unit="×" onChange={(speed) => onDisplay({ ...display, speed })}/>
        {application?.example !== "steering" && manualRotation}
        {([["pitch", "Pitch circles"], ["labels", "Labels"], ["directions", "Direction indicators"]] as const).map(([key, label]) =>
          <label className="display-check" key={key}><input type="checkbox" checked={display[key]} onChange={(event) => onDisplay({ ...display, [key]: event.target.checked })}/>{label}</label>)}
      </div>
    </details>
  </>;

  const visualKey = [mechanism, settings.driver, settings.driven, settings.third, settings.fourth, settings.helix, settings.starts, settings.mode].join("/");
  const sidebar = application ? <aside className="inspector example-inspector">
    <div className="example-control">{featuredControl}</div>
    <details className="example-settings">
      <summary>All parameters</summary>
      <div className="inspector-content">{parameters}</div>
    </details>
  </aside> : <aside className="inspector">
    <button type="button" className="inspector-toggle" aria-controls={inspectorId} aria-expanded={inspector} onClick={() => setInspector(!inspector)}>
      <SlidersHorizontal size={17}/> Parameters <ChevronDown size={17}/>
    </button>
    <div id={inspectorId} hidden={!inspector} className="inspector-content">{parameters}</div>
  </aside>;
  return <section className={studio ? "workbench studio-workbench" : application ? `workbench application-workbench application-${application.example}` : context ? "workbench detail-workbench" : "workbench"} aria-label={title + " simulator"}>
    <div className={inspector || context ? "workbench-grid" : "workbench-grid inspector-closed"}>
      <div className="workbench-main">
        <div ref={fullscreenTarget} className={fallback ? "sim-stage fallback-fullscreen" : "sim-stage"}>
          <div className="sim-stage-top"><span>{title}</span></div>
          <MechanismArt key={visualKey} mechanism={mechanism} settings={settings} angle={angle} revision={revision}
            label={title + " animated diagram"} overlay={display} example={application?.example}
            playback={{ rpm: settings.rpm, direction: settings.direction, playing, speed: display.speed }}
            onAngle={mechanism === "rack-and-pinion" ? updateDistance : undefined}/>
          <div className="sim-toolbar" role="group" aria-label="Simulation playback">
            <Button type="button" size="icon" variant="ghost" onClick={pauseOrPlay} aria-label={playing ? "Pause simulation" : "Play simulation"} title={playing ? "Pause simulation" : "Play simulation"}>
              {playing ? <Pause size={18}/> : <Play size={18}/>}
            </Button>
            <Button type="button" size="icon" variant="ghost" onClick={() => resetTo(resetSettings)} aria-label="Reset simulation" title="Reset simulation"><RotateCcw size={17}/></Button>
            <Button type="button" size="icon" variant="ghost" onClick={() => update({ direction: settings.direction === 1 ? -1 : 1 })}
              aria-label="Reverse rotation" title="Reverse rotation"><MoveHorizontal size={18}/></Button>
            <span className="toolbar-divider"/>
            <button ref={fullscreenButton} type="button" className="button button-ghost button-icon" onClick={toggleFullscreen}
              aria-label={fullscreen || fallback ? "Exit fullscreen" : "Fullscreen"} title={fullscreen || fallback ? "Exit fullscreen" : "Fullscreen"}>
              {fullscreen || fallback ? <Minimize2 size={17}/> : <Maximize2 size={17}/>}
            </button>
          </div>
        </div>
        <Measurements mechanism={mechanism} settings={settings} distance={distance}/>
        <p className="sim-footnote">Playback is scaled for visibility. Measurements use the input RPM and ideal kinematics.</p>
      </div>
      {context ? <div className="detail-rail">{sidebar}{context}</div> : sidebar}
    </div>
  </section>;
}

export function Simulator({ mechanism, title, initial = initialSettings[mechanism], defaults = initial, application, context }: {
  mechanism: Mechanism; title: string; initial?: Settings; defaults?: Settings; application?: ApplicationPresentation; context?: ReactNode;
}) {
  const [settings, setSettings] = useState(initial);
  const [display, setDisplay] = useState(defaultDisplay);
  return <Workbench {...{ mechanism, title, settings, display }} resetSettings={defaults} onSettings={setSettings} onDisplay={setDisplay} application={application} context={context}/>;
}

export function Studio() {
  const { config, display, setConfig, setDisplay } = useStudioStore();
  useEffect(() => { void useStudioStore.persist.rehydrate(); }, []);
  const preset = studioOptions.find((option) => option.id === config.id) ?? studioOptions[1];
  return <>
    <header className="studio-heading">
      <div><h1>Gear Studio</h1><p>{preset.description}</p></div>
      <div className="studio-selection"><SelectControl label="Studio preset" value={preset.id} onChange={(id) => {
        const option = studioOptions.find((item) => item.id === id);
        if (option) setConfig({ id: option.id, settings: option.settings });
      }}>
        <optgroup label="Presets">{studioOptions.slice(0, 8).map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</optgroup>
        <optgroup label="More mechanisms">{studioOptions.slice(8).map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</optgroup>
      </SelectControl></div>
    </header>
    <Workbench key={preset.id} mechanism={preset.mechanism} title={preset.title} settings={config.settings} resetSettings={preset.settings}
      onSettings={(settings) => setConfig({ id: preset.id, settings })} display={display} onDisplay={setDisplay} studio/>
  </>;
}
