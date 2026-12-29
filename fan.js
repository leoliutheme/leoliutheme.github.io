// Draggable axial fan for the first screen. Generic model, not an employer part.
{
const box=document.getElementById('fan'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const go=()=>{
const T=THREE,ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:/shot/.test(location.hash)});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,60);
// studio light: soft panels reflected in the metal
const room=new T.Scene();room.background=new T.Color(0x77736f);
const lamp=(x,y,z,w,h,v)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(v,v,v*.98),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
lamp(0,9,2,14,4,7);lamp(-7,3,6,2.2,9,8);lamp(-3.4,5,8,1.4,6,3);lamp(8,2,3,2,10,6);lamp(5,-2,8,1,7,2.2);lamp(0,-7,2,14,5,.35);lamp(1.5,1,10,2.6,5,.06);lamp(0,3,-9,16,8,1.4);
const pm=new T.PMREMGenerator(ren);sc.environment=pm.fromScene(room,.03).texture;
const key=new T.DirectionalLight(0xffffff,1.1);key.position.set(-3,5,6);sc.add(key);
const M=(c,r)=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r,side:T.DoubleSide});
const steel=M(0xd9d8d6,.24),satin=M(0xc9c7c4,.4),dark=M(0x3a3734,.36),bronze=M(0xb08e66,.27);
const G=new T.Group(),R=new T.Group();sc.add(G);G.add(R);
const add=(g,m,p,z=0)=>{const o=new T.Mesh(g,m);o.position.z=z;p.add(o);return o};
const lathe=(a,m,p,z=0)=>{const o=add(new T.LatheGeometry(a.map(q=>new T.Vector2(q[0],q[1])),128),m,p,z);o.rotation.x=Math.PI/2;return o};
// venturi ring with rolled inlet
const c=[];for(let i=0;i<=20;i++){const a=Math.PI/2*i/20;c.push([1.78-.2*Math.sin(a)+.02,.42-.2*(1-Math.cos(a))])}
c.push([1.6,-.3]);c.push([1.63,-.3]);c.push([1.63,.18]);for(let i=20;i>=0;i--){const a=Math.PI/2*i/20;c.push([1.83-.17*Math.sin(a),.39-.17*(1-Math.cos(a))])}c.push([1.8,.42]);
lathe(c,steel,G);
// flange ring and bolts
const f=new T.Shape();f.absarc(0,0,2.02,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,1.63,0,Math.PI*2,true);f.holes.push(hole);
for(let i=0;i<12;i++){const a=i*Math.PI/6+.26,h=new T.Path();h.absarc(1.9*Math.cos(a),1.9*Math.sin(a),.035,0,Math.PI*2,true);f.holes.push(h)}
add(new T.ExtrudeGeometry(f,{depth:.045,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:96}),satin,G,-.3);
// blades: pitch falls toward the tip, light camber, real thickness
const blade=()=>{const N=26,K=14,v=[],ix=[];
for(const s of[1,-1])for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const u=i/N,w=j/K-.5,r=.4+1.14*u,ch=.62+.3*Math.sin(u*2.3)-.1*u*u,p=(46-25*u)*Math.PI/180,sw=.34*u*u,
 y=w*ch,cam=.07*(1-4*w*w)*ch,th=s*.016*Math.sqrt(Math.max(0,1-4*w*w)+.02),yy=y*Math.cos(p)-(cam+th)*Math.sin(p),z=y*Math.sin(p)+(cam+th)*Math.cos(p),a=yy/r+sw;
 v.push(r*Math.cos(a),r*Math.sin(a),z)}
const S=(N+1)*(K+1),q=(a,b,c,d)=>ix.push(a,b,c,b,d,c),id=(s,i,j)=>s*S+i*(K+1)+j;
for(let i=0;i<N;i++)for(let j=0;j<K;j++){q(id(0,i,j),id(0,i+1,j),id(0,i,j+1),id(0,i+1,j+1));q(id(1,i,j),id(1,i,j+1),id(1,i+1,j),id(1,i+1,j+1))}
for(let i=0;i<N;i++){q(id(0,i,0),id(1,i,0),id(0,i+1,0),id(1,i+1,0));q(id(0,i,K),id(0,i+1,K),id(1,i,K),id(1,i+1,K))}
for(let j=0;j<K;j++)q(id(0,N,j),id(1,N,j),id(0,N,j+1),id(1,N,j+1));
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
const bg=blade();for(let i=0;i<7;i++){const o=add(bg,steel,R);o.rotation.z=i*Math.PI*2/7}
const dome=[];for(let i=0;i<=24;i++){const a=Math.PI/2*i/24;dome.push([.45*Math.sin(a),.3+.3*Math.cos(a)])}
lathe([...dome,[.45,-.32],[0,-.32]],dark,R);
lathe([[0,.625],[.06,.622],[.095,.605],[.1,.57]],bronze,R);
// motor and supports behind
const mo=add(new T.CylinderGeometry(.34,.34,.62,64),satin,G,-.62);mo.rotation.x=Math.PI/2;
for(let i=0;i<3;i++){const o=add(new T.BoxGeometry(1.34,.09,.05),satin,G,-.42),a=i*Math.PI*2/3+Math.PI/2;o.position.x=.96*Math.cos(a);o.position.y=.96*Math.sin(a);o.rotation.z=a}
box.appendChild(ren.domElement);
const size=()=>{const w=box.clientWidth,h=box.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(w,h,false);cam.aspect=w/h;const d=2.18/Math.tan(27*Math.PI/360);cam.position.set(0,0,d/Math.min(1,w/h)+.6);cam.updateProjectionMatrix();dirty=true};
let ry=-.62,rx=.2,vx=0,vy=0,on=false,vis=true,last=0,dirty=true,px=0,py=0,t=0;
new ResizeObserver(size).observe(box);size();
box.addEventListener('pointerdown',e=>{on=true;px=e.clientX;py=e.clientY;box.setPointerCapture(e.pointerId)});
box.addEventListener('pointermove',e=>{if(!on)return;vy=(e.clientX-px)*.007;vx=(e.clientY-py)*.005;px=e.clientX;py=e.clientY;ry+=vy;rx=Math.max(-.8,Math.min(.9,rx+vx));dirty=true});
for(const n of['pointerup','pointercancel'])box.addEventListener(n,()=>on=false);
box.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){ry+=k*.15;dirty=true;e.preventDefault()}});
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(box);
const draw=n=>{requestAnimationFrame(draw);if(!vis||document.hidden){last=n;return}const d=Math.min(.05,(n-last)/1000);last=n;
if(still&&!dirty&&!on&&Math.abs(vy)<.0005)return;
if(!on){ry+=vy;vy*=.94;vx=0}if(!still){t+=d;R.rotation.z-=d*.55}
G.rotation.y=ry+(still?0:Math.sin(t*.35)*.16);G.rotation.x=rx;ren.render(sc,cam);if(dirty){dirty=false;box.classList.add('on')}};
requestAnimationFrame(draw)};
try{go()}catch(e){box.classList.remove('on')}
}
