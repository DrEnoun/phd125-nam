/* Chemistry glassware and bench items, with the shapes of the 3D Practical 2 video. Each P.name() returns a THREE.Group with its base at y = 0. */
const TH=10,arc_=(r,y0,q=r,n=10)=>[...Array(n+1)].map((_,i)=>[q*Math.sin(i*Math.PI/2/n),y0+r-q*Math.cos(i*Math.PI/2/n)]);
const TUBE=[...arc_(.8,0),[.8,TH-.15],[.92,TH],[.9,TH+.05],[.8,TH+.03],[.72,TH-.14],[.72,TH-.5]];
const RED=()=>mat('#8c2b23',.5);
const pipe=(len,liq,wide)=>{const ro=wide?.4:.3,tl=2.6,R=z=>z>=tl?ro:lerp(.09,ro,(z/tl)**2*(3-2*z/tl)),p=[...Array(13)].map((_,i)=>[R(tl*i/12),tl*i/12]),l=mesh(new THREE.BufferGeometry(),liq,0,0,0,false);l.renderOrder=1;let last;
 const g=grp(l,lathe([...p,[ro,len]],glass(.05,'#f2f6f6',.7),0,0,0,32));g.children[1].renderOrder=3;g.userData.fill=v=>{const h=v>.02?clamp(v/3)*len*.52+.3:0;if(h===last)return;last=h;l.visible=h>0;if(!h)return;l.geometry.dispose();const q=[[0,.02]];for(let i=0;i<=12;i++)q.push([R(h*i/12)*.8,.02+h*i/12]);q.push([0,h]);l.geometry=new THREE.LatheGeometry(q.map(V2),28);liq.userData.u.top.value=h};return g};
const bulb=(b,k,m)=>lathe(soft([[.36*k,b],[.46*k,b],[.46*k,b+1],[.62*k,b+1.5],[.64*k,b+3.4],[.4*k,b+4.1],[0,b+4.2]],.35,4),m,0,0,0,32);
const flat=(c,d=.4,k=0)=>{const l=liquid('z');l.setState(C3(c),C3(c),0,k,k,d);return l};
const P={
 burner(){const g=grp(blob(2.1),lathe(soft([[0,0],[2.1,0],[2.1,.35],[1.2,.7],[.6,.9],[.6,1.8],[0,1.8]],.2),mat('#2b2c30',.4,.5)),cyl(.42,4.6,mat('#b8bcc0',.22,.95),0,4,0),cyl(.56,.7,mat('#a98a45',.3,.9),0,2.5,0));
  const f=new THREE.Group(),fm=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
  const fl=(r,h)=>new THREE.LatheGeometry([[0,0],[r*.7,.02],[r,h*.22],[r*.8,h*.5],[r*.35,h*.82],[0,h]].map(V2),24);
  f.add(mesh(fl(.5,4),fm('#3f78ff',.3),0,0,0,false),mesh(fl(.3,2),fm('#a8dcff',.6),0,0,0,false));f.position.y=6.2;g.add(f);
  g.userData.tick=()=>f.scale.set(1+Math.sin(E.time*21)*.05,1+Math.sin(E.time*13)*.05,1+Math.cos(E.time*17)*.05);return g},
 /* dropper bottle. o.open: the cap and dropper are a separate tool (cap) */
 bottle(b,color,o={}){const r=1.64,h=4.3,am=o.amber,g=grp(blob(r)),out=soft([[0,.02],[r-.24,.02],[r,.26],[r,h],[r-.3,h+.6],[.78,h+.86],[.78,h+1.5]],.22,4);
  const c=mesh(new THREE.LatheGeometry(soft([[0,.12],[r-.36,.12],[r-.12,.34],[r-.12,3.1],[r-.24,3.03],[0,3.0]],.12).map(V2),48),flat(am?'#7a2006':color,am?.8:.3),0,0,0,false);c.renderOrder=1;const gl=lathe(out,am?glass(.6,'#8a3008',.38,{color:'#8a330c',userData:{glow:.2}}):glass(.05));gl.renderOrder=2;g.add(c,gl);
  const w=wrap(r+.015,h-1.05,2.33,3.4,blabel(b));w.renderOrder=3;g.add(w);if(!o.open)g.add(P.cap(color,5.8));return g},
 cap(color,y=0,stem=false){const g=new THREE.Group(),h=y,b=black(),geo=new THREE.CylinderGeometry(.92,.92,.78,72,1),p=geo.attributes.position;for(let i=0;i<p.count;i++){const a=Math.round(Math.atan2(p.getZ(i),p.getX(i))/(Math.PI/36));if(Math.hypot(p.getX(i),p.getZ(i))>.5&&(a&1)){p.setX(i,p.getX(i)*1.03);p.setZ(i,p.getZ(i)*1.03)}}geo.computeVertexNormals();
  g.add(mesh(geo,b,0,h-.35,0),cyl(.36,.3,rubber(),0,h+.15,0),lathe(soft([[.36,0],[.46,.6],[.46,1.5],[.28,1.9],[0,1.98]],.26),rubber(),0,h+.2,0,32));
  if(stem){const l=liquid('z');l.setState(C3(color),C3(color),0,0,0,.75);const q=pipe(h-.6,l,false);q.userData.fill(2.6);g.add(q)}return g},
 /* small beaker that holds a portion of one sample */
 vial(name,hd='SAMPLE'){const g=grp(blob(1.4)),c=lathe(soft([[0,.1],[1.2,.1],[1.3,.25],[1.3,1.75],[1.2,1.68],[0,1.66]],.1),flat('#eaf0f0',.12),0,0,0,48);c.renderOrder=1;c.castShadow=false;const gl=lathe(soft([[0,.02],[1.2,.02],[1.4,.22],[1.4,3.1],[1.52,3.35],[1.46,3.4],[1.32,3.15]],.12),glass(.05));gl.renderOrder=2;
  const w=wrap(1.415,1.75,1.45,2.1,blabel({w:hd,big:Array.isArray(name)?name:[name],max:400},760,460));w.renderOrder=3;g.add(c,gl,w);return g},
 /* glass dropper, origin at the tip */
 dropper(){const l=liquid('z');l.setState(C3(COLOR.clear),C3(COLOR.clear),0,0,0,.3);const g=pipe(8,l,true);g.add(bulb(7.1,.4/.34,RED()));g.userData.fill(0);return g},
 /* one dropper standing in a beaker. i chooses its place */
 rest(i,h=.05){const a=i*1.26+.4,r=i<5?.75:.25,d=grp(lathe([[.09,0],[.3,2.2],[.3,6]],glass(.07),0,0,0,20),bulb(5.6,.9,RED()));d.position.set(Math.cos(a)*r,.3+h,Math.sin(a)*r);d.rotation.set(Math.sin(a)*.13,0,-Math.cos(a)*.13);return d},
 /* beaker for droppers: n = how many stand in it at the start */
 cup(t='CLEAN\nDROPPERS',n=5,rest=P.rest){const g=grp(blob(1.85)),gl=lathe(soft([[0,.02],[1.6,.02],[1.8,.25],[1.8,4.2],[1.95,4.45],[1.88,4.5],[1.7,4.2]],.14),glass(.06));gl.renderOrder=4;for(let i=0;i<n;i++)g.add(rest(i,0));
  const w=wrap(1.815,1.9,2,2.1,label(t,3.8,1.9,'#f7f6f2','#1a1a1a',.3));w.renderOrder=5;g.add(gl,w);return g},
 waste(){const w=white(),r=2.9,h=8.2,g=grp(blob(r),lathe(soft([[0,.02],[r,.02],[r,h-1.9],[r-.75,h-.85],[r-.75,h-.1],[r-.55,h-.05],[r-.55,h+.25],[r-.75,h+.35],[r-.95,h+.3],[r-.95,h-1],[r-.35,h-2],[r-.35,.3],[0,.3]],.3,5),w));w.side=THREE.DoubleSide;
  const m=mat('#fff',.65,0,{envMapIntensity:.8,map:tex(1024,1024,(c,W,H)=>{c.fillStyle='#f2b10c';c.fillRect(0,0,W,H);c.strokeStyle='#161616';c.lineWidth=11;c.strokeRect(14,14,W-28,H-28);c.fillStyle='#161616';c.textAlign='center';c.textBaseline='middle';c.font=`700 230px ${FONT}`;c.fillText('WASTE',W/2,430,W*.72);c.font=`400 112px ${FONT}`;c.fillText('chemical waste',W/2,690)})});g.add(wrap(r+.015,4.1,3.15,1.95,m));return g},
 sink(){const m=mat('#b4b9bd',.28,.9),g=grp(blob(3.8,3.2),box(7,.5,6,m,0,.25,0),box(5.8,.1,4.8,mat('#3a3f42',.35,.8),0,.5,0),cyl(.5,.08,mat('#101113',.5),0,.58,0),cyl(.35,7,m,0,3.5,-3.2));const n=mesh(new THREE.TorusGeometry(1.4,.3,14,28,Math.PI),m,0,7,-1.8);n.rotation.y=Math.PI/2;g.add(n);const t=tag('SINK',2,.7,0,.57,1.7,'#f7f6f2','#1a1a1a',.6);t.rotation.x=-Math.PI/2;g.add(t);return g},
 goggles(){const f=mat('#17181a',.35),l=glass(.1,'#dfeef2',.6),g=grp(blob(3,1.2,0,-.6,.4));for(const s of[-1,1]){const r=mesh(new THREE.TorusGeometry(1.15,.18,14,40),f,s*1.3,1.3,0);r.scale.set(1.1,.95,2);g.add(r);const p=mesh(new THREE.SphereGeometry(2.4,28,8,0,7,0,.5),l,s*1.3,1.3,-1.9,false);p.rotation.x=Math.PI/2;p.scale.x=1.1;g.add(p)}const b=mesh(new THREE.TorusGeometry(2.7,.14,10,44,Math.PI),f,0,1.2,0);b.rotation.x=-Math.PI/2;g.add(b);return g},
 rack(n,w=2.6){const W=n*w+1.3,m=coat('#d9dbdd',.38,.25),g=grp(blob(W/2*.93,2.4),box(W,.6,5,m,0,.3,0,.14));for(const s of[-1,1])g.add(box(.55,8.1,5.1,m,s*(W/2-.27),4.05,0,.14));
  const h=new THREE.Shape(),x=W/2-.5,z=2.5;h.moveTo(-x,-z);h.lineTo(x,-z);h.lineTo(x,z);h.lineTo(-x,z);for(let i=0;i<n;i++){const c=new THREE.Path();c.absarc((i-(n-1)/2)*w,0,.95,0,Math.PI*2,true);h.holes.push(c)}
  const p=mesh(new THREE.ExtrudeGeometry(h,{depth:.36,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:28}),m,0,7.85,0);p.rotation.x=Math.PI/2;g.add(p);return g},
 bung(){return grp(lathe(soft([[0,-.6],[.6,-.6],[.84,1.0],[0,1.0]],.1),mat('#5e2016',.62),0,0,0,40))},
 beaker(r=3.2,h=7,o={}){const w=flat('#f2f7f8',.34),l=mesh(new THREE.BufferGeometry(),w,0,0,0,false),lip=soft([[0,.03],[r-.35,.03],[r,.36],[r,h-.4],[r+.24,h],[r+.17,h+.07],[r-.12,h-.4]],.18,4),gl=lathe(lip,glass(.045,'#eef4f3',.6),0,0,0,96);
  const p=gl.geometry.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Z,X),q=Math.max(0,1-Math.abs(a)/.4),k=q*q*(3-2*q),u=Math.max(0,(Y-(h-1.2))/1.2),s=1+k*u*u*.2;p.setX(i,X*s);p.setZ(i,Z*s)}gl.renderOrder=4;l.renderOrder=0;
  const g=grp(blob(r),l,gl),Y=f=>.16+f*h*.72;if(o.marks){const H=h-.8,m=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,color:'#cfd2d2',map:tex(512,1024,(c,W,T)=>{c.fillStyle='#fff';c.font=`700 50px ${FONT}`;c.textAlign='right';c.textBaseline='middle';o.marks.forEach(v=>{const y=T*(1-(Y(v/o.per)-.3)/H);c.fillRect(270,y-4,130,8);c.fillText(v,250,y)});c.textAlign='center';c.font=`700 44px ${FONT}`;c.fillText('mL',335,60)})});const q=wrap(r+.02,H,.3+H/2,1.35,m);q.renderOrder=5;g.add(q)}
  let last;g.userData={set(f){l.visible=f>.01;if(f===last||f<=.01)return;last=f;const t=Y(f)-.16;l.geometry.dispose();l.geometry=new THREE.LatheGeometry(soft([[0,.12],[r-.45,.12],[r-.1,.45],[r-.1,Math.max(.5,t+.14)],[r-.24,Math.max(.46,t+.06)],[0,Math.max(.44,t+.04)]],.1,3).map(V2),64);w.userData.u.top.value=t}};g.userData.set(0);l.visible=false;return g},
 hotplate(rack){let t,cx;const w=white(),d=black(),sc=new THREE.MeshBasicMaterial({map:t=tex(800,360,c=>{cx=c}),toneMapped:false}),g=grp(blob(4.5,4.3),box(8,.5,7.4,d,0,.25,0,.1),box(9,1.7,8.6,w,0,1.25,0,.35),box(9.2,.6,8,porcelain(),0,2.4,-.1,.18),box(3.1,1.35,.2,d,0,1.25,4.3,.05),mesh(new THREE.PlaneGeometry(2.8,1.2),sc,0,1.25,4.42,false));let k;
  for(const s of[-1,1]){const n=cyl(.68,.6,d,s*3.1,1.25,4.5,.72);n.rotation.x=Math.PI/2;n.add(box(.08,.04,.48,mat('#eee',.5),0,.31,-.3,.01));g.add(n);k=n}
  let last;g.userData={k,lcd(s,ok){if(s===last)return;last=s;cx.fillStyle='#000';cx.fillRect(0,0,800,360);cx.fillStyle=ok?'#ffb168':'#ffd9b8';cx.font=`700 170px ${FONT}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s,400,150);cx.fillStyle='#e8e8e8';cx.font=`400 62px ${FONT}`;cx.fillText('hot plate',400,295);t.needsUpdate=true}};return g},
 /* jug or kettle for the two water baths, held tipped */
 jug(name,color,band){const m=white();m.side=THREE.DoubleSide;const g=grp(blob(2),lathe(soft([[0,.05],[1.95,.05],[2.05,.3],[1.85,6],[2.0,6.4],[1.8,6.3],[1.75,5.9],[1.85,.5],[0,.4]],.14),m),mesh(new THREE.TorusGeometry(1.55,.26,14,28,Math.PI),black(),-1.8,3.3,0));g.children[2].rotation.z=Math.PI/2;g.add(wrap(2.06,2.5,3,2,blabel({band,big:name.split('\n')},900,560)));return g},
 /* water bath with a thermostat. The front shows the temperature */
 wbath(w=6.6,d=5.6,h=6.4){let t,cx;const b=coat('#dfe2e4',.32,.35),k=black(),sc=new THREE.MeshBasicMaterial({map:t=tex(640,256,c=>{cx=c}),toneMapped:false}),W=liquid('z');W.setState(C3('#bfe0ea'),C3('#bfe0ea'),0,.06,.06,.45);
  const g=grp(blob(w/2,d/2),box(w,1.9,d,b,0,.95,0,.2),box(.4,h-1.4,d,b,-w/2+.2,1.4+(h-1.4)/2,0,.12),box(.4,h-1.4,d,b,w/2-.2,1.4+(h-1.4)/2,0,.12),box(w,h-1.4,.4,b,0,1.4+(h-1.4)/2,-d/2+.2,.12),box(w,h-1.4,.4,b,0,1.4+(h-1.4)/2,d/2-.2,.12),box(w-.9,.12,d-.9,mat('#8d9599',.4,.6),0,1.95,0,.02),box(3.7,1.7,.16,k,0,2.6,d/2+.04,.05),mesh(new THREE.PlaneGeometry(3.4,1.36),sc,0,2.6,d/2+.14,false));
  const wt=mesh(new THREE.BoxGeometry(w-.82,h-3,d-.82),W,0,2+(h-3)/2,0,false);wt.renderOrder=0;W.userData.u.top.value=h-3;g.add(wt);
  let last;g.userData={lcd(s,sub='water bath'){if(s===last)return;last=s;cx.fillStyle='#000';cx.fillRect(0,0,640,256);cx.fillStyle='#ffb168';cx.font=`700 132px ${FONT}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s,320,100);cx.fillStyle='#e8e8e8';cx.font=`400 52px ${FONT}`;cx.fillText(sub,320,212);t.needsUpdate=true}};return g},
 /* beaker full of ice and water */
 ice(r=3.3,h=6.6){const g=P.beaker(r,h);g.userData.set(.62);const m=new THREE.MeshPhysicalMaterial({color:'#e9f6fb',roughness:.12,transparent:true,opacity:.62,envMapIntensity:1.5,depthWrite:false});
  for(let i=0;i<26;i++){const a=i*2.4,q=(i%5?.55+.42*((i*7)%5)/5:.2)*(r-.95),s=1.05+((i*13)%7)/14,b=mesh(rgeo(s,s*.9,s,.16,2),m,Math.cos(a)*q,1.1+(i%4)*1.25,Math.sin(a)*q,false);b.rotation.set(i,i*1.7,i*.6);b.renderOrder=1;g.add(b)}
  const w=wrap(r+.03,1.7,2.3,1.5,label('ICE',3,1.7,'#f7f6f2','#1f6fb0',.6));w.renderOrder=6;g.add(w);return g},
 mortar(){const w=porcelain();w.side=THREE.DoubleSide;return grp(blob(2.6),lathe(soft([[0,.05],[1.5,.05],[1.6,.5],[2.5,1.7],[2.8,3.1],[2.62,3.2],[2.35,3.0],[2.05,1.9],[1.2,.95],[0,.8]],.2,4),w))},
 pestle(){return lathe(soft([[0,0],[.5,.05],[.72,.5],[.6,1.1],[.32,1.7],[.3,5],[.42,5.6],[.36,6],[0,6.1]],.2,4),porcelain(),0,0,0,32)},
 funnel(){const g=grp(),gl=lathe(soft([[.2,0],[.24,2.2],[2.3,4.9],[2.45,4.95],[2.3,4.75],[.3,2.1]],.1),glass(.06)),f=mat('#f4f2ec',.95,0,{side:THREE.DoubleSide});gl.renderOrder=4;g.add(lathe([[.05,2.35],[2.05,4.95]],f,0,0,0,40),gl);return g},
 /* thin glass spotter, origin at the tip */
 spotter(){const l=liquid('z');l.setState(C3(COLOR.clear),C3(COLOR.clear),0,0,0,.4);const q=mesh(new THREE.CylinderGeometry(.09,.07,3,14),l,0,1.6,0,false),g=grp(q,lathe([[.03,0],[.14,.7],[.16,8.5]],glass(.12,'#f2f6f6',.9),0,0,0,18));q.visible=false;g.children[1].renderOrder=3;g.userData.fill=v=>{q.visible=v>.02;q.scale.y=clamp(v/2.6,.1);q.position.y=.1+1.5*q.scale.y};return g},
 restSpot(i,h=0){const a=i*1.26+.4,r=i<5?.8:.3,d=lathe([[.05,0],[.15,.7],[.16,8]],glass(.14,'#f2f6f6',.9),Math.cos(a)*r,.3+h,Math.sin(a)*r,14);d.renderOrder=3;d.rotation.set(Math.sin(a)*.12,0,-Math.cos(a)*.12);return d},
 pencil(c='#e0a526',tip='#2b2b2b'){const g=grp(cyl(.22,7,mat(c,.45),0,5,0,.22,6),lathe([[0,.05],[.22,1.5]],mat('#e3c69a',.7),0,0,0,16),lathe([[0,0],[.075,.5]],mat(tip,.5),0,0,0,12),cyl(.23,.5,mat('#c9ccd0',.3,.8),0,8.6,0),cyl(.21,.55,mat('#c96f74',.7),0,9.1,0));return g},
 pen(){return grp(cyl(.26,7.4,mat('#1f4fae',.3),0,5,0),lathe([[0,0],[.1,.3],[.25,1.3]],mat('#c9ccd0',.3,.8),0,0,0,16),cyl(.27,1.6,mat('#143a86',.3),0,8.2,0))},
 jar(r=4.6,h=11.6){const g=P.beaker(r,h);g.userData.set(0);return g},
 dish(r=5){const m=glass(.13,'#eef4f3',.8);return grp(lathe(soft([[0,.28],[r*.6,.1],[r,.55],[r+.05,.7],[r*.6,.26],[0,.42]],.2),m))},
 /* viewing box with a short-wave UV lamp on top */
 uvbox(){const k=mat('#26282c',.5,.2),L=new THREE.MeshBasicMaterial({color:'#3a2f55',toneMapped:false}),g=grp(blob(5.6,4.4),box(10.6,.5,8,k,0,.25,0,.1),box(10.6,12,.5,k,0,6,-3.8,.1),box(.5,12,5.2,k,-5.1,6,-1.4,.1),box(.5,12,5.2,k,5.1,6,-1.4,.1),box(10.6,2.2,3.6,k,0,12.6,-2.1,.2),box(8.6,.25,2.2,L,0,11.4,-2,.05));g.children[6].material=L;const t=tag('UV LAMP 254 nm',6.4,1.2,0,12.7,-.28,'#f7f6f2','#4c1d95',.62);g.add(t);const s=cyl(.42,.35,mat('#c2410c',.4),4.4,12.6,-.2);s.rotation.x=Math.PI/2;g.add(s);g.userData={on(v){L.color.set(v?'#b79bff':'#3a2f55')}};return g},
 iodine(r=4.8,h=11.6){const g=P.beaker(r,h);g.userData.set(0);const m=mat('#2a1a33',.35,.4);for(let i=0;i<34;i++){const a=i*2.4,q=(i%7)/7*(r-1.1),b=mesh(new THREE.OctahedronGeometry(.17+(i%3)*.07),m,Math.cos(a)*q,.32,Math.sin(a)*q,false);b.rotation.set(i,i*2,i*3);g.add(b)}
  const v=mesh(new THREE.CylinderGeometry(r-.3,r-.3,h-1.5,40,1,false),new THREE.MeshBasicMaterial({color:'#8a4b8f',transparent:true,opacity:.13,depthWrite:false}),0,h/2,0,false);v.renderOrder=1;const w=wrap(r+.02,1.25,.95,.95,label('IODINE',4,1.25,'#f7f6f2','#5b2a6b',.6));w.renderOrder=6;g.add(v,w);return g},
 /* ball of the model kit with one short peg below it. The origin is the center of the ball */
 ball(c,r=.95){return mesh(new THREE.SphereGeometry(r,36,24),coat(c,.28,.7),0,0,0)},
 /* open box of the model kit. put(i): makes one thing in the box */
 kitbox(t,put,n=5,bg='#dfe3e6'){const m=coat(bg,.4,.3),w=3.7,d=3.5,h=1.7,g=grp(blob(w/2,d/2),box(w,.2,d,m,0,.12,0,.05));for(const[x,z,a,b]of[[-w/2+.1,0,.2,d],[w/2-.1,0,.2,d],[0,-d/2+.1,w,.2],[0,d/2-.1,w,.2]])g.add(box(a,h,b,m,x,h/2,z,.05));for(let i=0;i<n;i++){const o=put(i);if(o){o.position.add(V((i%2?.72:-.72)+(i>3?.7:0),1.15+(i>3?.7:0),(i%4<2?-.7:.62)+(i>3?.2:0)));g.add(o)}}
  g.add(tag(t,3.3,1.05,0,.86,d/2+.02,'#f7f6f2','#1a1a1a',.62));return g}
};
