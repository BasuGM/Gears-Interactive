import Link from "next/link";
import { Hero } from "@/components/hero";
import { PlanetPortrait } from "@/components/product-art";
import { Mechanics } from "@/components/mechanics";

export default function Home() {
  return <>
    <Hero/>
    <section id="mechanics" className="mechanics-section">
      <div className="container">
        <h2 className="section-title">Where teeth meet.</h2>
        <p className="section-intro">A small point of contact can change the speed, force, and direction of an entire machine.</p>
        <Mechanics/>
      </div>
    </section>
    <section className="planet-feature" aria-labelledby="planet-feature-title">
      <div className="container planet-layout">
        <div className="planet-copy">
          <h2 className="section-title" id="planet-feature-title">Gears that orbit.</h2>
          <p>Three planet gears travel around the sun inside a fixed ring. Power passes through several meshes in a compact assembly.</p>
          <Link className="text-link" href="/gears/planetary/">Explore planetary gears</Link>
        </div>
        <PlanetPortrait/>
      </div>
    </section>
    <section className="container home-directory" aria-labelledby="home-directory-title">
      <div className="section-heading">
        <h2 className="section-title" id="home-directory-title">Follow the motion.</h2>
        <Link href="/studio/" className="text-link">Open Gear Studio</Link>
      </div>
      <nav aria-label="Explore gear mechanisms">
        <Link href="/gears/spur/">Spur gears<span>Transfer rotation along parallel shafts</span></Link>
        <Link href="/gears/rack-and-pinion/">Rack and pinion<span>Turn rotation into linear motion</span></Link>
        <Link href="/gears/">All gear types<span>Compare ten mechanisms in the catalogue</span></Link>
      </nav>
    </section>
  </>;
}
