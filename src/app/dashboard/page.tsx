"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import data from "@/data/tag-aclimacao-prices.json";
import { ArrowRight, ArrowUpRight, BarChart3, BedDouble, Building2, CalendarDays, FileText, Grid2X2, MapPin, Search, SlidersHorizontal, Users } from "lucide-react";

type Use = "Todas" | "HIS-2" | "R2V" | "NR1-12";
type Unit = { id:number; code:string; floor:string; use:string; bedrooms:number; area:number; price:number };
const units:Unit[]=data.rows.flatMap(row=>row.unitIds.map(id=>({id,code:String(id).padStart(4,"0"),floor:row.floor,use:row.use==="NR"?"NR1-12":row.use,bedrooms:row.bedrooms,area:row.areaM2,price:row.payments.price})));
const floorValue=(v:string)=>v==="Subsolo"?-2:v==="Térreo"?-1:parseInt(v,10)||0;
const floors=[...new Set(units.map(u=>u.floor))].sort((a,b)=>floorValue(b)-floorValue(a));
const commercialValue=units.reduce((s,u)=>s+u.price,0);
const brl=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(n);
const compact=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",notation:"compact",maximumFractionDigits:1}).format(n);
const mix:[string,number,string][]=[["HIS-2",128,"#83b96b"],["R2V · permuta",24,"#9b7bd6"],["NR1-12",17,"#e4a666"]];

export default function DashboardPage(){
 const [company,setCompany]=useState("Todas");
 const [frame,setFrame]=useState<Use>("Todas");
 const [stock,setStock]=useState<"Tudo"|"Comercial"|"Permuta">("Tudo");
 const [floor,setFloor]=useState("Todos");
 const [query,setQuery]=useState("");
 const [mode,setMode]=useState<"unidades"|"preco">("unidades");
 const visible=useMemo(()=>units.filter(u=>(frame==="Todas"||u.use===frame)&&(stock==="Tudo"||(stock==="Permuta"?u.use==="R2V":u.use!=="R2V"))&&(floor==="Todos"||u.floor===floor)&&(!query||u.code.includes(query.trim())||u.floor.toLowerCase().includes(query.toLowerCase()))),[frame,stock,floor,query]);
 const byFloor=floors.map(label=>{const items=visible.filter(u=>u.floor===label);return {label,count:items.length,avg:items.length?Math.round(items.reduce((s,u)=>s+u.price,0)/items.length):0}}).filter(x=>x.count);
 const max=Math.max(1,...byFloor.map(x=>mode==="unidades"?x.count:x.avg));
 const filteredMix=mix.map(([label,count,color])=>({label,count:label.startsWith("R2V")?count:(frame==="Todas"||frame===label?count:0),color}));
 const reset=()=>{setCompany("Todas");setFrame("Todas");setStock("Tudo");setFloor("Todos");setQuery("")};
 return <main className="catalog-page global-portfolio">
  <header className="topline global-topline"><div className="breadcrumb"><span>NOVALIS</span><b>/</b><strong>Painel geral</strong></div><label className="global-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar unidade, empreendimento ou incorporadora"/></label><span className="global-date"><CalendarDays size={14}/> Catálogo Novalis</span></header>
  <div className="global-shell">
   <div className="global-heading"><div><span className="page-kicker">PORTFÓLIO IMOBILIÁRIO</span><h1>Painel geral</h1><p>Visão consolidada de empreendimentos, empresas e unidades cadastradas.</p></div><button className="global-reset" onClick={reset}>Limpar filtros</button></div>
   <section className="global-metrics">
    <button onClick={()=>setCompany("Todas")}><i className="blue"><Building2/></i><span>Empreendimentos</span><strong>1</strong><small>1 projeto verificado</small><ArrowUpRight/></button>
    <button onClick={()=>setCompany(company==="Five Engenharia"?"Migras":"Five Engenharia")}><i className="violet"><Users/></i><span>Incorporadoras</span><strong>2</strong><small>Five Engenharia · Migras</small><ArrowUpRight/></button>
    <button onClick={()=>{setStock("Tudo");setFrame("Todas")}}><i className="blue"><Grid2X2/></i><span>Total de unidades</span><strong>169</strong><small>Contagem do memorial TAG</small><ArrowUpRight/></button>
    <button onClick={()=>{setStock("Comercial");setFrame("Todas")}}><i className="green"><Building2/></i><span>Comerciais · fora permuta</span><strong>145</strong><small>HIS-2 + NR1-12 · tabela Nov/2026</small><ArrowUpRight/></button>
    <button onClick={()=>{setStock("Permuta");setFrame("R2V")}}><i className="violet"><Users/></i><span>Permuta</span><strong>24</strong><small>R2V · fora do estoque comercial</small><ArrowUpRight/></button>
   </section>
   <section className="global-value-row"><article><span><BarChart3/> Valor de tabela dos identificadores comerciais</span><strong>{compact(commercialValue)}</strong><small>145 unidades · referência documental, não valor vendido</small></article><article><span><FileText/> Preço médio da tabela</span><strong>{brl(Math.round(commercialValue/units.length))}</strong><small>Tabela oficial TAG · novembro/2026</small></article><article><span><CalendarDays/> Atualização de disponibilidade</span><strong>Espelho a atualizar</strong><small>Indicador e situação diária dependem da importação do espelho.</small></article></section>
   <div className="global-filterbar"><span><SlidersHorizontal/> Filtros</span><div className="global-filter-group"><small>Incorporadora</small>{["Todas","Five Engenharia","Migras"].map(x=><button key={x} className={company===x?"active":""} onClick={()=>setCompany(x)}>{x}</button>)}</div><div className="global-filter-group"><small>Enquadramento</small>{(["Todas","HIS-2","R2V","NR1-12"] as Use[]).map(x=><button key={x} className={frame===x?"active":""} onClick={()=>setFrame(x)}>{x}</button>)}</div><div className="global-filter-group"><small>Disponibilidade</small>{(["Tudo","Comercial","Permuta"] as const).map(x=><button key={x} className={stock===x?"active":""} onClick={()=>setStock(x)}>{x==="Tudo"?"Todas":x==="Comercial"?"Comercial":"Permuta"}</button>)}</div><label className="global-select"><small>Pavimento</small><select value={floor} onChange={e=>setFloor(e.target.value)}><option>Todos</option>{floors.map(x=><option key={x}>{x}</option>)}</select></label></div>
   <div className="global-content-grid">
    <section className="global-card global-units-card"><header><div><span className="page-kicker">ESTOQUE CADASTRADO</span><h2>Unidades por enquadramento</h2><p>Selecione uma categoria para filtrar o catálogo.</p></div><Link href="/projects/dashboard">Análise do TAG <ArrowRight/></Link></header>
     <div className="global-mix">{mix.map(([label,count,color])=><button key={label} onClick={()=>{setFrame(label.startsWith("R2V")?"R2V":label as Use);setStock(label.startsWith("R2V")?"Permuta":"Comercial")}}><span><i style={{background:color}}/>{label}</span><strong>{count}</strong><b><i style={{width:(count/169*100)+"%",background:color}}/></b><small>{(count/169*100).toLocaleString("pt-BR",{maximumFractionDigits:1})}% do empreendimento</small></button>)}</div>
     <div className="global-breakdown"><span>Total do memorial <b>169</b></span><span>Unidades comerciais <b>145</b></span><span>Permuta R2V <b>24</b></span></div>
    </section>
    <section className="global-card global-status-card"><header><div><span className="page-kicker">EMPREENDIMENTO CADASTRADO</span><h2>TAG Aclimação</h2><p><MapPin/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p></div><span className="global-status">Lançamento</span></header><div className="global-company-chips">{["Five Engenharia","Migras"].map(x=><button key={x} className={company===x?"active":""} onClick={()=>setCompany(company===x?"Todas":x)}><i>{x[0]}</i>{x}</button>)}</div><div className="global-project-facts"><span>Unidades <b>169</b></span><span>Comerciais <b>145</b></span><span>Permuta <b>24</b></span></div><Link className="global-open-project" href="/projects">Abrir empreendimento <ArrowRight/></Link></section>
   </div>
   <section className="global-card global-floor-card"><header><div><span className="page-kicker">TABELA DE PREÇOS · NOV/2026</span><h2>Unidades por pavimento</h2><p>{visible.length} identificadores no resultado atual · pavimento organizado do mais alto ao subsolo.</p></div><div className="global-chart-mode"><button className={mode==="unidades"?"active":""} onClick={()=>setMode("unidades")}>Unidades</button><button className={mode==="preco"?"active":""} onClick={()=>setMode("preco")}>Preço médio</button></div></header><div className="global-floor-chart">{byFloor.map(item=><button key={item.label} className={floor===item.label?"active":""} onClick={()=>setFloor(floor===item.label?"Todos":item.label)}><span>{item.label}</span><b><i style={{width:Math.max(4,(mode==="unidades"?item.count:item.avg)/max*100)+"%"}}/></b><strong>{mode==="unidades"?item.count+" un.":compact(item.avg)}</strong><small>{mode==="unidades"?compact(item.avg):item.count+" un."}</small></button>)}</div></section>
   <section className="global-card global-table-card"><header><div><span className="page-kicker">CONSULTA RÁPIDA</span><h2>Unidades no catálogo</h2><p>Permutas aparecem no total do empreendimento, fora do volume comercial.</p></div><Link href="/units">Abrir espelho interativo <ArrowRight/></Link></header><div className="global-table-wrap"><table><thead><tr><th>Unidade</th><th>Empreendimento</th><th>Incorporadora</th><th>Pavimento</th><th>Enquadramento</th><th>Área</th><th>Preço de tabela</th></tr></thead><tbody>{visible.slice(0,10).map(u=><tr key={u.id}><td><b>{u.code}</b></td><td>TAG Aclimação</td><td>Five Engenharia · Migras</td><td>{u.floor}</td><td>{u.use}</td><td>{u.area.toLocaleString("pt-BR",{minimumFractionDigits:2})} m²</td><td>{brl(u.price)}</td></tr>)}</tbody></table>{!visible.length&&<p className="global-empty">Nenhuma unidade comercial com esses filtros. As 24 unidades de permuta não têm identificadores individuais mapeados aqui.</p>}</div></section>
   <footer className="global-footnote">Resumo do portfólio hoje: 2 incorporadoras relacionadas a 1 empreendimento verificado. Contagem e composição conforme memorial; preços conforme Tabela TAG Aclimação · Nov/2026. R2V/permuta não compõe unidades comerciais. A disponibilidade individual deve acompanhar o espelho atualizado.</footer>
  </div>
 </main>;
}
