"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Expand, X } from "lucide-react";

const images=[
 {title:"Fachada do empreendimento",src:"/tag-aclimacao/facade.jpg",category:"Projeto"},
 {title:"Piscina",src:"/tag-aclimacao/piscina.jpg",category:"Áreas comuns"},
 {title:"Deck da piscina",src:"/tag-aclimacao/deck.jpg",category:"Áreas comuns"},
 {title:"Lobby",src:"/tag-aclimacao/lobby.jpg",category:"Áreas comuns"},
 {title:"Espaço gourmet",src:"/tag-aclimacao/gourmet.jpg",category:"Áreas comuns"},
 {title:"Academia",src:"/tag-aclimacao/academia.jpg",category:"Áreas comuns"},
 {title:"Coworking",src:"/tag-aclimacao/coworking.jpg",category:"Áreas comuns"},
 {title:"Pet place",src:"/tag-aclimacao/pet-place.jpg",category:"Áreas comuns"},
 {title:"Rooftop",src:"/tag-aclimacao/rooftop.jpg",category:"Áreas comuns"},
 {title:"Apartamento decorado",src:"/tag-aclimacao/apartamento.jpg",category:"Unidades"},
 {title:"Planta de 1 dormitório",src:"/tag-aclimacao/planta-1-dorm.jpg",category:"Plantas e enquadramentos"},
 {title:"Planta de 1 dormitório integrado",src:"/tag-aclimacao/planta-1-dorm-decorada.jpg",category:"Plantas e enquadramentos"},
 {title:"Planta de 2 dormitórios",src:"/tag-aclimacao/planta-2-dorm.jpg",category:"Plantas e enquadramentos"},
 {title:"Implantação do térreo",src:"/tag-aclimacao/implantacao-terreo.jpg",category:"Implantação"},
];
const categories=["Todas","Projeto","Áreas comuns","Unidades","Plantas e enquadramentos","Implantação"];
export default function ProjectGalleryPage(){
 const [category,setCategory]=useState("Todas"),[active,setActive]=useState<number|null>(null);
 const filtered=useMemo(()=>images.map((image,index)=>({...image,index})).filter(image=>category==="Todas"||image.category===category),[category]);
 const selected=active===null?null:images[active];
 useEffect(()=>{const key=(event:KeyboardEvent)=>{if(active===null)return;if(event.key==="Escape")setActive(null);if(event.key==="ArrowRight")setActive((active+1)%images.length);if(event.key==="ArrowLeft")setActive((active+images.length-1)%images.length)};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[active]);
 return <main className="catalog-page"><header className="topline"><a href="/projects/tag-aclimacao" className="back-catalog"><ArrowLeft size={14}/> TAG Aclimação</a><div className="project-top-title"><b>GALERIA DO PROJETO</b><small>FIVE ENGENHARIA · MIGRAS</small></div><span className="environment-pill"><i/> {images.length} materiais visuais</span></header>
 <div className="project-subpage"><div className="page-kicker">TAG ACLIMAÇÃO · ACERVO VISUAL</div><div className="page-heading-row"><div><h1>Galeria do projeto</h1><p>Perspectivas, ambientes, plantas e implantação organizados por assunto.</p></div></div>
 <div className="gallery-category-bar">{categories.map(item=><button key={item} onClick={()=>setCategory(item)} className={category===item?"active":""}>{item}<span>{item==="Todas"?images.length:images.filter(image=>image.category===item).length}</span></button>)}</div>
 <div className="gallery-page-grid">{filtered.map((image,index)=><button key={image.src} className={"gallery-page-card "+(index===0?"gallery-page-feature":"")} onClick={()=>setActive(image.index)}><img src={image.src} alt={image.title}/><span className="gallery-card-shade"/><span className="gallery-page-caption"><small>{image.category}</small><b>{image.title}</b></span><Expand size={17}/></button>)}</div></div>
 {selected&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={selected.title}><button className="lightbox-close" onClick={()=>setActive(null)} aria-label="Fechar"><X/></button><button className="lightbox-arrow left" onClick={()=>setActive((active!+images.length-1)%images.length)} aria-label="Imagem anterior"><ChevronLeft/></button><figure><img src={selected.src} alt={selected.title}/><figcaption>{selected.title}<a href={selected.src} download><Download size={15}/> Baixar</a></figcaption></figure><button className="lightbox-arrow right" onClick={()=>setActive((active!+1)%images.length)} aria-label="Próxima imagem"><ChevronRight/></button><div className="lightbox-count">{active!+1} / {images.length}</div></div>}
 </main>;
}