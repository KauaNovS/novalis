"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2, Grid3X3, Upload } from "lucide-react";
import PortfolioProjectHeader from "@/components/projects/PortfolioProjectHeader";

interface Unit {
  id: string;
  unitNumber: string;
  floor: number;
  bedrooms: number;
  area: number;
  parkingSpaces: number;
  status: string;
  currentPrice: number | null;
  pricePerSquareMeter: number | null;
  typology: string | null;
}

interface Tower {
  id: string;
  name: string;
  floors: number;
  units: Unit[];
}

interface ProjectMatrix {
  id: string;
  name: string;
  totalUnits: number;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  developer?: { name: string } | null;
  builder?: { name: string } | null;
  towers: Tower[];
}

const statusLabels: Record<string, string> = {
  AVAILABLE: "Disponível",
  RESERVED: "Reservada",
  SOLD: "Vendida",
  BLOCKED: "Bloqueada",
  UNAVAILABLE: "Indisponível",
};

export default function UnitMatrixPage() {
  const { id } = useParams();
  const router = useRouter();
  const projectId = Array.isArray(id) ? id[0] : id;
  const [project, setProject] = useState<ProjectMatrix | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/projects/${projectId}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setProject(data);
      })
      .catch(() => setError("Não foi possível carregar as unidades."))
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading || !project) {
    return (
      <main className="catalog-page">
        {projectId && <PortfolioProjectHeader projectId={projectId} projectName={project?.name} developerName={project?.developer?.name} builderName={project?.builder?.name} />}
        <div className="project-onboarding">
          {loading ? <div className="project-loading-card" aria-label="Carregando unidades"><span /><span /><span /></div> : <section className="project-error-card"><span className="destination-icon blue"><Grid3X3 size={20} /></span><h1>Unidades indisponíveis</h1><p>{error || "Não foi possível encontrar este empreendimento."}</p><Link href="/projects" className="portfolio-primary-link">Voltar ao catálogo</Link></section>}
        </div>
      </main>
    );
  }

  const units = project.towers.flatMap((tower) => tower.units);
  const available = units.filter((unit) => unit.status === "AVAILABLE").length;

  return (
    <main className="catalog-page">
      <PortfolioProjectHeader projectId={project.id} projectName={project.name} developerName={project.developer?.name} builderName={project.builder?.name} />
      <div className="project-onboarding portfolio-project-subpage">
        <div className="page-heading-row portfolio-subpage-heading">
          <div><span className="page-kicker">INVENTÁRIO DO EMPREENDIMENTO</span><h1>Unidades</h1><p>{project.name} · {[project.neighborhood, project.city, project.state].filter(Boolean).join(" · ")}</p></div>
          <Link href={`/projects/${project.id}/import-units`} className="portfolio-primary-link"><Upload size={15} /> Importar unidades</Link>
        </div>

        <section className="portfolio-unit-summary" aria-label="Resumo de unidades">
          <article><span>UNIDADES TOTAIS</span><strong>{project.totalUnits.toLocaleString("pt-BR")}</strong><small>Quantidade declarada no projeto</small></article>
          <article><span>CADASTRADAS NA MATRIZ</span><strong>{units.length.toLocaleString("pt-BR")}</strong><small>Unidades com registro individual</small></article>
          <article><span>DISPONÍVEIS NO CADASTRO</span><strong>{available.toLocaleString("pt-BR")}</strong><small>Status informado por unidade</small></article>
        </section>

        {project.towers.length ? (
          <div className="portfolio-tower-list">
            {project.towers.map((tower) => {
              const floors = [...new Set(tower.units.map((unit) => unit.floor))].sort((a, b) => b - a);
              return (
                <section className="portfolio-overview-card portfolio-unit-tower" key={tower.id}>
                  <header className="portfolio-section-heading"><div><span className="page-kicker">TORRE · {tower.floors} PAVIMENTOS</span><h2>{tower.name}</h2></div><span className="portfolio-verified-badge"><Building2 size={14} /> {tower.units.length} cadastradas</span></header>
                  {!tower.units.length ? (
                    <div className="portfolio-unit-empty"><span><Grid3X3 size={19} /></span><div><b>O espelho deste empreendimento ainda não foi carregado</b><small>A ficha informa {project.totalUnits.toLocaleString("pt-BR")} unidades totais, mas ainda não há unidades individualizadas nesta matriz.</small><Link href={`/projects/${project.id}/import-units`}>Importar unidades <ArrowRight size={14} /></Link></div></div>
                  ) : floors.map((floor) => (
                    <div className="portfolio-unit-floor" key={floor}>
                      <span className="portfolio-floor-label">{floor}º pavimento</span>
                      <div className="portfolio-unit-grid">{tower.units.filter((unit) => unit.floor === floor).sort((a, b) => a.unitNumber.localeCompare(b.unitNumber)).map((unit) => (
                        <button type="button" className="portfolio-unit-card" key={unit.id} onClick={() => router.push(`/units/${unit.id}`)}>
                          <span className={`portfolio-unit-status ${unit.status.toLowerCase()}`}>{statusLabels[unit.status] || unit.status}</span>
                          <b className="portfolio-unit-number">{unit.unitNumber}</b>
                          <span className="portfolio-unit-typology">{unit.typology || `${unit.bedrooms} dormitório${unit.bedrooms === 1 ? "" : "s"}`}</span>
                          <span className="portfolio-unit-meta">{unit.area.toLocaleString("pt-BR")} m² · {unit.parkingSpaces} vaga{unit.parkingSpaces === 1 ? "" : "s"}</span>
                          <strong>{unit.currentPrice ? `R$ ${unit.currentPrice.toLocaleString("pt-BR")}` : "Preço sob consulta"}</strong>
                        </button>
                      ))}</div>
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        ) : (
          <section className="portfolio-overview-card portfolio-unit-empty"><span><Grid3X3 size={19} /></span><div><b>Nenhuma torre cadastrada</b><small>O cadastro detalhado do inventário pode ser feito depois de revisar a ficha do empreendimento.</small></div></section>
        )}
      </div>
    </main>
  );
}
