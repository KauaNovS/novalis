"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import priceData from "@/data/tag-aclimacao-prices.json";
import { ArrowRight, ArrowUpRight, BarChart3, BedDouble, Building2, CalendarDays, Check, ChevronDown, Clock3, FileText, Grid2X2, HelpCircle, Image as ImageIcon, MapPin, Search, SlidersHorizontal, TrendingUp, Users, X } from "lucide-react";

type PriceRow = (typeof priceData.rows)[number];
type UnitItem = { id: number; code: string; floor: string; row: PriceRow };
type FrameKey = "Todas" | "HIS-2" | "R2V" | "NR1-12";
const officialMix: { key: Exclude<FrameKey, "Todas">; label: string; value: number; color: string; sourceLabel: string }[] = [
  { key: "HIS-2", label: "HIS-2 · comercial", value: 127, color: "#91c86b", sourceLabel: "HIS-2" },
  { key: "R2V", label: "R2V · permuta", value: 24, color: "#9c81df", sourceLabel: "R2V" },
  { key: "NR1-12", label: "NR tipo + garden", value: 18, color: "#f2af68", sourceLabel: "NR na tabela" },
];
const projectTotal = 169;
const listedTotal = priceData.unitIdsCovered;
const priceUnits: UnitItem[] = priceData.rows.flatMap((row) => row.unitIds.map((id) => ({
  id,
  code: String(id).padStart(4, "0"),
  floor: row.floor,
  row,
})));
const floorSort = (floor: string) => floor === "Subsolo" ? -2 : floor === "Térreo" ? -1 : parseInt(floor, 10) || 0;
const floorOptions = [...new Set(priceUnits.map((unit) => unit.floor))].sort((a, b) => floorSort(b) - floorSort(a));
const fullPriceValue = priceUnits.reduce((sum, unit) => sum + unit.row.payments.price, 0);
const averagePrice = Math.round(fullPriceValue / priceUnits.length);
const money = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
const compactMoney = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 }).format(value);
const share = (value: number) => ((value / projectTotal) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
const formatArea = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function MixChart({ selected, onSelect }: { selected: FrameKey; onSelect: (value: FrameKey) => void }) {
  const circumference = 2 * Math.PI * 70;
  let used = 0;
  return <div className="portfolio-mix-layout">
    <div className="portfolio-donut-wrap">
      <svg className="portfolio-donut" viewBox="0 0 190 190" role="img" aria-label="Composição das 169 unidades por enquadramento">
        <circle cx="95" cy="95" r="70" fill="none" stroke="#edf0f4" strokeWidth="23" />
        {officialMix.map((segment) => {
          const dash = circumference * segment.value / projectTotal;
          const offset = used;
          used += dash;
          return <circle key={segment.key} cx="95" cy="95" r="70" fill="none" stroke={segment.color} strokeWidth={selected === "Todas" || selected === segment.key ? 23 : 15} strokeDasharray={dash + " " + (circumference - dash)} strokeDashoffset={-offset} transform="rotate(-90 95 95)" className="portfolio-donut-segment" onClick={() => onSelect(selected === segment.key ? "Todas" : segment.key)} tabIndex={0} role="button" aria-label={segment.label + ": " + segment.value + " unidades"} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") onSelect(selected === segment.key ? "Todas" : segment.key); }}>
            <title>{segment.label}: {segment.value} unidades · {share(segment.value)}</title>
          </circle>;
        })}
        <text x="95" y="89" textAnchor="middle" className="portfolio-donut-total">169</text>
        <text x="95" y="109" textAnchor="middle" className="portfolio-donut-caption">unidades</text>
      </svg>
    </div>
    <div className="portfolio-mix-legend">{officialMix.map((segment) => <button type="button" key={segment.key} className={selected === segment.key ? "is-selected" : ""} onClick={() => onSelect(selected === segment.key ? "Todas" : segment.key)}>
      <span className="mix-label"><i style={{ background: segment.color }} />{segment.label}</span><strong>{segment.value}</strong><small>{share(segment.value)}</small>
    </button>)}</div>
  </div>;
}

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [frame, setFrame] = useState<FrameKey>("Todas");
  const [floor, setFloor] = useState("Todos");
  const [bedrooms, setBedrooms] = useState<"Todos" | "1" | "2">("Todos");
  const [chartMode, setChartMode] = useState<"unidades" | "preco">("unidades");
  const [selectedUnit, setSelectedUnit] = useState<UnitItem | null>(null);
  const [activeCompany, setActiveCompany] = useState<string | null>(null);

  const chartUnits = useMemo(() => priceUnits.filter((unit) => {
    const normalizedUse = unit.row.use === "NR" ? "NR1-12" : unit.row.use;
    const matchesFrame = frame === "Todas" || (frame === "R2V" ? false : normalizedUse === frame);
    const matchesBedrooms = bedrooms === "Todos" || String(unit.row.bedrooms) === bedrooms;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || unit.code.toLowerCase().includes(term) || unit.floor.toLowerCase().includes(term) || unit.row.unitLabel.toLowerCase().includes(term);
    return matchesFrame && matchesBedrooms && matchesQuery;
  }), [frame, bedrooms, query]);

  const visibleUnits = useMemo(() => chartUnits.filter((unit) => floor === "Todos" || unit.floor === floor), [chartUnits, floor]);
  const floorData = useMemo(() => floorOptions.map((label) => {
    const items = chartUnits.filter((unit) => unit.floor === label);
    const total = items.reduce((sum, unit) => sum + unit.row.payments.price, 0);
    return { label, count: items.length, average: items.length ? Math.round(total / items.length) : 0 };
  }).filter((item) => item.count > 0), [chartUnits]);
  const chartMax = Math.max(1, ...floorData.map((item) => chartMode === "unidades" ? item.count : item.average));
  const selectedMix = officialMix.find((item) => item.key === frame);
  const noPriceSelected = frame === "R2V";
  const hasFilters = query.trim() || floor !== "Todos" || bedrooms !== "Todos" || frame !== "Todas";

  function clearFilters() {
    setQuery("");
    setFloor("Todos");
    setBedrooms("Todos");
    setFrame("Todas");
    setSelectedUnit(null);
  }
  function chooseFrame(key: FrameKey) {
    setFrame(key === frame ? "Todas" : key);
    setSelectedUnit(null);
  }

  return <main className="catalog-page portfolio-dashboard">
    <header className="topline portfolio-topline">
      <div className="breadcrumb"><span>NOVALIS</span><b>/</b><strong>Visão geral do TAG</strong></div>
      <label className="portfolio-global-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar unidade, andar ou enquadramento" aria-label="Buscar no painel" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Limpar busca"><X size={14} /></button>}</label>
      <div className="portfolio-top-actions"><span className="portfolio-period"><CalendarDays size={14} /> Tabela · Nov/2026</span><span className="portfolio-user">KS</span></div>
    </header>

    <div className="portfolio-shell">
      <div className="portfolio-title-row">
        <div><div className="page-kicker">PAINEL DO EMPREENDIMENTO · TAG ACLIMAÇÃO</div><h1>Visão geral do empreendimento</h1><p>Indicadores, unidades, tabela e materiais oficiais do TAG Aclimação.</p></div>
        <label className="portfolio-project-select"><span>EMPREENDIMENTO</span><select aria-label="Empreendimento selecionado" value="tag-aclimacao" onChange={() => clearFilters()}><option value="tag-aclimacao">TAG Aclimação · São Paulo</option></select><ChevronDown size={14} /></label>
      </div>

      <section className="portfolio-hero">
        <img src="/tag-aclimacao/facade.jpg" alt="Perspectiva oficial da fachada do TAG Aclimação" />
        <div className="portfolio-hero-shade" />
        <div className="portfolio-hero-content">
          <div className="portfolio-hero-overline"><span><i /> PROJETO EM DESTAQUE</span><b><Check size={12} /> Fonte oficial</b></div>
          <div className="portfolio-hero-main"><div><h2>TAG Aclimação</h2><p><MapPin size={15} /> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p></div><span className="portfolio-stage"><span>FASE INFORMADA</span><strong>Lançamento residencial</strong><small>Book comercial</small></span></div>
          <div className="portfolio-hero-bottom"><span><Building2 size={15} /> Realização compartilhada</span><a href="/developers">Five Engenharia <b>·</b> Migras <ArrowUpRight size={14} /></a><a href="/projects">Ficha do projeto <ArrowRight size={14} /></a></div>
        </div>
      </section>

      <div className="portfolio-section-label"><span>INDICADORES DO EMPREENDIMENTO</span><small>Dados documentais · tabela de referência em novembro de 2026</small></div>
      <section className="portfolio-kpis">
        <button type="button" className="portfolio-kpi" onClick={clearFilters} aria-label="Limpar filtros e ver todas as unidades">
          <span className="portfolio-kpi-icon blue"><Grid2X2 size={18} /></span><span className="portfolio-kpi-label">Unidades no memorial</span><strong>169</strong><small>1 torre · 11 pavimentos</small><ArrowUpRight size={15} />
        </button>
        <button type="button" className="portfolio-kpi" onClick={() => { setFrame("Todas"); setFloor("Todos"); setSelectedUnit(null); }} aria-label="Mostrar unidades cobertas pela tabela de preços">
          <span className="portfolio-kpi-icon green"><FileText size={18} /></span><span className="portfolio-kpi-label">Unidades disponíveis</span><strong>145</strong><small>127 linhas na tabela · Nov/2026</small><ArrowUpRight size={15} />
        </button>
        <button type="button" className="portfolio-kpi" onClick={() => chooseFrame("R2V")} aria-label="Mostrar unidades sem preço na tabela">
          <span className="portfolio-kpi-icon violet"><HelpCircle size={18} /></span><span className="portfolio-kpi-label">Permuta</span><strong>24</strong><small>R2V · fora do estoque comercial</small><ArrowUpRight size={15} />
        </button>
        <button type="button" className="portfolio-kpi" onClick={() => setSelectedUnit(null)} aria-label="Consultar situação do estoque">
          <span className="portfolio-kpi-icon amber"><Clock3 size={18} /></span><span className="portfolio-kpi-label">Disponíveis para comercialização</span><strong className="portfolio-kpi-status">145 unidades</strong><small>24 R2V em permuta, fora do comercial</small><ArrowUpRight size={15} />
        </button>
      </section>

      <section className="portfolio-data-strip">
        <article><span><TrendingUp size={15} /> Valor nominal coberto pela tabela</span><strong>{compactMoney(fullPriceValue)}</strong><small>145 unidades · não representa valor vendido</small></article>
        <article><span><BarChart3 size={15} /> Preço médio de tabela</span><strong>{money(averagePrice)}</strong><small>Preço por identificador · referência Nov/2026</small></article>
        <article><span><HelpCircle size={15} /> Valor vendido no Novalis</span><strong className="portfolio-unavailable">Sem registro confirmado</strong><small>Negócios ainda não vinculados às unidades do TAG</small></article>
        <article><span><CalendarDays size={15} /> Data de entrega</span><strong className="portfolio-unavailable">Consultar Quadro Resumo</strong><small>Data não cadastrada neste painel</small></article>
      </section>

      <div className="portfolio-filterbar">
        <div className="portfolio-filter-title"><SlidersHorizontal size={15} /><strong>Filtros do painel</strong></div>
        <div className="portfolio-filter-group" aria-label="Filtrar enquadramento">
          <span>Enquadramento</span>
          {(["Todas", "HIS-2", "R2V", "NR1-12"] as FrameKey[]).map((key) => <button type="button" key={key} className={frame === key ? "active" : ""} onClick={() => setFrame(key)}>{key === "Todas" ? "Todos" : key === "NR1-12" ? "NR · tabela" : key}</button>)}
        </div>
        <div className="portfolio-filter-group" aria-label="Filtrar tipologia">
          <span>Tipologia</span>
          {(["Todos", "1", "2"] as const).map((key) => <button type="button" key={key} className={bedrooms === key ? "active" : ""} onClick={() => setBedrooms(key)}>{key === "Todos" ? "Todas" : key + " dorm."}</button>)}
        </div>
        <label className="portfolio-floor-filter"><span>Pavimento</span><select value={floor} onChange={(event) => setFloor(event.target.value)}><option>Todos</option>{floorOptions.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={13} /></label>
        {hasFilters && <button type="button" className="portfolio-clear-filter" onClick={clearFilters}><X size={13} /> Limpar</button>}
      </div>

      <div className="portfolio-chart-grid">
        <section className="portfolio-card portfolio-mix-card">
          <header className="portfolio-card-heading"><div><span className="page-kicker">COMPOSIÇÃO DO PROJETO</span><h2>Unidades por enquadramento</h2><p>Selecione um segmento para filtrar a tabela abaixo.</p></div><span className="portfolio-source-chip"><FileText size={12} /> Memorial</span></header>
          <MixChart selected={frame} onSelect={chooseFrame} />
          <div className="portfolio-card-note">O espelho registra 145 unidades disponíveis (127 HIS, 6 NR tipo e 12 NR garden) e 24 R2V em permuta. O memorial apresenta 128 HIS-2 e 17 NR1-12; os números permanecem atribuídos a cada fonte oficial.</div>
        </section>

        <section className="portfolio-card portfolio-floor-card">
          <header className="portfolio-card-heading"><div><span className="page-kicker">TABELA OFICIAL · NOV/2026</span><h2>Referência por pavimento</h2><p>Os pavimentos são inferidos pelo identificador da unidade.</p></div><div className="portfolio-chart-mode"><button type="button" className={chartMode === "unidades" ? "active" : ""} onClick={() => setChartMode("unidades")}>Unidades</button><button type="button" className={chartMode === "preco" ? "active" : ""} onClick={() => setChartMode("preco")}>Preço médio</button></div></header>
          <div className="portfolio-floor-chart">
            {floorData.map((item) => <button type="button" key={item.label} className={"portfolio-floor-row" + (floor === item.label ? " selected" : "")} onClick={() => setFloor(floor === item.label ? "Todos" : item.label)} title={"Filtrar " + item.label}>
              <span className="portfolio-floor-name">{item.label}</span><span className="portfolio-floor-track"><i style={{ width: Math.max(3, (chartMode === "unidades" ? item.count : item.average) / chartMax * 100) + "%" }} /></span><strong>{chartMode === "unidades" ? item.count + " un." : compactMoney(item.average)}</strong><small>{chartMode === "unidades" ? compactMoney(item.average) : item.count + " un."}</small>
            </button>)}
            {!floorData.length && <div className="portfolio-chart-empty"><HelpCircle size={18} /><b>Sem unidades nessa combinação.</b><span>A tabela não possui preço registrado para o enquadramento R2V.</span></div>}
          </div>
          <div className="portfolio-card-note">Média calculada com as unidades identificadas na tabela. Selecione uma barra para limitar a busca ao andar.</div>
        </section>
      </div>

      <section className="portfolio-card portfolio-typology-card">
        <header className="portfolio-card-heading"><div><span className="page-kicker">TIPOLOGIAS DO MEMORIAL</span><h2>Distribuição por dormitórios</h2><p>Contagem oficial do empreendimento; não depende da tabela de preço.</p></div><span className="portfolio-source-chip"><FileText size={12} /> Memorial</span></header>
        <div className="portfolio-typology-grid">
          <button type="button" className={bedrooms === "1" ? "selected" : ""} onClick={() => setBedrooms(bedrooms === "1" ? "Todos" : "1")}><i><BedDouble size={19} /></i><span>1 dormitório</span><strong>148</strong><small>unidades · {share(148)}</small><b className="typology-track"><i style={{ width: share(148) }} /></b></button>
          <button type="button" className={bedrooms === "2" ? "selected" : ""} onClick={() => setBedrooms(bedrooms === "2" ? "Todos" : "2")}><i><BedDouble size={19} /></i><span>2 dormitórios</span><strong>21</strong><small>unidades · {share(21)}</small><b className="typology-track"><i style={{ width: share(21) }} /></b></button>
          <div className="portfolio-typology-note"><b>Plantas e variações</b><p>As plantas padrão e integradas estão disponíveis na ficha do projeto. O material não associa cada variação a todos os finais.</p><Link href="/projects#plantas">Abrir plantas <ArrowUpRight size={14} /></Link></div>
        </div>
      </section>

      <div className="portfolio-lower-grid">
        <section className="portfolio-card portfolio-responsibles">
          <header className="portfolio-card-heading"><div><span className="page-kicker">EMPRESAS DO PROJETO</span><h2>Incorporadoras e realização</h2><p>O TAG é apresentado como empreendimento compartilhado.</p></div><Users size={17} /></header>
          <div className="portfolio-company-list">
            {["Five Engenharia", "Migras"].map((company, index) => <Link key={company} href="/developers" onClick={() => setActiveCompany(company)} className={activeCompany === company ? "selected" : ""}><span className={"portfolio-company-mark company-" + index}>{company.slice(0, 1)}</span><span><b>{company}</b><small>{index === 0 ? "Realização / incorporação" : "Realização / incorporação"}</small></span><ArrowUpRight size={15} /></Link>)}
          </div>
          {activeCompany && <div className="portfolio-company-feedback"><Check size={13} /> {activeCompany} selecionada · dados vinculados ao TAG Aclimação.</div>}
        </section>
        <section className="portfolio-card portfolio-status-card">
          <header className="portfolio-card-heading"><div><span className="page-kicker">STATUS E ATUALIZAÇÃO</span><h2>Situação do empreendimento</h2><p>Informação comercial e estoque são fontes diferentes.</p></div><Clock3 size={17} /></header>
          <div className="portfolio-status-row"><span className="status-mark launch"><Building2 size={15} /></span><div><b>Lançamento residencial</b><small>Indicado no book comercial oficial</small></div><span className="status-tag">Documental</span></div>
          <div className="portfolio-status-row"><span className="status-mark pending"><HelpCircle size={15} /></span><div><b>145 unidades comerciais</b><small>24 unidades R2V reservadas a permuta</small></div><Link href="/units" aria-label="Abrir espelho"><ArrowUpRight size={15} /></Link></div>
          <div className="portfolio-status-row"><span className="status-mark pending"><CalendarDays size={15} /></span><div><b>Entrega a confirmar</b><small>Consultar o Quadro Resumo do contrato</small></div><Link href="/documents" aria-label="Abrir materiais"><ArrowUpRight size={15} /></Link></div>
        </section>
      </div>

      <section className="portfolio-card portfolio-units-card">
        <header className="portfolio-card-heading"><div><span className="page-kicker">CONSULTA RÁPIDA</span><h2>Unidades na tabela</h2><p>{visibleUnits.length} de {listedTotal} identificadores após filtros · preços de referência, não disponibilidade.</p></div><Link href="/units" className="portfolio-open-table">Abrir espelho completo <ArrowRight size={14} /></Link></header>
        <div className="portfolio-units-table-wrap">
          <table className="portfolio-units-table"><thead><tr><th>Unidade</th><th>Pavimento</th><th>Tipologia</th><th>Área</th><th>Enquadramento</th><th>Preço tabela</th><th /></tr></thead><tbody>
          {visibleUnits.slice(0, 10).map((unit) => <tr key={unit.id} className={selectedUnit?.id === unit.id ? "selected" : ""} onClick={() => setSelectedUnit(unit)}>
            <td><button type="button" onClick={(event) => { event.stopPropagation(); setSelectedUnit(unit); }}>{unit.code}</button></td><td>{unit.floor}</td><td>{unit.row.bedrooms} dorm.</td><td>{formatArea(unit.row.areaM2)} m²</td><td><span className={"portfolio-frame-pill " + (unit.row.use === "HIS-2" ? "his" : "nr")}>{unit.row.use === "NR" ? "NR · tabela" : unit.row.use}</span></td><td><strong>{money(unit.row.payments.price)}</strong></td><td><ArrowUpRight size={14} /></td>
          </tr>)}
          {!visibleUnits.length && <tr><td colSpan={7} className="portfolio-no-results">{noPriceSelected ? "As 24 unidades R2V do memorial não possuem preço ou identificador nesta tabela." : "Nenhuma unidade encontrada. Ajuste os filtros."}</td></tr>}
          </tbody></table>
        </div>
        {selectedUnit && <div className="portfolio-unit-selection"><img src={selectedUnit.row.bedrooms === 2 ? "/tag-aclimacao/planta-2-dorm.jpg" : "/tag-aclimacao/planta-1-dorm.jpg"} alt={"Planta de " + selectedUnit.row.bedrooms + " dormitório(s)"} /><div><span className="page-kicker">UNIDADE SELECIONADA</span><h3>Unidade {selectedUnit.code} · {selectedUnit.floor}</h3><p>{selectedUnit.row.bedrooms} dormitório(s) · {formatArea(selectedUnit.row.areaM2)} m² · enquadramento {selectedUnit.row.use === "NR" ? "NR da tabela (em conciliação)" : selectedUnit.row.use}</p><strong>{money(selectedUnit.row.payments.price)} <small>valor de tabela · Nov/2026</small></strong><span className="portfolio-unit-pending"><HelpCircle size={13} /> Disponibilidade a confirmar pelo espelho atualizado</span></div><button type="button" onClick={() => setSelectedUnit(null)} aria-label="Fechar unidade"><X size={16} /></button></div>}
        <div className="portfolio-table-footnote"><span><FileText size={13} /> Fonte: Tabela TAG Aclimação · novembro/2026.</span><span>Andar inferido pelo identificador. Estoque não é inferido a partir da tabela.</span></div>
      </section>

      <footer className="portfolio-footer"><span><Check size={13} /> Empreendimento verificado com os materiais oficiais fornecidos.</span><span>Última tabela analisada: {priceData.tableDate} · Espelho com 145 disponíveis e 24 permutas</span></footer>
    </div>
  </main>;
}
