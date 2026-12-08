import type { Metadata } from "next";
import { PageIntro } from "@/components/editorial";
import { Comparison } from "@/components/comparison";

export const metadata: Metadata = { title: "Compare gears" };

export default function ComparePage() {
  return <div className="container content-page compare-page">
    <PageIntro title="Compare gear types." body="Choose any two mechanisms to see how their geometry affects motion, load, and typical uses."/>
    <Comparison/>
    <p className="sim-footnote">Efficiency, noise, and load capacity vary with tooth geometry, finish, lubrication, and operating conditions.</p>
  </div>;
}
