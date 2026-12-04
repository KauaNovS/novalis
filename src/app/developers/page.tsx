"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Building2, Search, MapPin, Layers3, KeyRound, ArrowRight, X, Check, HardHat } from "lucide-react";

const companies = [
  { id: "five-engenharia", name: "Five Engenharia", initials: "F", tone: "blue", role: "Incorporadora", note: "Responsável pelo desenvolvimento do empreendimento em parceria com a Migras." },
  { id: "migras", name: "Migras", initials: "M", tone: "sand", role: "Incorporadora", note: "Responsável pelo desenvolvimento do empreendimento em parceria com a Five Engenharia." },
];

export default function DevelopersPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [layout, setLayout] = useState<"cards" | "list">("cards");
  const filtered = useMemo(() => companies.filter(company => company.name.toLowerCase().includes(search.trim().toLowerCase())), [search]);
  const current = companies.find(company => company.id === selected);

  return (
    <main className="catalog-page">
      <header className="topline">
        <div className="breadcrumb"><span>NOVALIS Imóveis</span><b>/</b><strong>Incorporadoras</strong></div>
        <span className="environment-pill"><i/> Projeto piloto · TAG Aclimação</span>
      </header>
      <div className="catalog-content">
        <div className="page-kicker">CATÁLOGO DO EMPREENDIMENTO</div>
        <div className="page-heading-row">
          <div><h1>Incorporadoras</h1><p>Empresas responsáveis pelo TAG Aclimação e pelo seu portfólio no Novalis.</p></div>
          <span className="verified-tag"><Check size={14}/> Dados do projeto</span>
        </div>

        <section className="metric-row" aria-label="Resumo do catálogo">
          <article className="metric-card"><span>Empresas no projeto</span><strong>02</strong><small>Five Engenharia + Migras</small></article>
          <article className="metric-card"><span>Empreendimentos verificados</span><strong>01</strong><small>TAG Aclimação · São Paulo</small></article>
          <article className="metric-card"><span>Unidades no memorial</span><strong>169</strong><small>Informação do memorial descritivo</small></article>
        </section>

        <section className="toolbar">
          <label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar incorporadora..." aria-label="Buscar incorporadora"/>{search && <button onClick={()=>setSearch("")} aria-label="Limpar busca"><X size={15}/></button>}</label>
          <div className="view-toggle" aria-label="Modo de visualização">
            <button className={layout==="cards" ? "selected" : ""} onClick={()=>setLayout("cards")}>Cards</button>
            <button className={layout==="list" ? "selected" : ""} onClick={()=>setLayout("list")}>Lista</button>
          </div>
        </section>

        <div className={`company-grid ${layout === "list" ? "list-view" : ""}`}>
          {filtered.map(company => <button key={company.id} className={`company-card ${selected===company.id ? "company-selected" : ""}`} onClick={()=>setSelected(selected===company.id ? null : company.id)} aria-expanded={selected===company.id}>
            <span className={`company-mark ${company.tone}`}>{company.initials}</span>
            <span className="company-copy"><strong>{company.name}</strong><small>{company.role}</small></span>
            <span className="company-project-count"><b>1</b><small>empreendimento</small></span>
            <ArrowUpRight size={18} className="company-arrow"/>
          </button>)}
          {!filtered.length && <div className="empty-card"><Building2 size={25}/><strong>Nenhuma incorporadora encontrada</strong><span>Tente outro nome na busca.</span></div>}
        </div>

        {current && <section className="company-detail" aria-live="polite">
          <button className="detail-close" onClick={()=>setSelected(null)} aria-label="Fechar detalhes"><X size={17}/></button>
          <div className="detail-title"><span className={`company-mark ${current.tone}`}>{current.initials}</span><div><div className="page-kicker">PERFIL DA INCORPORADORA</div><h2>{current.name}</h2><p>{current.note}</p></div></div>
          <div className="detail-divider"/>
          <div className="detail-project">
            <div className="project-thumb"><Building2 size={26}/><span>TAG</span></div>
            <div className="project-summary"><span>EMPREENDIMENTO VINCULADO</span><h3>TAG Aclimação</h3><p><MapPin size={14}/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p></div>
            <div className="project-units"><strong>169</strong><small>unidades</small></div>
            <a href="/projects/tag-aclimacao" className="open-project">Abrir empreendimento <ArrowRight size={15}/></a>
          </div>
          <div className="source-note"><span className="source-dot"/> Cadastro demonstrativo restrito ao projeto TAG Aclimação. Valores de venda e disponibilidade dependem das fontes atualizadas do projeto.</div>
        </section>}

        <footer className="catalog-foot"><span><HardHat size={14}/> Empresas exibidas: Five Engenharia e Migras</span><span>Catálogo Novalis · TAG Aclimação</span></footer>
      </div>
    </main>
  );
}
