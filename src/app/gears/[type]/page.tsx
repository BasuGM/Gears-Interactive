import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { gearEntries, isIllustration } from "@/lib/gears";
import { PageIntro } from "@/components/editorial";
import { GearPreview } from "@/components/preview-art";
import { Simulator } from "@/components/simulator";

interface PageProps { params: Promise<{ type: string }> }
export const dynamicParams = false;

export function generateStaticParams() {
  return gearEntries.map(({ slug }) => ({ type: slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type } = await params;
  const gear = gearEntries.find(({ slug }) => slug === type);
  return gear ? { title: gear.name, description: gear.intro } : {};
}

export default async function GearPage({ params }: PageProps) {
  const { type } = await params;
  const index = gearEntries.findIndex(({ slug }) => slug === type);
  if (index < 0) notFound();
  const gear = gearEntries[index];
  const next = gearEntries[(index + 1) % gearEntries.length];
  const explanation = <section className="detail-notes"><h2>How it works</h2><p>{gear.principle}</p></section>;
  const facts = <dl className="detail-facts">
    <div><dt>Mechanical advantage</dt><dd>{gear.advantage}</dd></div>
    <div><dt>Common applications</dt><dd>{gear.applications}</dd></div>
  </dl>;
  return <article className="container content-page">
    <Link href="/gears/" className="back-link">All gears</Link>
    <PageIntro title={gear.name} body={gear.intro}/>
    {isIllustration(gear.slug) ? <div className="illustrated-detail">
      <div className="detail-illustration"><GearPreview slug={gear.slug}/></div>
      <div className="detail-notes">{explanation}{facts}</div>
    </div> : <Simulator mechanism={gear.slug} title={gear.name} context={explanation}/>}
    {!isIllustration(gear.slug) && facts}
    <nav className="detail-links" aria-label="Continue exploring">
      <Link href={`/gears/${next.slug}/`} className="text-link">Next · {next.name}</Link>
      <Link href="/studio/" className="text-link">Open Gear Studio</Link>
    </nav>
  </article>;
}
