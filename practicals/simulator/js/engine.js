/* Engine: 3D view, pointer, held tools, camera, guide panel. Units: 1 = 1 cm. */
const $=s=>document.querySelector(s), V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0], shuffle=a=>{a=[...a];for(let i=a.length;i;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const poisson=m=>{if(m>50)return Math.max(0,Math.round(m+Math.sqrt(m)*(rnd()+rnd()+rnd()+rnd()+rnd()+rnd()-3)*1.41));let L=Math.exp(-m),k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('chemlab-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('chemlab-'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const E={lab:null,held:null,press:false,ptr:{x:0,y:0,on:false},time:0};
E.init=()=>{
  const cv=$('#gl');
  E.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  E.r.shadowMap.enabled=true;E.r.shadowMap.type=THREE.PCFShadowMap;
  E.r.toneMapping=THREE.AgXToneMapping;E.r.toneMappingExposure=1.42;
  E.low=store.get('light',false);
  E.scene=new THREE.Scene();
  E.cam=new THREE.PerspectiveCamera(26,1,1,400);
  E.ray=new THREE.Raycaster();
  const pm=new THREE.PMREMGenerator(E.r);E.env=pm.fromScene(E.envScene(),.02).texture;pm.dispose();
  const sun=E.sun=E.lights(E.scene);sun.castShadow=true;sun.shadow.mapSize.set(E.low?1024:2048,E.low?1024:2048);sun.shadow.radius=5;
  Object.assign(sun.shadow.camera,{left:-34,right:34,top:30,bottom:-26,near:5,far:140});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
  E.v={pos:V(0,20,30),look:V(0,2,0)};E.cur={pos:V(0,20,30),look:V(0,2,0)};
  E.bench();
  new ResizeObserver(E.resize).observe($('#stage'));
  cv.addEventListener('pointerdown',E.down);cv.addEventListener('pointermove',E.move);
  cv.addEventListener('pointerup',E.up);cv.addEventListener('pointercancel',E.up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  /* a long press on an iPhone must not start text selection, and a touch that ends outside the picture must not stay counted */
  for(const t of['touchstart','touchmove','touchend'])cv.addEventListener(t,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  const gone=e=>{if(pts.has(e.pointerId)||wait?.id===e.pointerId)E.up(e)};addEventListener('pointerup',gone);addEventListener('pointercancel',gone);cv.addEventListener('lostpointercapture',gone);
  const clear=()=>{wait=null;E.glide=0;pts.clear();E.press=E.tap=E.late=false;dragObj=null;E.surf=false};addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
  cv.addEventListener('webglcontextlost',()=>{E.lost=setTimeout(()=>UI.toast('The picture stopped. Please reload the page. Your saved results stay.','bad'),2500)});cv.addEventListener('webglcontextrestored',()=>clearTimeout(E.lost));
  cv.addEventListener('pointerleave',()=>{$('#tip').hidden=true});
  cv.addEventListener('wheel',e=>{e.preventDefault();if(!E.lab?.picks)return;if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){E.slide(-e.deltaX,0);return}E.zoom(Math.exp(e.deltaY*.001))},{passive:false});
  $('#zin').onclick=()=>E.zoom(.8);$('#zout').onclick=()=>E.zoom(1.25);$('#zre').onclick=()=>E.view(E.last);// hold a button and the view keeps moving. A short tap gives one step
  for(const[id,k,d]of[['pl','x',-1],['pr','x',1]]){const b=$('#'+id),stop=()=>{if(E.auto?.id===id)E.auto.on=false};
    b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}E.glide=0;E.auto={id,k,d,on:true,n:0}});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,stop);addEventListener('blur',stop);
    b.addEventListener('click',e=>{if(!e.detail&&E.time-(E.autoT??-9)>.5)E.auto={id,k,d,on:false,n:0}})} // from the keyboard
  /* the bar under the picture: drag it to move along the bench */
  {const b=$('#side');let g=null;const f=e=>{const r=b.getBoundingClientRect(),w=Math.max(128,r.width*.44);return{f:(e.clientX-r.left-w/2)/Math.max(1,r.width-w),h:w/2/Math.max(1,r.width-w)}};
    b.addEventListener('pointerdown',e=>{if(e.button||!E.lab?.picks)return;try{b.setPointerCapture(e.pointerId)}catch{}E.glide=0;E.auto=null;const q=f(e),n=E.along().f,on=Math.abs(q.f-n)<=q.h;g={id:e.pointerId,o:on?q.f-n:0};if(!on)E.sideTo(q.f)});
    b.addEventListener('pointermove',e=>{if(g?.id===e.pointerId&&E.lab?.picks)E.sideTo(f(e).f-g.o,true)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{g=null});
    b.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&E.lab?.picks){e.preventDefault();E.sideTo(E.along().f+d*.08)}})}
  $('#drop').onclick=()=>E.putBack();
  addEventListener('keydown',e=>{if(e.key==='Escape')E.putBack()});cv.addEventListener('keydown',e=>{const a={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[e.key];if(a&&E.lab?.picks){e.preventDefault();E.orbit(...a)}});
};
E.resize=()=>{const c=$('#gl'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;E.r.setPixelRatio(E.low?1:Math.min(devicePixelRatio,E.mid?1.3:innerWidth<800?1.75:2));E.r.setSize(w,h,false);E.cam.aspect=w/h;E.cam.updateProjectionMatrix();if(E.last&&!$('#stage').classList.contains('moved'))E.view(E.last);};
/* lighter picture for slower phones: fewer pixels and a smaller shadow */
E.setLow=(v,keep)=>{E.low=v;if(keep)store.set('light',v);const s=E.sun.shadow;s.mapSize.set(v?1024:2048,v?1024:2048);s.map?.dispose();s.map=null;E.resize()};
E.view=v=>{E.auto=null; // v = {pos:[..],look:[..],w: width in cm that must stay visible}
  if(!v)return;E.last=v;E.moved(false);if(v.m&&$('#gl').clientWidth<700)v=v.m; // v.m: the view for a phone
  const look=V(...v.look),d=V(...v.pos).sub(look).multiplyScalar(1.46);
  const W=v.w||14,need=W*(W>12&&!v.tight?1.28:1)/2/Math.tan(E.cam.fov*Math.PI/360)/E.cam.aspect;
  const L=Math.max(d.length(),need,(v.h||0)/2/Math.tan(E.cam.fov*Math.PI/360));E.v={pos:look.clone().add(d.setLength(L)),look};
  if(calm||E.snap){E.cur.pos.copy(E.v.pos);E.cur.look.copy(E.v.look)}
};
/* the Reset view button also shows on a phone while a tool is in the hand, once the view was moved */
E.moved=v=>$('#stage').classList.toggle('moved',v);
E.zoom=f=>{E.moved(true);const d=E.v.pos.clone().sub(E.v.look),l=clamp(d.length()*f,9,130);E.v.pos=E.v.look.clone().add(d.setLength(l))};
E.orbit=(dx,dy,now)=>{if(dx||dy)E.moved(true);const s=new THREE.Spherical().setFromVector3(E.v.pos.clone().sub(E.v.look));s.theta-=dx*.006;s.phi=clamp(s.phi-dy*.006,.02,1.54);E.v.pos=E.v.look.clone().add(V(0,0,0).setFromSpherical(s));if(now){const c=E.cur,q=new THREE.Spherical().setFromVector3(c.pos.clone().sub(c.look));q.theta-=dx*.006;q.phi=clamp(q.phi-dy*.006,.02,1.54);c.pos.setFromSpherical(q).add(c.look)}};
/* slide the view along the bench, up to the things at its ends. px: the picture follows a finger */
E.ends=()=>{const L=E.lab;if(!L.ends){const x=[...L.picks,...L.zones.filter(z=>!z.parent).map(z=>z.mesh)].map(o=>(o.userData.hp||o.getWorldPosition(V(0,0,0))).x);L.ends=[Math.min(-6,...x),Math.max(6,...x)]}return L.ends};
E.pan=(r,k,now)=>{const[a,b]=E.ends(),v=E.v,q=Math.atan2(v.pos.x-v.look.x,v.pos.z-v.look.z),c=Math.cos(q),n=Math.sin(q),dx=r*c+k*n,dz=k*c-r*n,x=clamp(v.look.x+dx,a,b)-v.look.x,z=clamp(v.look.z+dz,-6,12)-v.look.z;if(!x&&!z)return;E.moved(true);for(const p of now?[v.pos,v.look,E.cur.pos,E.cur.look]:[v.pos,v.look]){p.x+=x;p.z+=z}};
E.cmpx=()=>2*E.v.pos.distanceTo(E.v.look)*Math.tan(E.cam.fov*Math.PI/360)/$('#gl').clientHeight;
/* where the view is along the bench, 0 at the left end of the picture's direction and 1 at the right end */
E.along=()=>{const v=E.v,q=Math.atan2(v.pos.x-v.look.x,v.pos.z-v.look.z),c=Math.cos(q),n=Math.sin(q),x=Math.abs(c)>.4,[a,b]=x?E.ends():[-6,12],s=x?Math.sign(c):-Math.sign(n),t=clamp((v.look[x?'x':'z']-a)/(b-a),0,1);return{k:x?'x':'z',a,b,s,f:s<0?1-t:t}};
E.sideTo=(f,now)=>{const q=E.along(),t=clamp(f,0,1),d=q.a+(q.s<0?1-t:t)*(q.b-q.a)-E.v.look[q.k];if(Math.abs(d)<1e-4)return;E.moved(true);for(const p of now?[E.v.pos,E.v.look,E.cur.pos,E.cur.look]:[E.v.pos,E.v.look])p[q.k]+=d};
E.slide=(dx,dy)=>{const k=E.cmpx(),d=E.v.pos.clone().sub(E.v.look).normalize();E.pan(-dx*k,-dy*k/Math.max(.35,d.y),true)};
/* the Move and Turn buttons: at least one step, and on for as long as the button is held */
E.step=dt=>{const a=E.auto;if(!a)return;if(!E.lab?.picks){E.auto=null;return}const one=a.k==='t'?Math.PI/6:1,v=(a.k==='t'?1.75:1.5)*Math.min(1,.45+a.n*(a.k==='t'?.9:1)),q=a.on?v*dt:Math.min(v*dt,one-a.n);E.autoT=E.time;if(!a.on&&a.n>=one-1e-6){E.auto=null;return}a.n+=q;if(a.k==='t')E.orbit(-a.d*q/.006,0,true);else E.pan(a.d*q*E.cmpx()*$('#gl').clientWidth*.45,0,true)};
/* come close to point p. p stays at the same place on the screen, so the next press still hits it */
E.close=(p,d)=>{if(E.cl&&E.ck>.25&&E.time<E.cl.t+.3)E.cl.t=E.time+1.7;else E.cl={p,d,t:E.time+1.7}};
E.cast=(meshes)=>{const c=$('#gl');E.ray.setFromCamera({x:E.ptr.x/c.clientWidth*2-1,y:1-E.ptr.y/c.clientHeight*2},E.cam);return E.ray.intersectObjects(meshes,true)};
/* a finger is wide and hides the target: when it lands beside something small, use the nearest thing within 20 px */
const RING=[8,14,20].flatMap(r=>[0,1,2,3,4,5,6,7].map(a=>[Math.cos(a*Math.PI/4)*r,Math.sin(a*Math.PI/4)*r]));
E.near=f=>{const r=f();if(r||E.mouse)return r;const{x,y}=E.ptr;let q=null;for(const[a,b]of RING){E.ptr.x=x+a;E.ptr.y=y+b;if(q=f())break}E.ptr.x=x;E.ptr.y=y;return q};
E.pickAt=()=>{ // nearest pickable thing under the pointer
  const L=E.lab,list=L.picks.filter(p=>p!==E.held&&p.visible!==false&&!p.userData.off);
  const own=h=>{let o=h.object;while(o&&!o.userData.pick)o=o.parent;return o},a=E.cast(list).map(own).filter(o=>o&&!o.userData.off&&o!==E.held);return a.find(o=>o.userData.first)||a[0]||null};
E.zoneAt=()=>{const L=E.lab,h=E.cast(L.zones.filter(z=>!z.off&&(!E.held||!z.for||z.for.includes(E.held.userData.pick))).map(z=>z.mesh))[0];if(!h)return null;const z=L.zones.find(z=>z.mesh===h.object);return {z,pt:z.center?(typeof z.center==='function'?z.center(E.held?.userData.pick):z.center.clone()):h.point}};
const pts=new Map();let dragObj=null,gest=null;
E.off={x:0,y:0};
const setPtr=e=>{const b=$('#gl').getBoundingClientRect();E.ptr.x=e.clientX-b.left+E.off.x;E.ptr.y=e.clientY-b.top+E.off.y;E.ptr.on=true};
/* one finger: a swipe turns the view freely, also when the finger lands on a tool. A tap, or a finger that stays a moment, uses the tool */
let wait=null;
E.nearTool=(x,y)=>{const u=E.held.userData,c=$('#gl'),q=v=>{v.project(E.cam);return[(v.x+1)/2*c.clientWidth,(1-v.y)/2*c.clientHeight]},a=q(E.held.getWorldPosition(V(0,0,0))),b=q(E.held.localToWorld(V(0,u.H0||4,0))),dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)<45};
E.hold=e=>{const b=$('#gl').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,p={...E.ptr};if(E.held&&E.nearTool(x,y))return false;E.ptr.x=x;E.ptr.y=y;const m=E.mouse;E.mouse=false;const o=E.held&&E.near(E.zoneAt)||E.near(E.pickAt)||0;E.mouse=m;E.ptr.x=p.x;E.ptr.y=p.y;if(!o&&!E.held)return false;
  wait={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:E.time+(!E.held?.22:o.z?.1:.2),type:e.pointerType,el:e.target};try{$('#gl').setPointerCapture(e.pointerId)}catch{}Snd.wake();return true};
E.go=()=>{const w=wait;wait=null;E.down({go:true,isPrimary:true,button:0,pointerId:w.id,pointerType:w.type,clientX:w.x,clientY:w.y,target:w.el})};
E.down=e=>{if(!E.lab||!E.lab.picks||e.target.closest('.home'))return;E.glide=0;
  if(e.pointerType!=='mouse'&&!e.go){if(wait&&e.pointerId!==wait.id&&!e.isPrimary){pts.set(wait.id,{x:wait.x,y:wait.y});wait=null}else{wait=null;if(e.isPrimary)pts.clear();if(!pts.size&&E.hold(e))return}}
  if(e.isPrimary)pts.clear();const ox=E.ptr.x,oy=E.ptr.y;E.off={x:0,y:0};setPtr(e);const grip=E.held&&e.pointerType!=='mouse'&&!pts.size&&!E.home()&&E.onTool()&&(E.mouse=false,[undefined,E.prev.z].includes(E.near(E.zoneAt)?.z));if(grip){E.off={x:ox-E.ptr.x,y:oy-E.ptr.y};E.ptr.x=ox;E.ptr.y=oy}try{$('#gl').setPointerCapture(e.pointerId)}catch{}
  E.mouse=e.pointerType==='mouse';E.lock=null;E.swipeStart();Snd.wake();pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){E.press=false;if(E.surf){E.lab.surf?.('up');E.surf=false}gest=mid();dragObj=null;return}
  if(e.pointerType==='mouse'&&(e.button||e.shiftKey)){dragObj='pan';return} // the right or middle button, or Shift, moves the view
  if(!grip&&E.held?.userData.pick!=='drop'){const v=E.cast(E.lab.zones.filter(q=>q.id.startsWith('v:')).map(q=>q.mesh))[0];if(v&&!E.pickAt()&&!(E.held&&E.zoneAt()))UI.toast(E.held?`You are holding: ${E.held.userData.name}. Tap a clean ${(E.lab.dname||'Dropper').toLowerCase()} first.`:`Tap a clean ${(E.lab.dname||'Dropper').toLowerCase()} first.`,'')}
  let o=grip?null:E.pickAt(),z=E.held&&E.zoneAt();if(!grip&&!z&&!(o?.userData.tool||o?.userData.first)){z=E.held&&E.near(E.zoneAt);if(z)o=null;else o=o||(E.held&&E.home()?null:E.near(E.pickAt))}if(o&&E.lab.before?.(o))return;E.tap=true;E.rk=null;
  if(E.held&&!grip&&E.time-E.tk>.35&&E.home()){E.rk=E.held;if(E.left&&E.shaken()){E.press=true;return}}
  if(E.held&&E.mouse&&!o&&!z&&!E.rk&&E.shaken()){dragObj='orbit';return} // with a tool in the hand, a drag on an empty place turns the view
  if(E.held){if(o&&(!z||o.userData.first)&&(o.userData.tool||o.userData.act)){if(o.userData.tool)E.take(o);else E.lab.pick(o.userData.pick,o)}else E.press=true;return}
  if(o){if(o.userData.tool){E.take(o);E.press=true}else if(o.userData.drag){dragObj=o}else E.lab.pick?.(o.userData.pick,o);return}
  if(E.lab.surf){const s=E.zoneAt();if(s&&E.lab.surf('down',s.z,s.pt)!==false){E.surf=true;return}}
  dragObj='orbit'};
const mid=()=>{const [a,b]=[...pts.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x)}};
E.move=e=>{if(!E.lab||!E.lab.picks)return;
  if(wait&&wait.id===e.pointerId){wait.x=e.clientX;wait.y=e.clientY;if(Math.hypot(wait.x-wait.x0,wait.y-wait.y0)>(E.held?12:8)){pts.clear();pts.set(wait.id,{x:wait.x0,y:wait.y0});wait=null;E.press=E.tap=false;dragObj='orbit';E.ax_=null}else return}
  const p=pts.get(e.pointerId),dx=p?e.clientX-p.x:0,dy=p?e.clientY-p.y:0;if(p){p.x=e.clientX;p.y=e.clientY}if(e.pointerType==='mouse'||!E.held||pts.size<2&&dragObj!=='orbit')setPtr(e);if((E.off.x||E.off.y)&&Math.hypot(E.ptr.x-E.sx,E.ptr.y-E.sy)>12){E.off={x:0,y:0};setPtr(e)} // the finger slides: the tip comes to the finger
  if(pts.size===2){const m=mid();E.zoom(gest.d/m.d);E.slide(m.x-gest.x,m.y-gest.y);let t=m.a-gest.a;t=Math.atan2(Math.sin(t),Math.cos(t));E.orbit(t/.006,0); // two fingers: move, zoom and turn
    gest=m;return}
  if(p&&dragObj==='orbit'){if(e.pointerType==='mouse')E.orbit(dx*1.5,dy*1.1,true);else{const n=performance.now(),d=Math.max(1,n-(E.vt||0));E.vel=d>80?0:lerp(E.vel||0,dx/d*1000,.4);E.vt=n;E.orbit(dx*1.7,dy*1.15,true)}}else if(p&&dragObj==='pan')E.slide(dx,dy);else if(p&&dragObj)E.lab.drag?.(dragObj.userData.pick,dx,dy);
  else if(E.surf){const s=E.zoneAt();if(s)E.lab.surf('move',s.z,s.pt)}
  if(!p&&e.pointerType==='mouse'&&!E.held){const o=E.pickAt();$('#gl').style.cursor=o?'pointer':'grab';const t=$('#tip');t.hidden=!o||!o.userData.name;if(o){t.textContent=o.userData.name;t.style.left=E.ptr.x+'px';t.style.top=E.ptr.y+'px'}}
  else if(!p&&e.pointerType==='mouse'){const o=E.pickAt();$('#gl').style.cursor=o?.userData.first||E.zoneAt()?'pointer':'default'}}; // the arrow stays visible while a tool is in the hand
/* is the finger over the rack that the tube in the hand came from? A tall tube that still floats over the water bath can hide the rack behind it, so this counts before a grip on the tube */
E.home=()=>{const k=E.held?.userData.pick,r=k&&E.lab?.racks?.find(r=>r.for.includes(k));return !!r&&E.cast([r.mesh]).length>0&&!E.zoneAt()};
E.shaken=()=>{const s=UI.step?.shake;return!s||s.small||E.lab.tubes[E.held?.userData.pick]?.m.shook>=4};
/* the finger lifts: a tap on the rack puts the tube back, and so does a slide that ends there. A slide that ends over a bath or a bottle puts it there */
E.drop=()=>{const o=E.held,rk=E.rk;E.rk=null;if(!o||!E.lab.tubes?.[o.userData.pick]||o!==(rk||o))return;const back=()=>{E.putBack();Snd.click();UI.check()};
  if(!E.far){if(rk)back();return}
  if(E.home()){if(E.shaken()&&(E.left||UI.step?.shake&&!UI.step.shake.small))back();return}
  const s=E.near(E.zoneAt),id=s?.z.id;if(!id||id===E.pz||id==='sink'||id==='flame')return;E.lab.use?.(o.userData.pick,id,s.pt,false,0,null);E.lab.use?.(o.userData.pick,id,s.pt,true,0,null)};
/* one swipe can do it all, as in the micro lab: pick up, slide to a place, rest a moment there, and the tool works */
E.swipeStart=()=>{E.sx=E.ax=E.ptr.x;E.sy=E.ay=E.ptr.y;E.rest=0;E.far=false;E.pz=undefined};
E.swipe=dt=>{const{x,y}=E.ptr;E.rest+=dt;if(Math.hypot(x-E.ax,y-E.ay)>6){E.ax=x;E.ay=y;E.rest=0}if(Math.hypot(x-E.sx,y-E.sy)>24)E.far=true};
/* a finger on the rubber top of the tool in the hand squeezes it where it is. The tool does not jump away */
E.onTool=()=>{const o=E.held,u=o.userData;if(!E.prev?.z.center||!u.H0)return false;const c=$('#gl'),q=v=>{v.project(E.cam);return[(v.x+1)/2*c.clientWidth,(1-v.y)/2*c.clientHeight]},a=q(o.getWorldPosition(V(0,0,0))),b=q(o.localToWorld(V(0,u.H0,0))),dx=b[0]-a[0],dy=b[1]-a[1],t=((E.ptr.x-a[0])*dx+(E.ptr.y-a[1])*dy)/(dx*dx+dy*dy);return t>.3&&t<1.12&&Math.hypot(E.ptr.x-a[0]-dx*t,E.ptr.y-a[1]-dy*t)<15};
E.up=e=>{if(wait&&wait.id===e.pointerId){if(e.type!=='pointerup'){wait=null;return}E.go()}const slid=dragObj==='orbit';pts.delete(e.pointerId);if(!pts.size){if(slid){if(e.pointerType!=='mouse'&&performance.now()-E.vt<60&&Math.abs(E.vel)>150)E.glide=clamp(E.vel,-900,900);E.ax_=null}else E.drop();if(E.tap)E.late=true;else E.press=false; /* a very quick tap still counts */
dragObj=null;if(E.surf){E.surf=false;const s=E.zoneAt();E.lab?.surf?.('up',s?.z,s?.pt)}}};
E.take=o=>{E.putBack(true);const u=o.userData;u.hp=u.hp||o.position.clone();u.hr=u.hr||o.rotation.clone();E.held=o;E.left=false;E.tk=E.time;E.scene.attach(o);
  u.inner.position.y=u.flip?-u.H:0;$('#tip').hidden=true;$('#drop').hidden=false;$('#drop').textContent='Put back: '+u.name.toLowerCase();$('#gl').style.cursor='default';Snd.click();E.prev=null;E.lab.onTake?.(o)};
E.putBack=()=>{const o=E.held;if(!o)return;const u=o.userData;E.held=null;E.press=false;u.inner.position.y=0;E.lab?.root.attach(o);o.position.copy(u.hp);o.rotation.copy(u.hr);$('#drop').hidden=true;$('#gl').style.cursor='grab';E.lab.onDrop?.(o)};
const plane=new THREE.Plane(V(0,1,0),0);
E.tick=dt=>{E.time+=dt;const L=E.lab;if(wait&&E.time>wait.t)E.go();E.step(dt);
  if(E.glide&&L?.picks){E.orbit(E.glide*dt*.9,0,true);E.glide*=Math.exp(-dt*5);if(Math.abs(E.glide)<25)E.glide=0} // the view keeps turning a little after a quick swipe
  const k=1-Math.exp(-dt*5);{ // the camera goes around the bench, never through it
    const c=E.cur,A=new THREE.Spherical().setFromVector3(c.pos.clone().sub(c.look)),B=new THREE.Spherical().setFromVector3(E.v.pos.clone().sub(E.v.look)),t=B.theta-A.theta;A.theta+=Math.atan2(Math.sin(t),Math.cos(t))*k;A.phi=lerp(A.phi,B.phi,k);A.radius=lerp(A.radius,B.radius,k);c.look.lerp(E.v.look,k);c.pos.setFromSpherical(A).add(c.look)}
  E.cam.position.copy(E.cur.pos);E.cam.lookAt(E.cur.look);
  const c=E.cl;// with a mouse: stay close while the tool is over a well or tube, go back when it leaves
  if(c&&E.held&&E.mouse&&E.time<c.t){const z=E.prev?.z.id;if(z&&(L?.wells?.[z]||L?.tubes?.[z]))c.t=Math.max(c.t,E.time+.35);else c.t=Math.min(c.t,E.time+.3)}const on=c&&!calm&&E.mouse&&E.time<c.t&&E.held;E.ck=(E.ck||0)+((on?1:0)-(E.ck||0))*(1-Math.exp(-dt*(on?2.6:2.2)));if(c&&E.ck>.002){E.cp=E.cp&&E.ck>.02?E.cp.lerp(c.p,1-Math.exp(-dt*6)):c.p.clone();const q=E.cam.position.distanceTo(E.cp),f=clamp(c.d/q,.55,1);E.cam.position.sub(E.cp).multiplyScalar(lerp(1,f,E.ck)).add(E.cp)}
  E.cam.updateMatrixWorld();
  if(!L)return;
  if(E.held&&!E.left&&L.racks&&!E.home())E.left=true;
  if(E.held){const o=E.held,u=o.userData;let s=E.press?E.near(E.zoneAt):E.zoneAt(),pt;
    if(s&&s.z.for&&!s.z.for.includes(u.pick))s=null;
    if(E.press)E.swipe(dt);const fast=E.press&&E.far&&E.rest<.14&&!(E.lock&&Math.hypot(E.ptr.x-E.dx,E.ptr.y-E.dy)<12);
    if(fast&&s?.z.center){s=null;E.lock=null} // while the finger slides, the tool stays under it. It goes down only where the finger rests
    let pulse=false;if(E.press){const id=s?.z.id;if(E.pz===undefined)E.pz=id||null;else if(id!==E.pz)E.pz=null;if(E.far&&id&&E.pz===null&&E.rest>.22){pulse=true;E.pz=id}}
    if(E.press&&!E.mouse&&E.far&&!s){const w=$('#gl').clientWidth,m=Math.min(44,w*.12),q=E.ptr.x<m?E.ptr.x/m-1:E.ptr.x>w-m?1-(w-E.ptr.x)/m:0;E.edge=q?(E.edge||0)+dt:0;if(E.edge>.3&&E.shaken())E.pan(clamp(q,-1,1)*dt*15,0,true)}else E.edge=0; // a tool at the edge of the picture: the view moves along
    if(!E.press)E.lock=null;else if(E.lock&&L.zones.includes(E.lock)&&Math.hypot(E.ptr.x-E.dx,E.ptr.y-E.dy)<(E.mouse?26:12))s={z:E.lock,pt:typeof E.lock.center==='function'?E.lock.center(u.pick):s?.pt||E.lock.center.clone()};else if(s?.z.center){E.lock=s.z;E.dx=E.ptr.x;E.dy=E.ptr.y}else E.lock=null;
    if(s)pt=s.pt;else{plane.constant=-(u.lift||2.2);const c=$('#gl');E.ray.setFromCamera({x:E.ptr.x/c.clientWidth*2-1,y:1-E.ptr.y/c.clientHeight*2},E.cam);pt=E.ray.ray.intersectPlane(plane,V(0,0,0))||o.position.clone();if(pt.z<-9||pt.y<0){const r=E.ray.ray,k=(-9-r.origin.z)/r.direction.z;if(k>0)r.at(k,pt)}pt.y=Math.min(pt.y,24);pt.x=clamp(pt.x,-32,34);if(pt.z>16){const r=E.ray.ray,k=(16-r.origin.z)/r.direction.z,q=r.at(k,V(0,0,0));if(k>0&&q.y>1)pt.copy(q);else pt.z=16}pt.z=clamp(pt.z,-9,24)}
    const up=s?(s.z.center?0:(s.z.gap??u.gap??(E.press?0:.7))):0,t=pt.clone();t.y+=up;
    E.gl=E.press&&!s?Math.min(1,(E.gl||0)+dt*9):0;const f=E.press&&s&&!s.z.center?1:Math.max(E.gl,1-Math.exp(-dt*18));o.position.lerp(t,f);
    const r=u.rot||[.5,0,-.5];o.rotation.x=lerp(o.rotation.x,r[0],.25);o.rotation.y=lerp(o.rotation.y,r[1],.25);o.rotation.z=lerp(o.rotation.z,r[2],.25);
    if(pulse)L.use?.(u.pick,s.z.id,pt,false,0,null);
    const same=E.prev&&s&&E.prev.z===s.z;L.use?.(u.pick,s?.z.id||null,pt,E.press,dt,same&&E.prev.press===E.press?E.prev.pt:null);
    E.prev=s?{z:s.z,pt:pt.clone(),press:E.press}:null}
  E.tap=false;if(E.late){E.late=false;if(!pts.size)E.press=false}
  L.tick?.(dt);{const b=$('#side'),q=Math.round(E.along().f*1000);if(b&&q!==E.sf){E.sf=q;b.firstElementChild.style.left=`calc((100% - max(128px,44%))*${q/1000})`;b.setAttribute('aria-valuenow',Math.round(q/10))}}
  E.guide(dt)};
/* arrow label over the next thing to touch */
E.guide=()=>{const g=$('#goal'),st=UI.step;let a=st?.at&&(typeof st.at==='function'?st.at():st.at);if(!a||!store.get('pointers',SETUP.pointers)){g.hidden=true;return}
  const p=a.p.clone().project(E.cam),c=$('#gl');g.hidden=p.z>1||$('#app').className==='home';g.textContent=a.t;const w=c.clientWidth,hw=Math.max(40,(g.offsetWidth||90)/2+8);
  g.style.left=clamp((p.x+1)/2*w,hw,w-hw)+'px';g.style.top=clamp((1-p.y)/2*c.clientHeight+(calm?0:Math.sin(E.time*4)*4),52,c.clientHeight-60)+'px'};
E.unload=()=>{E.putBack();$('#shk').hidden=$('#pad').hidden=true;if(E.lab){E.scene.remove(E.lab.root);E.lab.root.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m&&!m.userData.keep){m.map?.dispose();m.dispose()}})}
  E.lab=null;UI.step=null;UI.lab=null};
E.load=lab=>{E.unload();$('#hud').innerHTML='';E.lab=null;UI.step=null;E.r.toneMappingExposure=1.42;lab.root=new THREE.Group();lab.picks=[];lab.zones=[];E.scene.add(lab.root);lab.build();E.lab=lab;E.view(lab.start);E.cur.pos.copy(E.v.pos);E.cur.look.copy(E.v.look)};
/* helpers for labs */
E.tool=(lab,o,o2)=>{const g=new THREE.Group();g.add(o);Object.assign(g.userData,{tool:true,inner:o},o2);g.position.set(...o2.at);const H=o2.hit||[1.1,8];g.userData.H0=H[1];const hit=new THREE.Mesh(new THREE.CylinderGeometry(H[0],H[0],H[1]));hit.position.y=H[1]/2;hit.visible=false;o.add(hit);lab.root.add(g);lab.picks.push(g);return g};
E.thing=(lab,o,id,name,extra={})=>{Object.assign(o.userData,{pick:id,name},extra);if(!o.parent)lab.root.add(o);lab.picks.push(o);return o};
E.zone=(lab,id,geo,pos,o={})=>{const m=new THREE.Mesh(geo);m.visible=false;m.position.set(...pos);if(o.rx)m.rotation.x=o.rx;(o.parent||lab.root).add(m);const z={id,mesh:m,...o};lab.zones.push(z);return z};

/* small sounds, off until first touch */
const Snd={on:store.get('sound',true),wake(){if(this.c)return;try{this.c=new (window.AudioContext||webkitAudioContext)()}catch{}},
  tone(f,t=.08,g=.05,type='sine',to){if(!this.c||!this.on)return;const o=this.c.createOscillator(),a=this.c.createGain(),n=this.c.currentTime;o.type=type;o.frequency.value=f;if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(a).connect(this.c.destination);o.start();o.stop(n+t)},
  click(){this.tone(700,.05,.04,'square')},drop(){this.tone(900,.12,.06,'sine',300)},good(){this.tone(620,.12,.05);setTimeout(()=>this.tone(930,.18,.05),90)},bad(){this.tone(200,.25,.06,'sawtooth',120)},
  hiss(t=.3,g=.04){if(!this.c||!this.on)return;const b=this.c.createBuffer(1,this.c.sampleRate*t,this.c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=this.c.createBufferSource(),a=this.c.createGain();a.gain.value=g;s.buffer=b;s.connect(a).connect(this.c.destination);s.start()}};

for(const k of['tone','hiss']){const f=Snd[k];Snd[k]=function(...a){try{return f.apply(this,a)}catch{}}} // a sound problem must never stop the lab

/* guide panel */
const UI={step:null,
  /* amounts and reagent names in green, as in the video */
  mark:t=>t.replace(/(\d[\d.–]*(?: to \d+)? ?(?:drops?|cm³|mL|minutes|°C|°C each)|a drop|a few drops|acidified potassium dichromate|Brady's reagent|sodium hydrogen carbonate|silver nitrate|sodium hydroxide|ammonia|ethanol|bromine water|amylase solution|starch solution|Benedict's reagent|acidic solution|neutral solution|alkaline solution|ice bath|developing solvent|TLC plate|pencil|water baths?|bung|goggles)/gi,'<em>$1</em>'),
  toast(t,k=''){const e=$('#toast');e.textContent=t;e.className='show '+k;clearTimeout(UI.tt);UI.tt=setTimeout(()=>e.className='',2600+t.length*35);if(k==='bad')Snd.bad();if(k==='good')Snd.good()},
  hud(id,html){let e=document.getElementById('h-'+id);if(html==null){e?.remove();return}if(!e){e=document.createElement('div');e.id='h-'+id;$('#hud').append(e)}if(e.innerHTML!==html)e.innerHTML=html},
  open(lab){UI.lab=lab;UI.step=null;UI.reported=false;
    $('#panel').innerHTML=`<div class="top"><button class="btn" id="back">‹ All labs</button><button class="btn" id="again">Restart test</button><button class="btn" id="snd">Sound ${Snd.on?'on':'off'}</button></div>
    <div class="bar"><i id="prog"></i></div><div id="now"></div><div id="ctl"></div><div id="redos"></div><div id="rep"></div><details><summary class="btn" style="margin-top:14px;padding-top:9px">All steps</summary><ol id="steps">${lab.steps.map(s=>`<li>${s.t}</li>`).join('')}</ol></details>`;
    const nt=SETUP.tests.indexOf(lab.id);$('#course').textContent=lab.course||SETUP.course||'';$('#pill i').textContent=lab.tag?lab.tag:nt<0?'':`Test ${nt+1} of ${SETUP.tests.length}`;$('#pill b').textContent=lab.title;
    $('#back').onclick=()=>App.home();$('#again').onclick=()=>App.open(lab.id);$('#snd').onclick=e=>{Snd.on=!Snd.on;store.set('sound',Snd.on);e.target.textContent='Sound '+(Snd.on?'on':'off')};UI.check()},
  check(){const L=UI.lab;if(!L||E.lab!==L)return;let i=L.steps.findIndex(s=>!(s.ok=s.ok||!!s.done()));if(i<0)i=L.steps.length;const s=L.steps[i]||null;UI.shk(s);UI.pad(L.pad?.());
    if(s===UI.step&&UI.i===i)return;if(L.snap&&s){L.snaps=(L.snaps||[]).slice(0,i);L.snaps[i]=L.snap()}const first=UI.i===undefined||UI.step===null;UI.step=s;UI.i=i;if(!first)Snd.good();
    $('#prog').style.width=i/L.steps.length*100+'%';[...$('#steps').children].forEach((li,j)=>li.className=j<i?'ok':j===i?'on':'');
    const n=$('#now');n.hidden=!s;if(s)n.innerHTML=`<span class="n"><small>STEP</small>${i+1}</span><b>${UI.mark(s.t)}</b><p>${s.how}</p>${s.why?`<details><summary>Dr. NAM says: why?</summary><p>${s.why}</p></details>`:''}`;
    $('#redos').innerHTML=s?`<div class="redo"><button class="btn" id="redo">↺ Restart this step</button>${L.snaps?.slice(0,i).some(Boolean)?'<button class="btn" id="prev">‹ Go back a step</button>':''}</div>`:'';if(s){$('#redo').onclick=()=>UI.redo(i);const p=$('#prev');if(p)p.onclick=()=>{let k=i-1;while(k>0&&!L.snaps[k])k--;UI.redo(k)}}
    if(s?.view){const v=s.view;setTimeout(()=>{if(UI.step===s)E.view(v)},first?0:500)}
    $('#ctl').innerHTML='';s?.ui?.($('#ctl'));const wk=!s||!!$('#ctl').querySelector('.recrow,.opts,table,p,input,select,textarea,.go+.go');if($('#app').classList.contains('work')!==wk){$('#app').classList.toggle('work',wk);E.resize()}$('#panel').scrollTop=0;
    if(!s)UI.report(L)},
  /* start step k again from the way the bench was when that step began */
  redo(k){const L=UI.lab,s=L?.snaps?.[k];if(!s)return;E.putBack();E.cl=null;L.unsnap(s);L.steps.forEach((q,j)=>{q.ok=j<k});$('#hud').innerHTML='';$('#rep').innerHTML='';UI.reported=false;UI.step=null;UI.i=undefined;UI.check();UI.toast(`Step ${k+1} starts again.`,'')},
  /* a shake button on the picture, for the steps that need it */
  shk(s){const b=$('#shk'),on=!!s?.shake&&(!s.shake.when||s.shake.when());b.hidden=!on;if(on){b.textContent=s.shake.t;b.className=s.shake.small?'small':'';b.onclick=s.shake.f}},
  /* minus and plus on the picture, for a knob on a machine: p={html,down,up} */
  pad(p){const b=$('#pad');b.hidden=!p;if(!p)return;const t=b.children[1];if(t.innerHTML!==p.html)t.innerHTML=p.html;b.children[0].onclick=p.down;b.children[2].onclick=p.up},
  btn(el,t,f){const b=document.createElement('button');b.className='go';b.textContent=t;b.onclick=f;el.append(b);return b},
  report(L){if(UI.reported)return;UI.reported=true;const r=L.report(),s=r.filter(x=>x[0]).length;const best=store.get('best',{});best[L.id]=Math.max(best[L.id]||0,Math.round(s/r.length*100));store.set('best',best);
    const e=$('#rep');e.innerHTML=`<h2 style="margin-top:14px">${s} of ${r.length} done well</h2><ul class="rep">${r.map(([ok,t,d])=>`<li class="${ok?'y':'n'}">${t}${d?`<small>${d}</small>`:''}</li>`).join('')}</ul><label for="who">Your name or student ID, for the report</label><input type="text" id="who" autocomplete="off">`;$('#who').value=store.get('who','');$('#who').oninput=ev=>store.set('who',ev.target.value);
    UI.btn(e,'Copy my lab report',async ev=>{const t=`${L.title}\n${L.unitTitle||SETUP.title} (${SETUP.app})\nStudent: ${$('#who').value||'-'}\nDate: ${new Date().toLocaleString()}\nScore: ${s}/${r.length}\n`+r.map(([ok,a,d])=>`${ok?'[OK]':'[Improve]'} ${a}${d?' - '+d:''}`).join('\n')+(L.extra?.()||'');try{await navigator.clipboard.writeText(t);ev.target.textContent='Copied. Paste it to your lecturer.'}catch{ev.target.textContent='Copy was blocked. Take a screenshot instead.'}});
    UI.btn(e,L.again||'Repeat this test',()=>App.open(L.id));UI.btn(e,L.next?'Go to the next part':'Go to the next test',()=>L.next?App.open(L.next):App.home());$('#panel').scrollTop=0}
};
