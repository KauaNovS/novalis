"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, Check, MapPin } from "lucide-react";

const companies: Record<string, { name: string; initial: string; note: string }> = {
  "five-engenharia": { name: "Five Engenharia", initial: "F", note: "Incorporadora responsável pelo desenvolvimento do TAG Aclimação em parceria com a Migras." },
  migras: { name: "Migras", initial: "M", note: "Incorporadora responsável pelo desenvolvimento do TAG Aclimação em parceria com a Five Engenharia." },
};

export default function DeveloperDetailPage() {
  const params = useParams<{ id: string }>();
  const company = companies[String(params.id)];
  if (!company) return <main className="catalog-page"><div className="catalog-content"><div className="empty-card"><h1>Incorporadora não encontrada</h1><Link href="/developers">Voltar para incorporadoras</Link></div></div></main>;

  return <main className="catalog-page">
    <header className="topline"><Link href="/developers" className="back-catalog"><ArrowLeft size={15}/> Incorporadoras</Link><div className="breadcrumb"><span>NOVALIS</span><b>/</b><strong>{company.name}</strong></div></header>
    <div className="catalog-content company-profile-page">
      <Link href="/developers" className="catalog-back-link"><ArrowLeft size={15}/> Voltar para incorporadoras</Link>
      <section className="company-profile-hero"><div className="company-profile-mark">{company.initial}</div><div><span className="page-kicker">PERFIL DA INCORPORADORA</span><h1>{company.name}</h1><p>{company.note}</p><span className="company-verified"><Check size={14}/> Responsável pelo TAG Aclimação</span></div></section>
      <div className="company-profile-heading"><div><span className="page-kicker">EMPREENDIMENTOS DA EMPRESA</span><h2>Projeto vinculado</h2></div><span>1 empreendimento</span></div>
      <Link href="/projects/tag-aclimacao" className="company-project-feature">
        <img src="/tag-aclimacao/facade.jpg" alt="Fachada oficial do TAG Aclimação"/>
        <div className="company-project-feature-copy"><span className="page-kicker">EMPREENDIMENTO RESIDENCIAL · ACLIMAÇÃO</span><h3>TAG Aclimação</h3><p><MapPin size={15}/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p><span className="company-project-partners"><Building2 size={15}/> Five Engenharia + Migras</span><b className="company-project-open">Abrir empreendimento <ArrowRight size={16}/></b></div>
        <ArrowUpRight className="company-project-external" size={18}/>
      </Link>
    </div>
  </main>;
}
