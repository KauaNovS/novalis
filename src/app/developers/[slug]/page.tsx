"use client";

import { ArrowLeft, ArrowRight, Building2, MapPin } from "lucide-react";

const companies={
 "five-engenharia":{name:"Five Engenharia",initials:"F",tone:"blue",note:"Responsável pelo desenvolvimento do TAG Aclimação em parceria com a Migras."},
 "migras":{name:"Migras",initials:"M",tone:"sand",note:"Responsável pelo desenvolvimento do TAG Aclimação em parceria com a Five Engenharia."},
} as const;

export default function DeveloperProfilePage({params}:{params:Promise<{slug:string}>}){
 const [profile,setProfile]=React.useState<(typeof companies)[keyof typeof companies]|null>(null);
 React.useEffect(()=>{params.then(({slug})=>setProfile(companies[slug as keyof typeof companies]??null))},[params]);
 if(!profile)return <main className="catalog-page"><div className="project-subpage"><a href="/developers" className="back-catalog"><ArrowLeft size={14}/> Incorporadoras</a><p>Incorporadora não encontrada.</p></div></main>;
 return <main className="catalog-page"><header className="topline"><a href="/developers" className="back-catalog"><ArrowLeft size={14}/> Incorporadoras</a><div className="project-top-title"><b>{profile.name.toUpperCase()}</b><small>PERFIL DA INCORPORADORA</small></div><span className="environment-pill"><i/> TAG Aclimação</span></header>
 <div className="project-subpage"><div className="developer-profile-heading"><span className={`company-mark ${profile.tone}`}>{profile.initials}</span><div><div className="page-kicker">INCORPORADORA</div><h1>{profile.name}</h1><p>{profile.note}</p></div></div>
 <div className="developer-profile-stats"><article><span>EMPREENDIMENTOS VINCULADOS</span><b>01</b></article><article><span>UNIDADES NO MEMORIAL</span><b>169</b></article><article><span>PARCERIA DE INCORPORAÇÃO</span><b>Five Engenharia + Migras</b></article></div>
 <div className="onboarding-section-title"><div><span className="page-kicker">PORTFÓLIO DA EMPRESA</span><h2>Empreendimentos</h2><p>Projetos associados a esta incorporadora.</p></div></div>
 <a className="developer-project-card" href="/projects/tag-aclimacao"><img src="/tag-aclimacao/facade.jpg" alt="Fachada do TAG Aclimação"/><div><span className="page-kicker">EMPREENDIMENTO VINCULADO</span><h2>TAG Aclimação</h2><p><MapPin size={14}/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p><small>Five Engenharia · Migras</small></div><span className="developer-project-action">Abrir projeto <ArrowRight size={16}/></span></a>
 </div></main>;
}