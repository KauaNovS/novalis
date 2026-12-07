"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";

interface PortfolioProjectHeaderProps {
  projectId: string;
  projectName?: string;
  developerName?: string;
  builderName?: string;
}

const sections = [
  { label: "Resumo", segment: "" },
  { label: "Espelho", segment: "/mirror" },
  { label: "Preços", segment: "/prices" },
  { label: "Galeria", segment: "/gallery" },
  { label: "Implantação", segment: "/implantation" },
  { label: "Ficha técnica", segment: "/technical-sheet" },
  { label: "Materiais", segment: "/documents" },
];

export default function PortfolioProjectHeader({
  projectId,
  projectName,
  developerName,
  builderName,
}: PortfolioProjectHeaderProps) {
  const pathname = usePathname();
  const [loadedProject, setLoadedProject] = useState<{ name: string; developer?: string; builder?: string } | null>(null);
  useEffect(() => {
    if (projectName) return;
    fetch(`/api/projects/${projectId}`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (data?.name) setLoadedProject({ name: data.name, developer: data.developer?.name || data.organization?.name, builder: data.builder?.name });
      })
      .catch(() => undefined);
  }, [projectId, projectName]);
  const displayName = projectName || loadedProject?.name || "Empreendimento";
  const displayDeveloper = developerName || loadedProject?.developer;
  const displayBuilder = builderName || loadedProject?.builder;
  const basePath = `/projects/${projectId}`;
  const partners = [displayDeveloper, displayBuilder].filter(Boolean).join(" · ");

  return (
    <header className="project-context-header portfolio-project-header">
      <Link href="/projects" className="project-context-back">
        <ArrowLeft size={15} />
        <span>Empreendimentos</span>
      </Link>
      <Link href={basePath} className="project-context-name">
        <span className="project-context-mark" aria-hidden="true">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <span>
          <b>{displayName}</b>
          <small>{partners || "Ficha do empreendimento"}</small>
        </span>
      </Link>
      <nav className="project-context-nav" aria-label={`Áreas de ${displayName}`}>
        {sections.map(({ label, segment }) => {
          const href = `${basePath}${segment}`;
          const isMirrorPath = segment === "/mirror" && (pathname === `${basePath}/matrix` || pathname.startsWith(`${basePath}/matrix/`));
          const active = segment ? pathname === href || pathname.startsWith(`${href}/`) || isMirrorPath : pathname === basePath;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={active ? "active" : ""}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
