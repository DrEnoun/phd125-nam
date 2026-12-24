/* Home screen, routing and the main loop. To add a practical: write js/lab-*.js, load it in index.html, and add its cards here. */
const APP=SETUP.app;
const CARD={mol0:['Know your model kit','How many bonds each ball makes'],mol1:['Simple hydrocarbons','Methane, ethane, propane, butane'],mol2:['Unsaturated hydrocarbon','cis and trans 2-butene'],mol3:['Alkane and cycloalkane','Hexane, then the cyclohexane chair and boat'],
 alcohol:['Test for alcohols','Acidified potassium dichromate'],aldehyde:['Test for aldehydes',"Tollens' reagent"],carbonyl:['Test for carbonyl groups',"Brady's reagent"],acid:['Test for carboxylic acids','Sodium hydrogen carbonate'],halo:['Test for haloalkanes','Ethanol and silver nitrate'],alkene:['Test for unsaturated hydrocarbons','Bromine water'],results:['Results and answer','Your results table, and the functional group of each sample'],
 enztemp:['Effect of temperature','Ice bath, 37 °C and 70 °C'],enzph:['Effect of pH','Acidic, neutral and alkaline'],enzres:['Results and conclusion','Your two result tables'],
 tlc:['Find the painkillers in a tablet','Spot, run, look under UV light, calculate Rf']};
const UNIT={ // cards: [lab, small tag on the card]
 models:{n:SETUP.models.name,t:SETUP.models.title,p:SETUP.models.intro,cards:[0,1,2,3].map(i=>['mol'+i,`Part ${i+1} of 4`])},
 groups:{n:SETUP.name,t:SETUP.title,p:SETUP.intro,cards:[...SETUP.tests.map((k,i)=>[k,`Test ${i+1} of ${SETUP.tests.length}`]),['results','Final step']]},
 enzyme:{n:SETUP.enzyme.name,t:SETUP.enzyme.title,p:SETUP.enzyme.intro,cards:[['enztemp','Part 1 of 2'],['enzph','Part 2 of 2'],['enzres','Final step']]},
 tlc:{n:SETUP.tlc.name,t:SETUP.tlc.title,p:SETUP.tlc.intro,cards:[['tlc','One practical']]}};
const PRACTICALS=SETUP.practicals.filter(k=>UNIT[k]).map(k=>({id:k,...UNIT[k]}));
const App={
 home(k){P2.load();if(E.r)E.unload();$('#app').className='home';$('#home').hidden=false;document.title=APP;if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  const md=$('#mode'),dm=()=>{const on=store.get('pointers',SETUP.pointers);md.textContent=on?'Pointers: on. The lab shows you where to go':'Pointers: off. Like the real lab';md.setAttribute('aria-pressed',on)},gx=$('#gfx'),low=()=>E.low??store.get('light',false),gt=()=>gx.textContent=low()?'Picture: light, for slower phones':'Picture: best';
  dm();gt();gx.onclick=()=>{const v=!low();if(E.r)E.setLow(v,true);else{E.low=v;store.set('light',v)}gt()};md.onclick=()=>{store.set('pointers',!store.get('pointers',SETUP.pointers));dm()};
  App.list();Deck.open(k||App.at)},
 /* the list of all parts, with what is done */
 list(){const b=store.get('best',{});
  const st=(k)=>b[k]!=null?`<i>${/res/.test(k)?'Best answer score':'Done. Technique'} ${b[k]}%</i>`:P2.wait(k)?`<i>Opens after test ${SETUP.tests.indexOf(P2.wait(k))+1}</i>`:SETUP.lock&&T2[k]&&!P2.s.order.includes(k)?`<i>${P2.s.order.length?'Next test':'Start here'}</i>`:'';
  $('#cards').innerHTML=PRACTICALS.map(p=>`<h2 id="p-${p.id}">${p.t}</h2><p>${p.p}</p>`+p.cards.map(([k,g])=>`<button data-k="${k}"${P2.wait(k)?' class="wait"':''}><u>${g}</u><b>${CARD[k][0]}</b><span>${CARD[k][1]}</span>${st(k)}</button>`).join('')).join('')},
 /* start one practical again: its scores and its notebook */
 clear(id){forget(PRACTICALS.find(p=>p.id===id).cards.map(c=>c[0]));({models:P1,groups:P2,enzyme:P3,tlc:P4})[id].reset();App.list()},
 /* the part of a practical that comes next for this student, and how many are done */
 next(id){const b=store.get('best',{}),c=PRACTICALS.find(p=>p.id===id).cards.map(c=>c[0]),n=c.filter(k=>b[k]!=null).length;return{k:c.find(k=>b[k]==null&&!P2.wait(k))||c[0],n,of:c.length}},
 open(k){P2.load();App.at=PRACTICALS.find(p=>p.cards.some(c=>c[0]===k))?.id;const w=P2.wait(k);if(w)k=w;if(T2[k]&&!P2.left(k).length)k='results';
  if(!E.r){if(!window.THREE){App.stop('The 3D library did not load. Check your internet and reload the page.');return}try{E.init()}catch(e){console.error(e);E.r=null;App.stop('This device cannot show 3D. Please try another browser or a newer phone.');return}}
  Deck.close();$('#app').className='';$('#home').hidden=true;E.resize();const L=Labs[k]();E.load(L);UI.i=undefined;UI.open(L);E.resize();if(location.hash!=='#'+k)try{history.replaceState(null,'','#'+k)}catch{}document.title=L.title+' · '+APP;if(w)UI.toast('Do this test first. The next test opens after it.','');else if(store.get('tips',0)<3)setTimeout(()=>{if(E.lab!==L||$('#stage').classList.contains('moved'))return;store.set('tips',store.get('tips',0)+1);UI.toast(matchMedia('(pointer:coarse)').matches?'Swipe to turn the view. Use two fingers to move and zoom.':'Drag the picture to turn the view. Drag the bar below it to move sideways. Scroll to zoom.','')},900)},
 stop(t){let e=$('#load');if(!e){e=document.createElement('p');e.id='load';$('#app').append(e)}e.textContent=t;const b=document.createElement('button');b.className='go';b.textContent='Go back';b.onclick=()=>{e.remove();App.home()};e.append(b)}};
(async()=>{
 const fonts=Promise.race([Promise.all(['800 20px Nunito','600 14px Oswald','800 20px "DM Sans"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
 $('#cards').onclick=e=>{const b=e.target.closest('button');if(b)App.open(b.dataset.k)};
 Deck.init();
 const go=()=>{const k=location.hash.slice(1);if(UNIT[k]||!Labs[k]||!CARD[k])App.home(UNIT[k]?k:null);else App.open(k)};addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(UNIT[k])App.home(k);else if(Labs[k]&&E.lab?.id!==k)App.open(k)});
 if(CARD[location.hash.slice(1)]&&!UNIT[location.hash.slice(1)])await fonts;$('#load')?.remove();go();
 let last=performance.now(),n=0,slow=0,seen=0;const loop=t=>{requestAnimationFrame(loop);const raw=(t-last)/1000,dt=Math.min(.05,raw);last=t;if(E.pause||!E.lab)return;if(!E.low&&store.get('light',null)===null&&raw<.5&&++seen>40){slow=slow*.95+raw*.05;if(seen>90&&slow>.024&&!E.mid){E.mid=true;seen=40;slow=0;E.resize()}else if(seen>150&&slow>.036)E.setLow(true)}E.tick(dt);if(++n%8===0&&UI.lab)UI.check();E.draw()};requestAnimationFrame(loop)})();
