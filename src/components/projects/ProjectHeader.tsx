"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const sections = [
  { label: "Início", href: "/projects/tag-aclimacao", matches: ["/projects/tag-aclimacao"] },
  { label: "Visão geral", href: "/projects/dashboard", matches: ["/projects/dashboard"] },
  { label: "Espelho", href: "/projects/mirror", matches: ["/projects/mirror", "/projects/model-3d"] },
  { label: "Preços", href: "/projects/prices", matches: ["/projects/prices"] },
  { label: "Galeria", href: "/projects/gallery", matches: ["/projects/gallery"] },
  { label: "Implantação", href: "/projects/implantation", matches: ["/projects/implantation"] },
  { label: "Materiais", href: "/projects/tag-aclimacao/documents", matches: ["/projects/tag-aclimacao/documents", "/documents"] },
];

export default function ProjectHeader() {
  const pathname = usePathname();
  return <header className="project-context-header">
    <Link href="/projects" className="project-context-back"><ArrowLeft size={15}/><span>Empreendimentos</span></Link>
    <Link href="/projects/tag-aclimacao" className="project-context-name"><span className="project-context-mark">T</span><span><b>TAG Aclimação</b><small>Five Engenharia · Migras</small></span></Link>
    <nav className="project-context-nav" aria-label="Áreas do TAG Aclimação">
      {sections.map((section) => {
        const active = section.matches.some((route) => pathname === route || (route !== "/projects/tag-aclimacao" && pathname.startsWith(`${route}/`)));
        return <Link key={section.href} href={section.href} aria-current={active ? "page" : undefined} className={active ? "active" : ""}>{section.label}</Link>;
      })}
    </nav>
  </header>;
}
