export const TAU = Math.PI * 2;
export const PRESSURE_ANGLE = Math.PI / 9;
export const PLANET_COUNT = 3;

export type Mechanism = "spur" | "helical" | "bevel" | "worm" | "planetary" | "rack-and-pinion" | "train" | "compound" | "chain";
export type PlanetMode = "ring-fixed" | "sun-fixed" | "carrier-fixed" | "direct";

export interface Settings {
  driver: number;
  driven: number;
  third: number;
  fourth: number;
  rpm: number;
  torque: number;
  module: number;
  helix: number;
  starts: number;
  mode: PlanetMode;
  direction: 1 | -1;
}

export const defaults: Settings = {
  driver: 24, driven: 48, third: 48, fourth: 60, rpm: 120, torque: 10,
  module: 2, helix: 25, starts: 2, mode: "ring-fixed", direction: 1,
};

export const initialSettings: Record<Mechanism, Settings> = {
  spur: defaults,
  helical: { ...defaults, driven: 36 },
  bevel: { ...defaults, driven: 36 },
  worm: { ...defaults, driven: 40 },
  planetary: { ...defaults, driven: 18 },
  "rack-and-pinion": defaults,
  train: { ...defaults, driven: 30 },
  compound: { ...defaults, third: 24 },
  chain: { ...defaults, driver: 42, driven: 21, rpm: 75 },
};

export const planetModes: { id: PlanetMode; label: string }[] = [
  { id: "ring-fixed", label: "Ring fixed · sun → carrier" },
  { id: "sun-fixed", label: "Sun fixed · ring → carrier" },
  { id: "carrier-fixed", label: "Carrier fixed · sun → ring" },
  { id: "direct", label: "Direct drive · sun and ring locked" },
];

export const pitchDiameter = (teeth: number, module: number) => teeth * module;
export const radiansPerSecond = (rpm: number) => rpm * TAU / 60;
export const mechanicalPower = (torque: number, rpm: number) => torque * radiansPerSecond(rpm);

export function rackDisplacement(driverRadians: number, teeth: number, module: number) {
  return driverRadians * pitchDiameter(teeth, module) / 2;
}

export function planetaryAssembly(sun: number, planet: number, module = 1) {
  const ring = sun + 2 * planet;
  const orbit = module * (sun + planet) / 2;
  const spacing = 2 * orbit * Math.sin(Math.PI / PLANET_COUNT);
  const clearance = spacing - module * (planet + 2);
  const validPhase = (sun + ring) % PLANET_COUNT === 0;
  return { ring, orbit, clearance, validPhase, valid: validPhase && clearance > 0 };
}

export function planetaryMotion(sunTeeth: number, planetTeeth: number, mode: PlanetMode) {
  const { ring: ringTeeth } = planetaryAssembly(sunTeeth, planetTeeth);
  const total = sunTeeth + ringTeeth;
  let sun = 1;
  let ring = 0;
  let carrier = sunTeeth / total;
  if (mode === "sun-fixed") {
    sun = 0;
    ring = 1;
    carrier = ringTeeth / total;
  } else if (mode === "carrier-fixed") {
    ring = -sunTeeth / ringTeeth;
    carrier = 0;
  } else if (mode === "direct") {
    ring = 1;
    carrier = 1;
  }
  const planet = carrier - (sun - carrier) * sunTeeth / planetTeeth;
  return { sun, ring, carrier, planet, output: mode === "carrier-fixed" ? ring : carrier };
}

export function solve(mechanism: Mechanism, settings: Settings) {
  const { driver, driven, third, fourth, starts, module, direction, torque, rpm, mode } = settings;
  const inputRPM = direction * rpm;
  const driverDiameter = pitchDiameter(driver, module);
  const drivenDiameter = pitchDiameter(driven, module);
  const center = (driverDiameter + drivenDiameter) / 2;
  const planets = planetaryMotion(driver, driven, mode);
  const firstMesh = -driver / driven;
  let outputFactor = firstMesh;
  if (mechanism === "worm") outputFactor = -starts / driven;
  if (mechanism === "planetary") outputFactor = planets.output;
  if (mechanism === "train") outputFactor = driver / third;
  if (mechanism === "compound") outputFactor = firstMesh * (-third / fourth);
  if (mechanism === "chain") outputFactor = driver / driven;
  if (mechanism === "rack-and-pinion") outputFactor = 1;
  const ratio = 1 / Math.abs(outputFactor);
  return {
    inputRPM, outputRPM: inputRPM * outputFactor, outputFactor, firstMesh, planets,
    ratio, outputTorque: torque * ratio, driverDiameter, drivenDiameter, center,
    ringTeeth: driver + 2 * driven,
    travelPerTurn: rackDisplacement(TAU, driver, module),
    linearVelocity: rackDisplacement(radiansPerSecond(inputRPM), driver, module),
  };
}

export function involute(radius: number, t: number) {
  return {
    x: radius * (Math.cos(t) + t * Math.sin(t)),
    y: radius * (Math.sin(t) - t * Math.cos(t)),
  };
}

export const polar = (radius: number, angle: number) => ({
  x: radius * Math.cos(angle), y: radius * Math.sin(angle),
});

const paths = new Map<string, string>();
const point = (x: number, y: number) => `${x.toFixed(3)},${y.toFixed(3)}`;

/** Unit-module profile. Flanks use a 20° involute with a simplified root transition. */
export function gearPath(teeth: number, internal = false) {
  const key = `${teeth}/${internal}`;
  const cached = paths.get(key);
  if (cached) return cached;
  const pitch = teeth / 2;
  const base = pitch * Math.cos(PRESSURE_ANGLE);
  const root = internal ? pitch + 1.25 : pitch - 1.25;
  const tip = internal ? pitch - 1 : pitch + 1;
  const toothAngle = TAU / teeth;
  const involuteAngle = (radius: number) => {
    const t = Math.sqrt(Math.max(0, (radius / base) ** 2 - 1));
    const p = involute(base, t);
    return Math.atan2(p.y, p.x);
  };
  const halfWidth = (radius: number) => {
    const taper = involuteAngle(pitch) - involuteAngle(radius);
    return toothAngle / 4 + (internal ? -taper : taper);
  };
  const commands: string[] = [];
  for (let tooth = 0; tooth < teeth; tooth++) {
    const center = toothAngle * tooth;
    const edge = toothAngle / 2;
    const flank = (radius: number, side: number) => polar(radius, center + side * halfWidth(radius));
    const points = [polar(root, center - edge), flank(root, -1)];
    for (let step = 1; step <= 5; step++) points.push(flank(root + (tip - root) * step / 5, -1));
    points.push(polar(tip, center));
    for (let step = 5; step >= 0; step--) points.push(flank(root + (tip - root) * step / 5, 1));
    points.push(polar(root, center + edge));
    for (const p of points) commands.push(`${commands.length ? "L" : "M"}${point(p.x, p.y)}`);
  }
  const path = commands.join("") + "Z";
  if (paths.size >= 160) paths.delete(paths.keys().next().value!);
  paths.set(key, path);
  return path;
}

/** Orient a gap on the output along the line to the driving tooth. */
export function meshPhase(contactAngle: number, drivenTeeth: number) {
  return contactAngle + Math.PI - Math.PI / drivenTeeth;
}

export interface Preset {
  id: string;
  title: string;
  description: string;
  mechanism: Mechanism;
  settings: Settings;
}

export const presets: Preset[] = [
  { id: "speed", title: "Speed multiplier", description: "Trade torque for faster rotation.", mechanism: "spur", settings: { ...defaults, driver: 48, driven: 24 } },
  { id: "torque", title: "Torque multiplier", description: "Slow the output and increase ideal torque.", mechanism: "spur", settings: defaults },
  { id: "equal", title: "Equal-speed transmission", description: "Reverse direction at the same speed.", mechanism: "spur", settings: { ...defaults, driven: 24 } },
  { id: "idler", title: "Three-gear train", description: "Put an idler between the input and output.", mechanism: "train", settings: initialSettings.train },
  { id: "compound", title: "Compound gear reduction", description: "Stack two reductions on a shared shaft.", mechanism: "compound", settings: initialSettings.compound },
  { id: "planetary", title: "Planetary reduction", description: "Hold the ring and drive the sun.", mechanism: "planetary", settings: initialSettings.planetary },
  { id: "worm", title: "Worm gear reduction", description: "Get a large reduction across crossed axes.", mechanism: "worm", settings: initialSettings.worm },
  { id: "rack", title: "Rack and pinion", description: "Turn a rotation into linear travel.", mechanism: "rack-and-pinion", settings: defaults },
];
