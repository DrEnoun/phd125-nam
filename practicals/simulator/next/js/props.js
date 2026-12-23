/* Look of the lab: materials, light, room and soft background. Shapes follow the 3D Practical 2 video. 1 unit = 1 cm. */
const mat=(color,rough=.5,metal=0,x={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...x});
const coat=(color,rough=.3,cc=.5,x={})=>new THREE.MeshPhysicalMaterial({color,roughness:rough,clearcoat:cc,clearcoatRoughness:.08,...x});
const white=()=>coat('#e7e7e4',.34,.25),porcelain=()=>coat('#e9e9e6',.2,.8),black=()=>mat('#1d1e20',.42),rubber=()=>mat('#18181a',.6);
const mesh=(g,m,x=0,y=0,z=0,cast=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast&&!m.transparent;o.receiveShadow=true;return o};
const cyl=(r,h,m,x,y,z,r2=r,s=40)=>mesh(new THREE.CylinderGeometry(r2,r,h,s),m,x,y,z);
const V2=a=>new THREE.Vector2(a[0],a[1]);
const lathe=(p,m,x=0,y=0,z=0,s=64)=>mesh(new THREE.LatheGeometry(p.map(V2),s),m,x,y,z);
const grp=(...a)=>{const g=new THREE.Group();a.forEach(o=>g.add(o));return g};
const tex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').clearRect(0,0,w,h);f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
/* round the inner corners of a lathe profile */
const soft=(p,rad=.1,n=4)=>{const o=[p[0]];for(let i=1;i<p.length-1;i++){const a=V2(p[i-1]),b=V2(p[i]),c=V2(p[i+1]),r=Math.min(rad,a.distanceTo(b)*.49,c.distanceTo(b)*.49),s=a.sub(b).normalize().multiplyScalar(r).add(b),e=c.sub(b).normalize().multiplyScalar(r).add(b);for(let k=0;k<=n;k++){const t=k/n;o.push([s.x*(1-t)**2+b.x*2*t*(1-t)+e.x*t*t,s.y*(1-t)**2+b.y*2*t*(1-t)+e.y*t*t])}}o.push(p[p.length-1]);return o};
/* box with round edges */
const rgeo=(w,h,d,r=.15,k=3)=>{const s=k*2+1,g=new THREE.BoxGeometry(1,1,1,s,s,s).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,b=V(w/2-r,h/2-r,d/2-r),e=.5/s,v=V(0,0,0),q=V(0,0,0);
 // the middle strip of each face becomes the flat side, the other strips make the round edge
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const f=n.getX(i)?'x':n.getY(i)?'y':'z';q.copy(v);['x','y','z'].forEach(a=>{const t=Math.abs(v[a]);v[a]=a===f?Math.sign(v[a])*.5:Math.sign(v[a])*Math.max(0,(t-e)/(.5-e))*.5;q[a]=Math.sign(q[a])});v.normalize();p.setXYZ(i,b.x*q.x+v.x*r,b.y*q.y+v.y*r,b.z*q.z+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}return g};
const box=(w,h,d,m,x,y,z,r=Math.min(w,h,d)*.18)=>mesh(rgeo(w,h,d,Math.min(r,.35)),m,x,y,z);

/* ---- glass and liquid. The edge gets denser and shows the room behind it, like real thin glass ---- */
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.3+n3(p*4.3)*.15;}`;
const BENT=`vec3 bent(vec3 n,float eta){
#ifdef ENVMAP_TYPE_CUBE_UV
 vec3 r=inverseTransformDirection(refract(-normalize(vViewPosition),n,eta),viewMatrix);return textureCubeUV(envMap,r,.12).rgb*envMapIntensity;
#else
 return vec3(.3);
#endif
}`;
const glass=(o=.05,c='#eef4f3',edge=.85,x={})=>{const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.03,metalness:0,ior:1.5,transparent:true,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.15,...x});
 m.onBeforeCompile=s=>{s.uniforms.gA={value:o};s.uniforms.gE={value:edge};s.uniforms.gT={value:m.userData.glow||0};s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nuniform float gA;uniform float gE;uniform float gT;\n'+BENT).replace('#include <opaque_fragment>',`
  float nv=abs(dot(normalize(vViewPosition),normal)),ed=pow(1.-nv,1.9);vec3 sp=totalSpecular;float sl=clamp(max(sp.r,max(sp.g,sp.b))*1.1,0.,1.);
  float ba=clamp(gA+ed*gE,0.,.96);vec3 bc=diffuse*(bent(normal,.72)*mix(1.,.1,ed)+diffuse*gT);float al=ba+sl*(1.-ba);outgoingLight=(bc*ba+sp*(1.-ba*.4))/max(al,.001);diffuseColor.a=al;
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'glass';return m};
/* liquid(): color A turns into color B behind an uneven front, as in the video. k = how cloudy (0 clear, 1 solid) */
const liquid=(mode='z')=>{const u={cA:{value:new THREE.Color('#fff')},cB:{value:new THREE.Color('#fff')},kA:{value:0},kB:{value:0},pr:{value:0},top:{value:1},dn:{value:.2},tm:{value:0},md:{value:mode==='r'?1:0}};
 const m=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.04,ior:1.33,transparent:true,depthWrite:false,envMapIntensity:1.1});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lp;').replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nvarying vec3 lp;uniform vec3 cA;uniform vec3 cB;uniform float kA;uniform float kB;uniform float pr;uniform float top;uniform float dn;uniform float tm;uniform float md;\n'+NOISE+BENT)
  .replace('#include <color_fragment>',`#include <color_fragment>
   float ns=fb(lp*vec3(2.2,1.6,2.2)+tm*.12),ds=md>.5?length(lp.xz)*1.1:(top-lp.y)/max(top,.6);float fr=smoothstep(0.,.55,pr*2.3-ds*.9-ns*.75);fr=mix(fr,pr,.25);
   vec3 lc=mix(cA,cB,fr);if(md>.5)lc=pow(lc,vec3(1.3))*.72;float kc=mix(kA,kB,fr),gr=fb(lp*9.);diffuseColor.rgb=lc*mix(1.,.84+.3*gr,kc);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,kc);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(kc>.05){float e=.05;vec3 q=lp*9.;normal=normalize(normal-.35*(viewMatrix*vec4(vec3(fb(q+vec3(e*9.,0,0))-gr,fb(q+vec3(0,e*9.,0))-gr,fb(q+vec3(0,0,e*9.))-gr),0.)).xyz*kc*.9);}')
  .replace('#include <opaque_fragment>',`
   float nv=abs(dot(normalize(vViewPosition),normal)),ed=pow(1.-nv,2.);vec3 sp=totalSpecular;float sl=clamp(max(sp.r,max(sp.g,sp.b)),0.,1.);
   vec3 seen=bent(normal,.75)*lc*(md>.5?.8:1.15)*mix(1.05,.45,ed)+lc*lc*(md>.5?.62:.3)*dn;float a0=md>.5?mix(.86,.97,dn):mix(.42,.93,dn);
   vec3 body=mix(seen,totalDiffuse,md>.5?max(kc,.55):kc);float ba=mix(clamp(a0+ed*.4,0.,.97),1.,kc);float al=ba+sl*(1.-ba);outgoingLight=(body*ba+sp*(1.-ba*.25))/max(al,.001);diffuseColor.a=al;
   #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'liquid';m.setState=(A,B,p,ka,kb,d)=>{u.cA.value.copy(A);u.cB.value.copy(B);u.pr.value=p;u.kA.value=ka;u.kB.value=kb;u.dn.value=d};return m};
const LIN=(r,g,b)=>new THREE.Color(r,g,b);

/* ---- printed labels ---- */
const FONT='Arial,"Liberation Sans",Helvetica,sans-serif';
const label=(text,w=2,h=1,bg='#f7f6f2',ink='#1a1a1a',size=.42)=>{const L=text.split('\n');return mat('#fff',.72,0,{envMapIntensity:.8,map:tex(256*w/h|0,256,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';let s=H*size;c.font=`700 ${s}px ${FONT}`;const m=Math.max(...L.map(t=>c.measureText(t).width));if(m>W*.82){s*=W*.82/m;c.font=`700 ${s}px ${FONT}`}L.forEach((t,i)=>c.fillText(t,W/2,H/2+(i-(L.length-1)/2)*s*1.08+s*.04))})})};
/* bottle label: b = {w: hazard word, big: [...], small: [...], band: color} */
const blabel=(b,W=1000,H=620)=>mat('#fff',.72,0,{envMapIntensity:.8,map:tex(W,H,c=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,W,H);let y=0;c.textAlign='center';c.textBaseline='middle';if(b.w||b.band){c.fillStyle=b.band||'#d9a514';c.fillRect(0,0,W,108);y=108}
 const put=(t,yy,s,bold)=>{c.font=`${bold?700:400} ${s}px ${FONT}`;const m=c.measureText(t).width;if(m>W*.66){s*=W*.66/m;c.font=`${bold?700:400} ${s}px ${FONT}`}c.fillText(t,W/2,yy)};c.fillStyle='#1a1a1a';if(b.w)put(b.w,58,68,1);
 const sm=b.small||[],hs=sm.length*82,hb=(H-y-30-hs)/b.big.length,s=Math.min(hb*1.02,b.max||190);b.big.forEach((t,i)=>put(t,y+18+hb*(i+.5),s,1));sm.forEach((t,i)=>put(t,H-hs-12+82*(i+.45),60,0))})});
const wrap=(r,h,y,arc,m)=>mesh(new THREE.CylinderGeometry(r,r,h,48,1,true,-arc/2,arc),m,0,y,0,false);
const tag=(t,w,h,x,y,z,bg,ink,size)=>mesh(new THREE.PlaneGeometry(w,h),label(t,w,h,bg,ink,size),x,y,z,false);
/* soft dark contact under an object */
let blobT;const blob=(rx,rz=rx,x=0,z=0,o=.62)=>{blobT=blobT||tex(128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.52,'rgba(0,0,0,.85)');g.addColorStop(.72,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
 const m=mesh(new THREE.PlaneGeometry(rx*2.9,rz*2.9),new THREE.MeshBasicMaterial({map:blobT.clone(),transparent:true,opacity:o,depthWrite:false,toneMapped:false}),x,.03,z,false);m.material.map.needsUpdate=true;m.rotation.x=-Math.PI/2;m.renderOrder=-8;m.receiveShadow=false;return m};

/* ---- room, light and the soft background ---- */
E.lights=s=>{s.environment=E.env;const d=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);s.add(l,l.target);return l};
 const k=d('#fffaf2',1.5,-34,62,-6);d('#fff9f0',.8,20,80,24);d('#e6eeff',.75,40,40,70);return k};
E.envScene=()=>{const e=new THREE.Scene(),q=(c,k,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),depthTest:false,depthWrite:false}));m.position.set(x,y,z);m.renderOrder=e.children.length;e.add(m)};
 e.background=new THREE.Color('#5a5d60').multiplyScalar(1.5);q('#2a2928',1,0,-6,0,60,2,60);q('#d6d8da',1.05,0,6,-28,80,24,1);q('#15161a',1,0,-4,-27,80,3,1.4);q('#fff',7,-20,15,-10,8,1,12);q('#fff',5,8,20,2,6,1,24);q('#fff',4,0,19,-24,40,1,4);q('#e8f0ff',1.3,24,8,20,1,14,14);q('#8d9196',1,0,4,30,60,20,1);return e};
E.bench=()=>{const bg=E.bg=new THREE.Scene();bg.background=new THREE.Color('#8d9194');bg.environment=E.env;
 const speck=(c,w,h,n,a)=>{for(let i=0;i<n;i++){const v=Math.random();c.fillStyle=`rgba(${v<.55?'255,255,255':'0,0,0'},${Math.random()*a})`;const s=Math.random()<.94?1:2;c.fillRect(Math.random()*w,Math.random()*h,s,s)}};
 const map=tex(1024,1024,(c,w,h)=>{c.fillStyle='#302f2f';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=Math.random()*w,y=Math.random()*h,r=60+Math.random()*180,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${i%2?'255,255,255':'0,0,0'},.035)`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}speck(c,w,h,16000,.13);c.lineWidth=.8;for(let i=0;i<46;i++){c.strokeStyle=`rgba(255,255,255,${.02+Math.random()*.05})`;const x=Math.random()*w,y=Math.random()*h,a=Math.random()*6.3,l=20+Math.random()*120;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}});
 const rgh=tex(512,512,(c,w,h)=>{c.fillStyle='#8f8f8f';c.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=Math.random()*w,y=Math.random()*h,r=20+Math.random()*90,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${i%2?'255,255,255':'0,0,0'},.13)`);g.addColorStop(1,'rgba(128,128,128,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}speck(c,w,h,9000,.2)},false);
 const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.repeat.set(x,y);return t};
 const top=(z0,z1,o)=>{const D=z1-z0,W=260,g=new THREE.PlaneGeometry(W,D,1,1);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/34,(p.getY(i)-(z0+z1)/2)/34);const m=mesh(g,mat('#fff',1,0,{map:rep(map.clone(),1,1),roughnessMap:rep(rgh.clone(),1,1),envMapIntensity:.75,...o}),0,0,(z0+z1)/2,false);m.rotation.x=-Math.PI/2;m.material.map.needsUpdate=m.material.roughnessMap.needsUpdate=true;return m};
 bg.add(top(-58,70));const t=top(-24,70,{transparent:true});t.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float wz;').replace('#include <begin_vertex>','#include <begin_vertex>\nwz=(modelMatrix*vec4(position,1.)).z;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float wz;').replace('#include <opaque_fragment>','diffuseColor.a*=smoothstep(-24.,-12.,wz);\n#include <opaque_fragment>')};t.renderOrder=-10;E.scene.add(t);
 const back=new THREE.Group();bg.add(back);const wall=mat('#e4e6e8',.5,0,{emissive:'#cfd4da',emissiveIntensity:.52}),bolt=mat('#1c1c1f',.4);for(let i=-2;i<3;i++)for(let k=0;k<3;k++){back.add(box(79.6,33.6,2,wall,i*80+13,17.4+34*k,-60,.25));for(const x of[-29,29])for(const y of[5,29]){const b=cyl(.75,.6,bolt,i*80+13+x,.6+34*k+y,-58.9,.6,20);b.rotation.x=Math.PI/2;back.add(b)}}
 back.add(mesh(new THREE.PlaneGeometry(420,140),mat('#141416',.7),0,50,-61.2,false),box(320,1.6,1.2,bolt,0,.8,-58.4,.1));
 // the other three walls of the room, for when the view turns around. A wall is not seen from its back
 for(const[x,z,ry,w]of[[0,72,Math.PI,262],[-130,6,Math.PI/2,134],[130,6,-Math.PI/2,134]]){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.add(mesh(new THREE.PlaneGeometry(w,110),wall,0,55.8,0,false),mesh(new THREE.PlaneGeometry(w,1.6),bolt,0,.8,.1,false));for(let i=-w/2+13;i<w/2;i+=80)g.add(mesh(new THREE.PlaneGeometry(.5,110),bolt,i,55,.05,false));for(const y of[17.6,51.6])g.add(mesh(new THREE.PlaneGeometry(w,.5),bolt,0,y*2-1,.05,false));bg.add(g)}
 // things at the back of the bench, as in the video
 const j=P.waste();j.scale.setScalar(1.5);j.position.set(-17,0,-34);const h=P.hotplate(1);h.scale.setScalar(1.7);h.position.set(1,0,-36);h.userData.lcd('65.0 °C',true);const bk=P.beaker(3.2,7,{marks:[50,100,150,200],per:200});bk.scale.setScalar(1.15);bk.userData.set(.8);bk.position.set(1,4.6,-37);const r=P.rack(4,2.6);r.scale.setScalar(1.05);r.position.set(18,0,-37);r.rotation.y=-.1;for(let i=0;i<4;i++)r.add(lathe(TUBE,glass(),(i-1.5)*2.6,.72,0,40));const far=new THREE.Group();far.add(j,h,bk,r);bg.add(far);E.bgs=()=>{const z=E.cam.position.z;back.visible=z>-57;far.visible=z>-22};
 const k=E.lights(bg);k.castShadow=false;
 // small, blurred picture of the background, drawn first
 const gl=E.r.getContext(),half=E.r.capabilities.isWebGL2&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')),o={type:half?THREE.HalfFloatType:E.r.capabilities.isWebGL2?THREE.UnsignedByteType:THREE.FloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
 E.rt=[new THREE.WebGLRenderTarget(4,4,o),new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false})];
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',quad=m=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;return q};
 E.blurM=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture2D(t,u)*.1964;s+=(texture2D(t,u+d*1.41)+texture2D(t,u-d*1.41))*.2969;s+=(texture2D(t,u+d*3.29)+texture2D(t,u-d*3.29))*.0945;s+=(texture2D(t,u+d*5.2)+texture2D(t,u-d*5.2))*.0104;gl_FragColor=s;}',depthTest:false,depthWrite:false,toneMapped:false});
 E.blurS=new THREE.Scene();E.blurS.add(quad(E.blurM));E.flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const bq=quad(new THREE.ShaderMaterial({uniforms:{t:{value:E.rt[0].texture}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',depthTest:false,depthWrite:false}));bq.renderOrder=-999;E.scene.add(bq)};
E.draw=()=>{const r=E.r,s=r.getSize(new THREE.Vector2()),w=Math.max(2,Math.round(s.x*(E.low?.35:.6))),h=Math.max(2,Math.round(s.y*(E.low?.35:.6))),[a,b]=E.rt;if(a.width!==w||a.height!==h){a.setSize(w,h);b.setSize(w,h)}
 const sh=r.shadowMap.autoUpdate;E.bgs();r.setRenderTarget(a);r.render(E.bg,E.cam);const pass=(f,t,x,y)=>{E.blurM.uniforms.t.value=f.texture;E.blurM.uniforms.d.value.set(x/w,y/h);r.setRenderTarget(t);r.render(E.blurS,E.flat)},k=h/520;for(const q of[k,k*.6]){pass(a,b,q,0);pass(b,a,0,q)}r.setRenderTarget(null);r.shadowMap.autoUpdate=sh;r.render(E.scene,E.cam)};

/* a little more contrast and color after the film-like tone curve, as in the video */
{const c=THREE.ShaderChunk;c.tonemapping_pars_fragment=c.tonemapping_pars_fragment.replace(/(color = agxDefaultContrastApprox\( color \);)/,'$1\n\tcolor=pow(max(color,vec3(0.)),vec3(1.34));float agl=dot(color,vec3(.2126,.7152,.0722));color=agl+1.26*(color-agl);')}
