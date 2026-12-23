/* The landing page: a presentation that moves with the scroll, as in the Virtual Micro Lab. Each slide has a picture you can pinch to zoom.
   The texts and pictures are in settings.js, under slides. */
const mixv=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const Deck={i:0,Z:{z:1,x:0,y:0},
 init(){const d=$('#deck'),S=this.S=[{id:null,...SETUP.slides.cover,t:SETUP.app},...PRACTICALS.map(p=>p.id).filter(k=>SETUP.slides[k]).map(k=>({id:k,w:760,h:504,...SETUP.slides[k]}))];
  $('#slides').innerHTML=S.map((s,i)=>`<article data-i="${i}" class="${i?'':'cover'}"><div class="pic" data-i="${i}"><img src="img/${s.img}" width="${s.w}" height="${s.h}" alt="" draggable="false" style="--r:${s.w/s.h}"></div>
   <div class="say"><${i?'h2':'h1'}>${s.t}</${i?'h2':'h1'}><p>${s.d}</p>${s.s?`<ul>${s.s.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<div class="acts"><button class="go" data-s="${s.id||''}">${s.id?'Start':'Choose a practical'}</button>${s.id?`<button class="parts" data-p="${s.id}">All parts</button><button class="parts" data-r="${s.id}">Restart</button>`:''}<em class="best" role="status"></em></div>${i?'':'<small>A practice simulation. Follow your own lab manual and the safety rules in the real lab.</small>'}</div></article>`).join('');
  $('#track').innerHTML=S.map(()=>'<i></i>').join('');$('#dots').innerHTML=S.map((s,i)=>`<button data-i="${i}" aria-label="${s.t}"></button>`).join('');
  this.el=[...document.querySelectorAll('#slides article')];this.dots=[...$('#dots').children];
  d.addEventListener('scroll',()=>{if(!this.raf)this.raf=requestAnimationFrame(()=>{this.raf=0;this.draw()})},{passive:true});
  new ResizeObserver(()=>{if(!this.on)return;d.scrollTop=this.i*d.clientHeight;this.draw()}).observe(d);
  $('#slides').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){this.restart(b);return}this.calm();if(b.dataset.p){this.show(true,b.dataset.p);return}Snd.wake();const s=b.dataset.s;s?App.open(App.next(s).k):this.go(1)};
  $('#dots').onclick=e=>{const b=e.target.closest('button');if(b){this.show(false);this.go(+b.dataset.i)}};
  $('#all').onclick=()=>this.show($('#menu').hidden);$('#next').onclick=()=>this.go(this.i+1);$('#deck').addEventListener('click',e=>{if(!e.target.closest('button'))this.show(false)});
  $('#pin').onclick=()=>this.zoom(1.5);$('#pout').onclick=()=>this.zoom(1/1.5);
  addEventListener('keydown',e=>{if(!this.on||/^(INPUT|SELECT)$/.test(e.target.tagName))return;if(e.key==='Escape'){this.show(false);this.reset();return}if(!$('#menu').hidden)return;const s={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(s){e.preventDefault();this.go(this.i+s)}});
  this.pinch(d)},
 /* Restart on a slide: the first tap asks, the second tap clears the scores and results of this practical */
 restart(b){const id=b.dataset.r,m=b.parentNode.querySelector('.best');if(this.sure!==id){this.calm();this.sure=id;b.textContent='Tap again';m.textContent='This clears your scores and results.';this.st=setTimeout(()=>this.calm(),6000);return}
  clearTimeout(this.st);this.sure=null;App.clear(id);this.texts();b.parentNode.querySelector('.best').textContent='All clear. You can start fresh.'},
 calm(){if(!this.sure)return;clearTimeout(this.st);this.sure=null;this.texts()},
 texts(){this.el.forEach((e,i)=>{const s=this.S[i];if(!s.id)return;const n=App.next(s.id);e.querySelector('.go').textContent=n.n===0?'Start':n.n<n.of?'Continue':'Do it again';e.querySelector('.best').textContent=n.n?`${n.n} of ${n.of} done`:'';e.querySelector('[data-p]').hidden=n.of<2;e.querySelector('[data-r]').textContent='Restart'})},
 /* the list of all parts. id: scroll to this practical */
 show(v,id){const m=$('#menu');m.hidden=!v;$('#all').setAttribute('aria-expanded',v);$('#all').textContent=v?'Close':'All practicals';if(v)m.scrollTop=id?$('#p-'+id).offsetTop-14:0},
 go(i){this.reset();const d=$('#deck');d.scrollTo({top:clamp(i,0,this.S.length-1)*d.clientHeight,behavior:calm?'auto':'smooth'})},
 draw(){const d=$('#deck'),h=d.clientHeight,S=this.S;if(!h)return;const f=clamp(d.scrollTop/h,0,S.length-1),n=Math.round(f),wide=d.clientWidth>820;
  if(n!==this.i){this.reset();this.calm();this.i=n}
  const hex=c=>[1,3,5].map(k=>parseInt(c.substr(k,2),16)),a=Math.floor(f),b=Math.min(a+1,S.length-1);$('#deckview').style.background=`rgb(${mixv(hex(S[a].bg),hex(S[b].bg),f-a).map(Math.round)})`;
  this.el.forEach((e,i)=>{const x=i-f,q=Math.abs(x);e.style.visibility=q<1?'visible':'hidden';e.inert=q>=.5;e.classList.toggle('on',q<.3);const pic=e.firstElementChild,say=e.lastElementChild;
   pic.style.opacity=clamp(1.12-q*1.45);say.style.opacity=clamp(1-q*2.4);
   if(!calm){pic.style.transform=x>0?`translate(${x*(wide?22:14)}%,${x*30}%) scale(${1-x*.45}) rotate(${x*7}deg)`:`translateY(${x*34}%) scale(${1-x*.55}) rotate(${x*4}deg)`;say.style.transform=`translateY(${x*(x>0?150:90)}px)`}});
  this.dots.forEach((b,i)=>b.setAttribute('aria-current',i===n));$('#next').hidden=n===S.length-1},
 /* zoom one picture: z = scale, x and y = shift */
 img(){return this.el[this.i].querySelector('img')},
 paint(){const Z=this.Z,m=this.img(),k=(Z.z-1)/2+.15*(Z.z>1),W=m.offsetWidth*k,H=m.offsetHeight*k;Z.x=clamp(Z.x,-W,W);Z.y=clamp(Z.y,-H,H);m.style.transform=Z.z===1?'':`translate(${Z.x}px,${Z.y}px) scale(${Z.z})`;$('#home').classList.toggle('zoomed',Z.z>1.02)},
 zoom(f,cx,cy){const Z=this.Z,o=Z.z,m=this.img();Z.z=clamp(o*f,1,5);if(cx!==undefined){const r=m.parentNode.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2,k=Z.z/o;Z.x=px-(px-Z.x)*k;Z.y=py-(py-Z.y)*k}if(Z.z<1.03){Z.z=1;Z.x=Z.y=0}this.paint()},
 reset(){if(this.Z.z!==1&&this.el){this.Z={z:1,x:0,y:0};this.paint()}},
 pinch(d){let g=null,last=null,tap=0,m=null,gs=1;const T=e=>{const[a,b]=e.touches;return{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}},one=e=>({x:e.touches[0].clientX,y:e.touches[0].clientY}),mv=(x,y)=>{this.Z.x+=x;this.Z.y+=y;this.paint()};
  d.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();g=T(e);last=null}else if(this.Z.z>1&&e.target.closest('.pic'))last=one(e);
   if(e.touches.length===1&&e.target.closest('.pic')){const n=Date.now(),t=e.touches[0];if(n-tap<300){e.preventDefault();this.Z.z>1?this.reset():this.zoom(2.4,t.clientX,t.clientY);last=null;tap=0}else tap=n}},{passive:false});
  d.addEventListener('touchmove',e=>{tap=0;if(e.touches.length===2&&g){if(e.cancelable)e.preventDefault();const n=T(e);this.zoom(n.d/g.d,n.x,n.y);if(this.Z.z>1)mv(n.x-g.x,n.y-g.y);g=n}else if(last&&this.Z.z>1){if(e.cancelable)e.preventDefault();const t=one(e);mv(t.x-last.x,t.y-last.y);last=t}},{passive:false});
  const end=e=>{if(e.touches.length<2)g=null;if(!e.touches.length)last=null;else if(this.Z.z>1)last=one(e)};d.addEventListener('touchend',end);d.addEventListener('touchcancel',end);
  d.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();this.zoom(Math.exp(-e.deltaY*.01),e.clientX,e.clientY)}},{passive:false});
  d.addEventListener('gesturestart',e=>{e.preventDefault();gs=1});d.addEventListener('gesturechange',e=>{e.preventDefault();if(!g)this.zoom(e.scale/gs,e.clientX,e.clientY);gs=e.scale});
  d.addEventListener('mousedown',e=>{if(this.Z.z>1&&e.target.closest('.pic')){e.preventDefault();m=[e.clientX,e.clientY]}});addEventListener('mousemove',e=>{if(m){mv(e.clientX-m[0],e.clientY-m[1]);m=[e.clientX,e.clientY]}});addEventListener('mouseup',()=>m=null)},
 /* id: the practical whose slide shows first */
 open(id){this.on=true;this.show(false);this.texts();
  const i=id?this.S.findIndex(s=>s.id===id):this.i,d=$('#deck');this.i=Math.max(0,i);d.style.scrollSnapType='none';d.scrollTop=this.i*d.clientHeight;d.style.scrollSnapType='';this.draw()},
 close(){this.on=false;this.calm();this.show(false);this.reset()}};
