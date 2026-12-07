"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  FileText,
  Grid3X3,
  HardHat,
  Layers3,
  MapPin,
  PencilLine,
  Upload,
} from "lucide-react";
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

interface ProjectDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: string;
  address: string | null;
  addressNumber: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  zone: string | null;
  latitude: number | null;
  longitude: number | null;
  deliveryDate: string | null;
  totalUnits: number;
  totalTowers: number;
  imageUrl?: string | null;
  developer?: { name: string } | null;
  builder?: { name: string } | null;
  towers: Tower[];
  units: Unit[];
  documents?: unknown[];
  organization?: { id: string; name: string; type: string | null };
  typologies?: Array<{ typology: string | null; bedrooms: number; minArea: number | null; maxArea: number | null }>;
  isPublicCatalogOnly?: boolean;
}

interface RequestOrganization {
  id: string;
  name: string;
  type: string | null;
  active: boolean;
  verificationStatus: string;
  memberships: Array<{ role: string; status: string }>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

function titleCase(value: string) {
  return value.toLocaleLowerCase("pt-BR").replace(/(^|[_\s-])\p{L}/gu, (letter) => letter.toLocaleUpperCase("pt-BR"));
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const projectId = Array.isArray(id) ? id[0] : id;

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestOrganizations, setRequestOrganizations] = useState<RequestOrganization[]>([]);
  const [requestOrganizationId, setRequestOrganizationId] = useState("");
  const [partnershipStatus, setPartnershipStatus] = useState("");
  const [requestingPartnership, setRequestingPartnership] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/projects/${projectId}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setProject(data);
      })
      .catch(() => setError("Não foi possível carregar o empreendimento."))
      .finally(() => setLoading(false));

    fetch("/api/organizations")
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => setRequestOrganizations(Array.isArray(data) ? data : []))
      .catch(() => undefined);
  }, [projectId]);

  if (loading) {
    return (
      <main className="catalog-page">
        <div className="project-onboarding">
          <div className="project-loading-card" aria-label="Carregando empreendimento">
            <span />
            <span />
            <span />
          </div>
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="catalog-page">
        <div className="project-onboarding">
          <section className="project-error-card">
            <span className="destination-icon blue"><Building2 size={20} /></span>
            <h1>Não foi possível abrir este empreendimento</h1>
            <p>{error || "Confira se o endereço está correto ou volte ao catálogo."}</p>
            <Link href="/projects" className="portfolio-primary-link">Voltar ao catálogo</Link>
          </section>
        </div>
      </main>
    );
  }

  if (project.isPublicCatalogOnly) {
    const publicProjectId = project.id;
    const agencies = requestOrganizations.filter(
      (organization) =>
        organization.type === "AGENCY" &&
        organization.active &&
        organization.verificationStatus === "APPROVED" &&
        organization.memberships.some(
          (membership) => membership.status === "APPROVED" && ["OWNER", "ADMIN", "SALES_MANAGER", "BROKER"].includes(membership.role),
        ),
    );

    async function requestPartnership() {
      setRequestingPartnership(true);
      setPartnershipStatus("");
      try {
        const response = await fetch("/api/partnership-requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId: publicProjectId, ...(requestOrganizationId ? { organizationId: requestOrganizationId } : {}) }),
        });
        const data = await response.json();
        setPartnershipStatus(response.ok ? "Solicitação enviada à incorporadora. Você verá a resposta em Parcerias." : data.error || "Não foi possível enviar a solicitação.");
      } catch {
        setPartnershipStatus("Não foi possível enviar a solicitação.");
      } finally {
        setRequestingPartnership(false);
      }
    }

    return (
      <main className="catalog-page">
        <div className="project-onboarding">
          <Link href="/projects" className="catalog-back-link"><span aria-hidden="true">←</span> Empreendimentos</Link>
          <section className="public-project-card">
            {project.imageUrl ? (
              <img src={project.imageUrl} alt={`Imagem de ${project.name}`} className="public-project-cover" />
            ) : (
              <div className="public-project-cover public-project-cover-fallback"><Building2 size={34} /><span>Ficha do empreendimento</span></div>
            )}
            <div className="public-project-body">
              <p className="page-kicker">CATÁLOGO NOVALIS</p>
              <h1>{project.name}</h1>
              <p className="public-project-partners">{project.organization?.name || project.developer?.name || "Incorporadora"}{project.builder?.name ? ` · ${project.builder.name}` : ""}</p>
              <p className="public-project-address"><MapPin size={16} />{[project.neighborhood, project.city, project.state].filter(Boolean).join(" · ")}</p>
              {project.deliveryDate && <p className="public-project-address"><CalendarDays size={16} />Entrega prevista: {formatDate(project.deliveryDate)}</p>}
              {project.description && <p className="public-project-description">{project.description}</p>}
              <section className="public-project-typologies">
                <h2>Tipologias e áreas</h2>
                <div>{(project.typologies || []).map((item, index) => <span key={`${item.typology}-${item.bedrooms}-${index}`}>{item.typology || `${item.bedrooms} dormitório${item.bedrooms === 1 ? "" : "s"}`} · {item.minArea?.toLocaleString("pt-BR") || "—"}{item.maxArea && item.maxArea !== item.minArea ? ` a ${item.maxArea.toLocaleString("pt-BR")}` : ""} m²</span>)}</div>
              </section>
              <div className="partnership-request-card">
                <h2>Solicitar parceria comercial</h2>
                <p>A incorporadora analisa o pedido e define quais informações do empreendimento serão liberadas.</p>
                <div className="partnership-request-actions">
                  <select value={requestOrganizationId} onChange={(event) => setRequestOrganizationId(event.target.value)} aria-label="Escolher imobiliária">
                    <option value="">Solicitar como corretor autônomo</option>
                    {agencies.map((agency) => <option value={agency.id} key={agency.id}>Imobiliária · {agency.name}</option>)}
                  </select>
                  <button disabled={requestingPartnership} onClick={requestPartnership}>{requestingPartnership ? "Enviando…" : "Enviar solicitação"}</button>
                </div>
                {partnershipStatus && <p role="status" className="partnership-feedback">{partnershipStatus}</p>}
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const fullAddress = [
    project.address,
    project.addressNumber ? `, ${project.addressNumber}` : "",
    project.neighborhood ? ` · ${project.neighborhood}` : "",
    project.city ? ` · ${project.city}` : "",
    project.state ? `/${project.state}` : "",
    project.zipCode ? ` · CEP ${project.zipCode}` : "",
    project.zone ? ` · ${project.zone}` : "",
  ].join("");
  const registeredUnits = project.units.length;
  const documentCount = project.documents?.length ?? 0;
  const statusLabel = titleCase(project.status || "Não informado");
  const typologySummary = project.typologies?.length
    ? project.typologies.map((item) => item.typology || `${item.bedrooms} dorm.`).join(" · ")
    : "Tipologias não cadastradas";

  const destinations = [
    { title: "Espelho de unidades", description: "Navegue pelos finais de cada pavimento e consulte as plantas de referência.", href: `/projects/${project.id}/mirror`, icon: Grid3X3, tone: "blue", meta: `${registeredUnits.toLocaleString("pt-BR")} unidades individualizadas` },
    { title: "Tabela de preços", description: "Consulte os valores cadastrados por andar ou envie uma tabela vigente.", href: `/projects/${project.id}/prices`, icon: FileText, tone: "green", meta: "Consulta por pavimento" },
    { title: "Galeria do projeto", description: "Book completo, áreas comuns, unidades e plantas em uma galeria ampliável.", href: `/projects/${project.id}/gallery`, icon: Building2, tone: "violet", meta: "Book + pranchas oficiais" },
    { title: "Implantação", description: "Veja os recortes das pranchas de implantação do térreo e áreas de lazer.", href: `/projects/${project.id}/implantation`, icon: MapPin, tone: "blue", meta: "3 pavimentos ilustrados" },
    { title: "Ficha técnica", description: "Consulte os dados do projeto transcritos do memorial e do book.", href: `/projects/${project.id}/technical-sheet`, icon: HardHat, tone: "green", meta: "Fonte identificada" },
    { title: "Materiais e documentos", description: "Abra os arquivos oficiais privados e gerencie novas revisões.", href: `/projects/${project.id}/documents`, icon: FileText, tone: "violet", meta: `${documentCount.toLocaleString("pt-BR")} documentos privados` },
    { title: "Gerenciar unidades", description: "Importe ou atualize unidades quando receber um espelho comercial vigente.", href: `/projects/${project.id}/import-units`, icon: Upload, tone: "blue", meta: "Área de gestão" },
  ];

  return (
    <main className="catalog-page">
      <PortfolioProjectHeader
        projectId={project.id}
        projectName={project.name}
        developerName={project.developer?.name || project.organization?.name}
        builderName={project.builder?.name}
      />
      <div className="project-onboarding portfolio-project-onboarding">
        <section className={`portfolio-onboarding-hero${project.imageUrl ? " has-image" : ""}`}>
          {project.imageUrl ? (
            <img src={project.imageUrl} alt={`Imagem cadastrada de ${project.name}`} />
          ) : (
            <div className="portfolio-project-mark" aria-hidden="true"><Building2 size={34} /><span>{project.name.slice(0, 1).toUpperCase()}</span></div>
          )}
          <div className="portfolio-onboarding-copy">
            <div className="portfolio-project-eyebrow"><span className="portfolio-status-dot" /> EMPREENDIMENTO · {project.neighborhood || project.city || "CATÁLOGO"}</div>
            <h1>{project.name}</h1>
            <p className="portfolio-project-location"><MapPin size={16} />{fullAddress || "Endereço não cadastrado"}</p>
            <div className="portfolio-project-partners">
              <span><Building2 size={15} /><small>INCORPORAÇÃO</small><b>{project.developer?.name || project.organization?.name || "Não informada"}</b></span>
              <span><HardHat size={15} /><small>CONSTRUÇÃO</small><b>{project.builder?.name || "Não informada"}</b></span>
            </div>
            <div className="portfolio-project-hero-actions">
              <Link href={`/projects/${project.id}/matrix`} className="portfolio-primary-link"><Grid3X3 size={16} /> Ver unidades <ArrowRight size={16} /></Link>
              <Link href={`/projects/${project.id}/edit`} className="portfolio-secondary-link"><PencilLine size={15} /> Editar ficha</Link>
            </div>
          </div>
          <div className="portfolio-project-stage"><span>FASE DO PROJETO</span><strong>{statusLabel}</strong>{project.deliveryDate && <small><CalendarDays size={13} /> Entrega {formatDate(project.deliveryDate)}</small>}</div>
        </section>

        <section className="onboarding-facts portfolio-project-facts" aria-label="Resumo do empreendimento">
          <article><span>UNIDADES TOTAIS</span><strong>{project.totalUnits.toLocaleString("pt-BR")}</strong><small>Total declarado do projeto</small></article>
          <article><span>UNIDADES CADASTRADAS</span><strong>{registeredUnits.toLocaleString("pt-BR")}</strong><small>Registros individualizados no catálogo</small></article>
          <article><span>TORRES E PAVIMENTOS</span><strong>{project.totalTowers.toLocaleString("pt-BR")} <em>torre{project.totalTowers === 1 ? "" : "s"}</em></strong><small>{project.towers.reduce((sum, tower) => sum + tower.floors, 0).toLocaleString("pt-BR")} pavimentos cadastrados</small></article>
          <article><span>MATERIAIS</span><strong>{documentCount.toLocaleString("pt-BR")}</strong><small>{documentCount === 1 ? "documento cadastrado" : "documentos cadastrados"}</small></article>
        </section>

        <div className="portfolio-overview-grid">
          <section className="portfolio-overview-card portfolio-overview-profile">
            <div className="portfolio-section-heading"><div><span className="page-kicker">RESUMO DO PROJETO</span><h2>Informações principais</h2></div><span className="portfolio-verified-badge"><Check size={14} /> Cadastro ativo</span></div>
            {project.description && <p className="portfolio-project-description">{project.description}</p>}
            <div className="portfolio-project-attributes">
              <div><span><Layers3 size={15} />Tipologias</span><b>{typologySummary}</b></div>
              <div><span><Building2 size={15} />Incorporadora</span><b>{project.developer?.name || project.organization?.name || "Não informada"}</b></div>
              <div><span><HardHat size={15} />Construtora</span><b>{project.builder?.name || "Não informada"}</b></div>
              <div><span><MapPin size={15} />Localização</span><b>{[project.neighborhood, project.city, project.state].filter(Boolean).join(" · ") || "Não informada"}</b></div>
            </div>
          </section>
          <section className="portfolio-overview-card portfolio-overview-towers">
            <div className="portfolio-section-heading"><div><span className="page-kicker">CONFIGURAÇÃO</span><h2>Torres e pavimentos</h2></div><Layers3 size={19} /></div>
            {project.towers.length ? project.towers.map((tower) => <div className="portfolio-tower-row" key={tower.id}><span className="portfolio-tower-icon"><Building2 size={17} /></span><div><b>{tower.name}</b><small>{tower.floors} pavimentos · {tower.units.length} unidades detalhadas</small></div><ArrowRight size={16} /></div>) : <div className="portfolio-inline-empty"><Building2 size={18} /><span>As torres ainda não foram cadastradas.</span></div>}
          </section>
        </div>

        <section className="portfolio-destinations-section">
          <div className="onboarding-section-title"><div><span className="page-kicker">ÁREAS DO EMPREENDIMENTO</span><h2>O que você quer consultar?</h2><p>As informações ficam separadas por área, com navegação contextual do próprio projeto.</p></div></div>
          <div className="project-destination-grid portfolio-project-destinations">
            {destinations.map((item) => <Link href={item.href} className="project-destination-card" key={item.title}><span className={`destination-icon ${item.tone}`}><item.icon size={20} /></span><span className="destination-copy"><b>{item.title}</b><small>{item.description}</small><em>{item.meta}</em></span><ArrowRight size={17} /></Link>)}
          </div>
        </section>
      </div>
    </main>
  );
}
