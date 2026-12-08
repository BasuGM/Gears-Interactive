import { describe, expect, it } from "vitest";
import { defaults, gearPath, involute, mechanicalPower, planetaryAssembly, planetaryMotion, presets, rackDisplacement, solve, TAU, type PlanetMode } from "../src/lib/engine";

describe("external meshes and gear geometry", () => {
  it("reduces 120 RPM and increases ideal torque for a 24-to-48 tooth pair", () => {
    const result = solve("spur", defaults);
    expect(result).toMatchObject({ ratio: 2, outputRPM: -60, outputTorque: 20, driverDiameter: 48, drivenDiameter: 96, center: 72 });
    expect(solve("spur", { ...defaults, direction: -1 }).outputRPM).toBe(60);
    expect(mechanicalPower(result.outputTorque, Math.abs(result.outputRPM))).toBeCloseTo(mechanicalPower(defaults.torque, defaults.rpm));
  });

  it("keeps the ratio and ideal torque defined at a stopped input", () => {
    expect(solve("spur", { ...defaults, rpm: 0 })).toMatchObject({ ratio: 2, outputTorque: 20 });
    expect(Math.abs(solve("spur", { ...defaults, rpm: 0 }).outputRPM)).toBe(0);
  });

  it("generates finite cached profiles and a tangent involute", () => {
    expect(gearPath(24)).toMatch(/^M[\d.-]+,[\d.-]+L.*Z$/);
    expect(gearPath(84, true)).not.toMatch(/NaN|Infinity/);
    expect(gearPath(24, true)).not.toBe(gearPath(24));
    const angle = .82;
    const point = involute(25, angle);
    const x = point.x - 25 * Math.cos(angle);
    const y = point.y - 25 * Math.sin(angle);
    expect(Math.hypot(x, y)).toBeCloseTo(25 * angle);
    expect(x * Math.cos(angle) + y * Math.sin(angle)).toBeCloseTo(0);
  });
});

describe("reductions and planetary kinematics", () => {
  it("uses the number of worm starts and reverses when the input reverses", () => {
    expect(solve("worm", { ...defaults, starts: 2, driven: 40 })).toMatchObject({ ratio: 20, outputRPM: -6, outputTorque: 200 });
    expect(solve("worm", { ...defaults, starts: 4, driven: 40, direction: -1 })).toMatchObject({ ratio: 10, outputRPM: 12 });
  });

  it("uses the end gears for an idler train and both stages for a compound train", () => {
    const idler = presets.find(({ id }) => id === "idler")!;
    const compound = presets.find(({ id }) => id === "compound")!;
    expect(solve(idler.mechanism, { ...idler.settings, driven: 54 })).toMatchObject({ ratio: 2, outputRPM: 60, outputTorque: 20 });
    expect(solve(compound.mechanism, compound.settings)).toMatchObject({ ratio: 5, outputRPM: 24, outputTorque: 50 });
  });

  it.each([
    ["ring-fixed", 1, 0, 2 / 7, 2 / 7],
    ["sun-fixed", 0, 1, 5 / 7, 5 / 7],
    ["carrier-fixed", 1, -.4, 0, -.4],
    ["direct", 1, 1, 1, 1],
  ] satisfies [PlanetMode, number, number, number, number][])("solves %s with three physically consistent mesh speeds", (mode, sun, ring, carrier, output) => {
    const motion = planetaryMotion(24, 18, mode);
    expect(motion).toMatchObject({ sun, ring, carrier, output });
    expect(24 * (motion.sun - motion.carrier) + 60 * (motion.ring - motion.carrier)).toBeCloseTo(0);
    expect(18 * (motion.planet - motion.carrier)).toBeCloseTo(60 * (motion.ring - motion.carrier));
  });

  it("validates both the tooth phase and tip clearance of three planets", () => {
    expect(planetaryAssembly(24, 18)).toMatchObject({ ring: 60, orbit: 21, valid: true });
    expect(planetaryAssembly(25, 18)).toMatchObject({ validPhase: false, valid: false });
    const overlap = planetaryAssembly(6, 72);
    expect(overlap).toMatchObject({ validPhase: true, valid: false });
    expect(overlap.clearance).toBeLessThan(0);
  });
});

describe("rack and pinion", () => {
  it("keeps signed displacement and velocity continuous across revolutions", () => {
    const clockwise = solve("rack-and-pinion", defaults);
    const counterclockwise = solve("rack-and-pinion", { ...defaults, direction: -1 });
    expect(clockwise.travelPerTurn).toBeCloseTo(Math.PI * 48);
    expect(clockwise.linearVelocity).toBeCloseTo(Math.PI * 96);
    expect(counterclockwise.linearVelocity).toBeCloseTo(-Math.PI * 96);
    expect(rackDisplacement(-TAU * 3.25, 24, 2)).toBeCloseTo(-3.25 * clockwise.travelPerTurn);
    expect(rackDisplacement(TAU * 3.25, 24, 2)).toBeCloseTo(3.25 * clockwise.travelPerTurn);
  });
});
