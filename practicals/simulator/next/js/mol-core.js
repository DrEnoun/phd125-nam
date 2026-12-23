/* Ball and stick model kit. Every carbon has four holes in a tetrahedron, as in the real kit. The model is exact: turning a bond moves one side as a rigid piece. */
const KIT={C:{c:'#1b1b1d',r:.95,n:'Black ball, carbon'},H:{c:'#f3f3f0',r:.66,n:'White ball, hydrogen'},O:{c:'#c22a22',r:.86},N:{c:'#2455c4',r:.88},Cl:{c:'#2c9a45',r:.9},X:{c:'#e07a1f',r:.95}};
const LEN={CC:2.95,CH:2.25,D:2.62},SUB=t=>String(t).replace(/\d/g,d=>`<sub>${d}</sub>`);
const vv=a=>V(a[0],a[1],a[2]),aa=v=>[v.x,v.y,v.z].map(q=>Math.round(q*1e5)/1e5);
class Mol{
 constructor(){this.a={};this.b=[];this.n=0;this.boat=0}
 get size(){return Object.keys(this.a).length}
 json(){return JSON.stringify([this.a,this.b,this.n,this.boat])}
 load(s){[this.a,this.b,this.n,this.boat]=JSON.parse(s);return this}
 nb(i){return this.b.filter(b=>b[0]==i||b[1]==i).map(b=>b[0]==i?b[1]:b[0])}
 bond(i,j){return this.b.find(b=>b[0]==i&&b[1]==j||b[0]==j&&b[1]==i)}
 cs(){return Object.keys(this.a).filter(i=>this.a[i].e==='C').map(Number)}
 hs(i){return this.nb(i).filter(k=>this.a[k].e==='H')}
 ck(i){return this.nb(i).filter(k=>this.a[k].e!=='H')}
 holes(){const o=[];for(const i in this.a)this.a[i].h.forEach((d,k)=>o.push({i:+i,k,d:vv(d),p:vv(this.a[i].p)}));return o}
 dir(i,j){return vv(this.a[j].p).sub(vv(this.a[i].p)).normalize()}
 /* four directions of a tetrahedron. d: back to the neighbor, u: a direction to stay away from */
 static tetra(d,u){const x=u.clone().addScaledVector(d,-u.dot(d));if(x.lengthSq()<1e-4)x.set(1,0,.3).addScaledVector(d,-V(1,0,.3).dot(d));x.normalize().negate();return[0,1,2].map(k=>d.clone().multiplyScalar(1/3).addScaledVector(x.clone().applyAxisAngle(d,k*2*Math.PI/3),Math.sqrt(8)/3))}
 first(){this.a={};this.b=[];const i=++this.n,up=V(0,1,0);this.a[i]={e:'C',p:[0,3,0],h:[up,...Mol.tetra(up.clone().negate(),V(.2,0,-1))].map(aa)};this.rest();return i}
 add(i,k,e){const A=this.a[i],d=vv(A.h[k]),j=++this.n,u=[...this.nb(i).map(q=>this.dir(i,q)),...A.h.filter((_,q)=>q!==k).map(vv)][0]||V(1,0,0);A.h.splice(k,1);
  this.a[j]={e,p:aa(vv(A.p).addScaledVector(d,e==='H'?LEN.CH:LEN.CC)),h:e==='C'?Mol.tetra(d,u).map(aa):[]};this.b.push([i,j,1]);return j}
 group(i,k){const c=this.add(i,k,'C');while(this.a[c].h.length)this.add(c,0,'H');return c}
 del(j){const p=this.nb(j)[0];if(p){this.a[p].h.push(aa(this.dir(p,j)));}this.b=this.b.filter(b=>b[0]!=j&&b[1]!=j);delete this.a[j]}
 delGroup(c){for(const h of this.hs(c))this.del(h);this.del(c)}
 side(i,j){const S=new Set([j]),q=[j];while(q.length)for(const k of this.nb(q.pop()))if(!S.has(k)&&!(k==i)){S.add(k);q.push(k)}return S}
 inRing(i,j){const b=this.bond(i,j);this.b=this.b.filter(x=>x!==b);const s=this.side(-1,j).has(i);this.b.push(b);return s}
 turn(S,o,q){for(const k of S){const A=this.a[k];A.p=aa(vv(A.p).sub(o).applyQuaternion(q).add(o));A.h=A.h.map(d=>aa(vv(d).applyQuaternion(q)))}}
 rot(i,j,ang){if(this.side(i,j).size>this.side(j,i).size)[i,j]=[j,i];const o=vv(this.a[i].p),ax=this.dir(i,j);this.turn(this.side(i,j),o,new THREE.Quaternion().setFromAxisAngle(ax,ang));this.rest()}
 /* second, flexible peg between two neighbors: this part of the model becomes flat */
 dbl(i,j){const A=this.a[i],B=this.a[j],x=this.dir(i,j);
  const lig=c=>{const o=c===i?j:i,l=this.nb(c).filter(k=>k!=o).map(k=>({k,d:this.dir(c,k)}));this.a[c].h.forEach((d,q)=>l.push({h:q,d:vv(d)}));return l};
  const perp=d=>d.clone().addScaledVector(x,-d.dot(x));
  // one hole of each ball is used by the new peg: the pair that is closest
  let best=null;A.h.forEach((p,a)=>B.h.forEach((q,b)=>{const t=perp(vv(p)).normalize().dot(perp(vv(q)).normalize());if(!best||t>best.t)best={t,a,b}}));A.h.splice(best.a,1);B.h.splice(best.b,1);this.bond(i,j)[2]=2;
  const la=lig(i),lb=lig(j),big=l=>l.find(q=>q.k&&this.a[q.k].e!=='H')||l.find(q=>q.k)||l[0],y=perp(big(la).d).normalize(),sh=x.clone().multiplyScalar(LEN.D-LEN.CC);for(const k of this.side(i,j))this.a[k].p=aa(vv(this.a[k].p).add(sh));
  const set=(c,l,sg)=>{const m=big(l),s=c===i?1:perp(m.d).dot(y)>=0?1:-1;for(const q of l){const t=x.clone().multiplyScalar(sg*.5).addScaledVector(y,(q===m?s:-s)*.866);if(q.k){const Q=new THREE.Quaternion().setFromUnitVectors(q.d,t);this.turn(this.side(c,q.k),vv(this.a[c].p),Q)}else this.a[c].h[q.h]=aa(t)}};set(i,la,-1);set(j,lb,1);this.flat()}
 /* lay the flat part of an alkene so that it is easy to see */
 flat(){const d=this.b.find(b=>b[2]===2);if(!d)return;const x=this.dir(d[0],d[1]),l=[...this.nb(d[0]).filter(k=>k!=d[1]).map(k=>this.dir(d[0],k)),...this.a[d[0]].h.map(vv)][0],y=l.addScaledVector(x,-l.dot(x)).normalize(),z=x.clone().cross(y),M=new THREE.Matrix4().makeBasis(x,y,z).invert(),t=new THREE.Quaternion().setFromRotationMatrix(M);t.premultiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-.95));this.turn(Object.keys(this.a),V(0,0,0),t);this.rest()}
 chain(){const C=this.cs(),e=C.find(i=>this.ck(i).length===1)||(C.length===1?C[0]:0);if(!e)return[];const o=[e];let p=0,c=e;while(c){const n=this.ck(c).find(k=>k!=p);if(!n)break;p=c;c=n;o.push(n)}return o}
 /* six carbons in a ring. boat 0: chair, 1: boat */
 ring(o,boat=0){const l=LEN.CC,h=.8165*l,P=boat?[[-l*.8333,.4714*l,0],[-l/2,0,h],[l/2,0,h],[l*.8333,.4714*l,0],[l/2,0,-h],[-l/2,0,-h]].map(vv):[0,1,2,3,4,5].map(k=>V(Math.cos(k*Math.PI/3)*.9428*l,(k%2?1:-1)*l/6,Math.sin(k*Math.PI/3)*.9428*l));
  this.boat=boat;o.forEach((i,k)=>{this.a[i].p=aa(P[k])});o.forEach((i,k)=>{const c=P[k],a=P[(k+1)%6].clone().sub(c).normalize(),b=P[(k+5)%6].clone().sub(c).normalize(),m=a.clone().add(b).normalize().negate(),n=a.clone().cross(b).normalize(),H=[1,-1].map(s=>m.clone().multiplyScalar(.5774).addScaledVector(n,s*.8165)).sort((p,q)=>q.y-p.y);
    const hs=this.hs(i),ord=this.a[i].up&&hs.includes(this.a[i].up)?[this.a[i].up,...hs.filter(q=>q!==this.a[i].up)]:hs;this.a[i].up=ord[0];ord.forEach((q,x)=>{this.a[q].p=aa(c.clone().addScaledVector(H[x],LEN.CH))});this.a[i].h=H.slice(ord.length).map(aa)});this.o=o;this.rest()}
 close(){const o=this.chain();if(o.length!==6||this.b.some(b=>b[2]===2))return false;const f=this.a[o[0]],g=this.a[o[5]];if(!f.h.length||!g.h.length)return false;f.h.pop();g.h.pop();this.b.push([o[0],o[5],1]);this.ring(o,0);return true}
 ringOrder(){const c=this.cs();if(c.length<3||!c.every(i=>this.ck(i).length===2))return null;const o=[c[0]];while(o.length<c.length)o.push(this.ck(o[o.length-1]).find(k=>!o.includes(k)));return o}
 /* the model stands on the bench, in the middle */
 rest(){const L=Object.values(this.a);if(!L.length)return;const cc=this.cs();if(cc.length>1&&!this.b.some(b=>b[2]===2)&&!this.ringOrder()){let f=0,ax=null;for(const i of cc)for(const j of cc)if(i<j){const d=vv(this.a[j].p).sub(vv(this.a[i].p)),l=d.length();if(l>f+.05){f=l;ax=d.normalize()}}if(ax.x<0)ax.negate();this.turn(Object.keys(this.a),V(0,0,0),new THREE.Quaternion().setFromUnitVectors(ax,V(1,0,0)))}let y=1e9,x=0,z=0;for(const q of L){y=Math.min(y,q.p[1]-KIT[q.e].r);x+=q.p[0]/L.length;z+=q.p[2]/L.length}for(const q of L)q.p=aa(V(q.p[0]-x,q.p[1]-y+.02,q.p[2]-z))}
 formula(){const c={};for(const i in this.a)c[this.a[i].e]=(c[this.a[i].e]||0)+1;return['C','H'].filter(k=>c[k]).map(k=>k+(c[k]>1?c[k]:'')).join('')}
 /* +1: both carbon groups on the same side of the double bond. -1: on opposite sides */
 cis(){const d=this.b.find(b=>b[2]===2);if(!d)return 0;const x=this.dir(d[0],d[1]),s=d.slice(0,2).map((c,q)=>{const k=this.ck(c).find(k=>k!=d[1-q]);if(!k)return null;const v=this.dir(c,k);return v.addScaledVector(x,-v.dot(x))});return s[0]&&s[1]?Math.sign(s[0].dot(s[1])):0}
 /* name of a finished model, or '' */
 name(){const c=this.cs(),n=c.length;if(!n||this.holes().length)return'';const f=this.formula(),deg=Math.max(...c.map(i=>this.ck(i).length));if(this.b.some(b=>b[2]===2)){const d=this.b.find(b=>b[2]===2);if(f!=='C4H8'||deg>2)return f;if(d.slice(0,2).some(i=>this.ck(i).length<2))return'1-butene';return this.cis()>0?'cis-2-butene':'trans-2-butene'}
  if(this.ringOrder()&&n>2)return n===6?'cyclohexane':'ring';if(deg<=2)return['','methane','ethane','propane','butane','pentane','hexane'][n]||f;return n===4?'2-methylpropane':f}
}
