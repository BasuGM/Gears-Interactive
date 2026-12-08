import type { Mechanism } from "./engine";

export type Illustration = "herringbone" | "hypoid" | "internal" | "harmonic";
export type GearSlug = Extract<Mechanism, "spur" | "helical" | "bevel" | "worm" | "planetary" | "rack-and-pinion"> | Illustration;

export interface GearEntry {
  slug: GearSlug;
  name: string;
  intro: string;
  principle: string;
  advantage: string;
  applications: string;
  comparison: [shaft: string, reduction: string, smoothness: string, noise: string, axial: string, efficiency: string, complexity: string];
}

export const gearEntries: GearEntry[] = [
  {
    slug: "spur", name: "Spur gears", intro: "Straight teeth trade speed for torque between parallel shafts.",
    principle: "The teeth on two external gears push against each other and turn the shafts in opposite directions. A larger driven gear takes more input turns to make one revolution, increasing its ideal output torque.",
    advantage: "Simple, direct power transfer", applications: "Clocks, gear pumps, and simple reducers",
    comparison: ["Parallel", "Low to moderate per stage", "Abrupt tooth engagement", "More noticeable at speed", "None from tooth angle", "Typically high", "Low"],
  },
  {
    slug: "helical", name: "Helical gears", intro: "Angled teeth engage gradually for a quieter, smoother drive.",
    principle: "Tooth contact travels across the face as the gears turn. Opposite helix hands mesh on parallel shafts. The tooth angle also pushes along the shaft, so bearings must carry axial thrust. Set the helix angle to zero to compare straight spur teeth.",
    advantage: "Gradual tooth engagement", applications: "Automotive transmissions and high-speed machinery",
    comparison: ["Parallel here", "Low to moderate per stage", "Gradual engagement", "Typically quieter than spur", "Yes", "Typically high", "Moderate"],
  },
  {
    slug: "bevel", name: "Bevel gears", intro: "Tapered gears carry power around a corner.",
    principle: "The gears follow imaginary cones with a common apex. Their shafts intersect at that apex. This model fixes the shaft angle at 90° so you can see exactly where power changes direction.",
    advantage: "Power transfer between intersecting shafts", applications: "Differentials, right-angle drives, and hand drills",
    comparison: ["Intersecting, often 90°", "Low to moderate", "Depends on tooth form", "Straight teeth are more audible", "Yes", "Typically high", "Moderate to high"],
  },
  {
    slug: "worm", name: "Worm gears", intro: "A screw-like input creates a large reduction in one stage.",
    principle: "Each revolution of the worm advances the wheel by one tooth per start. A shallow lead angle and enough friction can make some worm drives self-locking. Backdrivability depends on lead angle, lubrication, geometry, and operating conditions.",
    advantage: "Large single-stage reduction", applications: "Actuators, rotary tables, and conveyors",
    comparison: ["Crossed, often 90°", "High", "Continuous sliding contact", "Often quiet", "Significant on worm", "Variable due to sliding losses", "Moderate"],
  },
  {
    slug: "planetary", name: "Planetary gears", intro: "Orbiting gears distribute power in a compact, coaxial assembly.",
    principle: "The sun meshes with planets carried by a rotating arm. Each planet also meshes with the internal ring. Holding a different member changes the output speed and can reverse direction. Locking two members gives direct drive.",
    advantage: "Multiple ratios in a compact package", applications: "Automatic transmissions, robotics, and cordless drills",
    comparison: ["Coaxial input and output", "Moderate, high with stages", "Several meshes share load", "Depends on mesh and housing", "Depends on tooth form", "Typically high per stage", "High"],
  },
  {
    slug: "rack-and-pinion", name: "Rack and pinion", intro: "A round gear moves a toothed bar in a straight line.",
    principle: "At the pitch line, the rack and the pinion have the same tangential speed. One pinion revolution moves the rack by the circumference of the pitch circle. The visible teeth repeat; the displacement measurement keeps accumulating.",
    advantage: "Rotary-to-linear conversion", applications: "Automotive steering, machine tools, and sliding gates",
    comparison: ["Rotary input, linear output", "Set by pitch radius", "Depends on tooth form", "Depends on speed and pitch", "Depends on tooth form", "Typically high", "Low to moderate"],
  },
  {
    slug: "herringbone", name: "Herringbone gears", intro: "Two opposite helices meet in a V to balance axial thrust.",
    principle: "Each half produces axial thrust in the opposite direction to the other. With balanced loading the forces largely cancel, while angled teeth retain smooth contact.",
    advantage: "Smooth drive with balanced axial thrust", applications: "Large turbines and marine reduction gearboxes",
    comparison: ["Parallel", "Low to moderate per stage", "Gradual engagement", "Typically quiet", "Opposite helices balance thrust", "Typically high", "High"],
  },
  {
    slug: "hypoid", name: "Hypoid gears", intro: "An offset pinion carries power between shafts that never intersect.",
    principle: "A hypoid set resembles a spiral bevel pair with an offset between its shaft axes. That offset can improve packaging and overlap, while the extra sliding calls for appropriate lubrication.",
    advantage: "Offset shaft packaging", applications: "Rear axle final drives and offset industrial reducers",
    comparison: ["Crossed and offset", "Moderate", "Gradual engagement", "Typically quiet", "Yes", "Sliding adds losses", "High"],
  },
  {
    slug: "internal", name: "Internal gears", intro: "Inward-facing teeth mesh with a pinion inside a ring.",
    principle: "An external pinion meshes with the inner surface of the ring. In a fixed-axis pair the ring and pinion turn in the same direction, and their center distance is half the difference in pitch diameters.",
    advantage: "Compact nested packaging", applications: "Planetary rings, pumps, and geared couplings",
    comparison: ["Parallel in a fixed-axis pair", "Low to moderate per mesh", "Fuller contact with suitable geometry", "Depends on tooth form", "Depends on tooth form", "Typically high", "Moderate to high"],
  },
  {
    slug: "harmonic", name: "Harmonic drives", intro: "A flexible spline changes shape to produce precise, high reduction.",
    principle: "An elliptical wave generator flexes a thin toothed spline into contact with a rigid circular spline at two opposing regions. A small tooth-count difference turns each input revolution into a small output step.",
    advantage: "High reduction with low backlash", applications: "Robotic joints, positioning equipment, and spacecraft",
    comparison: ["Coaxial", "High", "Multiple teeth in contact", "Typically quiet", "Depends on design", "Sensitive to load and speed", "High"],
  },
];

export const simulationGears = gearEntries.slice(0, 6);
export const isIllustration = (slug: GearSlug): slug is Illustration =>
  slug === "herringbone" || slug === "hypoid" || slug === "internal" || slug === "harmonic";
