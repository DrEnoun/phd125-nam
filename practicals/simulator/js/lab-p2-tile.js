/* Functional group practical: the two spotting tile tests. Alcohols (dichromate) and carbonyl groups (Brady's reagent). */
const TileLab=cfg=>()=>{const bench={pos:[.8,15.5,25],look:[.8,2.4,1],w:27,m:{pos:[.6,23.5,17],look:[.6,1.4,2],w:27.5,tight:1}},close={pos:[0,11,11],look:[0,1.2,-2.4],w:13},L=P2Bench(Bench({id:cfg.id,title:cfg.title,start:bench}),cfg.id);
 L.build=()=>{const S=L.S,W=S.map((_,i)=>'w'+i);L.addReagent(cfg.reagent,-10.5,-2.5);L.addSamples();L.addTile(S,-1.4);L.addDroppers(10.8,.2,12,5.7);L.addGoggles(-12.5,4);L.addWaste(17.5,-1,-20,0);L.ready();
  L.steps=[L.stepGoggles(),
   L.stepReagent(cfg.reagent,W,3*DROP,`Add 3–4 drops of ${cfg.rn} to a well for each sample`,`Tap the ${REAGENT[cfg.reagent].n.toLowerCase()} bottle to pick it up. Move over a well. Press one time for one drop.`,{why:cfg.why1,view:bench}),
   L.stepSample(S.map((l,i)=>['w'+i,l]),cfg.drops[0]*DROP,`Add ${cfg.dt} of the sample to the same well`,`Take a clean dropper. Dip it in a sample beaker. Move over the well with the same letter and press. Repeat for the remaining samples. Put the used dropper in the <b>used droppers</b> beaker and take a clean one before the next sample.`,{why:'A used dropper is like using the same spoon for curry and then for dessert. The dessert will taste of curry.',view:bench}),
   L.stepRecord(()=>S.map((l,i)=>[l,()=>L.wells['w'+i].m]),{how:'Give the wells a few seconds first. You can zoom and turn the view.',view:close}),
   L.stepRemove(close),
   L.stepWaste(['tile'],{view:{pos:[8,19,27],look:[8,3,1],w:28}})]};
 L.report=()=>{L.tally();const W=Object.keys(L.wells);return[L.rows.goggles(),L.rows.amount(`Drops of ${cfg.rn}`,cfg.reagent,W,3,4,'drops'),L.rows.amount('Drops of sample','sample',W,...cfg.drops,'drops'),L.rows.clean(),[!L.flags.flood,'No well was too full'],L.rows.waste()]};
 return L};
Labs.alcohol=TileLab({id:'alcohol',title:'Test for alcohols',reagent:'dich',rn:'acidified potassium dichromate',drops:[1,1],dt:'a drop',why1:'Take care to avoid skin contact. In the real lab, wipe any spill at once with a damp cloth or paper towel.'});
Labs.carbonyl=TileLab({id:'carbonyl',title:'Test for carbonyl groups',reagent:'brady',rn:"Brady's reagent",drops:[3,4],dt:'3–4 drops',why1:"Brady's reagent is also called 2,4-DNPH. It is flammable and corrosive, so take care to avoid skin contact."});
