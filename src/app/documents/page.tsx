"use client";

import { ArrowUpRight, BookOpen, Building2, FileText, Image as ImageIcon, Lock, Map, Table2 } from "lucide-react";
import ProjectHeader from "@/components/projects/ProjectHeader";

const materials=[
 {title:"Book de corretores",type:"Apresentação",detail:"Perspectivas, ambientes e informações do TAG Aclimação.",icon:BookOpen,href:"/projects/gallery",action:"Ver galeria",tone:"blue"},
 {title:"Memorial descritivo",type:"Documento técnico",detail:"Características e composição declaradas para o empreendimento.",icon:FileText,href:"/projects/tag-aclimacao",action:"Ver resumo",tone:"green"},
 {title:"Tabela de preços",type:"Novembro · 2026",detail:"Valores de referência organizados por pavimento.",icon:Table2,href:"/projects/prices",action:"Abrir por andar",tone:"violet"},
 {title:"Implantação",type:"Subsolo ao 9º pavimento",detail:"Pranchas recortadas e organizadas por pavimento.",icon:Map,href:"/projects/implantation",action:"Consultar plantas",tone:"sand"},
 {title:"Plantas das unidades",type:"1 e 2 dormitórios",detail:"Plantas do book com opções de dormitório integrado ao living.",icon:ImageIcon,href:"/projects/gallery",action:"Ver opções",tone:"blue"},
];
const restricted=["Contrato de compra e venda","Quadro resumo","Termo de responsabilidade HIS-2"];

export default function DocumentsPage(){
 return <main className="catalog-page">
  <ProjectHeader/>
  <div className="catalog-content materials-content">
   <div className="page-kicker">BIBLIOTECA DO EMPREENDIMENTO</div><div className="page-heading-row"><div><h1>Materiais do TAG</h1><p>Consulte os materiais oficiais e navegue para os dados que eles alimentam.</p></div><span className="verified-tag"><Building2 size={14}/> TAG Aclimação</span></div>
   <section className="materials-grid">{materials.map(({title,type,detail,icon:Icon,href,action,tone})=><article key={title} className="material-card"><div className={`material-icon ${tone}`}><Icon size={19}/></div><span className="material-type">{type}</span><h2>{title}</h2><p>{detail}</p><a href={href}>{action}<ArrowUpRight size={14}/></a></article>)}</section>
   <section className="restricted-materials"><div><span className="page-kicker">DOCUMENTOS DE ACESSO CONTROLADO</span><h2>Materiais jurídicos</h2><p>Os arquivos recebidos estão identificados, mas não foram publicados como links abertos.</p></div><div className="restricted-list">{restricted.map(title=><div key={title}><span><Lock size={15}/>{title}</span><small>Arquivo oficial recebido · requer acesso autenticado</small></div>)}</div></section>
   <div className="library-note"><FileText size={15}/><span>A tabela de preços está referenciada como novembro/2026. Os valores e a disponibilidade não são tratados como atuais sem uma nova tabela e o espelho oficial correspondente.</span></div>
  </div>
 </main>
}
