// Dry-coil estimate by the NTU method, with a constant evaporating temperature. Textbook relations and generic coil geometry.
{
const $=i=>document.getElementById(i),f=(v,n=1)=>v.toFixed(n).replace('-','−');
const AF=6,ST=50,SL=50,d=16,tf=.4,cp=1.006;
const run=(ta,te,v,n,fp)=>{const rho=353.05/(ta+273.15),m=rho*v*AF,a=2*(ST*SL-Math.PI*d*d/4)/(ST*fp)+Math.PI*d*(1-tf/fp)/ST,A=a*AF*n,U=22*Math.sqrt(v/3),C=m*cp,ntu=U*A/1000/C,e=1-Math.exp(-ntu),t2=ta-e*(ta-te),Q=C*(ta-t2),dt1=ta-te,dt2=t2-te,lm=(dt1-dt2)/Math.log(dt1/dt2),h=1388.6-2.7*(te+40);return{rho,m,a,A,U,C,ntu,e,t2,Q,dt1,dt2,lm,h,mr:Q/h}};
const go=()=>{const ta=+$('ca').value,te=+$('ce').value,v=+$('cv').value,n=+$('cr').value,fp=+$('cf').value,r=run(ta,te,v,n,fp);
$('oca').textContent=f(ta,0)+' °C';$('oce').textContent=f(te,0)+' °C';$('ocv').textContent=f(v)+' m/s';$('ocr').textContent=n;$('ocf').textContent=fp+' mm';
$('cs').innerHTML=[['Capacity',f(r.Q,0)+' kW'],['Air leaving',f(r.t2)+' °C'],['LMTD',f(r.lm)+' K'],['Ammonia evaporated',f(r.mr*3600,0)+' kg/h']].map(q=>`<div><span>${q[0]}</span><b>${q[1]}</b></div>`).join('');
// chart 1: temperature through the coil
let X=u=>62+u*398,lo=te-2,hi=ta+2,Y=t=>24+(hi-t)/(hi-lo)*236,s='',st=(hi-lo)>16?5:2;
for(let t=Math.ceil(lo/st)*st;t<=hi;t+=st)s+=`<path class="gr" d="M62 ${Y(t).toFixed(1)}H460"/><text x="52" y="${(Y(t)+5).toFixed(1)}" text-anchor="end">${f(t,0)}</text>`;
const pt=[];for(let i=0;i<=40;i++)pt.push(X(i/40).toFixed(1)+' '+Y(te+(ta-te)*Math.exp(-r.ntu*i/40)).toFixed(1));
s+=`<path d="M${pt.join('L')}L460 ${Y(te)}H62z" fill="#8a7256" opacity=".1"/><path class="ax" d="M62 20V260H460"/><path d="M${pt.join('L')}" class="cu"/><path d="M62 ${Y(te)}H460" class="cu br"/><circle cx="460" cy="${Y(r.t2)}" r="5" fill="#171514"/><text x="452" y="${Y(r.t2)+(Y(te)-Y(r.t2)>34?24:-16)}" text-anchor="end" class="hv">${f(r.t2)} °C out</text><text x="74" y="${Y(te)-9}" class="bt">Ammonia at ${f(te,0)} °C</text><text x="261" y="296" text-anchor="middle">Air path, row 0 to ${n}</text>`;
$('ch1').innerHTML=s;
// chart 2: capacity against rows
const all=[];for(let i=2;i<=16;i++)all.push([i,run(ta,te,v,i,fp).Q]);const mx=all[14][1]*1.12,ss=[10,20,25,50,100,200].find(q=>mx/q<=5.5)||200;X=i=>62+(i-2)/14*398;Y=q=>260-q/mx*236;s='';
for(let q=0;q<=mx;q+=ss)s+=`<path class="gr" d="M62 ${Y(q).toFixed(1)}H460"/><text x="52" y="${(Y(q)+5).toFixed(1)}" text-anchor="end">${q}</text>`;for(let i=2;i<=16;i+=2)s+=`<text x="${X(i)}" y="280" text-anchor="middle">${i}</text>`;
s+=`<path class="ax" d="M62 20V260H460"/><path class="cu" d="M${all.map(a=>X(a[0]).toFixed(1)+' '+Y(a[1]).toFixed(1)).join('L')}"/><path class="dr" d="M${X(n)} 260V${Y(r.Q)}H62"/><circle cx="${X(n)}" cy="${Y(r.Q)}" r="6" fill="#8a7256"/><text class="hv" x="${X(n)+(n>10?-10:12)}" y="${Y(r.Q)+(n>10?-14:24)}" text-anchor="${n>10?'end':'start'}">${f(r.Q,0)} kW</text><text x="261" y="302" text-anchor="middle">Tube rows</text>`;
$('ch2').innerHTML=s;
const w=(a,b,c)=>`<tr><th>${a}</th><td>${b}</td><td>${c}</td></tr>`;
$('cw').innerHTML=w('Air flow','ṁ = ρ · v · A<sub>face</sub>',`${f(r.rho,2)} × ${f(v)} × ${AF} = <b>${f(r.m)} kg/s</b>`)+w('Coil surface','A = a · A<sub>face</sub> · rows',`${f(r.a)} × ${AF} × ${n} = <b>${f(r.A,0)} m²</b>`)+w('Heat transfer coefficient','U = 22 · (v / 3)<sup>0.5</sup>',`<b>${f(r.U)} W/m²K</b>`)+w('Transfer units','NTU = U · A / (ṁ · c<sub>p</sub>)',`${f(r.U*r.A/1000)} / ${f(r.C)} = <b>${f(r.ntu,2)}</b>`)+w('Effectiveness','ε = 1 − e<sup>−NTU</sup>',`<b>${f(r.e,3)}</b>`)+w('Air leaving','T<sub>2</sub> = T<sub>1</sub> − ε · (T<sub>1</sub> − T<sub>evap</sub>)',`<b>${f(r.t2)} °C</b>`)+w('Capacity','Q = ṁ · c<sub>p</sub> · (T<sub>1</sub> − T<sub>2</sub>)',`<b>${f(r.Q)} kW</b>`)+w('Check with LMTD','Q = U · A · LMTD',`${f(r.U,1)} × ${f(r.A,0)} × ${f(r.lm,2)} / 1000 = <b>${f(r.U*r.A*r.lm/1000)} kW</b>`)+w('Ammonia flow','ṁ<sub>r</sub> = Q / h<sub>fg</sub>',`${f(r.Q)} / ${f(r.h,0)} = <b>${f(r.mr,3)} kg/s</b>`)};
for(const i of['ca','ce','cv','cr','cf'])$(i).addEventListener('input',go);go();
}
