"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import mirrorRows from "@/data/tag-units.json";
import priceData from "@/data/tag-aclimacao-prices.json";
import { ArrowRight, ArrowUpRight, BarChart3, Building2, CalendarDays, FileText, Grid2X2, MapPin, Search, SlidersHorizontal, Users } from "lucide-react";

type Category="h"|"p"|"n"|"g";
type RawUnit={area:number;category:Category}|null;
type RawFloor={floor:string;units:RawUnit[]};
type PriceRow=(typeof priceData.rows)[number];
type PortfolioUnit={id:string;code:string;floor:string;rawFloor:string;final:number;category:Category;area:number;price?:number};
type Frame="Todas"|"HIS-2"|"R2V"|"NR";
const mirror=mirrorRows as RawFloor[];
const cleanFloor=(v:string)=>v==="Térreo"?"Térreo":v==="Subsolo"?"Subsolo":v.replace("º","º andar");
const floorRank=(v:string)=>v==="Subsolo"?-2:v==="Térreo"?-1:parseInt(v,10)||0;
const priceByFloorFinal=new Map<string,number>();
for(const row of priceData.rows)for(const id of row.unitIds)priceByFloorFinal.set(row.floor.replace(" andar","")+"|"+(id%100),row.payments.price);
const makeId=(floor:string,final:number)=>floor==="Subsolo"?String(10000+final):floor==="Térreo"?String(final).padStart(4,"0"):String(parseInt(floor,10)*100+final).padStart(4,"0");
const units:PortfolioUnit[]=mirror.flatMap(row=>row.units.flatMap((u,i)=>u?[{id:makeId(row.floor,i+1),code:makeId(row.floor,i+1),floor:cleanFloor(row.floor),rawFloor:row.floor,final:i+1,category:u.category,area:u.area,price:priceByFloorFinal.get(row.floor+"|"+(i+1))}]:[]));
const floors=mirror.map(r=>cleanFloor(r.floor));
const categoryLabel:Record<Category,string>={h:"HIS-2",p:"R2V · Permuta",n:"NR tipo",g:"NR garden"};
const categoryFrame:Record<Category,Exclude<Frame,"Todas">>={h:"HIS-2",p:"R2V",n:"NR",g:"NR"};
const nonPermutaCount=units.filter(u=>u.category!=="p").length;
const priceTotal=units.reduce((s,u)=>s+(u.price||0),0);
const brl=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(n);
const compact=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",notation:"compact",maximumFractionDigits:1}).format(n);

export default function DashboardPage(){
 const [company,setCompany]=useState("Todas");
 const [frame,setFrame]=useState<Frame>("Todas");
 const [stock,setStock]=useState<"Todas"|"Fora da permuta"|"Permuta">("Todas");
 const [floor,setFloor]=useState("Todos");
 const [query,setQuery]=useState("");
 const [mode,setMode]=useState<"unidades"|"preco">("unidades");
 const visible=useMemo(()=>units.filter(u=>(frame==="Todas"||categoryFrame[u.category]===frame)&&(stock==="Todas"||(stock==="Permuta"?u.category==="p":u.category!=="p"))&&(floor==="Todos"||u.floor===floor)&&(!query||u.code.includes(query.trim())||u.floor.toLowerCase().includes(query.trim().toLowerCase())||categoryLabel[u.category].toLowerCase().includes(query.toLowerCase()))),[frame,stock,floor,query]);
 const byFloor=floors.map(label=>{const items=visible.filter(u=>u.floor===label);const priced=items.filter(u=>u.price);return {label,count:items.length,avg:priced.length?Math.round(priced.reduce((s,u)=>s+(u.price||0),0)/priced.length):0}}).filter(x=>x.count);
 const max=Math.max(1,...byFloor.map(x=>mode==="unidades"?x.count:x.avg));
 const totals={h:units.filter(u=>u.category==="h").length,p:units.filter(u=>u.category==="p").length,n:units.filter(u=>u.category==="n").length,g:units.filter(u=>u.category==="g").length};
 const mix:{key:Exclude<Frame,"Todas">;label:string;count:number;color:string}[]=[{key:"HIS-2",label:"HIS",count:totals.h,color:"#8abf6c"},{key:"R2V",label:"R2V · permuta",count:totals.p,color:"#9b7bd6"},{key:"NR",label:"NR · tipo + garden",count:totals.n+totals.g,color:"#e5a56c"}];
 const reset=()=>{setCompany("Todas");setFrame("Todas");setStock("Todas");setFloor("Todos");setQuery("")};
 return <main className="catalog-page global-portfolio">
  <div className="global-shell">
   <div className="global-heading"><div><span className="page-kicker">PORTFÓLIO IMOBILIÁRIO</span><h1>Painel geral</h1><p>Visão consolidada dos empreendimentos, incorporadoras e unidades cadastradas.</p></div><div className="global-dashboard-tools"><label className="global-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar unidade, pavimento ou enquadramento" aria-label="Buscar nas unidades"/></label><button className="global-reset" onClick={reset}>Limpar filtros</button></div></div>
   <section className="global-metrics">
    <Link href="/projects" className="global-metric-link"><i className="blue"><Building2/></i><span>Empreendimentos</span><strong>1</strong><small>TAG Aclimação · verificado</small><ArrowUpRight/></Link>
    <Link href="/developers" className="global-metric-link"><i className="violet"><Users/></i><span>Incorporadoras</span><strong>2</strong><small>Five Engenharia · Migras</small><ArrowUpRight/></Link>
    <button onClick={()=>{setStock("Todas");setFrame("Todas")}}><i className="blue"><Grid2X2/></i><span>Total de unidades</span><strong>169</strong><small>Espelho do empreendimento</small><ArrowUpRight/></button>
    <button onClick={()=>{setStock("Fora da permuta");setFrame("Todas")}}><i className="green"><Building2/></i><span>Unidades fora da permuta</span><strong>{nonPermutaCount}</strong><small>Estoque comercial; disponibilidade via espelho</small><ArrowUpRight/></button>
    <button onClick={()=>{setStock("Permuta");setFrame("R2V")}}><i className="violet"><Users/></i><span>Permuta R2V</span><strong>{totals.p}</strong><small>Incluída no total, fora do comercial</small><ArrowUpRight/></button>
   </section>
   <section className="global-value-row"><article><span><BarChart3/> Valor de tabela de unidades identificadas</span><strong>{compact(priceTotal)}</strong><small>Referência documental · não representa vendas</small></article><article><span><FileText/> Preço médio da tabela</span><strong>{brl(Math.round(priceTotal/Math.max(1,priceData.unitIdsCovered)))}</strong><small>{priceData.unitIdsCovered} identificadores · Nov/2026</small></article><article><span><CalendarDays/> Disponibilidade</span><strong>Aguardando espelho datado</strong><small>Não inferimos unidades disponíveis pela tabela de preços.</small></article></section>
   <div className="global-filterbar"><span><SlidersHorizontal/> Filtros</span><div className="global-filter-group"><small>Incorporadora vinculada</small>{["Todas","Five Engenharia","Migras"].map(x=><button key={x} className={company===x?"active":""} onClick={()=>setCompany(x)}>{x}</button>)}</div><div className="global-filter-group"><small>Enquadramento</small>{(["Todas","HIS-2","R2V","NR"] as Frame[]).map(x=><button key={x} className={frame===x?"active":""} onClick={()=>setFrame(x)}>{x}</button>)}</div><div className="global-filter-group"><small>Comercialização</small>{(["Todas","Fora da permuta","Permuta"] as const).map(x=><button key={x} className={stock===x?"active":""} onClick={()=>setStock(x)}>{x}</button>)}</div><label className="global-select"><small>Pavimento</small><select value={floor} onChange={e=>setFloor(e.target.value)}><option>Todos</option>{floors.map(x=><option key={x}>{x}</option>)}</select></label><small className="global-filter-note">O TAG é compartilhado por Five Engenharia e Migras; selecionar uma incorporadora mantém as unidades do projeto conjunto.</small></div>
   <div className="global-content-grid">
    <section className="global-card global-units-card"><header><div><span className="page-kicker">COMPOSIÇÃO DO ESTOQUE · ESPELHO</span><h2>Unidades por enquadramento</h2><p>Selecione uma categoria para filtrar o catálogo.</p></div><Link href="/projects/dashboard">Análise detalhada do TAG <ArrowRight/></Link></header>
     <div className="global-mix">{mix.map(item=><button key={item.key} onClick={()=>{setFrame(frame===item.key?"Todas":item.key);setStock(item.key==="R2V"?"Permuta":"Fora da permuta")}}><span><i style={{background:item.color}}/>{item.label}</span><strong>{item.count}</strong><b><i style={{width:(item.count/169*100)+"%",background:item.color}}/></b><small>{(item.count/169*100).toLocaleString("pt-BR",{maximumFractionDigits:1})}% · no projeto</small></button>)}</div>
     <div className="global-nr-breakdown"><span>NR tipo <b>{totals.n}</b></span><span>NR garden <b>{totals.g}</b></span></div>
     <div className="global-breakdown"><span>Total do empreendimento <b>{units.length}</b></span><span>Fora da permuta <b>{nonPermutaCount}</b></span><span>Permuta R2V <b>{totals.p}</b></span></div>
    </section>
    <section className="global-card global-status-card"><header><div><span className="page-kicker">EMPREENDIMENTO CADASTRADO</span><h2>TAG Aclimação</h2><p><MapPin/> Rua Cruz e Souza, 214 · Aclimação, São Paulo</p></div><span className="global-status">Lançamento</span></header><div className="global-company-chips">{["Five Engenharia","Migras"].map(x=><button key={x} className={company===x?"active":""} onClick={()=>setCompany(company===x?"Todas":x)}><i>{x[0]}</i>{x}</button>)}</div><div className="global-project-facts"><span>Unidades <b>{units.length}</b></span><span>Fora da permuta <b>{nonPermutaCount}</b></span><span>Permuta <b>{totals.p}</b></span></div><Link className="global-open-project" href="/projects">Abrir empreendimento <ArrowRight/></Link></section>
   </div>
   <section className="global-card global-floor-card"><header><div><span className="page-kicker">TABELA DE PREÇOS · NOV/2026</span><h2>Unidades por pavimento</h2><p>{visible.length} unidades no resultado atual · ordem do espelho: 9º andar ao subsolo.</p></div><div className="global-chart-mode"><button className={mode==="unidades"?"active":""} onClick={()=>setMode("unidades")}>Unidades</button><button className={mode==="preco"?"active":""} onClick={()=>setMode("preco")}>Preço médio</button></div></header><div className="global-floor-chart">{byFloor.map(item=><button key={item.label} className={floor===item.label?"active":""} onClick={()=>setFloor(floor===item.label?"Todos":item.label)}><span>{item.label}</span><b><i style={{width:Math.max(4,(mode==="unidades"?item.count:item.avg)/max*100)+"%"}}/></b><strong>{mode==="unidades"?item.count+" un.":item.avg?compact(item.avg):"—"}</strong><small>{mode==="unidades"?(item.avg?compact(item.avg):"sem preço"):"média por identificador"}</small></button>)}</div></section>
    <section className="global-card global-table-card"><header><div><span className="page-kicker">CONSULTA RÁPIDA</span><h2>Unidades no catálogo</h2><p>Permutas entram no total do projeto e ficam fora do estoque comercializável.</p></div><Link href="/projects/mirror">Abrir espelho interativo <ArrowRight/></Link></header><div className="global-table-wrap"><table><thead><tr><th>Unidade</th><th>Empreendimento</th><th>Incorporadora</th><th>Pavimento</th><th>Enquadramento</th><th>Área</th><th>Preço de tabela</th></tr></thead><tbody>{visible.slice(0,12).map(u=><tr key={u.id}><td><b>{u.code}</b></td><td>TAG Aclimação</td><td>Five Engenharia · Migras</td><td>{u.floor}</td><td>{categoryLabel[u.category]}</td><td>{u.area.toLocaleString("pt-BR",{minimumFractionDigits:2})} m²</td><td>{u.price?brl(u.price):u.category==="p"?"Permuta":"Sem preço"}</td></tr>)}</tbody></table>{!visible.length&&<p className="global-empty">Nenhuma unidade corresponde aos filtros selecionados.</p>}</div></section>
   <footer className="global-footnote">Portfólio cadastrado: 2 incorporadoras relacionadas ao TAG Aclimação. O empreendimento tem {units.length} unidades: {totals.h} HIS, {totals.n} NR tipo, {totals.g} NR garden e {totals.p} R2V em permuta. O número de unidades disponíveis depende do espelho de vendas datado e não é inferido da tabela de preços. Preços conforme tabela de novembro/2026; valor de tabela não representa vendas.</footer>
  </div>
 </main>;
}
