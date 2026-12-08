"use client";

import { useRef } from "react";
import { useAutoplay } from "@/lib/use-autoplay";
import { GearIllustration, HelicalDetail, MechanismArt } from "./gear-art";
import { initialSettings, type Mechanism } from "@/lib/engine";
import { isIllustration, type GearSlug } from "@/lib/gears";

export function Sketch({ mechanism, animate = false, allowManualPlayback = false }: { mechanism: Mechanism; animate?: boolean; allowManualPlayback?: boolean }) {
  const angle = useRef(0);
  const autoplay = useAutoplay();
  return <MechanismArt mechanism={mechanism} settings={initialSettings[mechanism]} angle={angle} editorial
    label={mechanism + " kinematic diagram"} overlay={{ pitch: false, labels: false, directions: false }}
    playback={{ rpm: 38, direction: 1, playing: animate && (autoplay || allowManualPlayback), speed: .75 }}/>;
}

export function GearPreview({ slug, decorative = false, animate = false }: { slug: GearSlug; decorative?: boolean; animate?: boolean }) {
  return <div className="gear-preview" data-gear={slug} aria-hidden={decorative || undefined}>
    {slug === "helical" ? <HelicalDetail/> :
      isIllustration(slug) ? <GearIllustration kind={slug}/> : <Sketch mechanism={slug} animate={animate}/>}
  </div>;
}
