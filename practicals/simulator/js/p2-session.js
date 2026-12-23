/* Practical 2 notebook: six unlabeled samples A to F, kept for all the tests until the student asks for a new set. */
const LET=[...'ABCDEF'].slice(0,SETUP.samples.length);
const T2={ // o: what the student can record. o[pos] is the positive result in the lab manual.
 alcohol:{t:'Alcohols',h:'Dichromate',o:['Orange turned green','Stayed orange'],see:m=>m.green>.45?0:1},
 aldehyde:{t:'Aldehydes',h:'Tollens',o:['Silver mirror','Weak or patchy mirror','No mirror','Black or brown solid'],see:m=>m.black>.3||m.dissolved<.9?3:m.mirror>=.75?0:m.mirror>.12?1:2},
 carbonyl:{t:'Carbonyl groups',h:'2,4-DNPH',o:['Orange precipitate','No precipitate'],see:m=>m.dn>.12?0:1},
 acid:{t:'Carboxylic acids',h:'NaHCO₃',o:['Bubbles','No bubbles'],see:m=>m.fizzed?0:1},
 halo:{t:'Haloalkanes',h:'AgNO₃',o:['Precipitate','No precipitate'],see:m=>m.agbr>.25?0:1},
 alkene:{t:'Unsaturated hydrocarbons',h:'Br₂ water',o:['Turned colorless','Stayed orange-brown'],see:m=>m.bromine<.35?0:1}};
for(const t in T2)if(!SETUP.tests.includes(t))delete T2[t];
const P2={
 load(){const s=store.get('p2',null);if(s?.key&&[...LET.map(l=>s.key[l])].sort().join()===[...SETUP.samples].sort().join()&&Object.keys(s.key).length===LET.length)P2.s=s;else P2.reset();return P2.s},
 reset(){const k=SETUP.mix?shuffle([...SETUP.samples]):SETUP.samples;P2.s={key:Object.fromEntries(LET.map((l,i)=>[l,k[i]])),rec:{},out:{},name:{},order:[],bad:{drop:0,sink:0,gog:0},why:''};forget([...SETUP.tests,'results']);P2.save()},
 save(){store.set('p2',P2.s)},
 /* the test to do before test k when the order is locked. A finished test stays open, so students can repeat it */
 wait(k){const d=P2.s.order,T=SETUP.tests,i=T.indexOf(k);return!SETUP.lock||i<0||d.includes(k)?null:T.slice(0,i).find(t=>!d.includes(t))||null},
 /* samples on the bench. For test k: a sample leaves only the tests after the one that removed it. The first test always has them all */
 left(k){const T=SETUP.tests,i=T2[k]?T.indexOf(k):-1;return LET.filter(l=>{const o=P2.s.out[l];return!o||i>=0&&(o===k||SETUP.lock&&(i===0||T.indexOf(o)>i))})},
 rec(t,l,o,a){(P2.s.rec[l]=P2.s.rec[l]||{})[t]={o,a};if(!P2.s.order.includes(t))P2.s.order.push(t);P2.save()},
 mark(l,t){const r=P2.s.rec[l]?.[t];return r?(r.o===0?'+':t==='aldehyde'&&r.o!==2?'?':'–'):''},
 table(){return`<table class="res"><thead><tr><th></th>${Object.values(T2).map(t=>`<th>${t.h}</th>`).join('')}</tr></thead>${LET.map(l=>`<tr><td><b>${l}</b></td>${Object.keys(T2).map(t=>`<td>${P2.mark(l,t)}</td>`).join('')}</tr>`).join('')}</table>`}
};
BOOKS.push(P2);
const BACK='<p class="note">Changed your mind later? Open <b>Results and answer</b> to bring a sample back.</p>';
/* bench parts that every Practical 2 test shares */
const P2Bench=(L,test)=>{L.test=test;L.S=P2.left(test);const undo=()=>{for(const l in P2.s.out)if(P2.s.out[l]===test)delete P2.s.out[l]};
 L.addSamples=(z=7,x0=0,w=3.1)=>L.S.forEach((l,i)=>L.addVial(l,x0+(i-(L.S.length-1)/2)*w,{z,kind:P2.s.key[l],label:l,say:'sample '+l,band:'#ffd23c'}));
 L.recorded=false;L.canDiscard=()=>L.recorded;
 /* record exactly what they see. Nobody tells them if it is right, as in the real lab */
 L.stepRecord=(items,o)=>({t:'Observe and record your results',how:o.how,view:o.view,shake:{t:'Write my results ↓',small:1,f:()=>$('#ctl').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})},ui:e=>{o.pre?.();E.putBack();for(const l in L.vials)L.vials[l].b.visible=false;for(const h of['amt','shake','drop'])UI.hud(h,null);const T=T2[test],a={},b=document.createElement('div');e.append(b);const list=items();
   const draw=()=>{b.innerHTML=list.map(([l])=>`<div class="recrow${T.o.length>2?' tall':''}"><b>${l}</b>${T.o.map((t,i)=>`<button data-l="${l}" data-i="${i}" aria-pressed="${a[l]===i}">${t}</button>`).join('')}</div>`).join('')};draw();
   b.onclick=v=>{const q=v.target.closest('button');if(!q)return;a[q.dataset.l]=+q.dataset.i;Snd.click();draw()};
   UI.btn(e,'Save in my results table',()=>{const miss=list.filter(([l])=>a[l]===undefined).map(q=>q[0]);if(miss.length){UI.toast('Still missing: sample '+miss.join(', '),'');return}list.forEach(([l,m])=>P2.rec(test,l,a[l],T.see(m())));L.pos=list.filter(([l])=>a[l]===0).map(q=>q[0]);L.recorded=true;UI.check()})},done:()=>L.recorded});
 L.stepRemove=view=>test===SETUP.away?L.stepAway(view):({t:'Remove a sample, if you can',how:'If <b>only one</b> sample gives a positive result, remove it from further testing.',view,shake:{t:'Choose below ↓',small:1,f:()=>$('#ctl').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})},ui:e=>{const w=document.createElement('div');w.className='opts two';w.innerHTML=[...L.S.map(l=>`<button data-l="${l}">Remove ${l}</button>`),'<button data-l="">Remove none</button>'].join('');e.append(w);w.onclick=v=>{const b=v.target.closest('button');if(!b)return;const l=b.dataset.l;undo();P2.save();if(l){P2.s.out[l]=test;P2.save();const q=L.vials[l];if(q)q.b.visible=false}L.removed=true;UI.check()};e.insertAdjacentHTML('beforeend',BACK)},done:()=>L.removed});
 /* after the first test: the positive sample is known, so it skips the other tests */
 L.stepAway=view=>({t:'Put the positive sample away',how:'A carboxylic acid gives bubbles here. It gives no positive result in the other tests, so you do not need to test it again.',why:'This saves samples and reagents. It is like a found puzzle piece. You put it in its place and stop trying it in other places.',view,shake:{t:'Choose below ↓',small:1,f:()=>$('#ctl').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})},ui:e=>{const p=L.pos||[],go=()=>{L.removed=true;UI.check()};
   if(!p.length){undo();P2.save();e.insertAdjacentHTML('beforeend','<p class="note">You recorded no bubbles. If this is a surprise, go back a step or restart the test.</p>');UI.btn(e,'Keep all samples',go);return}
   UI.btn(e,'Put sample '+p.join(' and ')+' away',()=>{undo();for(const l of p){P2.s.out[l]=test;const q=L.vials[l];if(q)q.b.visible=false}P2.save();go()});e.insertAdjacentHTML('beforeend',BACK)},done:()=>L.removed});
 L.tally=()=>{if(L.tallied)return;L.tallied=1;const b=P2.s.bad;b.drop+=L.dropsBad;b.sink+=L.flags.sink?1:0;b.gog+=L.noGog?1:0;P2.save()};
 return L};
