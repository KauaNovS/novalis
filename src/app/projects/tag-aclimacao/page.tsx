"use client";

import { ArrowLeft, ArrowRight, Building2, FileText, Grid2X2, Image as ImageIcon, Layers3, MapPin, Table2 } from "lucide-react";

const links=[
 {title:"Painel do empreendimento",description:"Indicadores, estoque, enquadramentos e valores do TAG.",href:"/projects/dashboard",icon:Grid2X2,tone:"blue"},
 {title:"Espelho de unidades",description:"Consulte os finais por pavimento no formato do documento.",href:"/units",icon:Building2,tone:"violet"},
 {title:"Tabela de preços",description:"Valores de referência organizados por andar.",href:"/projects/prices",icon:Table2,tone:"green"},
 {title:"Galeria do projeto",description:"Áreas comuns, interiores, unidades e plantas.",href:"/projects/gallery",icon:ImageIcon,tone:"sand"},
 {title:"Implantação por andar",description:"Visualize as plantas de implantação do subsolo ao 9º.",href:"/projects/implantation",icon:Layers3,tone:"blue"},\n {title:"Maquete 3D interativa",description:"Explore unidades, enquadramentos, terreno e insolação.",href:"/projects/model-3d",icon:Building2,tone:"violet"},
 {title:"Ficha técnica e materiais",description:"Características do projeto e documentos para consulta.",href:"/documents",icon:FileText,tone:"green"},
];
export default function TagProjectPage(){return <main className="catalog-page">
 <header className="topline"><a href="/projects" className="back-catalog"><ArrowLeft size={14}/> Empreendimentos</a><div className="project-top-title"><b>TAG ACLIMAÇÃO</b><small>FIVE ENGENHARIA · MIGRAS</small></div><span className="environment-pill"><i/> Projeto oficial</span></header>
 <div className="project-onboarding">
  <section className="onboarding-hero"><img src="/tag-aclimacao/facade.jpg" alt="Fachada do TAG Aclimação"/><div className="onboarding-overlay"/><div className="onboarding-copy"><span className="page-kicker">EMPREENDIMENTO · ACLIMAÇÃO</span><h1>TAG Aclimação</h1><p><MapPin size={16}/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p><div className="project-partners"><span>INCORPORAÇÃO</span><b>Five Engenharia + Migras</b></div></div></section>
  <section className="onboarding-facts" aria-label="Resumo do empreendimento">
   <article><span>UNIDADES TOTAIS</span><strong>169</strong><small>Conforme memorial descritivo</small></article>
   <article><span>ENQUADRAMENTO · MEMORIAL</span><strong>128 HIS-2 · 24 R2V · 17 NR1-12</strong><small>Composição declarada no memorial</small></article>
   <article><span>ESTOQUE NO ESPELHO</span><strong>145 identificadores comerciais</strong><small>24 unidades de permuta aparecem no total, fora do estoque disponível</small></article>
  </section>
  <div className="onboarding-section-title"><div><span className="page-kicker">NAVEGAÇÃO DO PROJETO</span><h2>O que você quer consultar?</h2><p>Cada área abre em uma tela própria para manter as informações organizadas.</p></div></div>
  <section className="project-destination-grid">{links.map(item=><a href={item.href} className="project-destination-card" key={item.title}><span className={"destination-icon "+item.tone}><item.icon size={20}/></span><span className="destination-copy"><b>{item.title}</b><small>{item.description}</small></span><ArrowRight size={17}/></a>)}</section>
 </div>
 </main>}
