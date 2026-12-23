/* Enzyme practical: amylase cuts starch into maltose, and Benedict's reagent shows the maltose. 1 second = 1 minute in the baths. */
const EnzLab=c=>()=>{
 // rack in front, water baths behind it, bottles on the left, boiling water on the right
 const ZR=6,ZB=-3.6,XH=13,up=(x,q,z,y,w,h)=>({pos:[x,y+15,z+17],look:[x,y,z],w:q,m:{pos:[x,y+15,z+16],look:[x,y+.4,z],w,h,tight:1}}),
  bottles=c.extra?up(-5.7,26,2.6,3,25,22):up(-5.7,25,4,3,25),baths=c.extra?up(0,22,1.6,4.6,15,22):up(0,30,1.4,4.6,27,22),boil=up(6.6,27,4,4.6,23.5,22),near={pos:[13,17,24],look:[13,7.6,4.6],w:12,m:{pos:[13,21,21],look:[13,7.8,4.6],w:13,tight:1}},close={pos:[0,10,22],look:[0,4.6,ZR],w:11},binV=up(8.2,32,3,4,30.5,20);
 const L=Bench({id:c.id,title:c.title,start:bottles,unit:'mL',course:SETUP.enzyme.course,unitTitle:SETUP.enzyme.title,tag:c.tag,next:c.next}),IDS=['t1','t2','t3'],e3=E3[c.id];P3.load();
 L.build=()=>{L.min=0;L.bmin=0;L.recorded=false;L.canDiscard=()=>L.recorded;const f=c.extra?7.4:ZR;
  L.addReagent('amy',-15.2,f);L.addReagent('starch',-11.5,f);L.addReagent('bene',-7.8,f);
  c.extra?.forEach((k,i)=>L.addReagent(k,-15.2+3.7*i,.2));
  L.addRack(IDS.map((id,i)=>({id,name:'Tube '+(i+1),label:String(i+1),tool:'Tube '+(i+1)})),ZR,2.9,0);homes(L);
  L.spots={};const bath=(id,x,z,y,r,h,at,o)=>{o.position.set(x,0,z);L.root.add(o);L.spots[id]={at,o};E.zone(L,id,new THREE.BoxGeometry(r*2,h,r*1.8),[x,h/2,z],{center:V(x,y,z),for:IDS})};
  const sign=(b,t)=>b.add(box(4.2,1.9,.2,mat('#f7f6f2',.6),0,7.1,-2.55,.04),tag(t,3.9,1.6,0,7.15,-2.43,'#f7f6f2','#b3261e',.72));
  if(c.extra){const b=P.wbath(9.4);b.userData.lcd('37.0 °C');sign(b,'37 °C');bath('w37',0,ZB,9.2,4.6,9,IDS.map((_,i)=>[(i-1)*2.7,2.1,ZB]),b)}
  else{bath('ice',-9,ZB,9,3.6,9,IDS.map(()=>[-9,1.2,ZB]),P.ice());const b=P.wbath();b.userData.lcd('37.0 °C');sign(b,'37 °C');bath('w37',0,ZB,9.2,3.4,9,IDS.map(()=>[0,2.1,ZB]),b);const q=P.wbath();q.userData.lcd('70.0 °C');sign(q,'70 °C');bath('w70',9,ZB,9.2,3.4,9,IDS.map(()=>[9,2.1,ZB]),q)}
  const hp=P.hotplate();hp.position.set(XH,0,5);hp.userData.lcd('100 °C',true);L.root.add(hp);const bk=P.beaker(3.2,7);bk.userData.set(.85);bk.position.y=0;const g=new THREE.Group();g.add(bk);bath('boil',XH,5,11.4,3.6,12,IDS.map((_,i)=>[XH+Math.cos(i*2.09+.5)*1.7,2.95,5+Math.sin(i*2.09+.5)*1.7]),g);g.position.y=2.7;
  L.bub=[...Array(26)].map((_,i)=>{const m=mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:'#eef8fb',transparent:true,opacity:.5,depthWrite:false}),0,0,0,false);m.userData={a:i*2.4,r:.4+(i*7%11)/11*2.2,o:i/26};L.root.add(m);return m});
  L.steam=[...Array(7)].map((_,i)=>{const m=mesh(new THREE.SphereGeometry(.5,10,8),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false}),XH,10,5,false);m.userData.o=i/7;L.root.add(m);return m});
  L.addGoggles(-8,12.4);L.addWaste(20.8,5,-24,3);L.ready();
  const T=IDS.map(k=>L.tubes[k]),want=c.baths,num=t=>T.indexOf(t),stepOf=k=>L.steps.findIndex(s=>s.key===k),boiling=()=>UI.i>=stepOf('boil');
  L.useTube=(t,z,v,press,dt,was)=>{if(!L.spots[z])return false;if(!press||was)return true;
   if(UI.i<stepOf('bath')){UI.toast('Not yet. Finish the tubes first.','');return true}
   const w=boiling()?'boil':want[num(t)];if(boiling()&&L.bmin>=5||!boiling()&&UI.i>stepOf('wait')){UI.toast(z==='boil'&&!boiling()?"Add Benedict's reagent first.":'This part is done. Put the tube in the rack.','');return true}
   if(z!==w){if(z==='boil')UI.toast("The boiling water bath is for Benedict's test later.",'');else{L.mixup=(L.mixup||0)+1;UI.toast(`Check the number on the tube. ${t.name} goes ${w==='ice'?'on ice':w==='boil'?'in the boiling water bath':`in the ${w.slice(1)} °C water bath`}.`,'bad')}return true}
   putTube(L,t,L.spots[z].at[num(t)],z);return true};
  // with a tube in the hand, a tap on a tube that stands in a bath means: put mine there too
  L.before=o=>{const h=E.held&&L.tubes[E.held.userData.pick],t=L.tubes[o.userData.pick];if(!h||!t?.where)return false;L.useTube(h,t.where,null,true,0,false);return true};
  const og=L.onGive;L.onGive=(v,src,q)=>{og(v,src,q);if(c.extra?.includes(src.key)&&c.extra[num(v)]!==src.key&&!v.wrongX){v.wrongX=1;L.mixup=(L.mixup||0)+1;UI.toast(`${v.name} is for the ${REAGENT[c.extra[num(v)]].n.toLowerCase()}. Restart this step and add the right one.`,'bad')}};
  const pickT=t=>L.A(t.g,'Pick up',10)(),mv=(pred,z)=>()=>{const h=E.held&&L.tubes[E.held.userData.pick];if(h){const s=z(h);return{p:typeof s==='string'?V(...L.spots[s].at[num(h)]).setY(L.zones.find(q=>q.id===s).center.y+1):s,t:'Put it here'}}const t=T.find(pred);return t?pickT(t):null},home=h=>h.home.clone().add(V(0,10,0));
  const mixT=()=>T.find(t=>t.m.shook<3),two=`Move over a tube. <b>Press and hold</b>, and stop at 2.0 mL. Do this for all three tubes.`;
  L.steps=[L.stepGoggles(),
   L.stepReagent('amy',IDS,1.8,'Add 2 mL of amylase solution to test tubes 1, 2 and 3','Pick up the amylase solution. '+two,{view:bottles,why:'Amylase is an enzyme. It works like a pair of scissors that cuts only one kind of paper, the starch.'}),
   L.stepReagent('starch',IDS,1.8,'Add 2 mL of 2% starch solution to each tube','Pick up the starch solution. '+two,{view:bottles,why:'Starch is a long chain of sugar units. Amylase cuts the chain into small pieces, called maltose.'}),
   {t:'Mix each tube well',how:'Tap <b>Mix the next tube</b> on the picture until all three tubes are mixed. You can also pick up a tube and move it quickly left and right.',view:bottles,ui:()=>E.putBack(),shake:{t:'Mix the next tube',f:()=>{const t=E.held&&L.tubes[E.held.userData.pick]||mixT();if(t&&!T.some(q=>q.rocking))L.rockTube(t,3)}},at:()=>null,done:()=>!mixT()&&!T.some(t=>t.rocking)},
   ...(c.extra?[{key:'extra',t:'Add 2 mL of a different solution to each tube',how:'<b>Tube 1:</b> acidic solution. <b>Tube 2:</b> neutral solution. <b>Tube 3:</b> alkaline solution. Pick up the bottle, move over its tube, then press and hold. Stop at 2.0 mL.',view:bottles,why:'Each enzyme has a pH that it likes best, like a fish that lives well only in the right water.',at:()=>{const i=T.findIndex((t,i)=>t.m.amt(c.extra[i])<1.8);if(i<0)return null;return L.hand(c.extra[i])?L.over(IDS[i])():L.A(L.reag[c.extra[i]],'Pick up',7.4)()},done:()=>T.every((t,i)=>t.m.amt(c.extra[i])>=1.8)&&!E.press}]:[]),
   {key:'bath',t:c.bathT,how:c.bathHow,why:c.bathWhy,view:baths,ui:()=>E.putBack(),at:mv(t=>!t.where,t=>want[num(t)]),done:()=>T.every((t,i)=>t.where===want[i])},
   {key:'wait',t:`Leave the tubes for ${c.min} minutes`,how:'1 second here is 1 minute in the lab.',why:'All tubes get the same time. Then the comparison is fair, like runners who start and stop together.',view:baths,at:mv(t=>!t.where,t=>want[num(t)]),done:()=>L.min>=c.min},
   {key:'out',t:'Move each tube to room temperature',how:'Pick up a tube. Then tap the <b>rack</b>, or tap <b>Put back in the rack</b>. Do this for all three tubes.',view:baths,at:mv(t=>t.where,home),done:()=>T.every(t=>!t.where)&&!E.held},
   L.stepReagent('bene',IDS,1.8,"Add 2 mL of Benedict's reagent to each tube","Pick up the Benedict's reagent. "+two,{view:bottles,why:"Benedict's reagent finds maltose. More maltose changes the blue color more."}),
   {key:'boil',t:'Put the tubes in the boiling water bath',how:'Pick up a tube, move over the boiling water and press. Do this for all three tubes.',why:'The color changes only when the tubes are hot. The boiling water also stops the enzyme.',view:boil,ui:()=>E.putBack(),at:mv(t=>!t.where,()=>'boil'),done:()=>T.every(t=>t.where==='boil')},
   {key:'bwait',t:'Heat the tubes for 5 minutes',how:'1 second here is 1 minute in the lab. Watch the colors.',view:near,at:mv(t=>!t.where,()=>'boil'),done:()=>L.bmin>=5},
   {key:'cool',t:'Place the tubes in the test tube rack',how:'The tubes are hot, so you use tongs in the real lab. Pick up each tube and tap the <b>rack</b>.',view:boil,at:mv(t=>t.where,home),done:()=>T.every(t=>!t.where)&&!E.held},
   {t:'Observe and record the colors',how:'Wait a few seconds until the color change is complete. Then choose the color that you see in each tube.',view:close,shake:{t:'Write my results ↓',small:1,f:()=>$('#ctl').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})},
    ui:e=>{E.putBack();for(const h of['amt','shake','time'])UI.hud(h,null);const r=colorRows(e3.r.map((n,i)=>`Tube ${i+1}: ${n}`),a=>{P3.s.rec[c.id]=a.map((o,i)=>({o,a:P3.see(T[i].m)}));P3.save();L.recorded=true;UI.check()});e.append(r.el);UI.btn(e,'Save in my results table',r.save)},done:()=>L.recorded},
   L.stepWaste(IDS,{view:binV,why:'Discard all waste in the waste bottle provided.'})];
  const by=k=>L.steps[stepOf(k)];
  L.minutes=(t,dt)=>{t.m.T=!t.where?lerp(t.m.T,25,1-Math.exp(-dt*2)):lerp(t.m.T,{ice:2,w37:37,w70:70,boil:100}[t.where],1-Math.exp(-dt*3));
   if(UI.step===by('wait')&&T.every(q=>q.where)){if(t===T[0]){L.dm=Math.min(dt,c.min-L.min);L.min+=L.dm;UI.hud('time',`Time <b>${Math.floor(L.min+.001)} min</b>`)}return Math.abs(t.m.T-{ice:2,w37:37,w70:70}[t.where])<4?L.dm||0:0}
   if(UI.step===by('bwait')&&T.every(q=>q.where)){if(t===T[0]){L.bmin=Math.min(5,L.bmin+dt);UI.hud('time',`Boiling water <b>${Math.floor(L.bmin+.001)} min</b>`)}}return 0};
  const off=(id,v)=>L.zones.find(z=>z.id===id).off=v;
  L.pre=()=>{const i=UI.i??0;for(const k in L.spots){off(k,k==='boil'?i>stepOf('bwait'):i>stepOf('wait'));if(k!=='boil')L.spots[k].o.visible=i<=stepOf('cool')}
   for(const b of L.bub){const u=b.userData,o=(E.time*1.1+u.o)%1;b.position.set(XH+Math.cos(u.a+E.time*.3)*u.r,3.1+o*4.9,5+Math.sin(u.a+E.time*.3)*u.r);b.scale.setScalar(.6+o)}
   for(const s of L.steam){const o=(E.time*.25+s.userData.o)%1;s.position.set(XH+Math.sin(E.time+s.userData.o*20)*.8,9.4+o*5,5);s.scale.setScalar(.6+o*1.7);s.material.opacity=.12*(1-o)}}};
 L.report=()=>{const s=P3.s,T=IDS.map(k=>L.tubes[k]),r=s.rec[c.id]||[];s.bad.sink+=L.flags.sink?1:0;s.bad.gog+=L.noGog?1:0;P3.save();
  return[L.rows.goggles(),L.rows.amount('Volume of amylase solution','amy',IDS,1.7,2.3,'mL','2 mL'),L.rows.amount('Volume of starch solution','starch',IDS,1.7,2.3,'mL','2 mL'),...(c.extra?[[c.extra.every((k,i)=>{const v=T[i].got?.[k]||0;return v>=1.7&&v<=2.3&&!T[i].wrongX}),'2 mL of the right solution in each tube',c.extra.map((k,i)=>`Tube ${i+1}: ${(T[i].got?.[k]||0).toFixed(1)} mL`).join(', ')+'.']]:[]),
   [!L.mixup,'Each tube in the right place',L.mixup?`${L.mixup} time(s) the tube number did not match.`:''],L.rows.amount("Volume of Benedict's reagent",'bene',IDS,1.7,2.3,'mL','2 mL'),[r.every(q=>Math.abs(q.o-q.a)<2),'The colors match what was in the tubes',r.every(q=>Math.abs(q.o-q.a)<2)?'':'Look again: tube '+r.map((q,i)=>Math.abs(q.o-q.a)<2?0:i+1).filter(Boolean).join(', ')+'.'],L.rows.waste()]};
 return L};
Labs.enztemp=EnzLab({id:'enztemp',title:'Effect of temperature',tag:'Part 1 of 2',next:'enzph',min:20,baths:['ice','w37','w70'],
 bathT:'Immediately put each tube at its temperature',bathHow:'<b>Tube 1:</b> on ice. <b>Tube 2:</b> in the 37 °C water bath. <b>Tube 3:</b> in the 70 °C water bath. Pick up a tube, move over its bath and press.',bathWhy:'37 °C is the temperature of your body. Do this quickly, because the enzyme starts to work as soon as it meets the starch.'});
Labs.enzph=EnzLab({id:'enzph',title:'Effect of pH',tag:'Part 2 of 2',next:'enzres',min:10,extra:['hcl','buf','alk'],baths:['w37','w37','w37'],
 bathT:'Put all the tubes in the 37 °C water bath',bathHow:'Pick up a tube, move over the water bath and press. Do this for all three tubes.',bathWhy:'All tubes get the same temperature. So only the pH is different.'});
/* the two result tables, and what they show */
Labs.enzres=()=>{const start={pos:[0,12,25],look:[0,4,0],w:20},L=Bench({id:'enzres',title:'Results and conclusion',start,course:SETUP.enzyme.course,unitTitle:SETUP.enzyme.title,again:'Change my answers'});P3.load();
 L.build=()=>{L.addRack(['1','2','3'].map(n=>({id:'t'+n,name:'Tube '+n,label:n})),1.5,2.9,0);['amy','starch','bene'].forEach((k,i)=>{const b=P.bottle(REAGENT[k].b,REAGENT[k].c,REAGENT[k]);b.position.set((i-1)*4.4,0,-4.4);L.root.add(b)});L.picks=[];
  const q=P3.s.rec.enztemp;Object.values(L.tubes).forEach((t,i)=>{if(q?.[i]){Object.assign(t.m.a,{amy:2,starch:2,bene:2});t.m.red=COLOR.benedict[[0,2,3,4,5][q[i].o]][0]}});
  const box=document.createElement('div'),draw=()=>{const s=P3.s;box.innerHTML=Object.keys(E3).map(k=>`${P3.table(k)}<label for="b${k}">${E3[k].q}</label><select id="b${k}" data-k="${k}"><option value="">Choose</option>${E3[k].r.map((n,i)=>`<option value="${i}" ${s.best[k]===i?'selected':''}>${n}</option>`).join('')}</select>`).join('')+`<label for="why3">Explain your results. What happens to the enzyme when it is too cold, too hot, or at the wrong pH?</label><textarea id="why3" rows="4"></textarea>`;box.querySelector('#why3').value=s.why;
   UI.btn(box,'Submit my answers',()=>{const m=Object.keys(E3).filter(k=>!s.rec[k]);if(m.length){UI.toast('Do this part first: '+E3[m[0]].t.toLowerCase()+'.','');return}if(Object.keys(E3).some(k=>s.best[k]==null)){UI.toast('Please answer both questions first.','');return}L.sent=true;UI.check()});
   const b=UI.btn(box,'Start again with empty tables',()=>{if(!L.sure){L.sure=1;b.textContent='Tap again to erase all results';return}P3.reset();App.open('enzres')})};
  box.onchange=e=>{const k=e.target.dataset.k;if(k){P3.s.best[k]=e.target.value===''?null:+e.target.value;P3.save()}};box.oninput=e=>{if(e.target.id==='why3'){P3.s.why=e.target.value;P3.save()}};
  L.steps=[{t:'Use your results to decide',how:'Compare the colors in your two tables.',view:start,ui:e=>{e.append(box);draw()},done:()=>L.sent}]};
 L.report=()=>{const s=P3.s,ok=k=>s.rec[k].every(q=>Math.abs(q.o-q.a)<2);return[...Object.keys(E3).map(k=>[s.best[k]===E3[k].best,`${E3[k].q} ${E3[k].r[s.best[k]]}`,s.best[k]===E3[k].best?'':'Look at your table again. Which tube changed color the most?']),...Object.keys(E3).map(k=>[ok(k),`${E3[k].h} table matches the tubes`,ok(k)?'':'Repeat this part and look at the colors again.']),[s.why.trim().length>15,'Explained the results'],[!s.bad.sink,'All waste in the waste bottle']]};
 L.extra=()=>'\n\nResults\n'+Object.keys(E3).map(k=>`${E3[k].t}\n`+E3[k].r.map((n,i)=>`- ${n}: ${COLORS3[P3.s.rec[k]?.[i]?.o]?.[0]||'not done'}`).join('\n')).join('\n')+(P3.s.why?`\n\nExplanation: ${P3.s.why}`:'');
 return L};
