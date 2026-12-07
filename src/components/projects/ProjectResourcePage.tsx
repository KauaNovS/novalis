"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  FileImage,
  FileText,
  Grid3X3,
  HardHat,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import PortfolioProjectHeader from "@/components/projects/PortfolioProjectHeader";
import materials from "@/data/town-residences-assets.json";

type View = "gallery" | "mirror" | "prices" | "implantation" | "technical";
type ImageItem = { title: string; src: string; category: string; page?: number };

interface ProjectUnit {
  id: string;
  unitNumber: string;
  floor: number;
  final: number | null;
  bedrooms: number;
  area: number;
  parkingSpaces: number;
  status: string;
  mirrorCode?: string | null;
  currentPrice: number | null;
  typology: string | null;
  topology: string | null;
  floorplanUrl?: string | null;
  planta?: PlantRecord | null;
}

interface PlantRecord {
  id: string;
  nome: string;
  final: number;
  areaM2: number;
  tipologia: string;
  andares: number[];
  opcao: string;
  imagemPlanta: string | null;
  imagemPerspectiva: string | null;
}

interface ProjectData {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  status?: string;
  projectStage?: string | null;
  address?: string | null;
  addressNumber?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  deliveryDate?: string | null;
  totalUnits: number;
  totalTowers: number;
  developer?: { name: string } | null;
  builder?: { name: string } | null;
  organization?: { name: string } | null;
  units: ProjectUnit[];
  plants?: PlantRecord[];
  images?: Array<{ id: string; url: string; order: number }>;
  towers: Array<{ id: string; name: string; floors: number; units: ProjectUnit[] }>;
  documents?: Array<{ id: string; name: string; category?: string; uploadedAt: string }>;
  permissions?: { inventory?: boolean; pricing?: boolean; documents?: boolean; projectManagement?: boolean };
}

const floors = Array.from({ length: 34 }, (_, index) => 37 - index);
const finals = Array.from({ length: 34 }, (_, index) => index + 1);
const statusLabel: Record<string, string> = {
  AVAILABLE: "Disponível",
  RESERVED: "Reservada",
  SOLD: "Vendida",
  BLOCKED: "Suspensão temporária",
  UNAVAILABLE: "Indisponível no cadastro",
};
const typologyForFinal = (final: number) => materials.finalTypologies[String(final) as keyof typeof materials.finalTypologies] || "Tipologia conforme planta";
const formatMoney = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
function isTownProject(project: ProjectData | null) {
  return project?.slug === materials.projectSlug;
}

function GalleryView({ project }: { project: ProjectData }) {
  const registeredImages = useMemo(() => new Set((project.images || []).map((image) => image.url)), [project.images]);
  const categories = useMemo(() => {
    const book = materials.book as ImageItem[];
    const implantation = materials.implantation as ImageItem[];
    const registered = <T extends { src: string }>(items: T[]) => items.filter((item) => registeredImages.has(item.src));
    const categoryList: Array<{ label: string; items: ImageItem[] }> = [
      { label: "Book completo", items: registered(book) },
      { label: "Implantação", items: registered(implantation) },
      { label: "Projeto", items: registered(book.filter((item) => item.category === "Projeto")) },
      { label: "Áreas comuns", items: registered(book.filter((item) => item.category === "Áreas comuns")) },
      { label: "Unidades", items: registered(book.filter((item) => item.page !== undefined && item.page >= 54 && item.page <= 61)) },
      { label: "Plantas", items: registered([...book.filter((item) => item.page !== undefined && item.page >= 54 && item.page <= 61), ...materials.plants]) },
    ];
    return categoryList;
  }, [registeredImages]);
  const [category, setCategory] = useState(categories[0]?.label || "Book completo");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeCategory = categories.find((item) => item.label === category) || categories[0];
  const visible = activeCategory?.items || [];
  const selected = activeIndex === null ? null : visible[activeIndex];
  const close = useCallback(() => setActiveIndex(null), []);
  const previous = useCallback(() => setActiveIndex((index) => index === null ? null : (index + visible.length - 1) % visible.length), [visible.length]);
  const next = useCallback(() => setActiveIndex((index) => index === null ? null : (index + 1) % visible.length), [visible.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") previous();
      if (event.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, close, next, previous]);

  return <>
    <section className="project-resource-note"><FileImage size={18} /><span>O book é exibido na sequência original. O próprio material se identifica como preliminar e sujeito a alteração.</span><a href={materials.bookPdf} download>Baixar book completo <ArrowDownToLine size={15} /></a></section>
    <div className="gallery-category-bar project-resource-tabs" aria-label="Categorias da galeria">
      {categories.map((item) => <button type="button" key={item.label} className={item.label === category ? "active" : ""} onClick={() => { setCategory(item.label); setActiveIndex(null); }}>{item.label}<span>{item.items.length}</span></button>)}
    </div>
    <div className="gallery-page-grid project-resource-gallery">
      {visible.map((item, index) => <button type="button" className="gallery-page-card" key={`${item.src}-${index}`} onClick={() => setActiveIndex(index)} aria-label={`Ampliar ${item.title}`}>
        <img loading="lazy" src={item.src} alt={item.title} />
        <span className="gallery-card-shade" />
        <span className="gallery-page-caption"><small>{item.page ? `BOOK · PÁGINA ${item.page}` : item.category}</small><b>{item.title}</b></span>
        <span className="project-gallery-download" aria-hidden="true"><ArrowDownToLine size={15} /></span>
      </button>)}
    </div>
    {selected && <div className="lightbox project-resource-lightbox" role="dialog" aria-modal="true" aria-label={selected.title}>
      <button className="lightbox-close" onClick={close} aria-label="Fechar"><X /></button>
      <button className="lightbox-arrow left" onClick={previous} aria-label="Imagem anterior"><ChevronLeft /></button>
      <figure><img src={selected.src} alt={selected.title} /><figcaption>{selected.title}{selected.page && <span>Book · página {selected.page} de {materials.book.length}</span>}<a href={selected.src} download><ArrowDownToLine size={15} /> Baixar imagem</a></figcaption></figure>
      <button className="lightbox-arrow right" onClick={next} aria-label="Próxima imagem"><ChevronRight /></button>
      <div className="lightbox-count">{activeIndex! + 1} / {visible.length}</div>
    </div>}
  </>;
}

function MirrorView({ project }: { project: ProjectData }) {
  const [floor, setFloor] = useState<number | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [selectedFinal, setSelectedFinal] = useState<number | null>(null);
  const [planIndex, setPlanIndex] = useState(0);
  const projectUnits = project.units || [];
  const unitsOnFloor = floor === null ? projectUnits : projectUnits.filter((unit) => unit.floor === floor);
  const finalUnit = (final: number, onFloor: number) => projectUnits.find((unit) => unit.floor === onFloor && unit.final === final);
  const matchPlans = selectedFinal === null || selectedFloor === null ? [] : (project.plants || []).filter((plan) => plan.final === selectedFinal && plan.andares.includes(selectedFloor));
  const searchValue = search.trim().toLowerCase();
  const visibleFinals = finals.filter((final) => !searchValue || String(final).padStart(2, "0").includes(searchValue) || typologyForFinal(final).toLowerCase().includes(searchValue));
  const visibleFloors = floor === null ? floors : [floor];
  const selectedUnit = selectedFinal === null || selectedFloor === null ? null : finalUnit(selectedFinal, selectedFloor);
  const liveStatusCount = unitsOnFloor.filter((unit) => unit.mirrorCode).length;
  const availableCount = projectUnits.filter((unit) => unit.status === "AVAILABLE").length;
  const reservedCount = projectUnits.filter((unit) => unit.status === "RESERVED").length;
  const soldCount = projectUnits.filter((unit) => unit.status === "SOLD").length;
  const suspendedCount = projectUnits.filter((unit) => unit.status === "BLOCKED").length;

  useEffect(() => { setPlanIndex(0); }, [selectedFloor, selectedFinal]);
  useEffect(() => {
    if (selectedFinal === null) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setSelectedFinal(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedFinal]);

  return <>
    <section className="project-resource-note"><Grid3X3 size={18} /><span>Disponibilidade cadastrada a partir do espelho oficial de 30/11/2026. Consulte a incorporadora para confirmar qualquer movimentação posterior.</span><span className="project-resource-source">Fonte: TOWN_ESPELHO.pdf</span></section>
    {project.permissions?.inventory !== false && <section className="project-mirror-official-summary" aria-label="Referência do espelho oficial">
      <div className="project-mirror-official-head"><div><span className="page-kicker">DOCUMENTO DE REFERÊNCIA</span><h2>Espelho oficial recebido</h2></div><span className="project-resource-pill">Posição de 30/11/2026</span></div>
      <div className="project-mirror-official-stats">
        <article><i>UN</i><span><b>{projectUnits.length.toLocaleString("pt-BR")}</b><small>unidades no banco</small></span></article>
        <article><i>L</i><span><b>{availableCount}</b><small>disponíveis</small></span></article>
        <article><i>R</i><span><b>{reservedCount}</b><small>reservadas</small></span></article>
        <article><i>V</i><span><b>{soldCount}</b><small>vendidas</small></span></article>
        <article><i>ST</i><span><b>{suspendedCount}</b><small>suspensão temporária</small></span></article>
      </div>
      <p>Os códigos originais do documento permanecem registrados por unidade para auditoria. A tabela de preços tem 774 valores individualizados; as demais unidades ficam sem preço até uma nova tabela informá-los.</p>
    </section>}
    <div className="project-mirror-toolbar">
      <label className="project-resource-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar final ou tipologia" aria-label="Buscar final ou tipologia" /></label>
      <label className="project-floor-select">Pavimento<select value={floor ?? "all"} onChange={(event) => setFloor(event.target.value === "all" ? null : Number(event.target.value))}><option value="all">Todos</option>{floors.map((item) => <option key={item} value={item}>{item}º pavimento</option>)}</select></label>
    </div>
    <section className="project-mirror-card project-mirror-grid-card" aria-label="Espelho completo de unidades">
      <header className="project-resource-section-head"><div><span className="page-kicker">ESPELHO DE VENDAS · POSIÇÃO 30/11/2026</span><h2>{floor === null ? "Todos os pavimentos" : `${floor}º pavimento`}</h2></div><span className="project-resource-pill">{liveStatusCount.toLocaleString("pt-BR")} unidades com status no filtro</span></header>
      <div className="project-mirror-table-scroll"><div className="project-mirror-table" role="table" aria-label="Unidades por pavimento e final">
        <div className="project-mirror-grid-row project-mirror-grid-head" role="row"><span role="columnheader">Pav.</span>{visibleFinals.map((final) => <span role="columnheader" key={final}>{String(final).padStart(2, "0")}</span>)}</div>
        {visibleFloors.map((rowFloor) => <div className="project-mirror-grid-row" role="row" key={rowFloor}><b className="project-mirror-floor-label" role="rowheader">{rowFloor}º</b>{visibleFinals.map((final) => {const unit=finalUnit(final,rowFloor);const hasPlan=(project.plants||[]).some((plan)=>plan.final===final&&plan.andares.includes(rowFloor));return <button type="button" role="cell" key={final} disabled={!unit} className={`project-mirror-unit ${unit?`status-${unit.status.toLowerCase()} mirror-code-${unit.mirrorCode?.toLowerCase()||"unknown"}`:"no-status"}`} onClick={()=>{setSelectedFloor(rowFloor);setSelectedFinal(final);}} aria-label={unit?`Unidade ${unit.unitNumber}, ${unit.typology}, ${statusLabel[unit.status]||unit.status}, código ${unit.mirrorCode||"sem código"}`:`Final ${final}, sem registro`} title={unit?`${unit.unitNumber} · ${statusLabel[unit.status]||unit.status}${unit.mirrorCode?` · ${unit.mirrorCode}`:""}`:"Sem registro"}><b>{unit?.unitNumber||"—"}</b>{hasPlan&&<i aria-label="Tem planta">•</i>}</button>})}</div>)}
      </div></div>
      <footer className="project-mirror-footer"><span>{visibleFloors.length} pavimentos · {visibleFinals.length} finais</span><span>Selecione uma unidade para abrir os dados completos e as plantas oficiais.</span></footer>
    </section>
    {selectedFinal !== null && <div className="project-unit-fullscreen" role="dialog" aria-modal="true" aria-label={`Final ${String(selectedFinal).padStart(2, "0")}`}>
      <header><Link href={`/projects/${project.id}/mirror`} className="project-resource-back"><ArrowLeft size={16} /> Espelho do {selectedFloor}º pavimento</Link><button type="button" onClick={() => {setSelectedFinal(null);setSelectedFloor(null);}} aria-label="Fechar detalhe"><X /></button></header>
      <div className="project-unit-fullscreen-content"><div className="page-kicker">TOWN RESIDENCES · UNIDADE OFICIAL</div><h1>{selectedUnit?.unitNumber || `Final ${String(selectedFinal).padStart(2, "0")}`}</h1><p>{selectedUnit?.typology || typologyForFinal(selectedFinal)} · {selectedFloor}º pavimento · final {String(selectedFinal).padStart(2, "0")}</p>
        <section className="project-unit-confirmation"><span className={selectedUnit ? "confirmed" : "pending"}>{selectedUnit ? <Check size={16} /> : <CalendarDays size={16} />}{selectedUnit ? `${statusLabel[selectedUnit.status] || selectedUnit.status}${selectedUnit.mirrorCode ? ` · ${selectedUnit.mirrorCode}` : ""}` : "Disponibilidade não informada"}</span><span>{selectedUnit?.currentPrice ? formatMoney(selectedUnit.currentPrice) : "Sem preço individual nesta tabela"}</span><small>Disponibilidade e preço referem-se aos arquivos oficiais importados: espelho de 30/11/2026 e tabela de novembro/2026.</small></section>
        {matchPlans.length ? <><div className="project-plan-choice-list">{matchPlans.map((plan, index) => {const variant=plan.opcao.split("|")[0];const min=Math.min(...plan.andares),max=Math.max(...plan.andares);return <button type="button" key={plan.id} className={planIndex === index ? "active" : ""} onClick={() => setPlanIndex(index)}>{variant}<small>{min===max?`${min}º pavimento`:`${min}º ao ${max}º pavimento`}</small></button>})}</div><figure className="project-unit-plan-frame"><img src={matchPlans[planIndex]?.imagemPlanta||""} alt={`Planta do final ${selectedFinal}, ${matchPlans[planIndex]?.opcao.split("|")[0]}`} /><figcaption><span>{matchPlans[planIndex]?.nome}</span>{matchPlans[planIndex]?.imagemPlanta&&<a href={matchPlans[planIndex].imagemPlanta!} download><ArrowDownToLine size={15} /> Baixar planta</a>}</figcaption></figure></> : <div className="project-resource-empty"><FileImage size={24} /><b>Não encontramos prancha desse final para este pavimento.</b><span>As plantas disponíveis foram vinculadas à unidade com base no final e no intervalo de andares descrito no arquivo.</span></div>}
      </div>
    </div>}
  </>;
}

function PriceView({ project }: { project: ProjectData }) {
  const [floor, setFloor] = useState(37);
  const [query, setQuery] = useState("");
  const rows = finals.filter((final) => !query.trim() || String(final).padStart(2, "0").includes(query.trim()) || typologyForFinal(final).toLowerCase().includes(query.trim().toLowerCase())).map((final) => {
    const unit = project.units.find((item) => item.floor === floor && item.final === final);
    return { final, unit };
  });
  const unitWithPrice = project.units.filter((unit) => unit.currentPrice !== null).length;
  const unitWithoutPrice = project.units.length - unitWithPrice;

  return <>
    <section className="project-price-summary">
      <article><span>UNIDADES TOTAIS</span><strong>{project.units.length.toLocaleString("pt-BR")}</strong><small>Espelho oficial · 30/11/2026</small></article>
      <article><span>VALORES CADASTRADOS</span><strong>{project.permissions?.pricing === false ? "Restrito" : unitWithPrice.toLocaleString("pt-BR")}</strong><small>Preços individualizados da tabela</small></article>
      <article><span>TABELA OFICIAL RECEBIDA</span><strong>Novembro/2026</strong><small>Arquivo: tabela de lançamento Town</small></article>
    </section>
    <section className="project-resource-note"><FileText size={18} /><span>A tabela oficial enviada vale para novembro/2026 e informa previsão de habite-se até 30/11/2030. Os valores podem mudar sem aviso; valide antes de apresentar proposta.</span><span className="project-resource-source">Fonte: TABELA_DE_LANÇAMENTO_TOWN_NOV26_.pdf</span><Link href={`/projects/${project.id}/documents`}>Materiais do projeto <ArrowRight size={14} /></Link></section>
    {project.permissions?.pricing === false ? <div className="project-resource-empty"><FileText size={24} /><b>Seu acesso não inclui preços.</b><span>Solicite a permissão de consulta de preços à gestão do empreendimento.</span></div> : <>
      <div className="project-price-toolbar"><label className="project-resource-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filtrar por final ou tipologia" aria-label="Filtrar tabela de preços" /></label><label className="project-floor-select">Ver pavimento<select value={floor} onChange={(event) => setFloor(Number(event.target.value))}>{floors.map((item) => <option value={item} key={item}>{item}º pavimento</option>)}</select></label></div>
      <section className="project-price-table-card"><header className="project-resource-section-head"><div><span className="page-kicker">TABELA POR ANDAR · REFERÊNCIA NOV/2026</span><h2>{floor}º pavimento</h2></div><span className="project-resource-pill">{project.units.filter((unit) => unit.floor === floor).length} unidades cadastradas</span></header><div className="project-price-table-scroll"><table className="project-price-table"><thead><tr><th>Final</th><th>Tipologia</th><th>Área</th><th>Enquadramento</th><th>Valor oficial</th><th>Disponibilidade</th></tr></thead><tbody>{rows.map(({ final, unit }) => <tr key={final}><td><b>Final {String(final).padStart(2, "0")}</b></td><td>{unit?.typology || typologyForFinal(final)}</td><td>{unit ? `${unit.area.toLocaleString("pt-BR")} m²` : "—"}</td><td>{unit?.topology || "Conforme cadastro da unidade"}</td><td className="price-value">{unit?.currentPrice ? formatMoney(unit.currentPrice) : <span>Sem preço nesta tabela</span>}</td><td>{unit ? statusLabel[unit.status] || unit.status : <span>Não individualizada</span>}</td></tr>)}</tbody></table></div><footer className="project-price-table-foot">Fonte: tabela de lançamento de novembro/2026. {unitWithPrice.toLocaleString("pt-BR")} unidades têm valor explicitamente listado; {unitWithoutPrice.toLocaleString("pt-BR")} permanecem sem preço até a incorporadora fornecer uma atualização. Nenhum valor foi estimado.</footer></section>
    </>}
  </>;
}

function ImplantationView() {
  const [active, setActive] = useState<number | null>(null);
  const items = materials.implantation as ImageItem[];
  const selected = active === null ? null : items[active];
  useEffect(() => {
    if (active === null) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setActive(null); if (event.key === "ArrowRight") setActive((active + 1) % items.length); if (event.key === "ArrowLeft") setActive((active + items.length - 1) % items.length); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, items.length]);
  return <>
    <section className="project-resource-note"><MapPin size={18} /><span>Recortes feitos a partir das três pranchas de implantação no book enviado: térreo, 3º e 38º pavimentos.</span><span className="project-resource-source">Book · páginas 51–53</span></section>
    <div className="project-implantation-grid">{items.map((item, index) => <article className="project-implantation-card" key={item.src}><button type="button" className="project-implantation-image" onClick={() => setActive(index)}><img src={item.src} alt={`Implantação do ${item.title}`} /></button><footer><div><span className="page-kicker">IMPLANTAÇÃO</span><h2>{item.title}</h2><small>Recorte da prancha do book</small></div><button type="button" onClick={() => setActive(index)} aria-label={`Ampliar ${item.title}`}><Grid3X3 size={16} /></button></footer></article>)}</div>
    {selected && <div className="lightbox project-resource-lightbox" role="dialog" aria-modal="true" aria-label={selected.title}><button className="lightbox-close" onClick={() => setActive(null)} aria-label="Fechar"><X /></button><button className="lightbox-arrow left" onClick={() => setActive((active! + items.length - 1) % items.length)} aria-label="Imagem anterior"><ChevronLeft /></button><figure><img src={selected.src} alt={selected.title} /><figcaption>{selected.title}<span>Book · página {selected.page}</span><a href={selected.src} download><ArrowDownToLine size={15} /> Baixar recorte</a></figcaption></figure><button className="lightbox-arrow right" onClick={() => setActive((active! + 1) % items.length)} aria-label="Próxima imagem"><ChevronRight /></button></div>}
  </>;
}

function TechnicalView({ project }: { project: ProjectData }) {
  const address = [project.address || materials.technicalFacts.address, project.addressNumber].filter(Boolean).join(", ");
  const floorCount = `${materials.technicalFacts.typicalFloors.from}º ao ${materials.technicalFacts.typicalFloors.to}º pavimento`;
  const amenities = ["Piscina indoor de 25 m", "Piscina de 100 m", "Quadra de tênis", "Fitness center", "Party Music Club", "Rooftop e grill social", "Lounge pet e pet care", "Kids club e playground"];
  return <>
    <section className="project-resource-note"><FileText size={18} /><span>Dados transcritos do Memorial Descritivo R03 e do book recebido. O book informa que o material é preliminar e pode sofrer alterações.</span><span className="project-resource-source">Memorial R03</span></section>
    <div className="project-technical-grid">
      <section className="project-technical-card project-technical-intro"><span className="page-kicker">FICHA DO EMPREENDIMENTO</span><h2>{project.name}</h2><p>Residencial · uma torre · {materials.technicalFacts.unitCount.toLocaleString("pt-BR")} unidades</p><div className="project-technical-location"><MapPin size={17} />{address} · {project.neighborhood || materials.technicalFacts.neighborhood}, {project.city || materials.technicalFacts.city}/{project.state || materials.technicalFacts.state}</div>{project.deliveryDate && <div className="project-technical-location"><CalendarDays size={17} />Entrega prevista: {new Date(project.deliveryDate).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</div>}</section>
      <section className="project-technical-card"><span className="page-kicker">INCORPORAÇÃO E CONSTRUÇÃO</span><div className="project-technical-company"><Building2 size={17} /><span><small>Incorporadora</small><b>{project.developer?.name || project.organization?.name || "Conforme cadastro do projeto"}</b></span></div><div className="project-technical-company"><HardHat size={17} /><span><small>Construtora</small><b>{project.builder?.name || "Conforme cadastro do projeto"}</b></span></div></section>
      <section className="project-technical-card"><span className="page-kicker">CONFIGURAÇÃO</span><dl className="project-technical-facts"><div><dt>Torres</dt><dd>1</dd></div><div><dt>Unidades totais</dt><dd>1.156 residenciais</dd></div><div><dt>Unidades por pavimento tipo</dt><dd>34</dd></div><div><dt>Pavimentos tipo</dt><dd>{floorCount}</dd></div><div><dt>Pavimentos de lazer</dt><dd>Térreo, 3º e 38º</dd></div><div><dt>Área privativa</dt><dd>Studios de 26–29 m² até unidades de 100 m²</dd></div></dl></section>
      <section className="project-technical-card project-technical-amenities"><span className="page-kicker">LAZER E SERVIÇOS CITADOS NO BOOK</span><div>{amenities.map((name) => <span key={name}><Check size={14} />{name}</span>)}</div></section>
      <section className="project-technical-card project-technical-note"><FileText size={17} /><p>Confirme metragem, tipologia, acabamento e condições com a revisão mais recente dos documentos antes de apresentar uma proposta.</p><Link href={`/projects/${project.id}/documents`}>Abrir materiais oficiais <ArrowRight size={15} /></Link></section>
    </div>
  </>;
}

export default function ProjectResourcePage({ mode }: { mode: View }) {
  const { id } = useParams();
  const projectId = Array.isArray(id) ? id[0] : id;
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/projects/${projectId}`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar o empreendimento.");
      setProject(data);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Não foi possível carregar o empreendimento.")).finally(() => setLoading(false));
  }, [projectId]);

  const titles: Record<View, { kicker: string; title: string; description: string }> = {
    gallery: { kicker: "ACERVO VISUAL DO EMPREENDIMENTO", title: "Galeria", description: "Book completo, imagens do projeto, áreas comuns, unidades, plantas e implantação." },
    mirror: { kicker: "ESPELHO DE UNIDADES", title: "Unidades por pavimento", description: "Consulte os finais e as plantas de referência em uma matriz interativa." },
    prices: { kicker: "TABELA DE PREÇOS", title: "Valores por andar", description: "Referência oficial de lançamento de novembro de 2026, organizada por pavimento." },
    implantation: { kicker: "PLANTAS DE IMPLANTAÇÃO", title: "Implantação por pavimento", description: "Recortes das pranchas do book para consultar o térreo, lazer e pavimento de cobertura." },
    technical: { kicker: "DADOS DO EMPREENDIMENTO", title: "Ficha técnica", description: "Resumo dos dados presentes no memorial e no book encaminhados." },
  };
  const title = titles[mode];
  const pageContent = useMemo(() => {
    if (!project || !isTownProject(project)) return null;
    if (mode === "gallery") return <GalleryView project={project} />;
    if (mode === "mirror") return <MirrorView project={project} />;
    if (mode === "prices") return <PriceView project={project} />;
    if (mode === "implantation") return <ImplantationView />;
    return <TechnicalView project={project} />;
  }, [mode, project]);

  return <main className="catalog-page">
    {projectId && <PortfolioProjectHeader projectId={projectId} projectName={project?.name} developerName={project?.developer?.name || project?.organization?.name} builderName={project?.builder?.name} />}
    <div className="project-onboarding portfolio-project-subpage project-resource-page">
      <div className="project-resource-heading"><div><span className="page-kicker">{title.kicker}</span><h1>{title.title}</h1><p>{project?.name ? `${project.name} · ` : ""}{title.description}</p></div>{mode === "mirror" && project && <Link href={`/projects/${project.id}/import-units`} className="portfolio-secondary-link"><Grid3X3 size={15} /> Gerenciar unidades</Link>}</div>
      {loading ? <div className="project-loading-card" aria-label="Carregando empreendimento"><span /><span /><span /></div> : error || !project ? <section className="project-error-card"><Building2 size={22} /><h2>Não foi possível abrir esta área</h2><p>{error || "Empreendimento não encontrado."}</p><Link href="/projects" className="portfolio-secondary-link"><ArrowLeft size={15} /> Voltar ao catálogo</Link></section> : !isTownProject(project) ? <section className="project-resource-empty"><FileText size={25} /><b>Os materiais deste empreendimento ainda não foram organizados.</b><span>O acervo Town é específico do Town Residences by Lindenberg e não será reaproveitado em outros projetos.</span><Link href={`/projects/${project.id}/documents`}>Abrir materiais cadastrados <ArrowRight size={15} /></Link></section> : pageContent}
    </div>
  </main>;
}
