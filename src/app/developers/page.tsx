"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Check, MapPin, Search, X } from "lucide-react";

const companies = [
  { id: "five-engenharia", name: "Five Engenharia", initials: "F", tone: "blue", note: "Incorporadora responsável pelo TAG Aclimação em parceria com a Migras." },
  { id: "migras", name: "Migras", initials: "M", tone: "sand", note: "Incorporadora responsável pelo TAG Aclimação em parceria com a Five Engenharia." },
];

export default function DevelopersPage() {
  const [search, setSearch] = useState("");
  const [layout, setLayout] = useState<"cards" | "list">("cards");
  const filtered = useMemo(() => companies.filter((company) => `${company.name} ${company.note}`.toLowerCase().includes(search.trim().toLowerCase())), [search]);

  return <main className="catalog-page">
    <header className="topline"><div className="breadcrumb"><span>NOVALIS</span><b>/</b><strong>Incorporadoras</strong></div><span className="environment-pill"><i/> TAG Aclimação · empresas responsáveis</span></header>
    <div className="catalog-content">
      <div className="page-kicker">EMPRESAS DO EMPREENDIMENTO</div>
      <div className="page-heading-row"><div><h1>Incorporadoras</h1><p>Consulte o perfil de cada empresa e abra o empreendimento vinculado.</p></div><span className="verified-tag"><Check size={14}/> Fonte oficial do TAG</span></div>
      <section className="metric-row" aria-label="Resumo das incorporadoras">
        <article className="metric-card"><span>Incorporadoras</span><strong>02</strong><small>Empresas responsáveis pelo TAG Aclimação</small></article>
        <article className="metric-card"><span>Empreendimento vinculado</span><strong>01</strong><small>TAG Aclimação · São Paulo</small></article>
        <article className="metric-card"><span>Endereço do projeto</span><strong className="company-location"><MapPin size={15}/>Aclimação</strong><small>Rua Cruz e Souza, 214 · São Paulo</small></article>
      </section>
      <section className="toolbar">
        <label className="search-box"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar incorporadora" aria-label="Buscar incorporadora"/>{search && <button onClick={() => setSearch("")} aria-label="Limpar busca"><X size={15}/></button>}</label>
        <div className="view-toggle" aria-label="Modo de visualização"><button className={layout === "cards" ? "selected" : ""} onClick={() => setLayout("cards")}>Cards</button><button className={layout === "list" ? "selected" : ""} onClick={() => setLayout("list")}>Lista</button></div>
      </section>
      <div className={`company-grid ${layout === "list" ? "list-view" : ""}`}>
        {filtered.map((company) => <Link key={company.id} href={`/developers/${company.id}`} className="company-card company-card-link">
          <span className={`company-mark ${company.tone}`}>{company.initials}</span>
          <span className="company-copy"><strong>{company.name}</strong><small>Incorporadora · TAG Aclimação</small></span>
          <span className="company-project-count"><b>1</b><small>empreendimento</small></span>
          <ArrowUpRight size={18} className="company-arrow"/>
        </Link>)}
        {!filtered.length && <div className="empty-card"><Building2 size={25}/><strong>Nenhuma incorporadora encontrada</strong><span>Tente outro nome.</span></div>}
      </div>
      <footer className="catalog-foot"><span><Check size={14}/> Dados vinculados ao projeto TAG Aclimação</span><span>As fichas oficiais das empresas serão enriquecidas conforme os cadastros corporativos forem revisados.</span></footer>
    </div>
  </main>;
}
