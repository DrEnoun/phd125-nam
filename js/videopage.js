/* PHD125 · fills the video slots on the chapter Videos pages.
   Each slot is <div class="slot" data-v="1.1" data-title="...">. The videos come from js/videos.js.
   A slot can hold one video, or several parts in order. */
(function(){
const ROOT=(document.currentScript&&document.currentScript.src||'').replace(/js\/videopage\.js.*$/,'');
const V=window.NAMVIDEOS||{},topic=document.body.dataset.topic,KEY='phd125:'+topic+':video';
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let seen=(get(KEY)||{}).seen||[];
const ytId=u=>{const m=String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);return m?m[1]:''};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const slots=[...document.querySelectorAll('.slot')],ids=[],ticks={};
function count(){const n=ids.filter(i=>seen.includes(i)).length;
 document.getElementById('count').textContent=!ids.length?'Videos are on the way. See you soon!':ids.length+(ids.length>1?' videos':' video')+' ready'+(n?' · '+n+' watched ✓':'')}
function mark(id,on){seen=seen.filter(x=>x!==id);if(on)seen.push(id);put(KEY,{seen,t:Date.now()});tick(id);count()}
function tick(id){const b=ticks[id],on=seen.includes(id);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Watched':'Mark as watched'}
function started(){if(/^ch/.test(topic))put('phd125:last',{topic,act:'video',t:Date.now()})}
function player(src,id,title){const box=el('div','frame'),yt=ytId(src);
 if(yt){const b=el('button','yt');b.type='button';b.setAttribute('aria-label','Play '+title);
  b.style.backgroundImage='url(https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg)';b.innerHTML='<span aria-hidden="true">▶</span>';
  b.onclick=()=>{const f=el('iframe');f.src='https://www.youtube-nocookie.com/embed/'+yt+'?autoplay=1&rel=0&playsinline=1';f.title=title;
   f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.replaceChildren(f);started()};
  box.append(b)}
 else{const url=/^https?:/.test(src)?src:ROOT+src,v=el('video');v.controls=true;v.playsInline=true;v.preload='metadata';
  v.setAttribute('aria-label',title);v.poster=url.replace(/\.\w+$/,'.jpg');v.src=url;
  v.addEventListener('play',()=>{started();document.querySelectorAll('video').forEach(o=>{if(o!==v)o.pause()})});
  v.addEventListener('timeupdate',()=>{if(v.duration&&v.currentTime>v.duration*.9&&!seen.includes(id))mark(id,true)});
  v.addEventListener('error',()=>{box.innerHTML='<p><b>Oops!</b>Please try again.</p>'});
  box.append(v)}
 return box}
slots.forEach(s=>{const n=s.dataset.v,val=V[n],many=Array.isArray(val),list=(many?val:val?[['',val]]:[]).filter(p=>p[1]),out=s.querySelector('.vids');
 if(!list.length){s.classList.add('soon');out.innerHTML='<div class="frame"><p><b>Coming soon</b>This video is on its way.</p></div>';return}
 list.forEach(([name,src],i)=>{const id=many?n+'-'+(i+1):n,label=many?'Part '+(i+1)+' · '+name:'',title=s.dataset.title+(label?' · '+label:'');ids.push(id);
  if(label)out.append(el('h3','part',label));
  out.append(player(src,id,title));
  const row=el('div','vrow'),yt=ytId(src),b=ticks[id]=el('button','seen');
  if(yt){const a=el('a','','Watch on YouTube');a.href='https://www.youtube.com/watch?v='+yt;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','Watch '+title+' on YouTube');a.onclick=started;row.append(a)}
  b.type='button';b.onclick=()=>mark(id,!seen.includes(id));row.append(b);out.append(row);tick(id)})});
count();
if(location.hash){const e=document.getElementById(location.hash.slice(1));if(e)e.scrollIntoView()}
})();
