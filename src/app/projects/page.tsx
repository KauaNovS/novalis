"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Building2, MapPin, Search, X } from "lucide-react";

const projects = [
  { name: "TAG Aclimação", developer: "Five Engenharia · Migras", address: "Rua Cruz e Souza, 214 · Aclimação, São Paulo", units: 169, image: "/tag-aclimacao/facade.jpg", href: "/projects/tag-aclimacao" },
];

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => projects.filter(project => [project.name, project.developer, project.address].join(" ").toLowerCase().includes(search.trim().toLowerCase())), [search]);
  return <main className="catalog-page">
    <header className="topline"><div className="breadcrumb"><span>NOVALIS Imóveis</span><b>/</b><strong>Empreendimentos</strong></div><span className="environment-pill"><i/> Catálogo global</span></header>
    <div className="catalog-content">
      <div className="page-kicker">PORTFÓLIO GLOBAL</div>
      <div className="page-heading-row"><div><h1>Empreendimentos</h1><p>Abra um projeto para consultar seu resumo, unidades e materiais.</p></div><span className="verified-tag">{filtered.length} {filtered.length===1?"empreendimento":"empreendimentos"}</span></div>
      <section className="toolbar"><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por empreendimento, incorporadora ou bairro" aria-label="Buscar empreendimento"/>{search&&<button onClick={()=>setSearch("")} aria-label="Limpar busca"><X size={15}/></button>}</label></section>
      <div className="portfolio-project-grid">{filtered.map(project=><a className="portfolio-project-card" href={project.href} key={project.name}>
        <div className="portfolio-project-image"><img src={project.image} alt={"Fachada do empreendimento "+project.name}/><span>EMPREENDIMENTO</span></div>
        <div className="portfolio-project-copy"><div><small>{project.developer}</small><h2>{project.name}</h2><p><MapPin size={14}/>{project.address}</p></div><div className="portfolio-project-foot"><span><Building2 size={15}/>{project.units} unidades no memorial</span><span className="portfolio-project-open">Abrir projeto <ArrowUpRight size={16}/></span></div></div>
      </a>)}{!filtered.length&&<div className="empty-card"><Building2 size={25}/><strong>Nenhum empreendimento encontrado</strong><span>Tente outro nome ou incorporadora.</span></div>}</div>
    </div>
  </main>;
}