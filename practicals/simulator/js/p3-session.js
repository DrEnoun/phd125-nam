/* Enzyme practical: the notebook. It keeps the color of each tube for the two result tables. */
const COLORS3=[['Blue','#2583d8'],['Green','#5aa04a'],['Yellow','#d8b52c'],['Orange','#dd7a24'],['Brick red','#b23a22']];
const E3={ // the two experiments. r: what stands in each row of the table
 enztemp:{t:'Effect of temperature on the activity of amylase',h:'Temperature',r:['Low (ice bath)','37 °C','70 °C'],best:1,q:'At which temperature does amylase work best?'},
 enzph:{t:'Effect of pH on the activity of amylase',h:'pH',r:['Acidic','Neutral','Alkaline'],best:1,q:'At which pH does amylase work best?'}};
const P3={
 load(){P3.s=store.get('p3',null)||{rec:{},best:{},why:'',bad:{sink:0,gog:0}};return P3.s},save(){store.set('p3',P3.s)},
 reset(){store.set('p3',null);forget(['enztemp','enzph','enzres']);P3.load()},
 see:m=>m.red<.1?0:m.red<.4?1:m.red<.64?2:m.red<.88?3:4,
 table(k){const e=E3[k],q=P3.s.rec[k]||[];return`<h3>${e.t}</h3><table><thead><tr><th>${e.h}</th><th>Color</th></tr></thead>${e.r.map((n,i)=>`<tr><td>${n}</td><td>${q[i]?`<span class="dot" style="background:${COLORS3[q[i].o][1]}"></span>${COLORS3[q[i].o][0]}`:'–'}</td></tr>`).join('')}</table>`}};
BOOKS.push(P3);
/* color buttons for one tube */
const colorRows=(names,done)=>{const a={},b=document.createElement('div'),draw=()=>{b.innerHTML=names.map((n,i)=>`<h3>${n}</h3><div class="colors">${COLORS3.map(([t,c],k)=>`<button data-l="${i}" data-i="${k}" aria-pressed="${a[i]===k}"><span class="dot" style="background:${c}"></span>${t}</button>`).join('')}</div>`).join('')};draw();
 b.onclick=v=>{const q=v.target.closest('button');if(!q)return;a[q.dataset.l]=+q.dataset.i;Snd.click();draw()};
 return{el:b,save:()=>{const miss=names.filter((_,i)=>a[i]===undefined);if(miss.length){UI.toast('Still missing: '+miss.join(', '),'');return}done(names.map((_,i)=>a[i]))}}};
