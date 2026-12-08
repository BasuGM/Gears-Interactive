import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/editorial";
import { Transmission } from "@/components/applications";
import { GearPreview } from "@/components/preview-art";
import { Simulator } from "@/components/simulator";
import { defaults } from "@/lib/engine";

export const metadata: Metadata = { title: "Real-world applications" };

const industrial = [
  { slug: "worm", name: "Worm drives", description: "Position a rotary table precisely with a large reduction in a compact stage." },
  { slug: "planetary", name: "Planetary drives", description: "Fit a coaxial reduction inside a robot joint where space is tight." },
  { slug: "helical", name: "Helical drives", description: "Transfer power smoothly in continuously running conveyor gearboxes." },
  { slug: "bevel", name: "Bevel drives", description: "Change drive direction when a machine’s motor and working shaft must sit at right angles." },
] as const;

export default function ApplicationsPage() {
  return <div className="container content-page applications-page">
    <PageIntro title="Gears at work." body="The same mechanical principles move a bicycle, turn a watch hand, and steer a car."/>
    <section className="content-section lesson"><h2>Automobile transmission</h2>
      <p>A low gear increases wheel torque for pulling away. Higher gears give the output more turns for the same input speed. Try representative ratios in a simplified transmission stage.</p>
      <Transmission/>
    </section>
    <section className="content-section lesson"><h2>Bicycle drivetrain</h2>
      <p>A chain links the front and rear sprockets. At the same pedaling cadence, a larger front sprocket or a smaller rear sprocket makes the wheel turn faster.</p>
      <Simulator mechanism="chain" title="Bicycle drivetrain" application={{ example: "bicycle" }}/>
    </section>
    <section className="content-section lesson"><h2>Mechanical watches</h2>
      <p>Wheels and pinions share shafts to build reductions in a small space. In this representative two-stage train, one stage reduces speed by 3 and the next by 4, giving twelve input turns for one output turn.</p>
      <Simulator mechanism="compound" title="Watch gear train" application={{ example: "watch" }} initial={{ ...defaults, driver: 18, driven: 54, third: 18, fourth: 72, rpm: 12 }}/>
    </section>
    <section className="content-section lesson"><h2>Automotive steering</h2>
      <p>The steering column turns a pinion. The rack moves a pair of tie rods to change the front wheels’ angle. Turn the pinion by hand to see how far the rack travels.</p>
      <Simulator mechanism="rack-and-pinion" title="Steering rack" application={{ example: "steering" }} initial={{ ...defaults, driver: 18, rpm: 20 }}/>
    </section>
    <section className="content-section lesson"><h2>Industrial machinery</h2>
      <div className="industry-grid">{industrial.map(({ slug, name, description }) => <article key={slug}>
        <GearPreview slug={slug}/><h3>{name}</h3><p>{description}</p>
        <Link className="text-link" href={`/gears/${slug}/`}>Explore the mechanism</Link>
      </article>)}</div>
    </section>
  </div>;
}
