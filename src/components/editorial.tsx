import Link from "next/link";
import { GearPreview } from "./preview-art";
import { isIllustration, type GearEntry } from "@/lib/gears";

export function PageIntro({ title, body }: { title: string; body: string }) {
  return <header className="page-intro">
    <h1>{title}</h1><p>{body}</p>
  </header>;
}

export function GearGallery({ gears, featured = false }: { gears: GearEntry[]; featured?: boolean }) {
  return <div className={featured ? "gear-gallery gear-gallery-lead" : "gear-gallery"}>
    {gears.map((gear) => <article className="gear-entry" key={gear.slug}>
      <Link href={`/gears/${gear.slug}/`} className="gear-entry-link">
        <GearPreview slug={gear.slug} decorative animate/>
        <div className="gear-entry-copy">
          <h3>{gear.name}</h3>
          <p>{gear.intro}</p>
          <span className="text-link">{isIllustration(gear.slug) ? "See how it works" : "Try the simulation"}</span>
        </div>
      </Link>
    </article>)}
  </div>;
}
