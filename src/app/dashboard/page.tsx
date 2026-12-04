"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Building2, Grid2X2, Image as Images, FileText, MapPin, CalendarDays, HelpCircle, BarChart3, Layers3 } from "lucide-react";

const facts = [
  {label:"Unidades no memorial", value:"169", detail:"128 HIS-2 · 24 R2V · 17 NR1-12", icon:Grid2X2},
  {label:"Unidades com preço na tabela", value:"145", detail:"127 linhas · referência Nov/2026", icon:BarChart3},
  {label:"Unidades sem preço informado", value:"24", detail:"R2V não consta na tabela recebida", icon:HelpCircle},
  {label:"Disponibilidade", value:"A confirmar", detail:"Aguardando espelho atualizado", icon:Layers3},
];

export default function DashboardPage() {
  const [period, setPeriod] = useState("Atual");
  return <main className="catalog-page">
    <header className="topline"><div className="breadcrumb"><span>NOVALIS Imóveis</span><b>/</b><strong>Painel do empreendimento</strong></div><span className="environment-pill"><i/> Dados documentais</span></header>
    <div className="catalog-content dashboard-content">
      <div className="page-kicker">PAINEL DO EMPREENDIMENTO · ACLIMAÇÃO</div>
      <div className="page-heading-row"><div><h1>TAG Aclimação</h1><p>Visão comercial e técnica baseada nos documentos do empreendimento.</p></div><div className="period-switch">{["Atual","Nov/2026"].map(v=><button key={v} onClick={()=>setPeriod(v)} className={period===v?"active":""}>{v}</button>)}</div></div>
      <section className="project-hero">
        <div className="hero-copy"><span className="live-badge"><i/> EMPREENDIMENTO PILOTO</span><h2>Uma leitura clara<br/>do TAG Aclimação.</h2><p><MapPin size={15}/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p><div className="hero-companies"><span>INCORPORAÇÃO</span><b>Five Engenharia</b><b>Migras</b></div></div>
        <div className="hero-visual"><img className="hero-project-image" src="/tag-aclimacao/facade.jpg" alt="Imagem oficial do empreendimento TAG Aclimação"/><span>TAG ACLIMAÇÃO</span></div>
      </section>
      <section className="metric-row dashboard-metrics" aria-label="Indicadores do TAG">{facts.map(({label,value,detail,icon:Icon})=><article key={label} className="metric-card interactive-metric"><div className="metric-top"><span>{label}</span><i><Icon size={16}/></i></div><strong>{value}</strong><small>{detail}</small></article>)}</section>
      <div className="dashboard-columns">
        <section className="panel-card inventory-panel"><div className="panel-heading"><div><span className="page-kicker">COMPOSIÇÃO DO PROJETO</span><h2>Unidades por enquadramento</h2></div><span className="document-tag"><FileText size={13}/> Memorial descritivo</span></div>
          <div className="inventory-total"><strong>169</strong><span>unidades residenciais</span></div>
          <div className="bar-group"><div><span><i className="his"/>HIS-2</span><b>128 <small>75,7%</small></b></div><div className="track"><i style={{width:"75.7%"}}/></div></div>
          <div className="bar-group"><div><span><i className="r2v"/>R2V</span><b>24 <small>14,2%</small></b></div><div className="track"><i style={{width:"14.2%"}}/></div></div>
          <div className="bar-group"><div><span><i className="nr"/>NR1-12</span><b>17 <small>10,1%</small></b></div><div className="track"><i style={{width:"10.1%"}}/></div></div>
          <p className="source-caption">Classificação conforme memorial. O rótulo “NR” da tabela de preços permanece pendente de conciliação com “NR1-12”.</p>
        </section>
        <section className="panel-card price-panel"><div className="panel-heading"><div><span className="page-kicker">REFERÊNCIA COMERCIAL</span><h2>Tabela de preços</h2></div><CalendarDays size={17}/></div>
          <p className="price-date">{period === "Atual" ? "Última referência documental" : "Novembro · 2026"}</p><strong className="price-range">R$ 290 mil <span>—</span> R$ 650 mil</strong><p className="source-caption">Faixa observada nas linhas recebidas em novembro/2026. Preço de tabela não representa valor vendido nem disponibilidade atual.</p>
          <Link href="/units" className="text-link">Consultar valores por andar <ArrowUpRight size={15}/></Link>
        </section>
      </div>
      <section className="quick-links"><Link href="/units"><span><Grid2X2/></span><div><b>Espelho de unidades</b><small>Matriz interativa por andar e final</small></div><ArrowUpRight size={16}/></Link><Link href="/projects"><span><Building2/></span><div><b>Ficha do empreendimento</b><small>Características, plantas e implantação</small></div><ArrowUpRight size={16}/></Link><Link href="/documents"><span><Images/></span><div><b>Galeria e materiais</b><small>Imagens, plantas e documentos</small></div><ArrowUpRight size={16}/></Link></section>
      <div className="dashboard-foot"><HelpCircle size={15}/> Não há espelho oficial de disponibilidade carregado. As unidades não são marcadas como disponíveis, reservadas ou vendidas até a atualização dessa fonte.</div>
    </div>
  </main>;
}
