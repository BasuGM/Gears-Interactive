import type { Metadata } from "next";
import { GearGallery, PageIntro } from "@/components/editorial";
import { gearEntries, simulationGears } from "@/lib/gears";

export const metadata: Metadata = { title: "Gear encyclopedia" };

export default function GearsPage() {
  return <div className="container content-page catalogue">
    <PageIntro title="Ten ways to move." body="From straight teeth to orbiting gears, explore how different mechanisms pass motion from one part to another."/>
    <section className="content-section" aria-labelledby="tooth-designs">
      <div className="catalogue-heading"><h2 id="tooth-designs">Straight or angled.</h2><p>Tooth shape changes how a gear takes the load.</p></div>
      <GearGallery gears={simulationGears.slice(0, 2)} featured/>
    </section>
    <section className="content-section" aria-labelledby="motion-designs">
      <div className="catalogue-heading"><h2 id="motion-designs">Change the direction.</h2><p>Send motion around a corner, through a reduction, or along a line.</p></div>
      <GearGallery gears={simulationGears.slice(2)}/>
    </section>
    <section className="content-section" aria-labelledby="specialized-designs">
      <div className="catalogue-heading"><h2 id="specialized-designs">Specialized gear designs.</h2></div>
      <GearGallery gears={gearEntries.slice(6)}/>
    </section>
  </div>;
}
