"use client";

import { useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useAutoplay } from "@/lib/use-autoplay";
import { HeroGears } from "./product-art";
import { Button } from "./ui/button";

export function Hero() {
  const autoplay = useAutoplay();
  const [override, setOverride] = useState<boolean>();
  const playing = override ?? autoplay;

  return <section className="hero" aria-labelledby="hero-title">
    <div className="container hero-layout">
      <div className="hero-text">
        <h1 id="hero-title">Motion. Perfectly transmitted.</h1>
        <p>Discover what happens when teeth come together.</p>
        <div className="hero-actions">
          <Button asChild><Link href="/gears/">Explore gears</Link></Button>
          <Button variant="outline" asChild><Link href="/studio/">Open Gear Studio</Link></Button>
        </div>
      </div>
      <div className="hero-art">
        <HeroGears playing={playing}/>
        <button type="button" className="hero-play" onClick={() => setOverride(!playing)} aria-label={playing ? "Pause hero animation" : "Play hero animation"}>
          {playing ? <Pause size={16}/> : <Play size={16}/>}
        </button>
      </div>
    </div>
  </section>;
}
