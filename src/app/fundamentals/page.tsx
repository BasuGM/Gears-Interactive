import type { Metadata } from "next";
import katex from "katex";
import { PageIntro } from "@/components/editorial";
import { GeometryLesson, InvoluteLesson, LiveMath } from "@/components/fundamentals";

export const metadata: Metadata = { title: "Engineering fundamentals" };

function Equation({ source }: { source: string }) {
  return <span className="equation" dangerouslySetInnerHTML={{ __html: katex.renderToString(source) }}/>;
}

export default function FundamentalsPage() {
  return <div className="container content-page">
    <PageIntro title="The math of motion." body="Follow the numbers from one tooth to a complete transmission."/>
    <section className="content-section lesson">
      <h2>Gear ratio, torque, and power</h2>
      <p>Divide the driven tooth count by the driver tooth count to find the gear ratio. A reduction trades speed for ideal torque. In a lossless gear pair the power is the same at both shafts. Real meshes and bearings lose some power to friction.</p>
      <LiveMath equations={[
        <Equation key="ratio" source={String.raw`i = \frac{z_{\mathrm{driven}}}{z_{\mathrm{driver}}},\quad n_{\mathrm{out}} = \frac{n_{\mathrm{in}}}{i}`}/>,
        <Equation key="torque" source={String.raw`\tau_{\mathrm{out,ideal}} = \tau_{\mathrm{in}} \times i`}/>,
        <Equation key="power" source={String.raw`P = \tau\,\omega,\quad \omega = \frac{2\pi n}{60}`}/>,
      ]}/>
    </section>
    <section className="content-section lesson">
      <h2>Gear geometry</h2><p>Select a term to see where it belongs on a meshing pair.</p>
      <GeometryLesson/>
    </section>
    <section className="content-section lesson">
      <h2>Draw an involute.</h2><p>Unwind a taut line from a base circle and follow the path of its end.</p>
      <InvoluteLesson/>
    </section>
  </div>;
}
