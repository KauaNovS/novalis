"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";

export default function TagModel3DPage() {
  return (
    <main className="catalog-page reference-model-page">
      <header className="topline">
        <a href="/projects/tag-aclimacao" className="back-catalog"><ArrowLeft size={14}/> TAG Aclimação</a>
        <div className="project-top-title"><b>ESPELHO + MAQUETE 3D</b><small>BOOK · PLANTAS · INSOLAÇÃO</small></div>
        <a className="environment-pill" href="/tag-aclimacao/espelho-book-3d.html" target="_blank" rel="noreferrer"><i/> Abrir em tela própria <ExternalLink size={13}/></a>
      </header>
      <iframe
        title="Espelho de vendas, book e maquete 3D interativa do TAG Aclimação"
        src="/tag-aclimacao/espelho-book-3d.html"
        className="reference-model-frame"
        allow="fullscreen"
      />
    </main>
  );
}
