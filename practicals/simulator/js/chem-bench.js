/* The shared chemistry bench. A lab file calls Bench(L) and then adds only what it needs. */
const Labs={};
const forget=ids=>{const b=store.get('best',{});for(const k of ids)delete b[k];store.set('best',b)};
const BOOKS=[]; // the notebooks that keep a student's results, one for each practical
const Bench=L=>{
 Object.assign(L,{tubes:{},wells:{},drops:[],flags:{},obs:{},first:{},reag:{},vials:{},dropsBad:0});
 L.wetTools=['drop',...Object.keys(REAGENT)];const allow=k=>L.wetTools.includes(k)||L.wetTools.push(k);
 L.flag=(k,msg,kind='bad')=>{if(L.flags[k])return false;L.flags[k]=1;if(msg)UI.toast(msg,kind);return true};
 const vessel=id=>L.wells[id]||L.tubes[id];
 L.all=()=>[...Object.values(L.wells),...Object.values(L.tubes)];
 /* things to put on the bench */
 L.addGoggles=(x=-10,z=8)=>{const g=P.goggles();g.position.set(x,0,z);L.gog=E.thing(L,g,'goggles','Goggles',{act:true})};
 L.addReagent=(k,x,z=-4.2)=>{const r=REAGENT[k];const b=(L.bottles=L.bottles||{})[k]=P.bottle(r.b,r.c,{amber:r.amber,open:1});b.position.set(x,0,z);L.root.add(b);L.reag[k]=E.tool(L,P.cap(r.c,5.4,true),{pick:k,name:r.n,at:[x,.4,z],rot:[0,0,-.2],lift:8,hit:[1.65,7.6]})};
 L.addVial=(id,x,o)=>{const z=o.z??-4.2,b=P.vial(o.label,o.w);b.position.set(x,0,z);L.root.add(b);const v=L.vials[id]={id,x,z,b,...o};E.zone(L,'v:'+id,new THREE.CylinderGeometry(1.8,1.8,3.8),[x,1.9,z],{center:V(x,.9,z),for:['drop']});return v};
 /* two beakers: clean droppers at (x,z), and an empty one for used droppers at (ux,uz) */
 L.addDroppers=(x,z=2,ux=x+1,uz=z+5,o={})=>{const nm=L.dname=o.name||'Dropper',c=P.cup(o.clean,5,o.rest);L.rest=o.rest||P.rest;c.position.set(x,0,z);L.root.add(c);L.cupAt=V(x,7.6,z);L.d={c:{},v:0,used:null};L.dt=E.tool(L,o.make?o.make():P.dropper(),{pick:'drop',name:nm,at:[x,.6,z],lift:8,rot:[0,0,-.2],hit:[1.9,10]});
  E.zone(L,'fresh',new THREE.CylinderGeometry(2.1,2.1,8),[x,4,z],{center:V(x,3,z),for:['drop']});
  const u=L.usedB=P.cup(o.used||'USED\nDROPPERS',0);u.position.set(ux,0,uz);L.root.add(u);L.usedAt=V(ux,5.6,uz);L.usedN=0;E.zone(L,'used',new THREE.CylinderGeometry(2.1,2.1,6.5),[ux,3.2,uz],{center:V(ux,2.2,uz),for:['drop']});
  L.onDrop=o=>{if(o===L.dt&&L.d.used)L.toUsed()}};
 L.addWaste=(x,z=0,sx=null,sz=0)=>{const w=P.waste();w.position.set(x,0,z);L.root.add(w);L.wasteAt=V(x,10,z);L.wz=E.zone(L,'waste',new THREE.CylinderGeometry(3,3,12),[x,6,z],{center:V(x,9.8,z),for:[]});E.thing(L,w,'wasteb','Waste bottle',{act:true});
  if(sx!=null){const s=P.sink();s.position.set(sx,0,sz);L.root.add(s);L.sz=E.zone(L,'sink',new THREE.BoxGeometry(7,5,6),[sx,2.5,sz],{center:V(sx,6,sz),for:[]})}};
 /* white glazed spotting tile, 4 by 3 wells. The samples use the first rows, with the letter beside each well */
 L.addTile=(names,z=3.4)=>{const n=names.length,g=new THREE.Group(),w=porcelain(),pt=3.2,W=pt*4+1.4,D=pt*3+1.2,T=1.5,R=1.06,dep=.66,Q=(R*R+dep*dep)/(2*dep),fl=.17;
  const body=rgeo(W,T,D,.32,4),P0=body.attributes.position,keep=[];for(let i=0;i<P0.count;i+=3)if(!([0,1,2].every(k=>P0.getY(i+k)>T/2-1e-4)))keep.push(i,i+1,i+2);body.setIndex(keep);
  const sh=new THREE.Shape(),x0=W/2-.32,z0=D/2-.32;sh.moveTo(-x0,-z0);sh.lineTo(x0,-z0);sh.lineTo(x0,z0);sh.lineTo(-x0,z0);
  // bowl with a soft rim that meets the flat top smoothly
  const pr=[];for(let i=0;i<=16;i++){const r=R*.93*i/16;pr.push([r,Q-dep-Math.sqrt(Q*Q-r*r)])}const[a,b]=[pr[16],pr[15]],sl=(a[1]-b[1])/(a[0]-b[0]),bx=a[0]-a[1]/sl,cx=bx+fl;for(let i=1;i<=8;i++){const t=i/8;pr.push([a[0]*(1-t)**2+bx*2*t*(1-t)+cx*t*t,a[1]*(1-t)**2])}pr.push([cx+.12,-.012]);const bowl=new THREE.LatheGeometry(pr.map(V2),56);
  const at=i=>[(i%4-1.5)*pt,((i/4|0)-1)*pt];for(let i=0;i<12;i++){const[x,q]=at(i),c=new THREE.Path();c.absarc(x,-q,cx,0,Math.PI*2,true);sh.holes.push(c);const m=mesh(bowl,w,x,T,q,false);m.material=w;g.add(m)}
  w.side=THREE.DoubleSide;const top=mesh(new THREE.ShapeGeometry(sh,56),w,0,T,0);top.rotation.x=-Math.PI/2;g.add(mesh(body,w,0,T/2,0),top);
  const t=E.tool(L,g,{pick:'tile',name:'Spotting tile',at:[0,0,z],rot:[0,0,0],lift:9,hit:[1,1]});L.tile=t;L.picks.splice(L.picks.indexOf(t),1);const bl=blob(W/2*.97,D/2*.97,0,z,.7);L.root.add(bl);t.userData.blob=bl;
  names.forEach((nm,i)=>{const[x,q]=at(n>4&&i>2?i+1:i),id='w'+i;if(nm){const l=mesh(new THREE.PlaneGeometry(.62,.62),mat('#fff',.5,0,{transparent:true,depthWrite:false,map:tex(128,128,c=>{c.fillStyle='#16203a';c.font=`700 112px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(nm,64,70)})}),x+1.18,T+.012,q-1.05,false);l.rotation.x=-Math.PI/2;g.add(l)}L.wells[id]=new Well(L,id,g,x,q,T,nm,R,dep)});allow('tile');for(const k in L.wells)L.wells[k].zone.for=L.wetTools.filter(t=>t!=='tile');return t};
 L.addRack=(list,z=2.5,w=2.6,x0=0)=>{const n=list.length,r=L.rackG=P.rack(n,w);r.position.set(x0,0,z);L.root.add(r);list.forEach((o,i)=>L.addTube(o.id,o.name,[x0+(i-(n-1)/2)*w,.68,z],o));const m=new THREE.Mesh(new THREE.BoxGeometry(n*w+2.2,10,5.8));m.visible=false;m.position.set(x0,5,z);L.root.add(m);(L.racks=L.racks||[]).push({mesh:m,for:list.map(o=>o.id)})};
 L.addTube=(id,name,at,o)=>L.tubes[id]=new Tube(L,id,name,at,o);
 L.addBurner=(x,z)=>{L.burner=P.burner();L.burner.position.set(x,0,z);L.root.add(L.burner);E.zone(L,'flame',new THREE.CylinderGeometry(1.9,1.9,9),[x,9,z],{center:V(x,8.6,z),for:Object.keys(L.tubes)})};
 L.ready=()=>{const v=[...Object.keys(L.tubes),...(L.tile?['tile']:[])];if(L.wz)L.wz.for=v;if(L.sz)L.sz.for=v};
 /* drops and streams */
 const fall=(from,to,c)=>{const l=liquid('z');l.setState(C3(c),C3(c),0,0,0,c===COLOR.clear?.35:.9);l.depthTest=true;const m=mesh(new THREE.SphereGeometry(.19,16,12),l,from.x,from.y-.15,from.z,false);m.scale.y=1.2;m.renderOrder=2;L.root.add(m);L.drops.push({m,to,v:4})};
 const stream=(from,to,c,wide=.075)=>{if(!L.st){L.st=cyl(1,1,mat('#fff',.05,0,{transparent:true,opacity:.6,depthWrite:false,envMapIntensity:1.6}),0,0,0);L.st.renderOrder=2;L.root.add(L.st)}const h=Math.max(.1,from.y-to.y);L.st.visible=true;L.st.scale.set(wide,h,wide);L.st.position.set(from.x,from.y-h/2,from.z);L.st.material.color.set(c);L.stT=.08};
 L.stream=stream;
 const show=(n,v)=>v<.52?`${Math.round(v/DROP)} ${Math.round(v/DROP)===1?'drop':'drops'}`:`${v.toFixed(1)} ${L.unit||'cm³'}`;
 L.amount=(id,k)=>vessel(id).m.amt(k);
 const contents=(ves,src)=>{const v=src.key==='sample'?ves.m.org():ves.m.amt(src.key);UI.hud('amt',`${ves.name}: ${src.name.toLowerCase()} <b>${show(0,v)}</b>`)};
 const give=(ves,src,v)=>{ves.m.add(src.c,v);src.use?.(v);const t=ves.m.kind==='well'?.62:7;if(ves.m.vol()>t&&ves.m.kind==='well'){const k=Object.keys(L.wells),i=k.indexOf(ves.id),nb=L.wells[k[i+1]]||L.wells[k[i-1]];if(nb&&nb!==ves){const f={};for(const q in ves.m.a)f[q]=ves.m.a[q]/ves.m.vol();nb.m.add(f,v)}L.flag('flood','Too full! The liquid runs into the next well and mixes. Use only the drops in the manual.')}L.onGive?.(ves,src,v)};
 /* the camera comes close to the well or tube that gets the liquid, like in the video */
 const look=v=>E.close(v.top(),v.m.kind==='well'?17:27);
 let hold=0,pend=0,pv=null,was=false;
 L.dispense=(ves,src,press,dt)=>{const o=E.held;if(pv!==ves){pv=ves;pend=0;hold=0}
  if(press&&!was)pend++;if(!press)hold=0;if(!pend&&!press)return;
  if(o.position.distanceTo(ves.zone.center(src.id))>.7)return; // the tool must arrive over the well first
  if(!L.flags.gog&&L.gog&&L.flag('noGog','Stop! Put on your goggles first.'))L.noGog=true;
  if(ves.bung){if(pend)UI.toast('The bung is still on. Tap it to take it off first.','');pend=0;return}
  const e=src.empty?.();if(e){if(pend)UI.toast(e,'');pend=0;return}
  const from=o.position.clone(),to=ves.top(),drop=()=>{fall(from,to.y,src.col);give(ves,src,DROP);Snd.drop();contents(ves,src);look(ves)};
  if(pend){pend--;drop();return}
  hold+=dt;
  if(ves.m.kind==='well'){if(hold>.7){hold=.25;drop()}}
  else if(L.drip(src)){if(hold>.6){hold=.32;drop()}}
  else if(hold>.5){give(ves,src,Math.min(.05,dt)*.95);stream(from,to,src.col);if(Math.random()<.08)Snd.drop();contents(ves,src);look(ves)}};
 L.drip=s=>['naoh','nh3','bic'].includes(s.key)||(s.key==='sample'&&L.dripSample);
 const load=()=>{const u=L.dt.userData.inner.userData;u.fill(L.d.v)};
 const srcOf=id=>id==='drop'?{id,key:'sample',name:'Sample',c:L.d.c,col:COLOR.clear,use:v=>{L.d.v-=v;load()},empty:()=>L.d.v<=.001?'The dropper is empty. Dip it in a sample beaker first.':null}:{id,key:id,name:REAGENT[id].n,c:{[id]:1},col:REAGENT[id].c};
 L.fresh=()=>{L.d={c:{},v:0,used:null};load()};
 /* a dropper that touched a sample never goes back to the clean ones */
 L.toUsed=()=>{if(L.usedN<12){const d=L.rest(L.usedN%6,L.usedN>5?.25:0);d.rotation.y=L.usedN;L.usedB.add(d)}L.usedN++;L.fresh();UI.hud('drop',null);Snd.click()};
 const dip=v=>{const d=L.d;if(d.at===v.id&&d.v>2.4)return;const old=d.used;
  if(old&&old!==v.id){L.dropsBad++;const was=L.vials[old];d.c={[v.kind]:.85,[was.kind]:.15};if(was.kind===v.kind)d.c={[v.kind]:1};UI.toast(`This ${L.dname.toLowerCase()} still has ${was.say} in it. Now your sample is mixed. Take a clean one for each sample.`,'bad')}else d.c={[v.kind]:1};
  Object.assign(d,{v:2.6,used:v.id,at:v.id});$('#drop').textContent=`Put in the used ${L.dname.toLowerCase()}s beaker`;load();Snd.drop();UI.hud('drop',`${L.dname}: <b>${v.say}</b>`);L.onDip?.(v)};
 /* shake: move a held tube quickly from side to side */
 let sh={x:0,dir:0,t:0};
 const shake=(tb,pt,dt)=>{const vx=(pt.x-sh.x)/Math.max(dt,.001);sh.x=pt.x;sh.t+=dt;if(Math.abs(vx)>9){const d=Math.sign(vx);if(d!==sh.dir&&sh.dir&&sh.t<.9){L.doShake(tb,1)}if(d!==sh.dir)sh.t=0;sh.dir=d}if(sh.t>1.2)sh.dir=0};
 L.doShake=(tb,q)=>{if(!tb.m.vol())return;tb.m.shake(q);Snd.tone(300+rnd(120),.05,.02);UI.hud('shake',`Shakes <b>${Math.min(99,Math.round(tb.m.shook))}</b>`);L.onShake?.(tb)};
 L.rockTube=(tb,n=4)=>{if(tb.rocking)return;if(!tb.m.vol()){UI.toast('This tube is still empty.','');return}tb.rocking=1;let i=0;const ep=L.epoch;const t=setInterval(()=>{if(ep!==L.epoch){clearInterval(t);tb.rock=0;tb.rocking=0;return}tb.rock=(i%2?1:-1)*(E.held===tb.g?.13:.085);L.doShake(tb,1);if(++i>=n){clearInterval(t);tb.rock=0;tb.rocking=0;UI.check()}},calm?60:150)};
 // the press that picks up a tool must not also use it
 L.onTake=o=>{was=true;L.onTakeX?.(o);const t=L.tubes[o.userData.pick];if(t)$('#drop').textContent=t.back?'Put back in the water bath':'Put back in the rack'};
 /* what happens each moment while a tool is in the hand */
 L.use=(id,z,pt,press,dt)=>{const ves=vessel(z);
  for(const k in L.tubes)L.tubes[k].tip=false;
  if(L.wetTools.includes(id)&&!L.tubes[id]&&id!=='tile'){if(z?.startsWith('v:')){if(press&&!was)dip(L.vials[z.slice(2)])}
   else if(z==='fresh'){if(press&&!was&&L.d.used)UI.toast(`These are clean. First, put your used ${L.dname.toLowerCase()} in the beaker for used ones.`,'')}
   else if(z==='used'){if(press&&!was){if(L.d.used)E.putBack();else UI.toast(`This ${L.dname.toLowerCase()} is still clean. You can use it.`,'')}}
   else if(ves)L.dispense(ves,srcOf(id),press,dt);else{hold=0;pend=0;pv=null}}
  else if(id==='tile'||L.tubes[id]){const src=L.tubes[id];
   if(z==='waste'||z==='sink'){if(src)src.tip=true;if(press&&!was)L.discard(id,z)}
   else if(z==='flame'&&src){L.inFlame=(L.inFlame||0)+dt;if(L.inFlame>.35&&L.flag('flame','Never heat this over a flame! These liquids catch fire and jump out of the tube. Use the water bath.')){src.m.T=100;if(src.m.amt('agno'))src.m.black=.9;src.m.burnt=true}}
   else if(src&&!L.useTube?.(src,z,ves,press,dt,was))shake(src,pt,dt)}
  L.useX?.(id,z,pt,press,dt,was);was=press};
 L.discard=(id,z)=>{const v=id==='tile'?Object.values(L.wells):[L.tubes[id]];if(!v.some(q=>q.m.vol()>.001)){UI.toast('This is already empty.','');return}
  if(L.canDiscard&&!L.canDiscard()){UI.toast('Look at your result first. Then throw it away.','');return}
  if(z==='sink')L.flag('sink','Not in the sink! Chemicals can harm water and people. Use the waste bottle next time.');v.forEach(q=>{q.m.empty();q.out=z});Snd.hiss(.5,.05);if(z==='waste')UI.toast('Good. All waste goes in the waste bottle provided.','good');setTimeout(()=>{E.putBack();UI.check()},calm?50:450)};
 L.emptyAll=()=>L.all().every(v=>v.m.done||!v.m.vol());
 L.pick=(id,o)=>{if(id==='goggles'){if(!L.flags.gog){L.flags.gog=1;o.visible=false;Snd.good();UI.toast('Goggles on. Your eyes are safe.','good');UI.check()}return}L.pickX?.(id,o)};
 L.tick=dt=>{for(let i=L.drops.length;i--;){const d=L.drops[i];d.v+=dt*60;d.m.position.y-=d.v*dt;if(d.m.position.y<d.to){L.root.remove(d.m);d.m.geometry.dispose();d.m.material.dispose();L.drops.splice(i,1)}}
  if(L.st&&(L.stT-=dt)<0)L.st.visible=false;L.burner?.userData.tick();L.pre?.(dt);for(const v of L.all())v.step(dt,L.minutes?.(v,dt)||0)};
 /* remember the bench at the start of a step, and put it back. Used by "Restart this step" and "Go back a step" */
 L.epoch=0;const prim=v=>v===null||['number','string','boolean','undefined'].includes(typeof v),flat=v=>!!v&&typeof v==='object'&&(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype)&&Object.values(v).every(prim),skip=['epoch','S','drops','tubes','wells','reag','vials','wetTools','zones','picks','steps','snaps','start','d'],refs=['last','lastV'];
 const cp=v=>Array.isArray(v)?[...v]:flat(v)?{...v}:v;
 L.snap=()=>{const p={};for(const k in L)if(!skip.includes(k)&&(prim(L[k])||flat(L[k])||refs.includes(k)))p[k]=refs.includes(k)?L[k]:cp(L[k]);
  return{p,book:JSON.stringify(BOOKS.map(b=>b.s||null)),picks:[...L.picks],gog:L.gog?.visible,rack:L.rackG?.visible,used:L.usedB?.children.length,vials:Object.values(L.vials).map(v=>v.b.visible),baths:L.baths?.map(b=>[b.hot,b.cold]),
   ves:L.all().map(v=>({v,m:{...v.m,a:{...v.m.a}},got:v.got&&{...v.got},out:v.out,where:v.where,bung:v.bung,was:v.wasBung,at:v.g&&(E.held===v.g?v.g.userData.hp:v.g.position).clone(),vis:v.g?.visible})),
   x:L.saveX?.(),bungs:L.bungs&&Object.values(L.bungs).map(b=>[b,b.parent,b.position.clone(),b.visible])}};
 L.unsnap=s=>{L.epoch++;for(const k in L)if(!skip.includes(k)&&!(k in s.p)&&(prim(L[k])||flat(L[k])||refs.includes(k)))delete L[k];for(const k in s.p)L[k]=refs.includes(k)?s.p[k]:cp(s.p[k]);
  JSON.parse(s.book).forEach((v,i)=>{if(v){BOOKS[i].s=v;BOOKS[i].save()}});L.picks=[...s.picks];if(L.gog)L.gog.visible=s.gog;if(L.rackG)L.rackG.visible=s.rack;Object.values(L.vials).forEach((v,i)=>v.b.visible=s.vials[i]);L.baths?.forEach((b,i)=>{[b.hot,b.cold]=s.baths[i]});
  if(L.usedB)while(L.usedB.children.length>s.used)L.usedB.remove(L.usedB.children[L.usedB.children.length-1]);
  for(const q of s.ves){const v=q.v;for(const k in v.m)if(!(k in q.m))delete v.m[k];Object.assign(v.m,q.m,{a:{...q.m.a}});Object.assign(v,{got:q.got&&{...q.got},out:q.out,where:q.where,wasBung:q.was,rock:0,rocking:0,back:0,tip:false});if(v.g){v.bung=q.bung;v.g.visible=q.vis;v.g.position.copy(q.at);v.g.userData.hp=q.at.clone()}}
  s.bungs?.forEach(([b,p,at,vis])=>{p.add(b);b.position.copy(at);b.visible=vis});
  for(const d of L.drops)L.root.remove(d.m);L.drops.length=0;hold=pend=0;pv=null;was=false;if(L.d)L.fresh();L.loadX?.(s.x)};
 /* helpers for guided steps */
 L.A=(o,t,dy=7)=>()=>({p:(o.isObject3D?o.getWorldPosition(V(0,0,0)):o.clone()).add(V(0,dy,0)),t});
 L.over=(id,t)=>()=>{const m=vessel(id).zone.mesh,g=m.geometry;g.boundingBox||g.computeBoundingBox();return{p:m.localToWorld(V(0,g.boundingBox.max.y-.15,0)),t:t||vessel(id).name}};
 L.hand=k=>E.held&&E.held.userData.pick===k;
 L.stepGoggles=()=>({t:'Put on your goggles',how:'Tap the goggles on the bench.',why:'Goggles are like a seat belt. You wear them before you need them.',at:L.A(L.gog,'Tap',3),done:()=>L.flags.gog});
 /* add n drops (or a volume) of one reagent to a list of wells or tubes */
 L.stepReagent=(k,ids,min,t,how,o={})=>({t,how,why:o.why,view:o.view,at:()=>{const n=ids.find(i=>L.amount(i,k)<min-1e-6);return!L.hand(k)?L.A(L.reag[k],'Pick up',7.4)():n?L.over(n)():null},done:()=>ids.every(i=>L.amount(i,k)>=min-1e-6)&&!E.press});
 L.stepSample=(pairs,min,t,how,o={})=>({t,how,why:o.why,view:o.view,at:()=>{const n=pairs.find(([v])=>vessel(v).m.org()<min-1e-6);if(!n)return null;if(!L.hand('drop'))return{p:L.cupAt.clone().add(V(0,3,0)),t:'Take a dropper'};const v=L.vials[n[1]];if(L.d.used&&L.d.used!==v.id)return{p:L.usedAt,t:'Used droppers'};if(L.d.v<.05)return{p:V(v.x,5.2,v.z),t:'Dip'};return L.over(n[0])()},done:()=>pairs.every(([v])=>vessel(v).m.org()>=min-1e-6)&&!E.press});
 L.stepWaste=(ids,o={})=>({t:'Discard all waste',how:'Pick up the '+(ids[0]==='tile'?'tile':ids.length>1?'tubes one by one':'tube')+'. Move over the waste bottle and press.'+(o.how||''),ui:()=>{if(L.tile&&!L.picks.includes(L.tile))L.picks.push(L.tile)},why:o.why||'Your lab manual says: do not simply pour waste chemicals down the sink. Discard all waste in the waste bottle provided.',view:o.view,at:()=>{const f=ids[0]==='tile'?(L.emptyAll()?null:'tile'):ids.find(i=>L.tubes[i].m.vol()>.001);if(!f)return null;return E.held&&(E.held===L.tile||L.tubes[E.held.userData.pick])?{p:L.wasteAt.clone().add(V(0,1.5,0)),t:'Waste bottle'}:f==='tile'?L.A(L.tile,'Pick up',2.4)():L.A(L.tubes[f].g,'Pick up',10)()},done:()=>ids[0]==='tile'?L.emptyAll():ids.every(i=>L.tubes[i].m.vol()<.001)});
 const o_=(a,b)=>a===b?a:a+'–'+b,range=(vals,lo,hi)=>vals.every(v=>v>=lo-1e-6&&v<=hi+1e-6);
 L.rows={amount:(t,k,ids,lo,hi,unit,says)=>{const g=ids.map(i=>k==='sample'?vessel(i).got?.sample??0:vessel(i).got?.[k]??0),f=v=>unit==='drops'?Math.round(v/DROP):v.toFixed(1);const a=unit==='drops'?[lo*DROP,hi*DROP]:[lo,hi];return[range(g,...a),t,`You used ${g.map(f).join(', ')} ${unit==='drops'&&g.every(v=>Math.round(v/DROP)===1)?'drop':unit}. The manual says ${says||`${o_(lo,hi)} ${lo===1&&hi===1?'drop':unit}`}.`]},
  clean:()=>[!L.dropsBad,`Clean ${(L.dname||'Dropper').toLowerCase()} for each sample`,L.dropsBad?`${L.dropsBad} time(s) you put a used ${(L.dname||'Dropper').toLowerCase()} in another sample.`:''],
  goggles:()=>[!L.noGog,'Goggles on before chemicals'],
  waste:()=>[!L.flags.sink,'All waste in the waste bottle',L.flags.sink?'Some went into the sink.':'']};
 // remember how much was really added, even after the waste step
 L.onGive=(ves,src,v)=>{ves.got=ves.got||{};ves.got[src.key]=(ves.got[src.key]||0)+v};
 return L};
const timeSkip=(text,done)=>{const d=document.createElement('div');d.className='skip';d.textContent=text;$('#stage').append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.style.opacity=.96));setTimeout(()=>{done();d.style.opacity=0;setTimeout(()=>d.remove(),500)},calm?300:1500)};
