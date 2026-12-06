"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Expand, X } from "lucide-react";
import ProjectHeader from "@/components/projects/ProjectHeader";

const floors = [
  { title: "Subsolo", src: "/tag-aclimacao/implantacao/implantacao-1.jpg" },
  { title: "Térreo", src: "/tag-aclimacao/implantacao/implantacao-2.jpg" },
  { title: "1º pavimento", src: "/tag-aclimacao/implantacao/implantacao-3.jpg" },
  { title: "2º pavimento", src: "/tag-aclimacao/implantacao/implantacao-4.jpg" },
  { title: "3º pavimento", src: "/tag-aclimacao/implantacao/implantacao-5.jpg" },
  { title: "4º ao 9º pavimento", src: "/tag-aclimacao/implantacao/implantacao-6.jpg" },
];

export default function ImplantationPage() {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const floor = floors[index];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!expanded) return;
      if (event.key === "Escape") setExpanded(false);
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % floors.length);
      if (event.key === "ArrowLeft") setIndex((value) => (value + floors.length - 1) % floors.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  const previous = () => setIndex((value) => (value + floors.length - 1) % floors.length);
  const next = () => setIndex((value) => (value + 1) % floors.length);

  return <main className="catalog-page">
    <ProjectHeader/>
    <div className="project-subpage">
      <div className="page-kicker">TAG ACLIMAÇÃO · DOCUMENTO DE IMPLANTAÇÃO</div>
      <div className="page-heading-row"><div><h1>Implantação por pavimento</h1><p>Pranchas do material oficial, recortadas por pavimento para facilitar a consulta.</p></div></div>
      <div className="gallery-category-bar" aria-label="Selecionar pavimento">
        {floors.map((item, itemIndex) => <button key={item.title} onClick={() => setIndex(itemIndex)} className={index === itemIndex ? "active" : ""}>{item.title}</button>)}
      </div>
      <section className="implantation-document">
        <div className="implantation-document-head"><div><span className="page-kicker">PLANTA DE IMPLANTAÇÃO</span><h2>{floor.title}</h2></div><div className="implantation-actions">
          <button onClick={previous} aria-label="Pavimento anterior"><ChevronLeft/></button><button onClick={next} aria-label="Próximo pavimento"><ChevronRight/></button>
          <button onClick={() => setExpanded(true)}><Expand size={15}/> Ampliar</button><a href={floor.src} download><Download size={15}/> Baixar</a>
        </div></div>
        <button className="implantation-image-frame" onClick={() => setExpanded(true)} aria-label={`Ampliar ${floor.title}`}><img src={floor.src} alt={`Implantação do ${floor.title}`}/></button>
      </section>
    </div>
    {expanded && <div className="lightbox" role="dialog" aria-modal="true" aria-label={floor.title}>
      <button className="lightbox-close" onClick={() => setExpanded(false)} aria-label="Fechar"><X/></button>
      <button className="lightbox-arrow left" onClick={previous} aria-label="Pavimento anterior"><ChevronLeft/></button>
      <figure><img src={floor.src} alt={floor.title}/><figcaption>{floor.title}<a href={floor.src} download><Download size={15}/> Baixar</a></figcaption></figure>
      <button className="lightbox-arrow right" onClick={next} aria-label="Próximo pavimento"><ChevronRight/></button>
    </div>}
  </main>;
}
