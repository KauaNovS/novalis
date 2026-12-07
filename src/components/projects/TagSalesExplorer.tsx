"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import mirrorRows from "@/data/tag-units.json";
import prices from "@/data/tag-aclimacao-prices.json";
import { ArrowLeft, BedDouble, ChevronLeft, ChevronRight, Compass, Expand, Image as ImageIcon, Ruler, Search, Sun, X, ZoomIn } from "lucide-react";
import ProjectHeader from "@/components/projects/ProjectHeader";

type Category = "h" | "p" | "n" | "g";
type RawUnit = { area: number; category: Category } | null;
type RawFloor = { floor: string; units: RawUnit[] };
type UnitRecord = { key: string; number: string; final: number; floor: string; rawFloor: string; area: number; category: Category; bedrooms: 1 | 2; price?: number };
const floors = mirrorRows as RawFloor[];
const categoryName: Record<Category,string> = { h:"HIS-2", p:"R2V · permuta", n:"NR tipo", g:"NR garden" };
const categoryColor: Record<Category,string> = { h:"#98a2b0", p:"#8056e8", n:"#e9b995", g:"#dd8b55" };
const positions: Record<number,[number,number,number,number]> = {
  1:[435,420,520,500],2:[425,503,540,595],3:[305,503,420,595],4:[325,428,410,500],5:[325,345,410,425],6:[325,258,410,340],7:[325,175,410,255],8:[360,128,480,172],9:[483,155,558,220],10:[483,247,558,330],11:[560,155,640,220],12:[560,247,640,330],13:[642,155,717,220],14:[642,247,717,330],15:[720,155,800,225],16:[720,247,800,330],17:[805,130,890,225],18:[805,228,890,330]
};
const balconySide: Record<number,[number,number]> = {1:[0,1],2:[0,1],3:[0,1],4:[-1,0],5:[-1,0],6:[-1,0],7:[-1,0],8:[0,-1],9:[0,-1],10:[0,1],11:[0,-1],12:[0,1],13:[0,-1],14:[0,1],15:[0,-1],16:[0,1],17:[1,0],18:[1,0]};
// Solar declination for the southern hemisphere: summer peaks in December, winter in June.
const seasons = [{key:"verão",label:"Verão",decl:23.44},{key:"outono",label:"Outono",decl:0},{key:"inverno",label:"Inverno",decl:-23.44},{key:"primavera",label:"Primavera",decl:0}];
const floorLevel = (value:string) => value==="Subsolo" ? -1 : value==="Térreo" ? 0 : Number.parseInt(value,10) || 0;
const floorName = (value:string) => value==="Subsolo" || value==="Térreo" ? value : value.replace("º","º andar");
const areaText = (area:number) => area.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const brl = (value?:number) => value == null ? "Consultar tabela" : new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(value);
const pricesById = new Map<string,number>();
for (const row of prices.rows) for (const id of row.unitIds) pricesById.set(String(id),row.payments.price);
const facePhotos = [
 {title:"Apartamento decorado",src:"/tag-aclimacao/book/page-27.jpg"},
 {title:"Planta · 1 dormitório",src:"/tag-aclimacao/book/page-28.jpg"},
 {title:"Planta · dormitório integrado",src:"/tag-aclimacao/book/page-29.jpg"},
 {title:"Planta · 2 dormitórios",src:"/tag-aclimacao/book/page-32.jpg"},
 {title:"Planta · 2 dormitórios integrada",src:"/tag-aclimacao/book/page-33.jpg"},
 {title:"Apartamento decorado · ambientes",src:"/tag-aclimacao/apartamento.jpg"}
];
const allUnits:UnitRecord[] = floors.flatMap(row=>row.units.flatMap((unit,index)=>{
  if (!unit) return [];
  const final=index+1, key=row.floor+"|"+final;
  const numeric=row.floor==="Subsolo"?10000+final:row.floor==="Térreo"?final:floorLevel(row.floor)*100+final;
  const id=String(numeric).padStart(4,"0");
  return [{key,number:id,final,floor:floorName(row.floor),rawFloor:row.floor,area:unit.area,category:unit.category,bedrooms:(final===2||final===3||(row.floor==="Subsolo"&&final===8)?2:1) as 1|2,price:pricesById.get(String(numeric))}];
}));
const plantImage = (unit:UnitRecord, variant:"padrao"|"integrado") => unit.bedrooms===2 ? "/tag-aclimacao/planta-2-dorm.jpg" : variant==="integrado" ? "/tag-aclimacao/planta-1-dorm-decorada.jpg" : "/tag-aclimacao/planta-1-dorm.jpg";
const planModel = (unit:UnitRecord, variant:"padrao"|"integrado") => unit.bedrooms===2 ? (variant==="integrado"?"C2":"C1") : unit.area>=31 ? (variant==="integrado"?"A1":"A0") : (variant==="integrado"?"B1":"B0");
const planShapes:Record<string,{bounds:[number,number,number,number];floors:number[][];walls:number[][]}> = {
 B0:{bounds:[314,74,710,494],floors:[[325,84,512,400,0],[470,84,526,188,1],[532,84,700,188,1],[518,192,700,430,0],[322,410,505,488,2],[520,438,700,488,2]],walls:[[314,78,710,78],[314,492,710,492],[318,74,318,494],[706,74,706,494],[514,192,514,495],[518,190,706,190],[528,84,528,190],[322,405,514,405],[514,433,706,433],[468,84,468,190],[468,188,528,188]]},
 B1:{bounds:[314,74,710,494],floors:[[325,84,512,400,0],[470,84,526,188,1],[532,84,700,188,1],[506,192,522,400,0],[518,192,700,430,0],[322,410,505,488,2],[520,438,700,488,2]],walls:[[314,78,710,78],[314,492,710,492],[318,74,318,494],[706,74,706,494],[514,400,514,495],[518,190,706,190],[528,84,528,190],[322,405,514,405],[514,433,706,433],[468,84,468,190],[468,188,528,188]]},
 A0:{bounds:[225,123,800,503],floors:[[232,172,355,300,1],[358,175,402,266,1],[232,328,448,497,0],[412,128,560,300,1],[412,300,722,497,1],[727,305,800,500,2]],walls:[[225,168,410,168],[229,168,229,500],[229,322,410,322],[406,168,406,322],[412,125,412,300],[412,125,565,125],[562,125,562,300],[562,300,725,300],[722,300,722,500],[229,498,725,498],[452,380,452,498],[722,305,800,305],[800,305,800,500],[722,500,800,500]]},
 A1:{bounds:[225,123,800,503],floors:[[232,172,355,300,1],[358,175,402,266,1],[232,328,448,497,0],[412,128,560,300,1],[412,300,722,497,1],[727,305,800,500,2]],walls:[[225,168,410,168],[229,168,229,500],[229,322,410,322],[406,168,406,322],[412,125,412,300],[412,125,565,125],[562,125,562,300],[562,300,725,300],[722,300,722,500],[229,498,725,498],[722,305,800,305],[800,305,800,500],[722,500,800,500]]},
 C1:{bounds:[245,85,775,505],floors:[[255,92,425,190,1],[255,200,430,405,0],[435,95,725,410,3],[725,225,775,410,3],[320,415,425,500,2],[430,415,600,500,2]],walls:[[250,88,725,88],[250,88,250,410],[722,88,722,225],[722,225,778,225],[775,225,775,410],[250,408,778,408],[430,88,430,215],[430,265,430,408],[250,195,430,195],[316,408,316,502],[430,408,430,502],[604,408,604,502],[316,502,604,502]]},
 C2:{bounds:[250,85,785,505],floors:[[255,92,425,190,1],[255,200,425,405,0],[435,95,720,410,3],[608,232,782,418,0],[325,420,430,500,2],[435,420,600,500,2]],walls:[[250,88,725,88],[250,88,250,410],[722,88,722,230],[722,230,788,230],[788,230,788,420],[605,418,788,418],[250,408,430,408],[430,88,430,250],[430,320,430,408],[250,195,430,195],[605,230,605,330],[605,380,605,418],[325,408,325,502],[430,408,430,502],[600,408,600,502],[325,502,600,502]]}
};
function ThreeView({mode,selected,onSelect,season,hour,variant}:{mode:"building"|"interior";selected:UnitRecord|null;onSelect?:(unit:UnitRecord)=>void;season:string;hour:number;variant:"padrao"|"integrado"}) {
 const host=useRef<HTMLDivElement>(null), props=useRef({selected,onSelect,season,hour,variant});
 props.current={selected,onSelect,season,hour,variant};
 useEffect(()=>{
  let renderer:any,scene:any,camera:any,raf=0,observer:ResizeObserver|undefined,disposed=false,light:any,sun:any,ray:any,units:any[]=[];
  const orbit={theta:.7,phi:1.02,r:mode==="building"?62:12,drag:false,x:0,y:0,moved:0};
  const start=async()=>{
   try {
    const THREE=await import("three");
    if(disposed||!host.current)return;
    const el=host.current;
    scene=new THREE.Scene();scene.background=new THREE.Color("#eaf0f6");
    camera=new THREE.PerspectiveCamera(42,1,.1,500);
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    el.replaceChildren(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xeaf5ff,0x79746b,1.25),new THREE.AmbientLight(0xffffff,.35));
    light=new THREE.DirectionalLight(0xfff0d6,2);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-50;light.shadow.camera.right=50;light.shadow.camera.top=50;light.shadow.camera.bottom=-50;scene.add(light,light.target);
    let target=new THREE.Vector3(0,11,0);
    if(mode==="building"){
     const n=20,extent=44,verts:number[]=[],indices:number[]=[];
     // No survey/topographic source was supplied: show a level study surface instead of invented terrain.
     for(let iz=0;iz<=n;iz++)for(let ix=0;ix<=n;ix++){const x=-extent/2+extent*ix/n,z=-extent/2+extent*iz/n;verts.push(x,0,z);if(ix<n&&iz<n){const a=iz*(n+1)+ix,b=a+1,c=a+n+1,d=c+1;indices.push(a,c,b,b,c,d)}}
     const terrainGeo=new THREE.BufferGeometry();terrainGeo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));terrainGeo.setIndex(indices);terrainGeo.computeVertexNormals();const terrain=new THREE.Mesh(terrainGeo,new THREE.MeshStandardMaterial({color:"#d9e2d0",roughness:1}));terrain.receiveShadow=true;scene.add(terrain);
     const asphalt=new THREE.MeshStandardMaterial({color:"#47505b",roughness:.95}),curb=new THREE.MeshStandardMaterial({color:"#aab0b7",roughness:1});
     const road1=new THREE.Mesh(new THREE.BoxGeometry(7,.15,60),asphalt);road1.position.set(-18,.18,0);road1.receiveShadow=true;scene.add(road1);
     const edge1=new THREE.Mesh(new THREE.BoxGeometry(9,.12,60),curb);edge1.position.set(-18,.1,0);scene.add(edge1);
     const road2=new THREE.Mesh(new THREE.BoxGeometry(58,.15,7),asphalt);road2.position.set(0,.26,17);road2.receiveShadow=true;scene.add(road2);
     const edge2=new THREE.Mesh(new THREE.BoxGeometry(58,.12,9),curb);edge2.position.set(0,.16,17);scene.add(edge2);
     const label=(text:string,x:number,z:number,rotation:number)=>{
      const c=document.createElement("canvas");c.width=640;c.height=96;const ctx=c.getContext("2d");if(!ctx)return;
      ctx.font="700 36px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#ffffff";ctx.fillText(text,320,48);
      const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));sprite.scale.set(19,2.8,1);sprite.position.set(x,.48,z);sprite.material.rotation=rotation;scene.add(sprite);
     };
     label("AV. ARMANDO FERENTINI",-18,0,Math.PI/2);label("RUA CRUZ E SOUZA",0,17,0);
     const building=new THREE.Group();scene.add(building);
     const categoryMats:Record<Category,any>={h:new THREE.MeshStandardMaterial({color:categoryColor.h,roughness:.7}),p:new THREE.MeshStandardMaterial({color:categoryColor.p,roughness:.7}),n:new THREE.MeshStandardMaterial({color:categoryColor.n,roughness:.7}),g:new THREE.MeshStandardMaterial({color:categoryColor.g,roughness:.7})};
     const facadeColor="#e9e6df";
     const windowMat=new THREE.MeshStandardMaterial({color:"#91bdd0",roughness:.22,metalness:.12,transparent:true,opacity:.78});
     const balconyMat=new THREE.MeshStandardMaterial({color:"#f4f5f4",roughness:.42});
     const byKey=new Map(allUnits.map(unit=>[unit.key,unit])),scale=.042;
     for(const row of floors){const level=floorLevel(row.floor),base=level*3.05;row.units.forEach((raw,index)=>{
      if(!raw)return;const final=index+1,rect=positions[final],unit=byKey.get(row.floor+"|"+final);if(!rect||!unit)return;
      const w=(rect[2]-rect[0])*scale,d=(rect[3]-rect[1])*scale,x=((rect[0]+rect[2])/2-600)*scale,z=((rect[1]+rect[3])/2-330)*scale;
      const box=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.25,w-.07),2.78,Math.max(.25,d-.07)),new THREE.MeshStandardMaterial({color:facadeColor,roughness:.78}));box.position.set(x,base+1.4,z);box.castShadow=true;box.receiveShadow=true;box.userData.unit=unit;building.add(box);units.push(box);
      const side=balconySide[final];
      const win=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(side[0])?.08:Math.max(.45,w*.54),1.12,Math.abs(side[0])?Math.max(.45,d*.54):.08),windowMat);
      win.position.set(x+side[0]*(w/2+.04),base+1.48,z+side[1]*(d/2+.04));building.add(win);
      const balcony=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(side[0])?Math.max(.3,d*.24):Math.max(.45,w*.48),.12,Math.abs(side[0])?Math.max(.45,w*.48):Math.max(.3,d*.24)),balconyMat);
      balcony.position.set(x+side[0]*(w/2+.14),base+.67,z+side[1]*(d/2+.14));building.add(balcony);
      const rail=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(side[0])?.09:Math.max(.3,w*.42),.1,Math.abs(side[0])?Math.max(.3,d*.42):.09),categoryMats[unit.category]);
      rail.position.set(x+side[0]*(w/2+.23),base+.86,z+side[1]*(d/2+.23));building.add(rail);
     })};
     const roof=new THREE.Mesh(new THREE.BoxGeometry(25,.5,23),new THREE.MeshStandardMaterial({color:"#d8d9d7",roughness:.88}));roof.position.set(0,9*3.05+3,0);roof.castShadow=true;building.add(roof);
     const northLine=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,8),new THREE.MeshStandardMaterial({color:"#d34e51"}));northLine.position.set(19,.5,-18);scene.add(northLine);
    }else{
     const unit=props.current.selected||allUnits[0],spec=planShapes[planModel(unit,props.current.variant)]||planShapes.B0,[x0,y0,x1,y1]=spec.bounds,s=1/70,w=(x1-x0)*s,d=(y1-y0)*s;
     const interior=new THREE.Group();scene.add(interior);
     const floorMaterials=["#c5a47b","#edeae3","#d4ccbe","#c9cdd2"].map(color=>new THREE.MeshStandardMaterial({color,roughness:.9}));
     for(const rect of spec.floors){const rw=(rect[2]-rect[0])*s,rd=(rect[3]-rect[1])*s,x=((rect[0]+rect[2])/2-x0)*s-w/2,z=((rect[1]+rect[3])/2-y0)*s-d/2;const floorMesh=new THREE.Mesh(new THREE.BoxGeometry(rw,.08,rd),floorMaterials[rect[4]||0]);floorMesh.position.set(x,.02,z);floorMesh.receiveShadow=true;interior.add(floorMesh)}
     const wallMaterial=new THREE.MeshStandardMaterial({color:"#faf9f5",roughness:.85});
     for(const wall of spec.walls){const dx=(wall[2]-wall[0])*s,dz=(wall[3]-wall[1])*s,horizontal=Math.abs(dz)<.001,length=Math.max(dx,dz);const mesh=new THREE.Mesh(new THREE.BoxGeometry(horizontal?length:.13,2.55,horizontal?.13:length),wallMaterial);mesh.position.set(((wall[0]+wall[2])/2-x0)*s-w/2,1.275,((wall[1]+wall[3])/2-y0)*s-d/2);mesh.castShadow=true;mesh.receiveShadow=true;interior.add(mesh)}
     const furnitureMaterial=new THREE.MeshStandardMaterial({color:"#8797a8",roughness:.83});
     [[-.9,.2,.85,.45,.58],[.8,-.9,1.12,.5,.52],[1.2,1.35,.48,.34,.22],[-1.55,-1.2,.62,.48,.65]].forEach(([x,z,fw,fh,fd])=>{const item=new THREE.Mesh(new THREE.BoxGeometry(fw,fh,fd),furnitureMaterial);item.position.set(x,fh/2,z);item.castShadow=true;interior.add(item)});
     target=new THREE.Vector3(0,.9,0);orbit.r=12;
    }
    const sun=new THREE.Mesh(new THREE.SphereGeometry(mode==="building"?1.15:.22,18,14),new THREE.MeshBasicMaterial({color:"#f8bd43"}));scene.add(sun);
    const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),canvas=renderer.domElement;
    const updateSun=()=>{const selectedSeason=seasons.find(item=>item.key===props.current.season)||seasons[3],lat=-23.55*Math.PI/180,decl=selectedSeason.decl*Math.PI/180,ha=(props.current.hour-12)*15*Math.PI/180,elev=Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha)),az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(decl)*Math.cos(lat))+Math.PI,dir=new THREE.Vector3(Math.sin(az)*Math.cos(elev),Math.max(.08,Math.sin(elev)),Math.cos(az)*Math.cos(elev)),radius=mode==="building"?40:14;sun.position.copy(target).addScaledVector(dir,radius);light.position.copy(sun.position);light.intensity=Math.max(.22,1.55*Math.max(0,Math.sin(elev)));scene.background.set(elev<.12?"#d6dfea":"#eaf0f6")};
    const onDown=(event:PointerEvent)=>{orbit.drag=true;orbit.x=event.clientX;orbit.y=event.clientY;orbit.moved=0;canvas.setPointerCapture(event.pointerId)};
    const onMove=(event:PointerEvent)=>{if(!orbit.drag)return;const dx=event.clientX-orbit.x,dy=event.clientY-orbit.y;orbit.moved+=Math.abs(dx)+Math.abs(dy);orbit.x=event.clientX;orbit.y=event.clientY;orbit.theta-=dx*.008;orbit.phi=Math.max(.22,Math.min(1.5,orbit.phi+dy*.007))};
    const onUp=(event:PointerEvent)=>{if(orbit.moved<5&&mode==="building"){const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(units,false).find((item:any)=>item.object.userData.unit);if(hit)props.current.onSelect?.(hit.object.userData.unit as UnitRecord)}orbit.drag=false};
    const onWheel=(event:WheelEvent)=>{event.preventDefault();orbit.r=Math.max(mode==="building"?34:5,Math.min(mode==="building"?108:20,orbit.r*(1+event.deltaY*.001)))};
    canvas.addEventListener("pointerdown",onDown);canvas.addEventListener("pointermove",onMove);canvas.addEventListener("pointerup",onUp);canvas.addEventListener("wheel",onWheel,{passive:false});
    const resize=()=>{if(!host.current?.clientWidth||!host.current.clientHeight)return;renderer.setSize(host.current.clientWidth,host.current.clientHeight);camera.aspect=host.current.clientWidth/host.current.clientHeight;camera.updateProjectionMatrix()};
    observer=new ResizeObserver(resize);observer.observe(host.current);resize();updateSun();
    const frame=()=>{raf=requestAnimationFrame(frame);updateSun();const unit=props.current.selected;for(const mesh of units)mesh.material.emissive.setHex(mesh.userData.unit.key===unit?.key?0x493600:0);camera.position.set(orbit.r*Math.sin(orbit.phi)*Math.sin(orbit.theta),orbit.r*Math.cos(orbit.phi),orbit.r*Math.sin(orbit.phi)*Math.cos(orbit.theta));camera.lookAt(target);renderer.render(scene,camera)};
    frame();
   }catch(error){if(!disposed&&host.current)host.current.innerHTML="<div class='tag-model-fallback'>A maquete 3D não carregou. O espelho e as plantas permanecem disponíveis.</div>"}
  };
  start();
  return ()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();renderer?.dispose();units=[];if(host.current)host.current.replaceChildren()};
 },[mode,variant]);
 return <div ref={host} className={"tag-three-view "+(mode==="interior"?"interior-three-view":"")} aria-label={mode==="building"?"Maquete 3D interativa do TAG Aclimação":"Modelo interno da planta do book"}/>;
}

export default function TagSalesExplorer(){
 const [category,setCategory]=useState<"all"|Category>("all"),[floorFilter,setFloorFilter]=useState("Todos"),[query,setQuery]=useState("");
 const [season,setSeason]=useState("primavera"),[hour,setHour]=useState(12),[selected,setSelected]=useState<UnitRecord|null>(null);
 const [detailTab,setDetailTab]=useState<"planta"|"interior"|"fotos">("planta"),[variant,setVariant]=useState<"padrao"|"integrado">("padrao"),[photoIndex,setPhotoIndex]=useState(0);
 useEffect(()=>{
  const syncSelectionFromHistory=()=>{
   const number=window.location.hash.startsWith("#unit-")?window.location.hash.slice(6):"";
   setSelected(number?allUnits.find(unit=>unit.number===number)||null:null);
  };
  const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==="Escape"&&window.location.hash.startsWith("#unit-"))window.history.back()};
  syncSelectionFromHistory();
  window.addEventListener("popstate",syncSelectionFromHistory);
  window.addEventListener("keydown",closeOnEscape);
  return()=>{window.removeEventListener("popstate",syncSelectionFromHistory);window.removeEventListener("keydown",closeOnEscape)};
 },[]);
 const filtered=useMemo(()=>allUnits.filter(unit=>(category==="all"||unit.category===category)&&(floorFilter==="Todos"||unit.floor===floorFilter)&&(!query||unit.number.toLowerCase().includes(query.trim().toLowerCase())||unit.floor.toLowerCase().includes(query.trim().toLowerCase()))),[category,floorFilter,query]);
 const rowsForMirror=floors;
 const totals=allUnits.reduce((acc,unit)=>({...acc,[unit.category]:acc[unit.category]+1}),{h:0,p:0,n:0,g:0});
 const photos=selected?.bedrooms===2?facePhotos.filter(item=>item.title.includes("2 dormitórios")||item.title.includes("Apartamento")):facePhotos.filter(item=>!item.title.includes("2 dormitórios"));
 const choose=(unit:UnitRecord)=>{if(window.location.hash!=="#unit-"+unit.number)window.history.pushState({novalisUnit:unit.number},"","#unit-"+unit.number);setSelected(unit);setDetailTab("planta");setVariant("padrao");setPhotoIndex(0)};
 const close=()=>{if(window.location.hash.startsWith("#unit-"))window.history.back();else setSelected(null)};
 const time=String(Math.floor(hour)).padStart(2,"0")+":"+String(Math.round((hour%1)*60)).padStart(2,"0");
 return <main className="catalog-page tag-sales-page">
  <ProjectHeader/>
  <div className="tag-sales-content">
   <div className="tag-sales-heading"><div><span className="page-kicker">ESTOQUE INTERATIVO · TAG ACLIMAÇÃO</span><h1>Espelho de vendas</h1><p>Unidades e maquete integradas. Selecione um final para consultar sua planta e as imagens do book.</p></div><div className="tag-sales-total"><b>{allUnits.length}</b><span>unidades no espelho</span></div></div>
   <section className="tag-filter-bar" aria-label="Filtros do espelho"><label className="tag-unit-search"><Search size={15}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Buscar unidade ou pavimento"/></label><label className="tag-floor-select"><span>Pavimento</span><select value={floorFilter} onChange={event=>setFloorFilter(event.target.value)}><option>Todos</option>{floors.map(row=><option key={row.floor}>{floorName(row.floor)}</option>)}</select></label><div className="tag-category-filters">{(["all","h","p","n","g"] as const).map(key=><button key={key} className={category===key?"active":""} onClick={()=>setCategory(key)}>{key==="all"?"Todas":categoryName[key]}<b>{key==="all"?allUnits.length:totals[key]}</b></button>)}</div></section>
   <section className="tag-live-layout"><div className="tag-model-column"><div className="tag-model-header"><div><span className="page-kicker">ESTUDO VOLUMÉTRICO INTERATIVO</span><h2>Edifício e unidades</h2></div><span className="tag-model-hint"><ZoomIn size={14}/> Arraste para girar · role para aproximar</span></div><div className="tag-model-stage"><ThreeView mode="building" selected={selected} onSelect={choose} season={season} hour={hour} variant={variant}/><div className="tag-model-nameplate"><b>TAG ACLIMAÇÃO</b><span>Rua Cruz e Souza × Av. Armando Ferentini</span></div><div className="tag-north-control"><span>N</span><Compass size={36}/><i>↑</i></div><div className="tag-model-legend">{(["h","p","n","g"] as Category[]).map(key=><span key={key}><i style={{background:categoryColor[key]}}/>{categoryName[key]}</span>)}</div><div className="tag-model-disclaimer">Visualização aproximada baseada em PDFs e imagens · topografia não fornecida</div></div><div className="tag-sun-controls"><div className="tag-sun-heading"><span><Sun size={14}/> INSOLAÇÃO ESTIMADA</span><b>{time} · {seasons.find(item=>item.key===season)?.label}</b></div><div className="tag-season-buttons">{seasons.map(item=><button key={item.key} className={season===item.key?"active":""} onClick={()=>setSeason(item.key)}>{item.label}</button>)}</div><label className="tag-sun-slider"><span>06:00</span><input type="range" min="6" max="18" step=".25" value={hour} onChange={event=>setHour(Number(event.target.value))}/><span>18:00</span></label><p>Estimativa solar para São Paulo; orientação e sombras não substituem estudo técnico georreferenciado.</p></div></div>
    <aside className="tag-selected-card">{selected?<><div className="tag-selected-photo"><img src={photos[photoIndex]?.src||"/tag-aclimacao/apartamento.jpg"} alt={photos[photoIndex]?.title||"Apartamento do book"}/><span>IMAGEM ILUSTRATIVA DO BOOK</span></div><div className="tag-selected-copy"><span className="page-kicker">UNIDADE SELECIONADA</span><h2>{selected.number}</h2><p>{selected.floor} · {selected.bedrooms} dormitório{selected.bedrooms===1?"":"s"}</p><div className="tag-selected-facts"><span><Ruler size={14}/>{areaText(selected.area)} m²</span><span><BedDouble size={14}/>{categoryName[selected.category]}</span></div><strong>{brl(selected.price)}</strong><button className="tag-open-unit" onClick={()=>setDetailTab("planta")}>Abrir planta, fotos e modelo interno <Expand size={15}/></button></div></>:<div className="tag-empty-selection"><span className="tag-empty-icon"><ImageIcon size={21}/></span><b>Selecione uma unidade</b><p>Clique em uma unidade na maquete ou em um final da matriz para consultar a planta e as imagens do book.</p></div>}</aside>
   </section>
   <section className="tag-mirror-card"><header><div><span className="page-kicker">ESPELHO INTERATIVO · ORDEM DO DOCUMENTO</span><h2>Matriz por pavimento e final</h2></div><span>Selecione um final para ver os detalhes da unidade</span></header><div className="tag-mirror-scroll"><table><thead><tr><th>Pavimento</th>{Array.from({length:18},(_,index)=><th key={index}>{String(index+1).padStart(2,"0")}</th>)}</tr></thead><tbody>{rowsForMirror.map(row=><tr key={row.floor} className={row.floor==="Térreo"?"tag-ground-row":row.floor==="Subsolo"?"tag-basement-row":""}><th>{floorName(row.floor)}</th>{row.units.map((raw,index)=>{const key=row.floor+"|"+(index+1);if(!raw)return <td key={key}><span className="tag-empty-cell"/></td>;const record=allUnits.find(unit=>unit.key===key)!;const visible=filtered.some(unit=>unit.key===key);return <td key={key}><button className={"tag-mirror-unit "+(selected?.key===key?"selected":"")+(visible?"":" dimmed")} style={{background:categoryColor[raw.category]}} onClick={()=>choose(record)} title={record.number+" · "+areaText(raw.area)+" m² · "+categoryName[raw.category]}><b>{String(index+1).padStart(2,"0")}</b><small>{areaText(raw.area)}</small></button></td>})}</tr>)}</tbody></table></div><footer><span>{allUnits.length} unidades · {allUnits.filter(unit=>unit.category!=="p").length} comerciais · {allUnits.filter(unit=>unit.category==="p").length} permutas</span><span>Informações organizadas conforme o espelho do TAG.</span></footer></section>
  </div>
  {selected&&<div className="tag-unit-detail" role="dialog" aria-modal="true" aria-label={"Unidade "+selected.number}><header><button onClick={close} aria-label="Voltar ao espelho"><ArrowLeft size={15}/> Voltar ao espelho</button><b>TAG ACLIMAÇÃO · UNIDADE {selected.number}</b><button onClick={close} aria-label="Fechar"><X size={17}/></button></header><div className="tag-unit-detail-grid"><section className="tag-unit-visual"><div className="tag-unit-visual-head"><div><span className="page-kicker">PLANTA E INTERIORES</span><h2>{selected.bedrooms} dormitório{selected.bedrooms===1?"":"s"} · {areaText(selected.area)} m²</h2></div><div className="tag-detail-tabs">{(["planta","interior","fotos"] as const).map(tab=><button key={tab} className={detailTab===tab?"active":""} onClick={()=>setDetailTab(tab)}>{tab==="planta"?"Planta 2D":tab==="interior"?"Interior 3D":"Fotos do book"}</button>)}</div></div>{detailTab==="planta"?<div className="tag-plan-image"><img src={plantImage(selected,variant)} alt={"Planta de referência de "+selected.bedrooms+" dormitório"+(selected.bedrooms===1?"":"s")}/><span>Planta oficial do book · confira o tipo exato da unidade na ficha comercial.</span></div>:detailTab==="interior"?<div className="tag-interior-view"><ThreeView mode="interior" selected={selected} season={season} hour={hour} variant={variant}/><span>Modelo interno 3D baseado nos contornos e divisões da planta do book.</span></div>:<div className="tag-unit-gallery"><div className="tag-photo-view"><img src={photos[photoIndex]?.src||"/tag-aclimacao/book/page-27.jpg"} alt={photos[photoIndex]?.title||"Imagem do book TAG Aclimação"}/><button className="tag-photo-prev" onClick={()=>setPhotoIndex((photoIndex+photos.length-1)%photos.length)} aria-label="Foto anterior"><ChevronLeft/></button><button className="tag-photo-next" onClick={()=>setPhotoIndex((photoIndex+1)%photos.length)} aria-label="Próxima foto"><ChevronRight/></button><small>{photos[photoIndex]?.title||"Imagens do book"}</small></div><div className="tag-photo-thumbs">{photos.map((photo,index)=><button key={photo.src} className={photoIndex===index?"active":""} onClick={()=>setPhotoIndex(index)}><img src={photo.src} alt={photo.title}/></button>)}</div></div>}<div className="tag-variant-row"><span>Configuração de planta</span><div><button className={variant==="padrao"?"active":""} onClick={()=>setVariant("padrao")}>Padrão</button><button className={variant==="integrado"?"active":""} onClick={()=>setVariant("integrado")}>{selected.bedrooms===1?"Dormitório integrado":"Living ampliado"}</button></div></div></section><aside className="tag-unit-data"><span className="page-kicker">FICHA DA UNIDADE</span><h1>{selected.number}</h1><p>{selected.floor} · TAG Aclimação</p><div className="tag-unit-data-grid"><article><span>Área privativa</span><b>{areaText(selected.area)} m²</b></article><article><span>Tipologia de referência</span><b>{selected.bedrooms} dormitório{selected.bedrooms===1?"":"s"}</b></article><article><span>Enquadramento</span><b>{categoryName[selected.category]}</b></article><article><span>Valor da tabela</span><b>{brl(selected.price)}</b></article></div><div className="tag-unit-data-photo"><img src="/tag-aclimacao/apartamento.jpg" alt="Perspectiva de apartamento do book TAG Aclimação"/><span>Perspectiva ilustrativa · imagem do book</span></div><a href="/projects/prices" className="tag-price-link">Consultar tabela de preços <ChevronRight size={15}/></a><button className="tag-return-mirror" onClick={close}>Voltar para o espelho e manter os filtros</button></aside></div></div>}
 </main>;
}
