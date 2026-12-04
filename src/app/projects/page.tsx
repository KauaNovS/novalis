"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, Download, Expand, MapPin, X, ChevronLeft, ChevronRight, Grid2X2, Image as ImageIcon, Layers, Maximize2 } from "lucide-react";

const gallery = [
  {title:"Fachada",src:"/tag-aclimacao/facade.jpg",category:"Projeto"},
  {title:"Piscina",src:"/tag-aclimacao/piscina.jpg",category:"Áreas comuns"},
  {title:"Deck da piscina",src:"/tag-aclimacao/deck.jpg",category:"Áreas comuns"},
  {title:"Lobby",src:"/tag-aclimacao/lobby.jpg",category:"Áreas comuns"},
  {title:"Espaço gourmet",src:"/tag-aclimacao/gourmet.jpg",category:"Áreas comuns"},
  {title:"Academia",src:"/tag-aclimacao/academia.jpg",category:"Áreas comuns"},
  {title:"Coworking",src:"/tag-aclimacao/coworking.jpg",category:"Áreas comuns"},
  {title:"Pet place",src:"/tag-aclimacao/pet-place.jpg",category:"Áreas comuns"},
  {title:"Rooftop",src:"/tag-aclimacao/rooftop.jpg",category:"Áreas comuns"},
  {title:"Apartamento decorado",src:"/tag-aclimacao/apartamento.jpg",category:"Interiores"},
];
const plans = [
  {title:"Planta · 1 dormitório",src:"/tag-aclimacao/planta-1-dorm.jpg",description:"Opção padrão"},
  {title:"Planta · 1 dormitório integrado",src:"/tag-aclimacao/planta-1-dorm-decorada.jpg",description:"Variação de layout"},
  {title:"Planta · 2 dormitórios",src:"/tag-aclimacao/planta-2-dorm.jpg",description:"Opção de 2 dormitórios"},
];
const implantations = [
  {title:"Subsolo",src:"/tag-aclimacao/implantacao-subsolo.jpg"},
  {title:"Térreo",src:"/tag-aclimacao/implantacao-terreo.jpg"},
  {title:"1º pavimento",src:"/tag-aclimacao/implantacao-1-pavimento.jpg"},
  {title:"2º pavimento",src:"/tag-aclimacao/implantacao-2-pavimento.jpg"},
  {title:"3º pavimento",src:"/tag-aclimacao/implantacao-3-pavimento.jpg"},
  {title:"4º ao 9º pavimento",src:"/tag-aclimacao/implantacao-4-ao-9-pavimento.jpg"},
];

export default function ProjectsPage() {
 const [category,setCategory]=useState("Todas");
 const [lightbox,setLightbox]=useState<{src:string,title:string}|null>(null);
 const [implant,setImplant]=useState(0);
 const images=useMemo(()=>category==="Todas"?gallery:gallery.filter(image=>image.category===category),[category]);
 const activeImage=lightbox ? gallery.findIndex(x=>x.src===lightbox.src) : -1;
 function showImage(next:number){const image=gallery[(next+gallery.length)%gallery.length];setLightbox({src:image.src,title:image.title});}
 useEffect(()=>{function onKey(e:KeyboardEvent){if(!lightbox)return;if(e.key==="Escape")setLightbox(null);if(e.key==="ArrowRight")showImage(activeImage+1);if(e.key==="ArrowLeft")showImage(activeImage-1)}window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey)},[lightbox,activeImage]);
 const tabs=[["Visão geral","#inicio"],["Painel do empreendimento","/projects/dashboard"],["Galeria","#galeria"],["Implantação","#implantacao"],["Plantas","#plantas"],["Unidades","/units"]];
 return <main className="catalog-page">
  <header className="topline project-topline"><a href="/developers" className="back-catalog"><ArrowLeft size={14}/> Incorporadoras</a><div className="project-top-title"><b>TAG ACLIMAÇÃO</b><small>FIVE ENGENHARIA · MIGRAS</small></div><nav>{tabs.map(([label,href])=><a key={label} href={href} className={label==="Visão geral"?"current":""}>{label}</a>)}</nav></header>
  <div className="project-content" id="inicio">
   <section className="project-cover"><img src="/tag-aclimacao/facade.jpg" alt="Imagem do TAG Aclimação"/><div className="cover-shade"/><div className="cover-content"><span className="cover-eyebrow">EMPREENDIMENTO · ACLIMAÇÃO</span><h1>TAG Aclimação</h1><p><MapPin size={15}/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p><div className="cover-tags"><span>Lançamento residencial</span><span>Five Engenharia + Migras</span></div></div><a href="#galeria" className="cover-expand"><Expand size={15}/> Ver galeria</a></section>
   <section className="project-facts">{[["Unidades","169","Memorial descritivo"],["Enquadramento","128 HIS-2 · 24 R2V · 17 NR1-12","Composição do memorial"],["Tabela de preços","Nov/2026","127 linhas · 145 unidades"],["Disponibilidade","A confirmar","Atualizar pelo espelho oficial"]].map(([label,value,source])=><article key={label}><span>{label}</span><strong>{value}</strong><small>{source}</small></article>)}</section>
   <div className="project-section-heading"><div><span className="page-kicker">MATERIAIS DO EMPREENDIMENTO</span><h2>Explore o TAG</h2><p>Imagens, implantação por pavimento e opções de planta.</p></div></div>
   <section className="project-shortcuts"><a href="/units"><span><Grid2X2/></span><div><b>Espelho de unidades</b><small>Consultar unidades e referências de preço</small></div><ArrowUpRight size={16}/></a><a href="#implantacao"><span><Layers/></span><div><b>Implantação por pavimento</b><small>Consulte a posição das unidades em cada andar</small></div><ArrowUpRight size={16}/></a><a href="#galeria"><span><ImageIcon/></span><div><b>Galeria do projeto</b><small>Áreas comuns e perspectivas ilustrativas</small></div><ArrowUpRight size={16}/></a></section>

   <section id="galeria" className="project-media-section"><div className="project-section-heading"><div><span className="page-kicker">GALERIA DO EMPREENDIMENTO</span><h2>Imagens do projeto</h2><p>Perspectivas e ambientes conforme o book oficial.</p></div></div>
    <div className="gallery-toolbar"><div>{["Todas","Projeto","Áreas comuns","Interiores"].map(v=><button key={v} className={category===v?"active":""} onClick={()=>setCategory(v)}>{v}</button>)}</div><span>{images.length} imagens</span></div>
    <div className="tag-gallery">{images.map((image,index)=><button key={image.src} className={index===0?"gallery-feature":""} onClick={()=>setLightbox(image)}><img src={image.src} alt={image.title}/><span>{image.title}<small>{image.category}</small></span><Maximize2 size={15}/></button>)}</div>
   </section>

   <section id="implantacao" className="project-media-section"><div className="project-section-heading"><div><span className="page-kicker">IMPLANTAÇÃO POR PAVIMENTO</span><h2>Localize cada final</h2><p>Selecione o andar para consultar a implantação correspondente.</p></div><span className="source-pill">Material oficial</span></div>
    <div className="implantation-view"><div className="implant-tabs">{implantations.map((item,i)=><button key={item.title} className={implant===i?"active":""} onClick={()=>setImplant(i)}>{item.title}</button>)}</div><button className="implant-image" onClick={()=>setLightbox(implantations[implant])}><img src={implantations[implant].src} alt={"Implantação "+implantations[implant].title}/><span><Expand size={15}/> Ampliar planta</span></button></div>
   </section>

   <section id="plantas" className="project-media-section"><div className="project-section-heading"><div><span className="page-kicker">TIPOLOGIAS E PLANTAS</span><h2>Opções de planta</h2><p>As variações de 1 dormitório ficam separadas da galeria de áreas comuns.</p></div></div>
    <div className="plans-grid">{plans.map(plan=><button key={plan.src} onClick={()=>setLightbox(plan)}><img src={plan.src} alt={plan.title}/><span><b>{plan.title}</b><small>{plan.description}</small></span><Expand size={15}/></button>)}</div>
   </section>
   <div className="project-source-note">Memorial descritivo e tabela comercial de novembro/2026 são exibidos como fontes oficiais. Preços são referência documental; valores vendidos e estoque dependem de fontes próprias e atualizadas.</div>
  </div>
  {lightbox&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={lightbox.title}><button className="lightbox-close" onClick={()=>setLightbox(null)} aria-label="Fechar"><X/></button><button className="lightbox-arrow left" onClick={()=>showImage(activeImage-1)} aria-label="Imagem anterior"><ChevronLeft/></button><figure><img src={lightbox.src} alt={lightbox.title}/><figcaption>{lightbox.title}<a href={lightbox.src} download><Download size={15}/> Baixar</a></figcaption></figure><button className="lightbox-arrow right" onClick={()=>showImage(activeImage+1)} aria-label="Próxima imagem"><ChevronRight/></button><div className="lightbox-count">{Math.max(activeImage+1,1)} / {gallery.length}</div></div>}
 </main>;
}
