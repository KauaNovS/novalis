"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import mirrorRows from "@/data/tag-units.json";
import { ArrowLeft, Compass, RotateCcw, Sun, ZoomIn, ZoomOut } from "lucide-react";

type Category="h"|"p"|"n"|"g";
type RawUnit={area:number;category:Category}|null;
type RawFloor={floor:string;units:RawUnit[]};
type Picked={number:string;floor:string;final:number;area:number;category:Category}|null;
const rows=mirrorRows as RawFloor[];
const names:Record<Category,string>={h:"HIS-2 · comercial",p:"R2V · permuta",n:"NR tipo",g:"NR garden"};
const colors:Record<Category,string>={h:"#98a2ae",p:"#8b5cf6",n:"#eebd9e",g:"#e68b50"};
const seasons=[{id:"verão",label:"Verão",day:355},{id:"outono",label:"Outono",day:79},{id:"inverno",label:"Inverno",day:172},{id:"primavera",label:"Primavera",day:266}];
function inside(p:{x:number;y:number},poly:{x:number;y:number}[]){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))c=!c}return c}
export default function TagModel3DPage(){
 const canvasRef=useRef<HTMLCanvasElement|null>(null),targets=useRef<{poly:{x:number;y:number}[];unit:NonNullable<Picked>}[]>([]),drag=useRef({active:false,x:0,y:0,moved:false});
 const [yaw,setYaw]=useState(-0.55),[pitch,setPitch]=useState(0.12),[zoom,setZoom]=useState(1),[hour,setHour]=useState(9),[season,setSeason]=useState("verão"),[floor,setFloor]=useState("Todos"),[cut,setCut]=useState(false),[topography,setTopography]=useState(true),[picked,setPicked]=useState<Picked>(null);
 useEffect(()=>{
  const canvas=canvasRef.current;if(!canvas)return;const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  canvas.width=Math.max(1,Math.floor(rect.width*dpr));canvas.height=Math.max(1,Math.floor(rect.height*dpr));
  const ctx=canvas.getContext("2d");if(!ctx)return;ctx.scale(dpr,dpr);
  const W=rect.width,H=rect.height,s=Math.min(W/84,H/72)*zoom,cx=W*.51,cy=H*.67,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const project=(x:number,y:number,z:number)=>{const xx=x-24,yy=y-17,rx=xx*cs-yy*sn,ry=xx*sn+yy*cs;return{x:cx+rx*s,y:cy+ry*s*.43-z*s*.88+ry*s*pitch}};
  const path=(pts:{x:number;y:number}[])=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()};
  const poly=(pts:{x:number;y:number}[],fill:string,stroke?:string)=>{path(pts);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}};
  const box=(x1:number,y1:number,x2:number,y2:number,z1:number,z2:number,front:string,side:string,top:string)=>{
   const a=project(x1,y1,z1),b=project(x2,y1,z1),c=project(x2,y2,z1),d=project(x1,y2,z1);
   const az=project(x1,y1,z2),bz=project(x2,y1,z2),cz=project(x2,y2,z2),dz=project(x1,y2,z2);
   poly([b,c,cz,bz],side,"#566170");poly([a,b,bz,az],front,"#637080");
  };
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#dceeff");sky.addColorStop(.65,"#edf4f7");sky.addColorStop(1,"#e5e9dc");ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  poly([project(-30,-20,0),project(60,-20,0),project(60,55,0),project(-30,55,0)],"#dfe5d1");
  if(topography){ctx.strokeStyle="#9aaa7b55";ctx.lineWidth=1;for(let k=0;k<7;k++){const y=-5+k*6;ctx.beginPath();for(let x=-2;x<=52;x+=2){const h=0.45*Math.sin(x*.18+k*.65)+0.18*Math.cos(x*.33-k*.4);const q=project(x,y,h);x===-2?ctx.moveTo(q.x,q.y):ctx.lineTo(q.x,q.y)}ctx.stroke()}}
  // Duas vias identificadas no material do projeto; nenhuma edificação vizinha desenhada.
  poly([project(-9,-8,0),project(0,-8,0),project(0,39,0),project(-9,39,0)],"#4a515b");
  poly([project(-9,39,0),project(57,39,0),project(57,48,0),project(-9,48,0)],"#4a515b");
  const roadLabel=(txt:string,x:number,y:number,angle=0,font="600 11px Arial")=>{const q=project(x,y,.08);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(angle);ctx.fillStyle="#fff";ctx.font=font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(txt,0,0);ctx.restore()};
  roadLabel("AV. ARMANDO FERENTINI",-4,18,Math.atan2(cs*.43,-sn),"700 9px Arial");roadLabel("RUA CRUZ E SOUZA",26,44,Math.atan2(sn*.43,cs),"700 10px Arial");
  // Lote simples com desnível conceitual; não substitui levantamento topográfico.
  poly([project(0,0,.1),project(48,0,.1),project(48,39,.1),project(0,39,.1)],"#b9c99a","#94a57b");
  // Somente a torre e seu embasamento.
  box(8,7,37,30,-2.8,.1,"#858f98","#7b8791","#9aa4ab");
  box(8,7,37,30,.1,3.25,"#d7d8d4","#b9c0c3","#e8e9e4");
  const levelOf=(value:string)=>value==="Subsolo"?-1:value==="Térreo"?0:(parseInt(value,10)||0);
  const maxByCut=floor==="Todos"?9:levelOf(floor);
  const maxLevel=cut?maxByCut:9;
  for(let level=1;level<=maxLevel;level++){
   const base=3.25+(level-1)*3.0;box(8,7,37,30,base,base+2.75,level%2?"#d8dfe3":"#cbd5dc","#aebbc3","#e1e7e7");
  }
  const roofLevel=cut?Math.max(0,maxLevel):9;
  const roofZ=3.25+roofLevel*3;box(8,7,37,30,roofZ,roofZ+2.4,"#bac4c9","#98a6ac","#d7dfdf");poly([project(8,7,roofZ+2.4),project(37,7,roofZ+2.4),project(37,30,roofZ+2.4),project(8,30,roofZ+2.4)],"#d7dfdf","#667281");
  targets.current=[];
  for(const row of rows){
   const level=levelOf(row.floor);
   if(level>maxLevel)continue;
   const z=level===-1?-1.82:level===0?1.08:3.25+(level-1)*3+0.9;
   row.units.forEach((unit,index)=>{if(!unit)return;
    const margin=.55,unitW=(29-2*margin)/row.units.length,x1=8+margin+index*unitW+.04,x2=x1+unitW-.09;
    const p1=project(x1,6.96,z),p2=project(x2,6.96,z),p3=project(x2,6.96,z+1.25),p4=project(x1,6.96,z+1.25),quad=[p1,p2,p3,p4];
    poly(quad,colors[unit.category],picked?.floor===row.floor&&picked.final===index+1?"#fef08a":"#ffffff70");
    const number=level===-1?10000+index+1:level===0?index+1:level*100+index+1;
    const formatted=level===-1?String(number):String(number).padStart(4,"0");
    targets.current.push({poly:quad,unit:{number:formatted,floor:row.floor,final:index+1,area:unit.area,category:unit.category}});
   });
  }

  // Posição solar aproximada calculada por latitude de São Paulo, data sazonal e horário.
  const seasonInfo=seasons.find(item=>item.id===season)||seasons[0],lat=-23.55*Math.PI/180,dec=23.44*Math.sin((2*Math.PI/365)*(284+seasonInfo.day))*Math.PI/180,ha=(hour-12)*15*Math.PI/180;
  const elev=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha));
  const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(dec)*Math.cos(lat))+Math.PI;
  const sun=project(24+Math.cos(az)*34,17+Math.sin(az)*34,Math.max(12,Math.sin(elev)*50+24));
  const roof=project(22,18,roofZ+3);
  ctx.save();ctx.strokeStyle="#f5a62395";ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(sun.x,sun.y);ctx.lineTo(roof.x,roof.y);ctx.stroke();ctx.setLineDash([]);
  const glow=ctx.createRadialGradient(sun.x,sun.y,3,sun.x,sun.y,26);glow.addColorStop(0,"#fff8bd");glow.addColorStop(.35,"#f6bd45");glow.addColorStop(1,"#f6bd4500");ctx.fillStyle=glow;ctx.beginPath();ctx.arc(sun.x,sun.y,26,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f5b83d";ctx.beginPath();ctx.arc(sun.x,sun.y,8,0,Math.PI*2);ctx.fill();ctx.restore();
  const label=project(3,3,2);ctx.fillStyle="#122033";ctx.font="700 11px Arial";ctx.fillText("TAG ACLIMAÇÃO",label.x,label.y);
 },[yaw,pitch,zoom,hour,season,floor,cut,topography,picked]);
 const pointLabel=(event:PointerEvent<HTMLCanvasElement>)=>{const rect=event.currentTarget.getBoundingClientRect();return{x:event.clientX-rect.left,y:event.clientY-rect.top}};
 return <main className="catalog-page">
  <header className="topline"><a href="/projects/tag-aclimacao" className="back-catalog"><ArrowLeft size={14}/> TAG Aclimação</a><div className="project-top-title"><b>MAQUETE INTERATIVA</b><small>UNIDADES · IMPLANTAÇÃO · INSOLAÇÃO</small></div><span className="environment-pill"><i/> Simulação ilustrativa</span></header>
  <div className="model3d-content">
   <div className="model3d-heading"><div><span className="page-kicker">TAG ACLIMAÇÃO · EXPLORAÇÃO ESPACIAL</span><h1>Maquete 3D interativa</h1><p>Arraste para girar · role para aproximar · selecione uma unidade no modelo.</p></div><div className="model3d-north"><span>NORTE</span><Compass size={46}/><i style={{transform:"rotate("+(-yaw*57.2958)+"deg)"}}>↑</i></div></div>
   <div className="model3d-toolbar"><label>Pavimento<select value={floor} onChange={e=>setFloor(e.target.value)}><option>Todos</option>{rows.map(row=><option key={row.floor}>{row.floor}</option>)}</select></label><label className="model-check"><input type="checkbox" checked={cut} onChange={e=>setCut(e.target.checked)}/> Cortar acima do pavimento</label><button onClick={()=>setTopography(!topography)}>{topography?"Ocultar relevo":"Mostrar relevo"}</button><button onClick={()=>{setYaw(-.55);setPitch(.12);setZoom(1)}}><RotateCcw size={14}/> Recentrar</button><span><button onClick={()=>setZoom(Math.max(.7,zoom-.1))} aria-label="Afastar"><ZoomOut size={15}/></button><button onClick={()=>setZoom(Math.min(1.5,zoom+.1))} aria-label="Aproximar"><ZoomIn size={15}/></button></span></div>
   <div className="model3d-stage"><canvas ref={canvasRef} aria-label="Maquete 3D do TAG Aclimação. Arraste para girar e clique nas unidades." onWheel={e=>{e.preventDefault();setZoom(Math.max(.7,Math.min(1.5,zoom+(e.deltaY<0?.06:-.06))))}} onPointerDown={e=>{drag.current={active:true,x:e.clientX,y:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current.active)return;const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.current.moved=true;drag.current.x=e.clientX;drag.current.y=e.clientY;setYaw(v=>v+dx*.008);setPitch(v=>Math.max(-.15,Math.min(.5,v+dy*.002)))}} onPointerUp={e=>{drag.current.active=false;if(drag.current.moved)return;const p=pointLabel(e);const hit=[...targets.current].reverse().find(item=>inside(p,item.poly));if(hit)setPicked(hit.unit)}} onClick={e=>{if(drag.current.moved)return;const p=pointLabel(e);const hit=[...targets.current].reverse().find(item=>inside(p,item.poly));if(hit)setPicked(hit.unit)}}/>
    <div className="model3d-stage-caption"><b>TAG Aclimação</b><span>Rua Cruz e Souza × Av. Armando Ferentini</span></div>
    {picked&&<div className="model3d-unit-pop"><button onClick={()=>setPicked(null)} aria-label="Fechar">×</button><span>UNIDADE SELECIONADA</span><b>{picked.number} · {picked.floor}</b><p>{picked.area.toLocaleString("pt-BR",{minimumFractionDigits:2})} m² · {names[picked.category]}</p><a href="/units">Abrir espelho de unidades</a></div>}
    <div className="model3d-legend"><span><i style={{background:colors.h}}/>HIS-2</span><span><i style={{background:colors.p}}/>R2V · permuta</span><span><i style={{background:colors.n}}/>NR tipo</span><span><i style={{background:colors.g}}/>NR garden</span></div>
   </div>
   <section className="sun-control"><header><div><span className="page-kicker"><Sun size={13}/> INSOLAÇÃO · ESTIMATIVA SOLAR</span><h2>{String(Math.floor(hour)).padStart(2,"0")}:{Math.round((hour%1)*60).toString().padStart(2,"0")} · {season[0].toUpperCase()+season.slice(1)}</h2></div><span>São Paulo · latitude 23,55° S</span></header><div className="season-buttons">{seasons.map(item=><button key={item.id} className={season===item.id?"active":""} onClick={()=>setSeason(item.id)}>{item.label}</button>)}</div><label className="sun-time"><span>06:00</span><input type="range" min="6" max="18" step=".25" value={hour} onChange={e=>setHour(Number(e.target.value))}/><span>18:00</span></label><div className="sun-presets">{[[8,"Manhã"],[12,"Meio-dia"],[16,"Tarde"]].map(([h,label])=><button key={h} onClick={()=>setHour(Number(h))}>{label}</button>)}</div><p>Trajeto solar aproximado para estudo de insolação. A maquete não substitui simulação arquitetônica certificada.</p></section>
   <p className="model3d-note">O espelho oficial orienta a posição e o enquadramento das unidades. Relevo ilustrativo; os documentos disponíveis não incluem levantamento topográfico georreferenciado.</p>
  </div></main>;
}