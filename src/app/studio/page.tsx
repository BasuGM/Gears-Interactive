import type { Metadata } from "next";
import { Studio } from "@/components/simulator";

export const metadata: Metadata = { title: "Gear Studio" };

export default function StudioPage() {
  return <div className="container content-page studio-page">
    <Studio/>
  </div>;
}
