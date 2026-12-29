// Generic spiral freezer: one set of dimensions drives the 3D model, the drawing and the parts list.
// Built from textbook layouts for this site. Not an employer design.
{
const $=i=>document.getElementById(i),TAU=Math.PI*2,D2=Math.PI/180;
const layout=()=>{const N=+$('fN').value,W=+$('fW').value,P=+$('fP').value,r=Math.round(1.6*W/10)*10,Ro=r+W,Rc=r+W/2,T=125,y0=750,
 xw=Ro+450,zf=Ro+450,zb=-(Ro+2050),top=y0+N*P,H=Math.ceil((top+550)/50)*50,helix=N*Math.hypot(TAU*Rc,P),cw=2*Ro*.92,ch=top-y0+250,
 nc=Math.max(2,Math.round(cw/1050)),nr=Math.max(1,Math.round(ch/1050));
 return{N,W,P,r,Ro,Rc,T,y0,xw,zf,zb,top,H,helix,cw,ch,nc,nr,fd:Math.min(cw/nc,ch/nr)*.84,ext:900,L:2*(xw+T),D:zf-zb+2*T,HT:H+2*T,zc:-(Ro+1400),zfan:-(Ro+720),cd:560}};
const POST=[0,58,98,139,180,221,262,302];

/* ---------- drawing sheet ---------- */
const sheet=p=>{
const f=n=>n.toFixed(1),S=Math.min(790/(p.L+2*p.ext+p.D),680/(p.D+p.HT)),o=[];
const pw=(p.L+2*p.ext)*S,cx=70+58+pw/2,py=112,dz=p.D*S,fy=py+dz+104,fh=p.HT*S,gy=fy+fh; // gy = floor line
const X=x=>cx+x*S,Z=z=>py+(z-p.zb+p.T)*S,Y=y=>gy-(y+p.T)*S,sx=cx+pw/2+118,U=z=>sx+(p.zf+p.T-z)*S;
const ln=(c,...a)=>o.push(`<path class="${c}" d="M${a.map(q=>f(q[0])+' '+f(q[1])).join('L')}"/>`),re=(c,x,y,w,h)=>o.push(`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`),ci=(c,x,y,r)=>o.push(`<circle class="${c}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`),
tx=(x,y,t,c='',a='middle',rot=0)=>o.push(`<text class="${c}" text-anchor="${a}" ${rot?`transform="translate(${f(x)} ${f(y)}) rotate(${rot})"`:`x="${f(x)}" y="${f(y)}"`}>${t}</text>`);
const dh=(a,b,y,from,t)=>{ln('d',[a,from],[a,y-5]);ln('d',[b,from],[b,y-5]);o.push(`<path class="d ar" d="M${f(a)} ${f(y)}H${f(b)}"/>`);tx((a+b)/2,y-5,t,'dt')};
const dl=(a,b,y,from,t)=>{ln('d',[a,from],[a,y+5]);ln('d',[b,from],[b,y+5]);o.push(`<path class="d ar" d="M${f(a)} ${f(y)}H${f(b)}"/>`);tx((a+b)/2,y-5,t,'dt')};
const dv=(a,b,x,from,t,off=-5)=>{const s=x<from?-5:5;ln('d',[from,a],[x+s,a]);ln('d',[from,b],[x+s,b]);o.push(`<path class="d ar" d="M${f(x)} ${f(a)}V${f(b)}"/>`);tx(x+off,(a+b)/2,t,'dt','middle',-90)};
const bal=(n,x,y,tx0,ty0)=>{ln('d',[x,y],[tx0,ty0]);o.push(`<circle cx="${f(tx0)}" cy="${f(ty0)}" r="2.6" fill="#171514"/>`);ci('w',x,y,13);tx(x,y+5,n,'bn')};
// border and zones
re('n',14,14,1572,1007);re('k',38,38,1524,959);
for(let i=0;i<8;i++){const x=38+i*190.5;if(i){ln('n',[x,14],[x,38]);ln('n',[x,997],[x,1021])}tx(x+95,32,8-i,'z');tx(x+95,1015,8-i,'z')}
for(let i=0;i<4;i++){const y=38+i*239.75;if(i){ln('n',[14,y],[38,y]);ln('n',[1562,y],[1586,y])}tx(26,y+124,'DCBA'[i],'z');tx(1574,y+124,'DCBA'[i],'z')}
const wall=(x,y,w,h)=>{re('k',x,y,w,h);re('n',x+p.T*S,y+p.T*S,w-2*p.T*S,h-2*p.T*S)};
// PLAN
wall(X(-p.xw-p.T),Z(p.zb-p.T),p.L*S,dz);
const xe=p.xw+p.T+p.ext;
for(const z of[p.r,p.Ro]){ln('v',[X(-xe),Z(z)],[X(0),Z(z)]);ln('v',[X(0),Z(z)],[X(xe),Z(z)])}
ln('v',[X(-xe),Z(p.r)],[X(-xe),Z(p.Ro)]);ln('v',[X(xe),Z(p.r)],[X(xe),Z(p.Ro)]);
ci('wv',X(0),Z(0),p.Ro*S);ci('v',X(0),Z(0),p.r*S);ci('n',X(0),Z(0),(p.r-60)*S);ci('v',X(0),Z(0),90*S+1);
for(let i=0;i<6;i++){const a=i*60*D2;ln('n',[X(90*Math.cos(a)),Z(90*Math.sin(a))],[X((p.r-60)*Math.cos(a)),Z((p.r-60)*Math.sin(a))])}
for(let i=0;i<72;i++){const a=i*5*D2;ln('g',[X(p.r*Math.cos(a)),Z(p.r*Math.sin(a))],[X(p.Ro*Math.cos(a)),Z(p.Ro*Math.sin(a))])}
for(const a of POST){const q=(p.Ro+70);re('bk',X(q*Math.sin(a*D2))-3,Z(q*Math.cos(a*D2))-3,6,6)}
re('v',X(-p.cw/2),Z(p.zc-p.cd/2),p.cw*S,p.cd*S);for(let i=1;i<10;i++)ln('g',[X(-p.cw/2),Z(p.zc-p.cd/2+p.cd*i/10)],[X(p.cw/2),Z(p.zc-p.cd/2+p.cd*i/10)]);
for(let i=0;i<p.nc;i++){const x=(-p.cw/2+p.cw*(i+.5)/p.nc);re('v',X(x-p.fd/2),Z(p.zfan-90),p.fd*S,180*S);re('n',X(x-150),Z(p.zfan-430),300*S,340*S)}
ln('c',[X(0),Z(p.zb)-34],[X(0),Z(p.zf)+34]);ln('c',[X(-xe)-12,Z(0)],[X(xe)+12,Z(0)]);
for(const s of[-1,1]){const x=X(s*(xe-420)),y=Z(p.Rc);o.push(`<path class="fl" d="M${f(x-14)} ${f(y)}h20l-3-5 13 5-13 5 3-5"/>`)}
tx(X(-xe),Z(p.r)-8,'IN','s','start');tx(X(xe),Z(p.r)-8,'OUT','s','end');
dh(X(-p.xw-p.T),X(p.xw+p.T),py-24,py-4,p.L);dv(Z(p.zb-p.T),Z(p.zf+p.T),X(-xe)-22,X(-p.xw-p.T)-4,p.D);
{const a=-35*D2,ex=X(p.Ro*Math.cos(a)),ey=Z(p.Ro*Math.sin(a));o.push(`<path class="d ar1" d="M${f(X(0))} ${f(Z(0))}L${f(ex)} ${f(ey)}"/>`);tx((X(0)+ex)/2+2,(Z(0)+ey)/2-6,'R'+p.Ro,'dt','middle',-35)}
// FRONT, front panel omitted
wall(X(-p.xw-p.T),fy,p.L*S,fh);
ln('v',[X(-p.r+30),Y(p.y0-250)],[X(-p.r+30),Y(p.top+250)],[X(p.r-30),Y(p.top+250)],[X(p.r-30),Y(p.y0-250)],[X(-p.r+30),Y(p.y0-250)]);
for(let i=1;i<18;i++){const x=(p.r-30)*Math.sin((-90+i*10)*D2);ln('g',[X(x),Y(p.y0-250)],[X(x),Y(p.top+250)])}
re('v',X(-90),Y(p.y0-250),180*S,(p.y0-250)*S);re('v',X(-260),Y(330),520*S,330*S);
for(let k=0;k<=p.N;k++){const a=[],b=[];for(let t=-90;t<=90;t+=6){const u=k+t/360;if(u<0||u>p.N)continue;const x=X(p.Ro*Math.sin(t*D2)),y=p.y0+p.P*u;a.push([x,Y(y)]);b.push([x,Y(y-30)])}if(a.length>1)o.push(`<path class="blt" d="M${a.concat(b.reverse()).map(q=>f(q[0])+' '+f(q[1])).join('L')}z"/>`)}
for(const a of POST)if(Math.cos(a*D2)>-.1){const x=(p.Ro+70)*Math.sin(a*D2);re('w2',X(x-32),Y(p.H-80),64*S,(p.H-80)*S)}
for(const[s,y]of[[-1,p.y0],[1,p.top]]){const a=X(s*xe),b=X(s*p.Ro*.0);re('blt',Math.min(a,b),Y(y),Math.abs(a-b),Math.max(2.5,45*S));const l=X(s*(xe-120));ln('v',[l,Y(y-45)],[l,Y(-p.T)])}
ln('c',[X(0),fy-26],[X(0),gy+20]);
dv(Y(p.H+p.T),Y(-p.T),X(-xe)-22,X(-p.xw-p.T)-4,p.HT);dl(X(-p.Ro),X(p.Ro),gy+34,gy+4,'Ø'+2*p.Ro);
{const x=X(xe)+16;dv(Y(p.top),Y(p.y0),x,X(xe)+3,p.top-p.y0)}
// SIDE section
wall(sx,fy,dz,fh);
for(let k=0;k<=p.N;k++)for(const s of[1,-1]){const u=k+(s>0?0:.5);if(u>p.N)continue;const y=p.y0+p.P*u,a=U(s*p.r),b=U(s*p.Ro);re('bk2',Math.min(a,b),Y(y),Math.abs(a-b),Math.max(1.8,30*S))}
for(const s of[1,-1]){re('w2',U(s*(p.r-30))-1.5,Y(p.top+250),3,(p.top+500-p.y0)*S);re('w2',U(s*(p.Ro+70))-2,Y(p.H-80),4,(p.H-80)*S)}
re('v',U(90),Y(p.y0-250),180*S,(p.y0-250)*S);re('v',U(260),Y(330),520*S,330*S);
const cy0=p.y0-125;re('v',U(p.zc+p.cd/2),Y(cy0+p.ch),p.cd*S,p.ch*S);for(let i=1;i<10;i++)ln('g',[U(p.zc+p.cd/2-p.cd*i/10),Y(cy0+p.ch)],[U(p.zc+p.cd/2-p.cd*i/10),Y(cy0)]);
for(let j=0;j<p.nr;j++){const y=cy0+p.ch*(j+.5)/p.nr;re('v',U(p.zfan+90),Y(y+p.fd/2),180*S,p.fd*S);re('n',U(p.zfan-90),Y(y+150),340*S,300*S);const a=U(p.zfan+140);o.push(`<path class="fl" d="M${f(a)} ${f(Y(y))}h-24l3-5-13 5 13 5-3-5"/>`)}
ln('c',[U(0),fy-26],[U(0),gy+20]);
dl(U(p.zf+p.T),U(p.zb-p.T),gy+34,gy+4,p.D);
{const y=p.y0+p.P*Math.max(1,p.N-3),x=U(p.r-30)+30;dv(Y(y+p.P),Y(y),x,U(p.r-30)+3,p.P,18)}
// ISOMETRIC
{const bx=sx+dz/2,q=Math.min(dz*.92/((p.L+p.D)*.866),(dz-30)/((p.L+p.D)*.5+p.HT)),mz=(p.zf+p.zb)/2,I=(x,y,z)=>[bx+(x-(z-mz))*.866*q,py+dz/2+16+((x+(z-mz))*.5-(y-p.H/2))*q];
const a=p.xw+p.T,b=p.zf+p.T,c=p.zb-p.T,d=-p.T,e=p.H+p.T;
ln('v',I(-a,d,b),I(-a,e,b),I(-a,e,c),I(a,e,c),I(a,d,c),I(a,d,b),I(-a,d,b));ln('g',I(-a,d,b),I(-a,d,c),I(a,d,c));ln('g',I(-a,d,c),I(-a,e,c));
const m=[I(-p.cw/2,cy0,p.zc),I(p.cw/2,cy0,p.zc),I(p.cw/2,cy0+p.ch,p.zc),I(-p.cw/2,cy0+p.ch,p.zc)];o.push(`<path class="w2" d="M${m.map(z=>f(z[0])+' '+f(z[1])).join('L')}z"/>`);
for(let i=1;i<14;i++){const x=-p.cw/2+p.cw*i/14;ln('g',I(x,cy0,p.zc),I(x,cy0+p.ch,p.zc))}
const R=(u,r)=>I(r*Math.sin(u*TAU),p.y0+p.P*u,r*Math.cos(u*TAU));
for(let k=0;k<p.N;k++){const A=[],B=[];for(let i=0;i<=48;i++){A.push(R(k+i/48,p.Ro));B.push(R(k+i/48,p.r))}o.push(`<path class="blt3" d="M${A.concat(B.reverse()).map(z=>f(z[0])+' '+f(z[1])).join('L')}z"/>`)}
for(const[s,y]of[[-1,p.y0],[1,p.top]]){const w=[I(0,y,p.r),I(s*xe,y,p.r),I(s*xe,y,p.Ro),I(0,y,p.Ro)];o.push(`<path class="blt3" d="M${w.map(z=>f(z[0])+' '+f(z[1])).join('L')}z"/>`)}
ln('v',I(a,e,c),I(a,e,b),I(-a,e,b));ln('v',I(a,e,b),I(a,d,b));}
// view titles
const vt=(x,y,t,u)=>{tx(x,y,t,'vt');tx(x,y+17,u,'s')};
vt(cx,Z(p.zf+p.T)+30,'PLAN','ROOF OMITTED');vt(cx,gy+58,'FRONT','FRONT PANELS OMITTED');vt(sx+dz/2,gy+58,'SIDE SECTION','THROUGH DRUM CENTRE');tx(sx+dz/2,Z(p.zf+p.T)+30,'ISOMETRIC','vt');
// balloons
bal(1,X(p.xw)+34,Z(p.zb)+4,X(p.xw+p.T/2),Z(p.zb)+34);bal(6,X(-p.xw)-32,Z(p.zc),X(-p.cw/2)+8,Z(p.zc));bal(7,X(-p.xw)-32,Z(p.zfan)+12,X(-p.cw/2+p.cw*.5/p.nc)-8,Z(p.zfan));bal(8,X(-xe)+22,Z(p.Ro)+30,X(-xe)+36,Z(p.Rc)+10);
bal(2,U(p.zf)-28,Y(p.top+250)-22,U(p.r-30),Y(p.top+190));bal(4,U(-p.Ro)+30,gy-13,U(-p.Ro-70),Y(260));bal(9,U(p.zf)-28,gy-12,U(200),Y(170));bal(3,U(p.zf)-28,Y(p.y0+p.P),U((p.r+p.Ro)/2),Y(p.y0+p.P));
// parts list
const bx=1112,row=(y,a,h)=>{let x=bx;[38,232,100,68].forEach((w,i)=>{tx(i==3?x+w-10:x+10,y+19,a[i],h?'bh':'bt',i==3?'end':'start');x+=w});ln('n',[bx,y+27],[bx+438,y+27])};
const bom=[['1','Insulated enclosure, '+p.T+' mm','PU / stainless','1'],['2','Drum cage Ø'+2*(p.r-30),'304 SS','1'],['3','Belt, '+p.W+' mm wide','304 SS',(p.helix/1000).toFixed(0)+' m'],['4','Support post','304 SS',POST.length],['5','Belt support arm','304 SS',POST.length*p.N],['6','Evaporator coil','SS tube / Al fin','1'],['7','Axial fan Ø'+Math.round(p.fd/10)*10,'Aluminum',p.nc*p.nr],['8','Infeed and outfeed conveyor','304 SS','2'],['9','Drum drive','Gearmotor','1']];
re('k',bx,58,438,28+27*9);row(58,['No.','Description','Material','Qty'],1);bom.forEach((b,i)=>row(85+i*27,b));
tx(bx,372,'NOTES','bh','start');['1. All dimensions in millimetres.','2. Third-angle projection.','3. Low-tension spiral, product travels upward.','4. Air path: coil, fans, belt stack, return to coil.','5. Panels omitted for clarity as noted.'].forEach((t,i)=>tx(bx,396+i*22,t,'bt','start'));
{const y=528;tx(bx,y,'BASIS','bh','start');[['Tiers',p.N],['Tier pitch',p.P+' mm'],['Belt in spiral',(p.helix/1000).toFixed(1)+' m'],['Belt area',(p.helix*p.W/1e6).toFixed(1)+' m²'],['Time at 6 m/min',(p.helix/6000).toFixed(1)+' min']].forEach((r,i)=>{tx(bx,y+24+i*22,r[0],'bt','start');tx(bx+230,y+24+i*22,r[1],'bt','end')})}
// title block
{const y=826;re('k',bx,y,450,171);ln('n',[bx,y+66],[bx+450,y+66]);ln('n',[bx,y+120],[bx+450,y+120]);ln('n',[bx+150,y+66],[bx+150,y+171]);ln('n',[bx+300,y+66],[bx+300,y+171]);
tx(bx+14,y+30,'SPIRAL FREEZER','tt','start');tx(bx+14,y+53,'General arrangement, sample drawing','bt','start');
const c=(i,j,a,b)=>{tx(bx+12+i*150,y+66+j*54+18,a,'s','start');tx(bx+12+i*150,y+66+j*54+40,b,'bh','start')};
c(0,0,'PROJECT','Portfolio sample');c(1,0,'SCALE','1 : '+Math.round(1/(S*.54))+' (D)');c(2,0,'SHEET','1 of 1');c(0,1,'DWG NO.','LL-001');c(1,1,'UNITS','mm');tx(bx+312,y+138,'PROJECTION','s','start');
o.push(`<path class="v" d="M${bx+330} ${y+150}l22 -4v18l-22 -4z"/>`);ci('v',bx+376,y+155,9);ci('v',bx+376,y+155,5)}
return`<svg viewBox="0 0 1600 1035" role="img" aria-label="General arrangement drawing of a generic spiral freezer with plan, front, side section and isometric views, a parts list and a title block"><defs><marker id="da" viewBox="0 0 10 6" refX="10" refY="3" markerWidth="9" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 3 0 6z" fill="#171514"/></marker></defs>${o.join('')}</svg>`};

/* ---------- 3D ---------- */
const box=$('spin'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let P3=null;
const start=()=>{
const T=THREE,ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.92;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.5,120);
const room=new T.Scene();room.background=new T.Color(0x8b8986);const lamp=(x,y,z,w,h,v)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(v,v,v),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
lamp(0,9,0,14,8,5);lamp(-8,3,5,3,9,5);lamp(8,3,5,3,9,4);lamp(0,2,10,8,5,1.2);lamp(0,-7,0,14,14,.5);
sc.environment=new T.PMREMGenerator(ren).fromScene(room,.04).texture;
const sun=new T.DirectionalLight(0xffffff,1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sc.add(sun,sun.target);
const M=(c,m,r,x={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...x});
const steel=M(0xc9cbcd,.9,.34),dark=M(0x4a4744,.7,.45),bronze=M(0xa98a63,.95,.32),alu=M(0xd6d8da,.85,.3,{side:T.DoubleSide}),food=M(0xffffff,0,.7);
const tex=(w,h,fn,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=ren.capabilities.getMaxAnisotropy();return t};
const btx=tex(64,64,g=>{g.fillStyle='#d3d5d7';g.fillRect(0,0,64,64);g.strokeStyle='#7e8285';g.lineWidth=7;g.strokeRect(0,0,64,64);g.fillStyle='#b4b7ba';g.fillRect(28,0,8,64)},1,1),belt=M(0xb4b8bc,.45,.5,{map:btx,side:T.DoubleSide}),
ftx=tex(32,32,g=>{g.fillStyle='#c4c8cb';g.fillRect(0,0,32,32);g.fillStyle='#5d6265';g.fillRect(0,0,13,32)},1,1),fin=M(0xffffff,.6,.45,{map:ftx});
const edge=new T.LineBasicMaterial({color:0x2a2724,transparent:true,opacity:.55}),soft=new T.LineBasicMaterial({color:0x2a2724,transparent:true,opacity:.5});
const gnd=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(23,21,20,.34)');q.addColorStop(.55,'rgba(23,21,20,.16)');q.addColorStop(1,'rgba(23,21,20,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})()}));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
let root=null,g={},q=null,col=new T.Color(),m4=new T.Matrix4();const warm=new T.Color(0xc98a45),cold=new T.Color(0xe9e4dc);
const free=o=>o.traverse(c=>{c.geometry&&c.geometry.dispose();c.userData.own&&c.material.dispose()});
const build=L=>{if(root){sc.remove(root);free(root)}root=new T.Group();sc.add(root);const k=1/1000,p={};for(const i in L)p[i]=typeof L[i]=='number'&&!['N','nc','nr'].includes(i)?L[i]*k:L[i];
g={};for(const n of['floor','roof','front','back','left','right','spiral','air'])root.add(g[n]=new T.Group());
const mesh=(par,geo,mat,x=0,y=0,z=0,e=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);if(e)o.add(new T.LineSegments(new T.EdgesGeometry(geo,25),edge));return o};
const bx=(par,w,h,d,mat,x,y,z,e=1)=>mesh(par,new T.BoxGeometry(w,h,d),mat,x,y,z,e);
// panels: own material per wall so each can fade
const wallOf=(n,w,h,d,x,y,z)=>{const m=M(0xe9e9e7,.05,.45,{transparent:true}),l=new T.LineBasicMaterial({color:0x2a2724,transparent:true,opacity:.55});const G=g[n];G.userData.m=[m,l];const geo=new T.BoxGeometry(w,h,d),o=mesh(G,geo,m,x,y,z);o.userData.own=1;const s=[],long=Math.max(w,d),c=Math.max(2,Math.round(long/1.15));
 const E=new T.EdgesGeometry(geo).attributes.position.array;for(const v of E)s.push(v);
 for(let i=1;i<c;i++){const t=-long/2+long*i/c;if(h<.3){for(const q of[1,-1])w>=d?s.push(t,q*h/2*1.03,-d/2,t,q*h/2*1.03,d/2):s.push(-w/2,q*h/2*1.03,t,w/2,q*h/2*1.03,t)}else for(const q of[1,-1])w>=d?s.push(t,-h/2,q*d/2*1.03,t,h/2,q*d/2*1.03):s.push(q*w/2*1.03,-h/2,t,q*w/2*1.03,h/2,t)}
 const ln=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(s,3)),l);ln.userData.own=1;ln.position.set(x,y,z);G.add(ln);return G};
const zm=(p.zf+p.zb)/2,zd=p.zf-p.zb;
wallOf('floor',p.L,p.T,p.D,0,-p.T/2,zm);wallOf('roof',p.L,p.T,p.D,0,p.H+p.T/2,zm);wallOf('front',p.L,p.H,p.T,0,p.H/2,p.zf+p.T/2);wallOf('back',p.L,p.H,p.T,0,p.H/2,p.zb-p.T/2);wallOf('left',p.T,p.H,zd,-p.xw-p.T/2,p.H/2,zm);wallOf('right',p.T,p.H,zd,p.xw+p.T/2,p.H/2,zm);
{const F=g.front,m=F.userData.m[0],l=F.userData.m[1],add=(w,h,d,x,y,mat)=>{const ge=new T.BoxGeometry(w,h,d),o=mesh(F,ge,mat||m,x,y,p.zf+p.T+d/2);const e=new T.LineSegments(new T.EdgesGeometry(ge),l);o.add(e);return o};
 const dm=M(0x4a4744,.7,.45,{transparent:true}),pm=M(0xcfd1d3,.7,.4,{transparent:true});F.userData.m.push(dm,pm);
 add(.95,2.05,.05,p.xw-1,1.1);add(.04,.34,.1,p.xw-1.36,1.1,dm);add(.6,.85,.2,-p.xw+.75,1.45,pm);add(.3,.18,.21,-p.xw+.75,1.6,dm)}
// belt: straight in, helix up, straight out
const xe=p.xw+p.T+p.ext,tot=2*xe+p.helix,at=s=>{if(s<xe)return[s-xe,p.y0,p.Rc,0];if(s>xe+p.helix)return[s-xe-p.helix,p.top,p.Rc,0];const u=(s-xe)/p.helix*p.N,a=u*TAU;return[p.Rc*Math.sin(a),p.y0+u*p.P,p.Rc*Math.cos(a),a]};
{const n=p.N*96,st=[];st.push(0,xe);for(let i=1;i<=n;i++)st.push(xe+p.helix*i/n);st.push(tot);const h=.024,w=p.W/2,pf=[[-w,0],[w,0],[w,-h],[-w,-h],[-w,0]],v=[],uv=[],ix=[],eg=[[],[]];
 st.forEach((s,i)=>{const[x,y,z,a]=at(s),nx=Math.sin(a),nz=Math.cos(a);pf.forEach((c,j)=>{v.push(x+nx*c[0],y+c[1],z+nz*c[0]);uv.push(s/.09,[0,p.W/.09,p.W/.09+.3,2*p.W/.09,2*p.W/.09+.3][j]);if(i&&j){const A=(i-1)*5+j-1;ix.push(A,A+5,A+1,A+1,A+5,A+6)}});eg[0].push(new T.Vector3(x+nx*w*1.002,y+.004,z+nz*w*1.002));eg[1].push(new T.Vector3(x-nx*w,y+.004,z-nz*w))});
 const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(v,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ge.setIndex(ix);ge.computeVertexNormals();mesh(g.spiral,ge,belt);
 for(const e of eg)g.spiral.add(new T.Line(new T.BufferGeometry().setFromPoints(e),soft))}
for(const[s,y]of[[-1,p.y0],[1,p.top]]){for(const z of[p.r-.02,p.Ro+.02])bx(g.spiral,xe-.05,.11,.025,steel,s*(xe+.05)/2,y-.02,z);for(const x of[xe-.12,p.xw+p.T+.12])for(const z of[p.r-.02,p.Ro+.02])bx(g.spiral,.06,y+p.T-.04,.06,steel,s*x,(y-.04-p.T)/2,z,0);const wl=g[s<0?'left':'right'];const r=mesh(g.spiral,new T.CylinderGeometry(.05,.05,p.W,24),dark,s*(xe-.02),y-.045,p.Rc);r.rotation.x=Math.PI/2;const cm=M(0x4a4744,.7,.45,{transparent:true});wl.userData.m.push(cm);for(const q of[-1,1]){bx(wl,.05,.42,.06,cm,s*(p.xw+p.T+.03),y+.05,p.Rc+q*(p.W/2+.09),0);bx(wl,.05,.06,p.W+.24,cm,s*(p.xw+p.T+.03),y+.05+q*.18,p.Rc,0)}}
// posts and arms
const inst=(par,ge,mat,n)=>{const o=new T.InstancedMesh(ge,mat,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;par.add(o);return o};
{const o=inst(g.spiral,new T.BoxGeometry(.036,.036,p.W+.09),steel,POST.length*p.N);let i=0;for(const a of POST){const A=a*D2,R=p.Ro+.07;bx(g.spiral,.07,p.H-.08,.07,steel,R*Math.sin(A),(p.H-.08)/2,R*Math.cos(A));for(let n=0;n<p.N;n++){m4.makeRotationY(A);const c=p.r+p.W/2+.045;m4.setPosition(c*Math.sin(A),p.y0+p.P*(n+a/360)-.045,c*Math.cos(A));o.setMatrixAt(i++,m4)}}}
// drum
const D=g.drum=new T.Group();g.spiral.add(D);{const R=p.r-.03,h=p.top-p.y0+.5,yb=p.y0-.25,n=40,o=inst(D,new T.BoxGeometry(.045,h,.022),steel,n);for(let i=0;i<n;i++){const a=i/n*TAU;m4.makeRotationY(a);m4.setPosition(R*Math.sin(a),yb+h/2,R*Math.cos(a));o.setMatrixAt(i,m4)}
 for(const y of[yb,yb+h/2,yb+h]){const t=mesh(D,new T.TorusGeometry(R-.03,.028,10,96),steel,0,y,0);t.rotation.x=Math.PI/2}
 for(const y of[yb,yb+h])for(let i=0;i<3;i++){const b=bx(D,2*R-.06,.07,.05,steel,0,y,0,0);b.rotation.y=i*Math.PI/3}
 mesh(D,new T.CylinderGeometry(.085,.085,h+yb,32),steel,0,(h+yb)/2+.02,0)}
bx(g.spiral,.52,.22,.42,dark,0,.14,0);{const c=mesh(g.spiral,new T.CylinderGeometry(.11,.11,.42,28),bronze,.42,.16,0);c.rotation.z=Math.PI/2}
// coil and fans
{const A=g.air,yc=p.y0-.125+p.ch/2,m=fin.clone();m.map=ftx.clone();m.map.repeat.set(p.cw/.045,1);const c=mesh(A,new T.BoxGeometry(p.cw,p.ch,p.cd),[steel,steel,steel,steel,m,m],0,yc,p.zc);c.add(new T.LineSegments(new T.EdgesGeometry(c.geometry),edge));
 for(const s of[-1,1])bx(A,.05,p.ch+.1,p.cd+.08,steel,s*(p.cw/2+.025),yc,p.zc);for(const s of[-1,1])bx(A,p.cw+.1,.05,p.cd+.08,steel,0,yc+s*(p.ch/2+.025),p.zc);
 for(const z of[-.16,.16]){mesh(A,new T.CylinderGeometry(.055,.055,p.ch*.95,20),bronze,p.cw/2+.16,yc,p.zc+z);const t=mesh(A,new T.CylinderGeometry(.045,.045,.34,16),bronze,p.cw/2+.16,yc+p.ch*.475+.14,p.zc+z)}
 const n=Math.round(p.ch/.13),o=inst(A,new T.TorusGeometry(.032,.012,8,14,Math.PI),bronze,n*5);let i=0;for(let a=0;a<n;a++)for(let b=0;b<5;b++){m4.makeRotationZ(Math.PI/2);m4.setPosition(-p.cw/2-.05,yc-p.ch/2+p.ch*(a+.5)/n,p.zc-p.cd/2+p.cd*(b+.5)/5);o.setMatrixAt(i++,m4)}
 for(const s of[-1,1])bx(A,.07,p.y0-.15,p.cd,steel,s*(p.cw/2-.1),(p.y0-.15)/2,p.zc);
 g.fans=[];const w=p.cw/p.nc,h=p.ch/p.nr,R=p.fd/2;for(let a=0;a<p.nc;a++)for(let b=0;b<p.nr;b++){const F=new T.Group();F.position.set(-p.cw/2+w*(a+.5),yc-p.ch/2+h*(b+.5),p.zfan);A.add(F);
  const s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);const hl=new T.Path();hl.absarc(0,0,R,0,TAU,true);s.holes.push(hl);const ge=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:48});mesh(F,ge,alu,0,0,-.01,1);
  mesh(F,new T.TorusGeometry(R+.01,.03,12,64),steel,0,0,.02);const r=new T.Group();F.add(r);g.fans.push(r);const hb=mesh(r,new T.CylinderGeometry(R*.26,R*.26,.13,32),dark,0,0,.02);hb.rotation.x=Math.PI/2;
  const bs=new T.Shape();bs.moveTo(-.1*R,.2*R);bs.quadraticCurveTo(-.3*R,.6*R,-.1*R,.96*R);bs.quadraticCurveTo(.2*R,.99*R,.36*R,.9*R);bs.quadraticCurveTo(.12*R,.6*R,.14*R,.2*R);const bg=new T.ExtrudeGeometry(bs,{depth:.01,bevelEnabled:false,curveSegments:10});for(let i=0;i<6;i++){const h2=new T.Group();h2.rotation.z=i*TAU/6;const bl=mesh(h2,bg,alu,0,0,.02);bl.rotation.y=.5;r.add(h2)}
  const mo=mesh(F,new T.CylinderGeometry(R*.24,R*.24,.32,28),bronze,0,0,-.22);mo.rotation.x=Math.PI/2;for(const y of[-.1,.1])bx(F,w*.96,.03,.03,steel,0,y*R*2,-.2,0)}}
// product
const n=Math.floor(tot/.4),rows=Math.max(2,Math.round(p.W/.24)),pr=inst(g.spiral,new T.BoxGeometry(.2,.05,Math.min(.15,p.W/rows*.66)),food,n*rows);pr.castShadow=false;
const t=pr.geometry;q={pr,n,rows,at,tot,p,xe};place(0);
gnd.scale.set(p.L*2.3,p.D*2,1);gnd.position.set(0,-p.T-.005,zm);
P3={r:Math.hypot(p.L+1.2,p.D,p.HT)/2,p,zm};const s=P3.r*1.25;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:.1,far:s*5});sun.shadow.camera.updateProjectionMatrix();sun.position.set(s*.9,s*2,s*1.3);sun.target.position.set(0,p.H/2,zm);
if(!P3o)P3o=1;dirty=true;shadow=true};
let P3o=0,run=0;
const place=d=>{run=(run+d)%.4;const{pr,n,rows,at,tot,p,xe}=q;let i=0;for(let a=0;a<n;a++){const s=a*.4+run+.1,[x,y,z,A]=at(Math.min(s,tot-.05)),sn=Math.sin(A),cs=Math.cos(A),f=Math.min(1,Math.max(0,(s-xe)/p.helix));col.copy(warm).lerp(cold,f);for(let b=0;b<rows;b++){const o=(b+.5)/rows*p.W-p.W/2;m4.makeRotationY(A);m4.setPosition(x+sn*o,y+.028,z+cs*o);pr.setMatrixAt(i,m4);pr.setColorAt(i++,col)}}pr.instanceMatrix.needsUpdate=true;pr.instanceColor.needsUpdate=true};
// modes
const MODE={inside:{e:0,front:0,roof:0,right:.0,left:1,back:1},outside:{e:0,front:1,roof:1,right:1,left:1,back:1},apart:{e:1,front:.16,roof:1,right:.5,left:1,back:1}};
let mode='inside',cur={...MODE.inside},shadow=true,dirty=true,ry=-.52,rx=.3,vy=0,on=false,px=0,py=0,vis=true,last=0,busy=true,tm=0;
const apply=()=>{const e=cur.e,h=P3.p.H;g.roof.position.y=e*h*.62;g.front.position.z=e*2.6;g.back.position.z=-e*2.5;g.left.position.x=-e*2.2;g.right.position.x=e*2.2;g.air.position.z=-e*1.3;
for(const n of['roof','front','right','left','back']){const v=cur[n],o=g[n];o.visible=v>.01;for(const m of o.userData.m){m.opacity=v*(m.isLineBasicMaterial?(v<.9?1:.55):1);if(!m.isLineBasicMaterial)m.depthWrite=v>.95}o.traverse(c=>{if(c.isMesh)c.castShadow=v>.95&&n!='roof'&&n!='front'})}if(g.front.userData.m)g.front.userData.m[1].opacity=cur.front>.01?Math.max(.45*Math.min(1,cur.front*8),0):0};
for(const b of document.querySelectorAll('[data-m]'))b.addEventListener('click',()=>{mode=b.dataset.m;document.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x==b));busy=true;dirty=true});
box.prepend(ren.domElement);const size=()=>{const w=box.clientWidth,h=box.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true};
box.addEventListener('pointerdown',e=>{on=true;px=e.clientX;py=e.clientY;box.setPointerCapture(e.pointerId)});
box.addEventListener('pointermove',e=>{if(!on)return;vy=-(e.clientX-px)*.006;ry+=vy;rx=Math.max(-.05,Math.min(1.35,rx+(e.clientY-py)*.005));px=e.clientX;py=e.clientY;dirty=true});for(const n of['pointerup','pointercancel'])box.addEventListener(n,()=>on=false);
box.addEventListener('keydown',e=>{const k={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){ry+=k[0];rx=Math.max(-.05,Math.min(1.35,rx+k[1]));dirty=true;e.preventDefault()}});
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(box);
build(layout());new ResizeObserver(size).observe(box);size();
const draw=n=>{requestAnimationFrame(draw);if(!vis||document.hidden){last=n;return}const d=Math.min(.05,(n-last)/1000);last=n;tm+=d;
if(!on&&Math.abs(vy)>.0004){ry+=vy;vy*=.93;dirty=true}
if(busy){let far=0;for(const k in cur){const t=MODE[mode][k]-cur[k];far=Math.max(far,Math.abs(t));cur[k]=still||Math.abs(t)<.004?MODE[mode][k]:cur[k]+t*Math.min(1,d*5)}if(far<.004)busy=false;shadow=dirty=true}
if(still&&!dirty)return;
if(!still){place(d*.22);btx.offset.x-=d*.22/.09;q&&(g.drum.rotation.y+=d*.22/q.p.Rc);for(const f of g.fans)f.rotation.z-=d*7}
apply();if(shadow){ren.shadowMap.needsUpdate=true;shadow=false}
const z=P3.r*(1+cur.e*.5),v=26*D2/2,dist=z/Math.sin(Math.min(v,Math.atan(Math.tan(v)*cam.aspect)))*(cam.aspect<1?.88:.77),a=ry+(still||on?0:Math.sin(tm*.22)*.06),ty=P3.p.H/2+cur.e*P3.p.H*.1-.05-.04*P3.r,tz=P3.zm;
cam.position.set(-Math.sin(a)*Math.cos(rx)*dist,ty+Math.sin(rx)*dist,tz+Math.cos(a)*Math.cos(rx)*dist);cam.lookAt(0,ty,tz);cam.near=dist*.2;cam.far=dist*3;cam.updateProjectionMatrix();ren.render(sc,cam);if(dirty){dirty=false;box.classList.add('on')}};
requestAnimationFrame(draw);return build};

let rebuild=null,due=0;
const upd=()=>{due=0;const p=layout();$('oN').textContent=p.N;$('oW').textContent=p.W+' mm';$('oP').textContent=p.P+' mm';$('sheet').innerHTML=sheet(p);
$('fs').innerHTML=[['Enclosure L × W × H, m',[p.L,p.D,p.HT].map(v=>(v/1000).toFixed(1)).join(' × ')],['Belt in the spiral',(p.helix/1000).toFixed(0)+' m'],['Time inside at 6 m/min',(p.helix/6000).toFixed(0)+' min'],['Parts in the belt support',POST.length*(p.N+1)]].map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
if(rebuild)rebuild(p)};
for(const i of['fN','fW','fP'])$(i).addEventListener('input',()=>{due||(due=requestAnimationFrame(upd))});
upd();try{rebuild=start()}catch(e){console.warn(e);box.classList.add('no')}
}
