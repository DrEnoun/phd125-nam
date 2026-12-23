/* PHD125 · fills the video slots on the chapter Videos pages and the Practical Lab page.
   Each slot is <div class="slot" data-v="1.1" data-title="...">. The videos come from js/videos.js. */
(function(){
const ROOT=(document.currentScript&&document.currentScript.src||'').replace(/js\/videopage\.js.*$/,'');
const V=window.NAMVIDEOS||{},body=document.body,topic=body.dataset.topic,KEY='phd125:'+topic+':video';
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let seen=(get(KEY)||{}).seen||[];
const ytId=u=>{const m=String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);return m?m[1]:''};
const slots=[...document.querySelectorAll('.slot')];
function count(){const have=slots.filter(s=>V[s.dataset.v]),n=have.filter(s=>seen.includes(s.dataset.v)).length,el=document.getElementById('count');
 el.textContent=!have.length?'Videos are on the way. See you soon!':have.length+' of '+slots.length+' videos ready'+(n?' · '+n+' watched ✓':'')}
function mark(id,on){seen=seen.filter(x=>x!==id);if(on)seen.push(id);put(KEY,{seen,t:Date.now()});slots.forEach(tick);count()}
function tick(s){const b=s.querySelector('.seen');if(!b)return;const on=seen.includes(s.dataset.v);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Watched':'Mark as watched'}
function started(){if(/^ch/.test(topic))put('phd125:last',{topic,act:'video',t:Date.now()})}
slots.forEach(s=>{const id=s.dataset.v,src=(V[id]||'').trim(),title=s.dataset.title,box=s.querySelector('.frame');
 if(!src){s.classList.add('soon');box.innerHTML='<p><b>Coming soon</b>This video is on its way.</p>';return}
 const yt=ytId(src);
 if(yt){const b=document.createElement('button');b.type='button';b.className='yt';b.setAttribute('aria-label','Play '+title);
  b.style.backgroundImage='url(https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg)';b.innerHTML='<span aria-hidden="true">▶</span>';
  b.onclick=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+yt+'?autoplay=1&rel=0&playsinline=1';f.title=title;
   f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.replaceChildren(f);started()};
  box.replaceChildren(b)}
 else{const url=/^https?:/.test(src)?src:ROOT+src,v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';
  v.setAttribute('aria-label',title);v.poster=url.replace(/\.\w+$/,'.jpg');v.src=url;
  v.addEventListener('play',()=>{started();document.querySelectorAll('video').forEach(o=>{if(o!==v)o.pause()})});
  v.addEventListener('timeupdate',()=>{if(v.duration&&v.currentTime>v.duration*.9&&!seen.includes(id))mark(id,true)});
  v.addEventListener('error',()=>{box.innerHTML='<p><b>Oops!</b>Please try again.</p>'});
  box.replaceChildren(v)}
 const b=document.createElement('button');b.type='button';b.className='seen';b.onclick=()=>mark(id,!seen.includes(id));s.querySelector('.row').appendChild(b);tick(s)});
count();
if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el)el.scrollIntoView()}
})();
