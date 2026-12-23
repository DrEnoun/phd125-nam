/* Functional group practical: test tube tests for carboxylic acids and unsaturated hydrocarbons. One tube for each remaining sample. */
const TV={bench:{pos:[.5,15.5,29],look:[.5,4.2,0],w:27},bung:{pos:[0,11,20],look:[0,4,-3],w:18,m:{pos:[0,20,17],look:[0,3.6,-.6],w:18.5,tight:1}},tubes:{pos:[0,7.4,15.5],look:[0,3.6,-3.6],w:17},waste:{pos:[7,21,32],look:[7,4.5,.5],w:30}};
const tubeSet=L=>{const S=L.S;L.addSamples();L.addRack(S.map(l=>({id:'t'+l,name:'Tube '+l,label:l,band:'#ffd23c',tool:'Tube '+l})),-3.6,2.8);L.addDroppers(11.4,1,12.3,6.4);L.addGoggles(-12.5,4.2);L.addWaste(17.8,-1,-20,0);return S.map(l=>['t'+l,l])};

Labs.acid=()=>{const L=P2Bench(Bench({id:'acid',title:'Test for carboxylic acids',start:TV.bench}),'acid'),IDS=L.S.map(l=>'t'+l);
 L.build=()=>{const pr=tubeSet(L);L.addReagent('bic',-11.5,-3);L.ready();
  L.bungs={};IDS.forEach((id,i)=>{const b=P.bung();b.position.set((i-(IDS.length-1)/2)*2.8,0,.8);L.bungs[id]=E.thing(L,b,'bung:'+id,'Bung',{act:true,first:true,at:b.position.clone()})});
  const setB=(id,on)=>{const t=L.tubes[id],b=L.bungs[id];t.bung=on;if(on){t.g.add(b);b.position.set(0,TH-.35,0)}else{L.root.add(b);b.position.copy(b.userData.at)}Snd.click();if(on)t.wasBung=true};
  L.pickX=id=>{if(id.startsWith('bung:')){const k=id.slice(5),t=L.tubes[k];if(!t.bung&&t.m.fizz>.15){L.popped=true;UI.toast('Pop! The gas pushes the bung out. Never close a tube that is making gas.','bad');return}if(!t.bung&&!t.m.vol()){UI.toast('Add the sample first.','');return}setB(k,!t.bung);UI.check()}};
  // a tap on the tube itself also puts the bung on or takes it off
  L.before=o=>{const k=o.userData.pick,t=L.tubes[k];if(!t||UI.i<2||UI.i>3||(UI.i===2)===!!t.bung||(UI.i===3&&!t.bung))return false;L.pick('bung:'+k);return true};
  L.steps=[L.stepGoggles(),
   L.stepSample(pr,1.8,'Add 2 cm³ of each sample to its labeled tube','Take a dropper and dip it in a sample beaker. Move over the tube with the same letter. <b>Press and hold</b> to let it run, and stop at 2.0 cm³. Put the used dropper in the <b>used droppers</b> beaker and take a clean one before the next sample.',{view:TV.bench,why:'One press gives one drop. Press and hold gives a steady flow.'}),
   {t:'Place a bung on top of each tube',how:'Tap each bung in front of the rack.',why:'The bung is like a lid on a pot. It keeps the smell and the vapor inside.',view:TV.bung,ui:()=>E.putBack(),at:()=>{const k=IDS.find(k=>!L.tubes[k].wasBung);return k?L.A(L.bungs[k],'Tap',1.6)():null},done:()=>IDS.every(k=>L.tubes[k].wasBung)},
   {t:'Remove the bung and add 3–4 drops of sodium hydrogen carbonate',how:'Tap a bung to take it off. Pick up the sodium hydrogen carbonate. Press for each drop, and watch the tube. Repeat for each sample.',view:TV.bench,
    at:()=>{const n=IDS.find(k=>L.amount(k,'bic')<3*DROP-1e-6);if(!n)return null;return L.tubes[n].bung?L.over(n,'Take off')():L.hand('bic')?L.over(n)():L.A(L.reag.bic,'Pick up',7.4)()},done:()=>IDS.every(k=>L.amount(k,'bic')>=3*DROP-1e-6)&&!E.press},
   L.stepRecord(()=>L.S.map(l=>[l,()=>L.tubes['t'+l].m]),{how:'Look at each tube.',view:TV.tubes,pre:()=>IDS.forEach(k=>L.bungs[k].visible=false)}),L.stepRemove(TV.tubes),L.stepWaste(IDS,{view:TV.waste})]};
 // keep the gas going while the student is still looking
 L.pre=()=>{for(const k of IDS){L.bungs[k].userData.off=UI.i<2;const m=L.tubes[k].m;if(m.fizzed&&!L.recorded)m.spent=false,m.gas=Math.min(m.gas,8)}};
 L.report=()=>{L.tally();return[L.rows.goggles(),L.rows.amount('Volume of sample','sample',IDS,1.7,2.3,'cm³','2 cm³'),L.rows.clean(),L.rows.amount('Drops of sodium hydrogen carbonate','bic',IDS,3,4,'drops'),[!L.popped,'No bung on a tube that makes gas'],L.rows.waste()]};
 return L};

Labs.alkene=()=>{const L=P2Bench(Bench({id:'alkene',title:'Test for unsaturated hydrocarbons',start:TV.bench}),'alkene'),IDS=L.S.map(l=>'t'+l);
 L.build=()=>{const pr=tubeSet(L);L.dripSample=true;L.addReagent('brw',-11.5,-3);L.ready();
  L.steps=[L.stepGoggles(),
   L.stepSample(pr,3*DROP,'Add a few drops of each sample to its labeled tube','Take a dropper and dip it in a sample beaker. Move over the tube with the same letter. Press for each drop, 3 to 5 drops. Put the used dropper in the <b>used droppers</b> beaker and take a clean one before the next sample.',{view:TV.bench}),
   L.stepReagent('brw',IDS,.9,'Add 1 cm³ of bromine water to each tube','Pick up the bromine water. Move over a tube. <b>Press and hold</b>, and stop at 1.0 cm³.',{view:TV.bench,why:'Bromine water is corrosive. In the real lab, avoid breathing the vapor.'}),
   {t:'Shake each tube vigorously from side to side',how:'Tap a tube to pick it up. Move it quickly left and right until you count 4 shakes, or tap <b>Shake the tube</b> on the picture. Then put it back and take the next one.',why:'The sample and the water do not mix by themselves, like oil on soup. Shaking lets them meet.',view:TV.bung,ui:()=>E.putBack(),shake:{t:'Shake the tube',when:()=>E.held&&L.tubes[E.held.userData.pick],f:()=>{const t=E.held&&L.tubes[E.held.userData.pick];if(t)L.rockTube(t,4)}},
    at:()=>{const k=IDS.find(k=>L.tubes[k].m.shook<4);return k?(E.held===L.tubes[k].g?null:L.A(L.tubes[k].g,'Shake',10)()):null},done:()=>IDS.every(k=>L.tubes[k].m.shook>=4)&&!E.held},
   L.stepRecord(()=>L.S.map(l=>[l,()=>L.tubes['t'+l].m]),{how:'Wait a few seconds, then compare the tubes.',view:TV.tubes}),L.stepRemove(TV.tubes),L.stepWaste(IDS,{view:TV.waste})]};
 L.report=()=>{L.tally();return[L.rows.goggles(),L.rows.amount('Drops of sample','sample',IDS,3,5,'drops','a few drops'),L.rows.clean(),L.rows.amount('Volume of bromine water','brw',IDS,.8,1.2,'cm³','1 cm³'),L.rows.waste()]};
 return L};
