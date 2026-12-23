/* The chemistry: what is in each well or tube, and how it reacts. Volumes in cm3. One drop = 0.05 cm3. */
const DROP=.05;
const SAMPLE={ // what the simulation uses inside samples A to F. The names (n) are never shown to students.
 alcohol:{n:'Ethanol',g:'Alcohol'},aldehyde:{n:'Propanal',g:'Aldehyde'},ketone:{n:'Propanone',g:'Carbonyl group (ketone)'},
 acid:{n:'Ethanoic acid',g:'Carboxylic acid'},halo:{n:'1-Bromobutane',g:'Haloalkane'},alkene:{n:'Cyclohexene',g:'Unsaturated hydrocarbon'}};
const REAGENT={ // b: the label on the bottle. Strengths and hazard words come from the lab manual
 dich:{n:'Potassium dichromate',c:'#ff840d',amber:1,b:{w:'DANGER',big:['POTASSIUM','DICHROMATE'],small:['acidified, 0.1 mol dm⁻³','corrosive, harmful, irritant']}},
 brady:{n:"Brady's reagent",c:'#ffc530',amber:1,b:{w:'DANGER',big:["BRADY'S",'REAGENT'],small:['flammable, corrosive']}},
 agno:{n:'Silver nitrate',c:'#eef3f4',amber:1,b:{w:'WARNING',big:['SILVER','NITRATE'],small:['0.1 mol dm⁻³','irritant']}},
 naoh:{n:'Sodium hydroxide',c:'#eef3f4',b:{w:'WARNING',big:['SODIUM','HYDROXIDE'],small:['0.4 mol dm⁻³','irritant']}},
 nh3:{n:'Ammonia solution',c:'#eef3f4',b:{w:'WARNING',big:['AMMONIA'],small:['1.00 mol dm⁻³','irritant']}},
 bic:{n:'Sodium hydrogen carbonate',c:'#eef3f4',b:{band:'#2f6fb0',big:['SODIUM','HYDROGEN','CARBONATE'],small:['0.4 mol dm⁻³']}},
 etoh:{n:'Ethanol',c:'#eef3f4',b:{w:'DANGER',big:['ETHANOL'],small:['flammable']}},
 brw:{n:'Bromine water',c:'#e78927',amber:1,b:{w:'DANGER',big:['BROMINE','WATER'],small:['corrosive, irritant']}},
 /* enzyme practical */
 amy:{n:'Amylase solution',c:'#f1efe2',b:{band:'#2f6fb0',big:['α-AMYLASE'],small:['standardized enzyme','solution']}},
 starch:{n:'Starch solution',c:'#e6e9e6',b:{band:'#6b7280',big:['STARCH'],small:['2%']}},
 hcl:{n:'Acidic solution',c:'#eef3f4',b:{band:'#c2410c',big:['ACIDIC'],small:['hydrochloric acid','0.1 M']}},
 buf:{n:'Neutral solution',c:'#eef3f4',b:{band:'#4a8512',big:['NEUTRAL'],small:['buffer, pH 7.0']}},
 alk:{n:'Alkaline solution',c:'#eef3f4',b:{band:'#6d28d9',big:['ALKALINE'],small:['sodium hydroxide','0.1 M']}},
 bene:{n:"Benedict's reagent",c:'#2583d8',b:{band:'#1f6fb0',big:["BENEDICT'S",'REAGENT'],small:['copper(II) sulfate']}},
 /* TLC practical */
 etdcm:{n:'Ethanol/dichloromethane',c:'#eef3f4',b:{w:'DANGER',big:['ETHANOL /','DICHLOROMETHANE'],small:['1:1 mixture','flammable, harmful']}},
 dev:{n:'Developing solvent',c:'#eef3f4',b:{w:'DANGER',big:['ETHYL ACETATE /','ACETIC ACID'],small:['developing solvent','flammable, irritant']}}};
/* All result colors are in this one table, so they are easy to check and change. They are the colors of the 3D video. */
const COLOR={clear:'#eef3f4',dichromate:'#ff9b00',chromiumIII:'#2c8459',brady:'#ffc530',bradyPpt:'#e77c21',silverOxide:'#654830',silverBlack:'#2a2829',mirror:'#f4f4f2',silverBromide:'#f1e7c5',bromine:'#ed9519',starch:'#dfe5e4',
 benedict:[[0,'#2583d8'],[.14,'#2f9aa8'],[.3,'#5aa04a'],[.52,'#d8b52c'],[.76,'#dd7a24'],[1,'#b23a22']]}; // Benedict's reagent, from no sugar to much sugar
/* how well amylase works at a temperature (°C) and with an added solution. 1 is the best */
const AMYLASE={temp:T=>T<8?.008:T<45?clamp((T-4)/33)**1.4:T<60?clamp((60-T)/15):.03,hcl:.005,alk:.07};
const stops=(a,x)=>{let i=1;while(i<a.length-1&&x>a[i][0])i++;const p=a[i-1],q=a[i];return'#'+mixC(p[1],q[1],(x-p[0])/(q[0]-p[0])).getHexString()};
const C3=h=>new THREE.Color(h),mixC=(a,b,t)=>C3(a).lerp(C3(b),clamp(t));

class Mix{
 constructor(kind){Object.assign(this,{kind,a:{},green:0,dn:0,fizz:0,fizzed:false,br:0,nhm:0,mirror:0,black:0,pot:0,agbr:0,bromine:0,warm:0,mal:0,den:0,red:0,shook:0,T:25,dirty:false})}
 vol(){let t=0;for(const k in this.a)t+=this.a[k];return t}
 amt(k){return this.a[k]||0}
 org(){return Object.keys(SAMPLE).reduce((t,k)=>t+this.amt(k),0)}
 add(c,v){for(const k in c)this.a[k]=(this.a[k]||0)+c[k]*v;if(c.brw)this.bromine=Math.min(1,this.bromine+c.brw*v/Math.max(.05,this.amt('brw')))}
 pour(to){for(const k in this.a)to.a[k]=(to.a[k]||0)+this.a[k];to.warm=Math.max(to.warm,this.warm);this.a={}}
 empty(){Object.assign(this,new Mix(this.kind));this.done=true}
 shake(q=1){this.shook+=q;this.nhm=Math.min(this.amt('nh3'),this.nhm+q*.06)}
 get need(){return .22*Math.max(1,this.amt('naoh')/DROP)} // ammonia that just dissolves the brown solid
 get dissolved(){return this.nhm?clamp(this.nhm/this.need):0}
 step(dt,min=0){ // dt in seconds, min = lab minutes that pass in a water bath
  const go=(k,to,tau)=>{this[k]+=(to-this[k])*(1-Math.exp(-dt/tau))},m=this.amt.bind(this);
  if(m('dich')>.01&&m('alcohol')+m('aldehyde')>.004)go('green',1,3.2);          // alcohols and aldehydes reduce orange Cr(VI) to green Cr(III)
  if(m('brady')>.01){const c=clamp((m('aldehyde')+m('ketone'))/.12);if(c>.03)go('dn',Math.max(c,this.dn),2.6)}
  const b=m('bic'),ac=m('acid');if(b>.01&&ac>.004&&!this.spent){this.gas=(this.gas||0)+dt;go('fizz',clamp(ac/.08),.3);this.fizzed=true;if(this.gas>14+b*60)this.spent=true}else go('fizz',0,2);
  if(m('agno')>.1&&m('naoh')>0)go('br',clamp(m('naoh')/DROP,0,1.4),1.2);
  if(m('nh3')>0)this.nhm=Math.min(m('nh3'),this.nhm+dt*.004);
  const ready=m('agno')>.1&&this.dissolved>.9;
  if(min&&ready&&this.T>=50){const ald=m('aldehyde')>.03,hot=this.T>80||this.burnt,ex=clamp((m('nh3')-this.need-.2)/.3),r=min/(this.T>=58?11:30)/(1+ex*6);this.pot=Math.min(1,this.pot+r);if(ald&&(hot||this.dirty)){this.black=Math.min(1,this.black+r);this.mirror=Math.min(.22,this.mirror+r*.3)}else if(ald)this.mirror=Math.min(1,this.mirror+r)}
  if(min&&m('halo')>.01&&this.T>50)this.warm=Math.min(1,this.warm+min/5);
  if(m('agno')>.1&&m('halo')>.01&&!m('nh3'))go('agbr',clamp(m('halo')/.1),this.warm>.75?3:this.warm>.3?18:150);
  if(m('amy')>.1&&m('starch')>.1){if(min){const w=AMYLASE.temp(this.T)*(m('hcl')>.2?AMYLASE.hcl:1)*(m('alk')>.2?AMYLASE.alk:1);this.mal+=(1-this.mal)*(1-Math.exp(-min*w*(1-this.den)/2.6));if(this.T>58)this.den=Math.min(1,this.den+min/2)} // starch turns into maltose. Above about 58 °C the enzyme loses its shape
   if(m('bene')>.3&&this.T>85)go('red',this.mal,1.7)}
  if(m('brw')>.02&&m('alkene')>.008)go('bromine',0,this.shook>=4?1.3:90)}
 look(){ // color a turns into color b as p goes from 0 to 1. ka, kb: how cloudy. d: how dense
  const v=Math.max(.01,this.vol()),m=this.amt.bind(this),K=COLOR,r=(a,b=a,p=0,ka=0,kb=0,d=.42,ppt=null)=>({a,b,p:clamp(p),ka,kb,d,ppt,v});
  if(m('bene')>.02){const c=stops(K.benedict,this.red),k=clamp(.12+this.red*1.1,0,.92);return r(c,c,0,k,k,.62,this.red>.3?[c,this.red]:null)}
  if(m('amy')||m('starch'))return r(K.starch,K.starch,0,m('starch')?.16:0,.16,m('starch')?.22:.1);
  if(m('dich'))return r(K.dichromate,K.chromiumIII,this.green,0,0,clamp(.4+m('dich')*3));
  if(m('brady'))return r(K.brady,K.bradyPpt,this.dn,0,1,.6,this.dn>.03?[K.bradyPpt,this.dn]:null);
  if(m('brw'))return r(K.bromine,K.clear,1-this.bromine,0,0,.12+.7*this.bromine);
  if(m('agno')){if(this.mirror>.02||this.black>.02)return r(K.clear,this.black>.1?K.silverBlack:'#8d8c89',Math.max(this.mirror,this.black),0,this.black>.1?.9:.25,.3);
   if(this.agbr>.02)return r(K.clear,K.silverBromide,this.agbr,0,1,.3,[K.silverBromide,this.agbr]);
   const b=this.br*(1-this.dissolved);if(b>.02)return r(K.clear,K.silverOxide,Math.min(1,b),0,.93,.3,[K.silverOxide,b])}
  return r(K.clear)}
}

/* One well of the spotting tile, or one test tube, with its 3D look */
class Well{
 constructor(L,id,parent,x,z,y,name,R=1.06,dep=.66){this.L=L;this.id=id;this.name=name;this.m=new Mix('well');this.pos=V(x,y,z);this.R=(R*R+dep*dep)/(2*dep);this.dep=dep;
  const lm=this.lm=liquid('r');this.liq=mesh(new THREE.BufferGeometry(),lm,x,y-dep+.012,z,false);this.liq.visible=false;this.liq.receiveShadow=false;this.h=0;
  parent.add(this.liq);this.zone=E.zone(L,id,new THREE.CylinderGeometry(1.4,1.4,.6),[x,y+.1,z],{parent,center:()=>parent.localToWorld(V(x,y+1.7,z)),for:L.wetTools})}
 top(){return this.liq.parent.localToWorld(this.pos.clone()).add(V(0,-.35,0))}
 level(v){let a=0,b=this.dep*.97;for(let i=0;i<22;i++){const m=(a+b)/2;Math.PI*m*m*(3*this.R-m)/3<v?a=m:b=m}return a}
 step(dt){this.m.step(dt);const s=this.m.look(),h=this.level(s.v*2.1),R=this.R;this.liq.visible=this.m.vol()>.01;if(Math.abs(h-this.h)>.004){this.h+=(h-this.h)*Math.min(1,dt*9);const q=this.h,r=Math.sqrt(2*R*q-q*q),p=[];for(let i=0;i<=10;i++){const a=r*Math.sin(i/10*Math.PI/2);p.push([a,R-Math.sqrt(R*R-a*a)])}for(let i=1;i<=10;i++){const a=r*(1-i/10);p.push([a,q+.05*Math.exp(-(r-a)/.09)-.03])}this.liq.geometry.dispose();this.liq.geometry=new THREE.LatheGeometry(p.map(V2),48)}
  this.lm.setState(C3(s.a),C3(s.b),s.p,s.ka,s.kb,s.d);this.lm.userData.u.tm.value=E.time}
}
class Tube{
 constructor(L,id,name,at,o={}){Object.assign(this,{L,id,name,m:new Mix('tube'),pourA:0,bung:false,vh:-1,mh:-1});
  this.lm=liquid('z');this.liq=mesh(new THREE.BufferGeometry(),this.lm,0,0,0,false);this.liq.renderOrder=1;
  // silver on the inside of the glass: a real metal surface with an uneven upper edge
  this.mm=new THREE.MeshPhysicalMaterial({color:COLOR.mirror,metalness:1,roughness:.09,envMapIntensity:1.5,transparent:true,side:THREE.DoubleSide});const u=this.mu={mi:{value:0},mt:{value:3}};this.mm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lp;').replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;');s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nvarying vec3 lp;uniform float mi;uniform float mt;\n'+NOISE).replace('#include <opaque_fragment>','float mn=fb(lp*vec3(1.7,1.3,1.7));diffuseColor.a=smoothstep(0.,.35,mi*2.1-mn*1.1-lp.y/mt*.75+.12*mi)*.985;\n#include <opaque_fragment>')};this.mm.customProgramCacheKey=()=>'silver';
  this.mir=mesh(new THREE.BufferGeometry(),this.mm,0,0,0,false);this.mir.visible=false;this.mir.renderOrder=2;
  const g=grp(lathe(TUBE,glass(.05,'#eef4f3',.88),0,0,0,48),this.liq,this.mir);g.children[0].renderOrder=3;
  if(name){const w=wrap(.815,1.6,4.95,2.5,label(o.label||name,1.9,1.6,'#f7f6f2','#16203a',.44));w.renderOrder=4;g.add(w)}
  if(o.dirty){this.m.dirty=true;this.isDirty=true;const s=mat('#6b5a3c',.95,0,{transparent:true,opacity:.6,depthWrite:false});for(let i=0;i<22;i++){const b=mesh(new THREE.SphereGeometry(rnd(.06,.17),8,6),s,Math.cos(i*2.1)*.7,.8+i*.21,Math.sin(i*2.1)*.7,false);b.scale.set(1,1.9,1);b.renderOrder=2;g.add(b)}}
  this.bub=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,10,8),glass(.12,'#ffffff',.95,{side:THREE.FrontSide}),130);this.bub.count=0;this.bub.frustumCulled=false;this.bub.renderOrder=2;g.add(this.bub);this.bs=[...Array(130)].map(()=>({a:rnd(6.3),r:Math.sqrt(rnd())*.62,y:rnd(),s:rnd(.45,1.5)}));
  this.g=E.tool(L,g,{pick:id,name:o.tool||('Tube '+name),at,rot:[0,0,0],lift:6,hit:[1.15,TH+.6]});this.inner=g;
  this.zone=E.zone(L,id,new THREE.CylinderGeometry(1.35,1.35,TH+2.5),[0,TH/2+1.2,0],{parent:this.g,center:k=>this.g.localToWorld(V(0,k&&L.tubes[k]?TH+1:Math.max(5.2,TH-3.4),0)),for:L.wetTools})}
 h(v=this.m.vol()){if(v<.001)return 0;const r=.71;if(v>=.75)return r+(v-.75)/1.584;let a=0,b=r;for(let i=0;i<16;i++){const m=(a+b)/2;Math.PI*m*m*(r-m/3)<v?a=m:b=m}return Math.max(.09,a)}
 top(){return this.inner.localToWorld(V(0,this.h()+.12,0))}
 move(at){this.g.userData.hp=V(...at);if(E.held!==this.g)this.g.position.set(...at)}
 step(dt,min){this.m.step(dt,min);const s=this.m.look(),h=this.h(),r=.71;
  if(Math.abs(h-this.vh)>.012||!h!==!this.vh){this.vh=h;this.liq.geometry.dispose();if(h){const p=[],c=Math.min(h,r),am=Math.acos(1-c/r);for(let i=0;i<=10;i++){const a=am*i/10;p.push([r*Math.sin(a),.09+r-r*Math.cos(a)])}const w=p[p.length-1][0];if(h>r)p.push([r,.09+h]);const y=p[p.length-1][1];p.push([w*.93,y-.07],[w*.6,y-.1],[0,y-.11]);this.liq.geometry=new THREE.LatheGeometry(p.map(V2),40)}else this.liq.geometry=new THREE.BufferGeometry();this.lm.userData.u.top.value=h}
  this.liq.visible=h>0;this.lm.setState(C3(s.a),C3(s.b),s.p,s.ka,s.kb,s.d);this.lm.userData.u.tm.value=E.time;
  const mi=Math.max(this.m.mirror,this.m.black*.9),mv=mi>.03&&h>0;this.mir.visible=mv;if(mv){const b=this.m.black>.1;u_(this.mm,b?COLOR.silverBlack:COLOR.mirror,b?.8:.09,b?.1:1);this.mu.mi.value=mi;const t=h+.35;this.mu.mt.value=t;if(Math.abs(this.mh-h)>.05){this.mh=h;this.mir.geometry.dispose();this.mir.geometry=new THREE.LatheGeometry([...arc_(.8,0,.735),[.735,Math.max(1,t)]].map(V2),48)}}
  const n=Math.round(130*this.m.fizz);this.bub.count=n;if(n){const o=new THREE.Object3D();for(let i=0;i<n;i++){const b=this.bs[i];b.y+=dt*(.35+b.s*.5);if(b.y>1){b.y=0;b.a=rnd(6.3)}const foam=i%3===0,q=foam?Math.sin(b.y*3.14):1;o.position.set(Math.cos(b.a+Math.sin(E.time*4+i)*.08)*b.r,foam?h+.04+(i%7)*.045:.25+b.y*Math.max(.1,h-.2),Math.sin(b.a)*b.r);o.scale.setScalar(b.s*(foam?1.5*q:.5+b.y*.7));o.updateMatrix();this.bub.setMatrixAt(i,o.matrix)}this.bub.instanceMatrix.needsUpdate=true}
  // tip the tube when it is held over something to pour into
  const u=this.g.userData,want=E.held===this.g&&this.tip?1:0;this.pourA=lerp(this.pourA,want,.18);this.inner.position.y=-TH*this.pourA;this.inner.rotation.z=E.held===this.g?0:lerp(this.inner.rotation.z,this.rock||0,.3);u.rot=[0,0,this.rock||(-1.95*this.pourA)]}
}
const u_=(m,c,r,k)=>{m.color.set(c);m.roughness=r;m.metalness=k};
