"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Expand, X } from "lucide-react";

type Media={title:string;src:string;category:string;page?:number};
const categoryByPage:Record<number,string>={
 1:"Projeto",2:"Projeto",3:"Projeto",4:"Projeto",5:"Projeto",6:"Projeto",7:"Projeto",8:"Áreas comuns",9:"Projeto",
 10:"Áreas comuns",11:"Áreas comuns",12:"Áreas comuns",13:"Áreas comuns",14:"Áreas comuns",15:"Áreas comuns",16:"Áreas comuns",17:"Áreas comuns",18:"Áreas comuns",19:"Áreas comuns",20:"Áreas comuns",21:"Áreas comuns",22:"Áreas comuns",23:"Áreas comuns",
 24:"Implantação",25:"Implantação",26:"Unidades",27:"Unidades",28:"Plantas",29:"Plantas",30:"Plantas",31:"Plantas",32:"Plantas",33:"Plantas",34:"Plantas",35:"Plantas",36:"Implantação",37:"Projeto",38:"Projeto"
};
const titles:Record<number,string>={
 1:"Capa do book",2:"Conceito TAG",3:"Estilo de vida",4:"O bairro da Aclimação",5:"Ficha técnica",6:"Perspectiva da fachada",7:"Acesso do empreendimento",8:"Lobby",
 9:"Lazer e bem-estar",10:"Piscina",11:"Deck da piscina",12:"Academia",13:"Momentos de convivência",14:"Salão de festas",15:"Gourmet",16:"Churrasqueira",17:"Coworking",18:"Bicicletário",19:"Pet place",20:"Minimercado",21:"Delivery",22:"Lavanderia",23:"Solarium",
 24:"Implantação · Subsolo",25:"Implantação · Térreo",26:"Experiência da unidade",27:"Apartamento decorado",28:"Planta · 1 dormitório padrão",29:"Planta · 1 dormitório integrado",30:"Planta · 1 dormitório",31:"Planta · 1 dormitório",32:"Planta · 2 dormitórios",33:"Planta · 2 dormitórios",34:"Planta · Garden",35:"Planta · Garden",36:"Implantação · Apartamentos garden",37:"Incorporadoras",38:"Contracapa"
};
const bookPages:Media[]=Array.from({length:38},(_,i)=>{const page=i+1;return{title:titles[page],src:"/tag-aclimacao/book/page-"+String(page).padStart(2,"0")+".jpg",category:categoryByPage[page],page}});
const implantPages:Media[]=[
 {title:"Implantação · Subsolo",src:"/tag-aclimacao/implantacao/implantacao-1.jpg",category:"Implantação"},
 {title:"Implantação · Térreo",src:"/tag-aclimacao/implantacao/implantacao-2.jpg",category:"Implantação"},
 {title:"Implantação · 1º pavimento",src:"/tag-aclimacao/implantacao/implantacao-3.jpg",category:"Implantação"},
 {title:"Implantação · 2º pavimento",src:"/tag-aclimacao/implantacao/implantacao-4.jpg",category:"Implantação"},
 {title:"Implantação · 3º pavimento",src:"/tag-aclimacao/implantacao/implantacao-5.jpg",category:"Implantação"},
 {title:"Implantação · 4º ao 9º pavimento",src:"/tag-aclimacao/implantacao/implantacao-6.jpg",category:"Implantação"},
];
const plantVariants:Media[]=[
 {title:"Unidade · 1 dormitório padrão",src:"/tag-aclimacao/planta-1-dorm.jpg",category:"Plantas"},
 {title:"Unidade · 1 dormitório integrado ao living",src:"/tag-aclimacao/planta-1-dorm-decorada.jpg",category:"Plantas"},
 {title:"Unidade · 2 dormitórios",src:"/tag-aclimacao/planta-2-dorm.jpg",category:"Plantas"},
];
const allMedia=[...bookPages,...implantPages];
const categories=["Todas","Projeto","Áreas comuns","Unidades","Plantas","Implantação"];
export default function ProjectGalleryPage(){
 const [category,setCategory]=useState("Todas"),[active,setActive]=useState<number|null>(null);
 const visible=useMemo(()=>category==="Todas"?allMedia:category==="Plantas"?[...bookPages.filter(image=>image.category==="Plantas"),...plantVariants]:allMedia.filter(image=>image.category===category),[category]);
 const selected=active===null?null:visible[active];
 useEffect(()=>{const key=(event:KeyboardEvent)=>{if(active===null)return;if(event.key==="Escape")setActive(null);if(event.key==="ArrowRight")setActive((active+1)%visible.length);if(event.key==="ArrowLeft")setActive((active+visible.length-1)%visible.length)};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[active,visible]);
 return <main className="catalog-page">
  <header className="topline"><a href="/projects/tag-aclimacao" className="back-catalog"><ArrowLeft size={14}/> TAG Aclimação</a><div className="project-top-title"><b>GALERIA DO PROJETO</b><small>BOOK COMPLETO · IMPLANTAÇÃO</small></div><span className="environment-pill"><i/> 38 páginas do book · 6 implantações</span></header>
  <div className="project-subpage"><div className="page-kicker">TAG ACLIMAÇÃO · ACERVO VISUAL OFICIAL</div><div className="page-heading-row"><div><h1>Book e imagens do projeto</h1><p>Book completo na ordem original. Depois dele, as seis folhas recortadas de implantação por pavimento.</p></div></div>
  <div className="gallery-category-bar">{categories.map(item=><button key={item} onClick={()=>{setCategory(item);setActive(null)}} className={category===item?"active":""}>{item}<span>{item==="Todas"?allMedia.length:item==="Plantas"?bookPages.filter(x=>x.category==="Plantas").length+plantVariants.length:allMedia.filter(x=>x.category===item).length}</span></button>)}</div>
  <div className="gallery-page-grid">{visible.map((image,index)=><button key={image.src} className="gallery-page-card" onClick={()=>setActive(index)}><img loading="lazy" src={image.src} alt={image.title}/><span className="gallery-card-shade"/><span className="gallery-page-caption"><small>{image.page?"BOOK · PÁGINA "+image.page:image.category}</small><b>{image.title}</b></span><Expand size={17}/></button>)}</div></div>
  {selected&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={selected.title}><button className="lightbox-close" onClick={()=>setActive(null)} aria-label="Fechar"><X/></button><button className="lightbox-arrow left" onClick={()=>setActive((active!+visible.length-1)%visible.length)} aria-label="Imagem anterior"><ChevronLeft/></button><figure><img src={selected.src} alt={selected.title}/><figcaption>{selected.title}{selected.page&&<span>Book · página {selected.page}</span>}<a href={selected.src} download><Download size={15}/> Baixar imagem</a></figcaption></figure><button className="lightbox-arrow right" onClick={()=>setActive((active!+1)%visible.length)} aria-label="Próxima imagem"><ChevronRight/></button><div className="lightbox-count">{active!+1} / {visible.length}</div></div>}
 </main>;
}