"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, Search, X } from "lucide-react";

interface CatalogProject {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  projectStage?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  deliveryDate?: string | null;
  imageUrl?: string | null;
  typologies: Array<{ typology: string | null; bedrooms: number; minArea: number; maxArea: number }>;
  organization?: { name: string } | null;
  developer?: { name: string } | null;
  builder?: { name: string } | null;
}

const verifiedTagProject: CatalogProject = {
  id: "tag-aclimacao",
  name: "TAG Aclimação",
  slug: "tag-aclimacao",
  description: "Empreendimento residencial na Aclimação, com realização compartilhada por Five Engenharia e Migras.",
  projectStage: "Lançamento residencial",
  neighborhood: "Aclimação",
  city: "São Paulo",
  state: "SP",
  imageUrl: "/tag-aclimacao/facade.jpg",
  typologies: [
    { typology: "1 dormitório", bedrooms: 1, minArea: 27.41, maxArea: 49.59 },
    { typology: "2 dormitórios", bedrooms: 2, minArea: 39.71, maxArea: 77.36 },
  ],
  organization: { name: "Five Engenharia · Migras" },
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<CatalogProject[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/projects")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível carregar os empreendimentos.");
        setProjects(Array.isArray(data) ? data : []);
      })
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Não foi possível carregar os empreendimentos."))
      .finally(() => setLoading(false));
  }, []);
  const visibleProjects = useMemo(() => {
    const tag = projects.find((project) => project.slug === "tag-aclimacao");
    const town = projects.find((project) => project.slug === "town-residences-by-lindenberg");
    return [tag || verifiedTagProject, town].filter((project): project is CatalogProject => Boolean(project));
  }, [projects]);
  const filtered = useMemo(() => visibleProjects.filter((project) => [project.name, project.organization?.name, project.developer?.name, project.neighborhood, project.city].join(" ").toLowerCase().includes(search.trim().toLowerCase())), [visibleProjects, search]);
  return <main className="catalog-page">
    <header className="topline"><div className="breadcrumb"><span>NOVALIS Imóveis</span><b>/</b><strong>Empreendimentos</strong></div><span className="environment-pill"><i/> Catálogo global</span></header>
    <div className="catalog-content">
      <div className="page-kicker">PORTFÓLIO IMOBILIÁRIO</div>
      <div className="page-heading-row"><div><h1>Empreendimentos</h1><p>Projetos verificados com suas empresas responsáveis e materiais oficiais.</p></div><span className="verified-tag">{filtered.length} {filtered.length===1?"empreendimento":"empreendimentos"}</span></div>
      <section className="toolbar"><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por empreendimento, incorporadora ou bairro" aria-label="Buscar empreendimento"/>{search&&<button onClick={()=>setSearch("")} aria-label="Limpar busca"><X size={15}/></button>}</label></section>
      {loading ? <div className="empty-card">Carregando catálogo…</div> : <div className="portfolio-project-grid">{filtered.map((project)=><Link className="portfolio-project-card" href={project.slug === "tag-aclimacao" ? "/projects/tag-aclimacao" : `/projects/${project.id}`} key={project.id}>
        <div className="portfolio-project-image">{project.imageUrl ? <img src={project.imageUrl} alt={`Fachada do empreendimento ${project.name}`}/> : <div className="grid h-full place-items-center bg-slate-100 text-slate-400"><Building2 size={34}/></div>}<span>EMPREENDIMENTO</span></div>
        <div className="portfolio-project-copy"><div><small>{project.developer?.name || project.organization?.name || "Incorporadora não informada"}{project.builder?.name ? ` · ${project.builder.name}` : ""}</small><h2>{project.name}</h2><p><MapPin size={14}/>{[project.neighborhood, project.city, project.state].filter(Boolean).join(" · ") || "Localização não informada"}</p><p className="mt-2">{project.typologies.slice(0,3).map((item)=>item.typology || `${item.bedrooms} dorm.`).join(" · ") || "Consulte tipologias"}</p></div><div className="portfolio-project-foot"><span>{project.deliveryDate ? `Entrega ${new Date(project.deliveryDate).toLocaleDateString("pt-BR", { month: "short", year: "numeric" })}` : "Entrega a confirmar"}</span><span className="portfolio-project-open">Ver projeto <ArrowUpRight size={16}/></span></div></div>
      </Link>)}{!filtered.length&&<div className="empty-card"><Building2 size={25}/><strong>Nenhum empreendimento encontrado</strong><span>Tente outro nome ou incorporadora.</span></div>}</div>}
      {error && !loading && <p className="catalog-source-note" role="status">Mostrando a ficha oficial do TAG Aclimação enquanto o catálogo sincronizado é revisado.</p>}
    </div>
  </main>;
}
