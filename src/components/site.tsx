"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";

const links = [
  { href: "/gears/", label: "Gears" },
  { href: "/fundamentals/", label: "Fundamentals" },
  { href: "/applications/", label: "Applications" },
  { href: "/compare/", label: "Compare" },
];
const studio = { href: "/studio/", label: "Gear Studio" };

function Brand() {
  return <Link href="/" className="brand" aria-label="GearLab home">Gear<span>Lab</span></Link>;
}

export function Header() {
  const pathname = usePathname();
  const [menuRoute, setMenuRoute] = useState("");
  const open = menuRoute === pathname;
  const trigger = useRef<HTMLButtonElement>(null);
  const current = (href: string) => pathname === href ? "page" : pathname.startsWith(href) ? "location" : undefined;

  function dismissMenu() {
    setMenuRoute("");
    trigger.current?.focus();
  }

  return <header className="site-header" onKeyDown={(event) => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      dismissMenu();
    }
  }}>
    <div className="site-header-inner">
      <Brand/>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
      </nav>
      <Link className="header-studio" href={studio.href} aria-current={current(studio.href)}>{studio.label}</Link>
      <button ref={trigger} type="button" className="mobile-menu button button-ghost button-icon" aria-label={open ? "Close navigation" : "Open navigation"}
        aria-controls="mobile-navigation" aria-expanded={open} onClick={() => open ? dismissMenu() : setMenuRoute(pathname)}>
        {open ? <X size={22}/> : <Menu size={22}/>}
      </button>
    </div>
    <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!open}>
      {[...links, studio].map(({ href, label }) =>
        <Link key={href} href={href} onClick={() => setMenuRoute("")} aria-current={current(href)}>{label}</Link>)}
    </nav>
  </header>;
}

export function Footer() {
  return <footer className="site-footer"><div className="container footer-inner">
    <Brand/>
    <nav aria-label="Footer navigation">
      {[...links, studio].map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
    </nav>
  </div></footer>;
}
