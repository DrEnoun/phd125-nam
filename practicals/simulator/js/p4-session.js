/* TLC practical: what is in the unknown tablet of this student, and the results. Students never see the tablet's content. */
const DRUG={ // rf: with the developing solvent on silica. uv: how dark the spot is under UV light. io: how brown it is with iodine
 aspirin:{n:'Aspirin',uv:1,io:.45},ibuprofen:{n:'Ibuprofen',uv:.5,io:1},caffeine:{n:'Caffeine',uv:1,io:.9},acetaminophen:{n:'Acetaminophen',uv:1,io:.9},naproxen:{n:'Naproxen',uv:1,io:.6}};
for(const k in DRUG)DRUG[k].rf=SETUP.tlc.rf[k];
const P4={
 load(){const s=store.get('p4',null),ok=s?.tab?.length&&SETUP.tlc.tablets.some(t=>t.join()===s.tab.join());P4.s=ok?s:null;if(!ok)P4.reset();return P4.s},
 reset(){P4.s={tab:pick(SETUP.tlc.tablets),ans:[],why:''};P4.save()},save(){store.set('p4',P4.s)}};
BOOKS.push(P4);
