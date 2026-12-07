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
  { label: "Visão geral", segment: "" },
  { label: "Unidades", segment: "/matrix" },
  { label: "Materiais", segment: "/documents" },
  { label: "Importar unidades", segment: "/import-units" },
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
          const active = segment ? pathname === href || pathname.startsWith(`${href}/`) : pathname === basePath;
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
