// Auta: modeli (svoji, izmišljeni oblici bez marki), promet koji pazi na druge i sudar koji klizi umjesto da odbija.
// Modeli gledaju prema +z. Svaki je [obojeni dio, ostalo], isto kao ostala vozila u svijet.js.
const AUTA=[// n ime, L dužina, W širina, H visina, os [zadnja, prednja], t linija haube i gepeka, k kabina [zadnji donji, zadnji krov, prednji krov, prednji donji], b visina struka, r točak, v boja felge
{n:'Kompakt',nad:'Komšija',mx:1,ub:1,sk:1,dr:1,L:4.2,W:1.8,H:1.46,os:[-1.3,1.33],t:[[-2.1,.86],[-1.98,.98],[.8,.95],[1.5,.87],[1.95,.74],[2.1,.6]],k:[-2.02,-1.5,.02,1.0],b:.95,r:.33,cw:.42,f:'#c3c8cd',sp:1},
{n:'Sportska limuzina',nad:'Svadbar',mx:1.18,ub:1.25,sk:1.06,dr:1.15,L:4.68,W:1.83,H:1.42,os:[-1.42,1.46],t:[[-2.34,.84],[-2.24,1.0],[-1.6,1.01],[.75,.94],[1.6,.86],[2.12,.74],[2.34,.58]],k:[-1.86,-.98,.05,.95],b:.94,r:.345,cw:.3,f:'#8d949b',siri:1,sport:1},
{n:'Velika limuzina',nad:'Gastarbajter',mx:1.14,ub:1.1,sk:.95,dr:1.1,L:4.96,W:1.88,H:1.47,os:[-1.5,1.52],t:[[-2.48,.82],[-2.36,.97],[-1.75,1.0],[.85,.97],[1.75,.9],[2.28,.79],[2.48,.62]],k:[-2.02,-1.06,.08,1.08],b:.97,r:.345,cw:.32,f:'#d5d8db',krom:1,siri:1},
{n:'Karavan',nad:'Porodični',mx:1.02,ub:.95,sk:.96,dr:.95,L:4.7,W:1.82,H:1.48,os:[-1.42,1.42],t:[[-2.35,.84],[-2.28,.97],[.78,.95],[1.6,.87],[2.12,.74],[2.35,.6]],k:[-2.3,-1.98,.05,1.0],b:.95,r:.335,cw:.2,f:'#b4bac0',sine:1},
{n:'Terenac',nad:'Direktor',mx:.98,ub:.95,sk:.9,dr:.8,ter:1,L:4.55,W:1.88,H:1.68,os:[-1.32,1.36],t:[[-2.27,1.0],[-2.18,1.12],[.8,1.1],[1.55,1.04],[2.08,.92],[2.27,.76]],k:[-2.2,-1.72,.1,1.05],b:1.1,r:.375,cw:.34,f:'#a9afb5',sine:1,vis:.09,plast:1},
{n:'Stari kompakt',nad:'Penzioner',mx:.82,ub:.78,sk:1.05,dr:1.05,L:3.95,W:1.64,H:1.4,os:[-1.22,1.24],t:[[-1.97,.84],[-1.9,.9],[.85,.89],[1.55,.85],[1.92,.79],[1.97,.7]],k:[-1.92,-1.55,-.12,.72],b:.9,r:.295,cw:.34,f:'#9aa0a5',star:1},
{n:'Kupe',nad:'Mangup',mx:1.32,ub:1.5,sk:1.12,dr:1.25,L:4.45,W:1.88,H:1.3,os:[-1.32,1.38],t:[[-2.22,.8],[-2.12,.93],[-1.65,.96],[.6,.88],[1.45,.8],[2.0,.66],[2.22,.5]],k:[-1.95,-.72,-.08,.88],b:.88,r:.35,cw:.5,f:'#5b6067',siri:1,sport:1,sp:1},
{n:'Stara limuzina',nad:'Majstor',mx:1,ub:.95,sk:1,dr:1.6,L:4.42,W:1.7,H:1.42,os:[-1.32,1.36],t:[[-2.2,.88],[-2.12,.94],[-1.4,.95],[.8,.93],[1.7,.9],[2.14,.85],[2.2,.76]],k:[-1.55,-1.05,-.02,.72],b:.93,r:.31,cw:.26,f:'#a9adb1',star:1},
{n:'Minibus',nad:'Ekskurzija',mx:.88,ub:.72,sk:.82,dr:.8,L:4.95,W:1.92,H:1.98,os:[-1.55,1.6],t:[[-2.47,1.02],[-2.4,1.12],[1.35,1.12],[1.85,1.05],[2.3,.86],[2.47,.66]],k:[-2.42,-2.26,1.0,1.82],b:1.12,r:.345,cw:.22,f:'#b4bac0',plast:1},
{n:'Pikap',nad:'Gradilište',mx:.98,ub:1,sk:.88,dr:.95,ter:1,L:5.15,W:1.88,H:1.78,os:[-1.6,1.55],t:[[-2.57,1.04],[-2.5,1.1],[.95,1.12],[1.75,1.06],[2.36,.94],[2.57,.76]],k:[-.72,-.5,.42,1.2],b:1.12,r:.39,cw:.2,f:'#8d949b',vis:.12,plast:1,san:1},
{n:'Mališan',nad:'Parkiram đe hoću',mx:.8,ub:.85,sk:1.22,dr:.9,L:3.45,W:1.62,H:1.5,os:[-1.08,1.12],t:[[-1.72,.86],[-1.64,.97],[.85,.95],[1.32,.86],[1.62,.72],[1.72,.58]],k:[-1.66,-1.36,.1,1.02],b:.95,r:.295,cw:.34,f:'#d5d8db'}];
const BOJE_AUTA=['#c9ccd0','#c9ccd0','#8b9096','#8b9096','#4a4f56','#16181b','#16181b','#eceeee','#eceeee','#1f3556','#2c4a70','#7a1b1e','#9c2320','#33463a','#6d5c48'];
function AUTOMODELI(mg,box,cyl,MOB,daleko){
const T=THREE,G=(p,ix,flat)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(ix)g.setIndex(ix);const q=flat&&ix?g.toNonIndexed():g;q.computeVertexNormals();return q};
const lin=(t,z)=>{if(z<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(z<=t[i][0]){const[a,b]=t[i-1],[c,d]=t[i],f=(z-a)/(c-a);return b+(d-b)*f}return t.at(-1)[1]};
// presjeci -> oblo tijelo; grupe redova dijele normale, između grupa je oštra ivica
const loft=(S,gr)=>{const p=[],ix=[],n=S.length;for(const[a,b]of gr)for(const s of[1,-1]){const o=p.length/3,m=b-a+1;for(const q of S)for(let j=a;j<=b;j++)p.push(q.p[j][0]*s,q.p[j][1],q.z);for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const A=o+i*m+j,B=A+1,D=A+m,C=D+1;s>0?ix.push(A,B,C,A,C,D):ix.push(A,C,B,A,D,C)}}return G(p,ix)};
const kapa=(q,s)=>{const p=[],P=[...q.p,...[...q.p].reverse().map(([x,y])=>[-x,y])],cy=(q.p[0][1]+q.p.at(-1)[1])/2;P.forEach((a,i)=>{const b=P[(i+1)%P.length];s>0?p.push(0,cy,q.z,a[0],a[1],q.z,b[0],b[1],q.z):p.push(0,cy,q.z,b[0],b[1],q.z,a[0],a[1],q.z)});return G(p)};
const lice=(Q,s)=>{const p=[];const t=(a,b,c)=>p.push(...a,...b,...c);const R=Q.map(q=>[q[0]*s,q[1],q[2]]);if(s<0)R.reverse();for(let i=1;i<R.length-1;i++)t(R[0],R[i],R[i+1]);return G(p)};
return AUTA.map(m=>{const w=m.W/2,vis=m.vis||0,zb=-m.L/2,zf=m.L/2,B=[],O=[],luk=m.r+.075,cy=m.r;
// stanice po dužini, gušće na otvorima za točkove
let Z=[...m.t.map(q=>q[0]),zb+.12,zf-.12,0];for(const o of m.os)for(const k of(daleko?[]:MOB?[-1,-.99,-.72,-.36,0,.36,.72,.99,1]:[-1,-.99,-.9,-.7,-.45,-.2,0,.2,.45,.7,.9,.99,1]))Z.push(o+k*luk*1.004);Z=[...new Set(Z.map(z=>+z.toFixed(3)))].sort((a,b)=>a-b).filter((z,i,A)=>!i||z-A[i-1]>.002);
const S=Z.map(z=>{let y0=(daleko?.34:.24)+vis;if(!daleko)for(const o of m.os){const d=Math.abs(z-o);if(d<=luk)y0=Math.max(y0,cy+Math.sqrt(Math.max(0,luk*luk-d*d)))}const kraj=Math.min(z-zb,zf-z),e=m.star?.35:.6,s=kraj<e?(m.star?.9:.8)+(m.star?.1:.2)*Math.sqrt(1-(1-kraj/e)**2):1,W=w*s,T0=lin(m.t,z),sr=Math.min(T0-.14,Math.max(y0+.03,.55+vis)),v=Math.max(y0+.01,.36+vis);return{z,p:[[W*.95,Math.max(y0,.24+vis)],[W*.99,Math.min(v,sr)],[W,Math.max(sr,v)],[W*.985,Math.max(sr+.02,T0-.1)],[W*.93,T0-.022],[W*.72,T0+.008],[0,T0+.022]]}});
B.push([loft(S,[[0,2],[2,3],[3,6]]),'#ffffff'],[kapa(S.at(-1),1),'#ffffff'],[kapa(S[0],-1),'#ffffff']);
O.push([box(m.W-.5,.36,m.L-.5),'#0d0e10',0,.44+vis,0]);
if(daleko)O.length=0;if(m.san)O.push([box(m.W-.34,.05,m.k[0]-zb-.3),'#1a1c1f',0,1.125,(zb+m.k[0])/2]);
// kabina: staklo sa strane, naprijed i nazad; krov i stubovi u boji auta
const[z0,z1,z2,z3]=m.k,yb=m.b-.03,yr=m.H,yt=yr-.065,wb=w*.9,wt=w*(m.star?.76:.7),xs=y=>wb+(wt-wb)*(y-yb)/(yt-yb),R=[[z0,yb,yb+.02],[z0+(z1-z0)*.5,yb+(yt-yb)*.55,yb+(yr-yb)*.57],[z1,yt,yr-.012],[(z1+z2)/2,yt+.008,yr+.015],[z2,yt,yr-.012],[z2+(z3-z2)*.5,yb+(yt-yb)*.52,yb+(yr-yb)*.545],[z3,yb,yb+.02]].map(([z,e,c])=>({z,p:[[wb,yb],[xs(e),e],[xs(e)*.8,e+(c-e)*.72],[0,c]]}));
O.push([loft(R.slice(0,7),[[0,1]]),'#1b2731'],[loft(R.slice(0,3),[[1,3]]),'#22323e'],[loft(R.slice(4),[[1,3]]),'#2a3d4a']);B.push([loft(R.slice(2,5),[[1,3]]),'#ffffff']);
if(daleko){// uprošteno: točkovi, svjetla i tablica
for(const s of[1,-1]){for(const o of m.os){const g=cyl(m.r,m.r,.2,8);g.rotateZ(Math.PI/2);O.push([g,'#1b1d20',s*(w-.09),m.r,o])}O.push([box(.4,.11,.04),'#e6edf2',s*w*.62,lin(m.t,zf-.1)-.1,zf],[box(.4,.12,.04),'#9c1c1c',s*w*.62,lin(m.t,zb+.1)-.14,zb])}return[mg(B),mg(O)]}
const X=(z,y,o=.012)=>[xs(y)+o,y,z];for(const s of[1,-1]){const st=(a,b,c,d,q=B,cl='#ffffff',o)=>q.push([lice([X(a,yb,o),X(d,yt,o),X(c,yt,o),X(b,yb,o)],s),cl]);// a zadnje dole, b prednje dole, c prednje gore, d zadnje gore
st(z3-.13,z3+.01,z2+.02,z2-.075);st(z0-.01,z0+m.cw,z1+m.cw*.55,z1-.01);const zB=(z1+z2)/2+.12;st(zB-.05,zB+.05,zB+.03,zB-.05,O,'#101418');if(z1+m.cw<zB-.95)st(zB-.98,zB-.93,zB-.96,zB-1.01,O,'#101418');
B.push([lice([[xs(yt-.055)+.014,yt-.055,z1],[wt+.012,yt+.012,z1],[wt+.012,yt+.012,z2],[xs(yt-.055)+.014,yt-.055,z2]],s),'#ffffff']);
const tr=(y,h,a,b,c,x=w)=>O.push([box(.014,h,b-a),c,s*x,y,(a+b)/2]);tr(yb+.005,.022,z0+.1,z3-.05,m.krom?'#c9cdd1':'#15181b',wb+.018);
// linije vrata, kvake, pragovi
const v1=zB,v0=Math.max(m.os[0]+luk+.02,zB-1),v2=m.os[1]-luk-.06;for(const z of[v0+.02,v1,v2])tr((m.b+.36+vis)/2,m.b-.44-vis,z-.007,z+.007,'#1c1f23',w*.992);for(const z of[v1-.16,v2-.95])if(z>v0)tr(m.b-.15,.03,z-.09,z+.09,m.krom?'#d0d4d7':'#24282d',w*.995);tr(.3+vis,m.plast?.16:.07,m.os[0]+luk,m.os[1]-luk,'#17191c',w*.985);
if(m.sine)O.push([box(.035,.035,z2-z1-.1),'#aab0b5',s*(wt-.07),yr+.045,(z1+z2)/2]);
// retrovizor
B.push([box(.2,.13,.11),'#ffffff',s*(wb+.13),yb+.1,z3-.28]);O.push([box(.17,.1,.012),'#8fa1ad',s*(wb+.13),yb+.1,z3-.34]);
// točkovi: guma, felga s krakovima
for(const o of m.os){const N=MOB?14:22,g=cyl(m.r,m.r,.215,N);g.rotateZ(Math.PI/2);O.push([g,'#131417',s*(w-.13),m.r,o]);const d=cyl(m.r*.68,m.r*.68,.02,N);d.rotateZ(Math.PI/2);O.push([d,m.star?m.f:'#2a2d31',s*(w-.022),m.r,o]);if(!m.star)for(let i=0;i<5;i++){const k=box(.02,m.r*.66,.055);k.translate(0,m.r*.33,0);k.rotateX(i*1.2566+.3);O.push([k,m.f,s*(w-.01),m.r,o])}const c=cyl(.05,.05,.02,8);c.rotateZ(Math.PI/2);O.push([c,m.star?'#50555a':m.f,s*(w-.004),m.r,o])}
// farovi i stop-svjetla prate zaobljeni ugao
const yf=lin(m.t,zf-.12)-(m.star?.1:.085),kut=(ww,h,d,c,x,y,z,r,q=O)=>{const g=box(ww,h,d);g.rotateY(s*r);q.push([g,c,s*x,y,z])};
if(m.star){kut(.36,.17,.05,'#22262a',w*.62,yf,zf-.005,0);kut(.25,.14,.06,'#f3f6f8',w*.55,yf,zf,0);kut(.08,.14,.06,'#e08a2a',w*.55+.18,yf,zf,0);kut(.3,.2,.05,'#8f1a17',w*.68,.72,zb+.0,0);kut(.09,.2,.06,'#d9822b',w*.68+.11,.72,zb,0)}
else{kut(.44,.12,.12,'#1a1e22',w*.7,yf,zf-.085,.42);kut(.36,.075,.12,'#eaf2f8',w*.7,yf+.012,zf-.072,.42);kut(.36,.016,.125,'#ffffff',w*.7,yf-.036,zf-.068,.42);const ys=lin(m.t,zb+.1)-.13-(m.sport?.02:0);kut(m.siri?.46:.36,m.siri?.12:.17,.12,'#7d1214',w*.68,ys,zb+.075,-.42);kut(m.siri?.4:.3,.03,.125,'#ff4238',w*.68,ys+.01,zb+.07,-.42)}
kut(.2,.09,.05,'#15181b',w*.62,.4+vis,zf-.05,.3)}
// maska, branici, tablice
const yn=lin(m.t,zf-.05)-.13,mr='#121417';if(m.star){O.push([box(m.W*.5,.13,.05),mr,0,yn+.02,zf-.005],[box(m.W*.96,.17,.12),'#26292c',0,.44,zf-.0],[box(m.W*.96,.17,.12),'#26292c',0,.44,zb])}
else{const mw=m.krom?.72:m.siri?.92:.98,mh=m.krom?.2:m.siri?.15:.07;O.push([box(mw,mh,.05),mr,0,yn-.03,zf-.002]);if(m.krom)for(let i=0;i<4;i++)O.push([box(mw-.04,.012,.06),'#c4c9cd',0,yn-.1+i*.047,zf]);else O.push([box(mw,.014,.06),m.siri?'#30353a':'#b9bec3',0,yn-.03,zf]);O.push([box(m.W*.62,.13,.06),mr,0,.38+vis,zf-.012],[box(m.W*.66,.12,.05),mr,0,.34+vis,zb+.002])}
for(const[z,k]of[[zf,1],[zb,-1]]){const y=k>0?.5+vis*.6:(m.siri?.6:.66)+vis;O.push([box(.5,.11,.02),'#f3f4f2',0,y,z+k*(m.star?.065:.026)],[box(.05,.11,.022),'#1d3f94',-.225,y,z+k*(m.star?.066:.027)],[box(.3,.05,.022),'#2a2d30',.03,y,z+k*(m.star?.066:.027)])}
if(m.sp)B.push([box(m.W*.62,.03,.2),'#ffffff',0,yr-.02,z1-.09]);if(m.sport||m.krom)for(const s of[1,-1])O.push([box(.16,.06,.06),'#c0c4c8',s*w*.6,.3,zb+.0]);O.push([box(.46,.012,.012),'#14171a',.0,yb+.03,z3+.02]);
return[mg(B),mg(O)]})}

// Zauzeće auta: pravougaonik protiv pravougaonika. Vraća [nx,nz,dubina] od b prema a ili null.
const sudarP=(a,b)=>{const X=b.x-a.x,Z=b.z-a.z;if(X*X+Z*Z>(a.l+b.l+2.2)**2)return null;let m=null;for(const r of[a.r,a.r+Math.PI/2,b.r,b.r+Math.PI/2]){const x=Math.sin(r),z=Math.cos(r),R=q=>q.l*Math.abs(Math.sin(q.r)*x+Math.cos(q.r)*z)+q.w*Math.abs(Math.cos(q.r)*x-Math.sin(q.r)*z),d=X*x+Z*z,o=R(a)+R(b)-Math.abs(d);if(o<=0)return null;if(!m||o<m[2])m=d>0?[-x,-z,o]:[x,z,o]}return m};

// Promet. Svako auto gađa tačku ispred sebe u svojoj traci, pa skreće kao pravo auto. Na kraju ulice bira drugu ulicu.
const PROMET=(cars,cl)=>{const TAU=Math.PI*2,ug=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,U=V.ul.filter(u=>u.L>90),RR=()=>(V.kt||8.5)+3.2,raskr=new Map,kruzni=[];
for(const u of U){const J=[];for(const v of U){if(v===u)continue;let b=null;const zav=()=>{if(b&&b.d<b.m)J.push(b);b=null};for(let s=0;s<=u.L;s+=3){const p=V.at(u,s),kr=s<4||s>u.L-4;let d=99,sv=0;for(let t=0;t<=v.L;t+=3){const q=V.at(v,t),e=Math.hypot(p.x-q.x,p.z-q.z);if(e<d){d=e;sv=t}}const m=kr?18:5;if(d<m){if(!b||d<b.d)b={s,v,sv,d,m}}else zav()}zav()}raskr.set(u,J.sort((a,b)=>a.s-b.s));
for(const e of[0,1]){const p=V.at(u,e?u.L:0);if(Math.hypot(p.x,p.z)<27){let s=e?u.L:0;while(Math.hypot(...(q=>[q.x,q.z])(V.at(u,s)))<20&&s>=0&&s<=u.L)s+=e?-1:1;kruzni.push({u,s,d:e?-1:1,e})}}}
const blizu=(x,z,r,c)=>cars.some(k=>k!==c&&k.x!=null&&Math.hypot(k.x-x,k.z-z)<r);
const stavi=(c,P,dalje)=>{for(let i=0;i<40;i++){const u=U[Math.random()*U.length|0],s=8+Math.random()*(u.L-16),d=Math.random()<.5?1:-1,q=V.at(u,s,d*1.9);if(Math.hypot(q.x,q.z)<30||blizu(q.x,q.z,16,c)||dalje&&Math.hypot(q.x-P.x,q.z-P.z)<dalje||V.road(q.x,q.z)<0)continue;Object.assign(c,{u,s,d,x:q.x,z:q.z,r:q.a+(d<0?Math.PI:0),v:0,ceka:0,kr:null,zad:null,obl:0});return true}return false};
const biraj=(c,J)=>{const L=J.flatMap(j=>[1,-1].map(d=>({j,d}))).filter(({j,d})=>(d>0?j.v.L-j.sv:j.sv)>30&&Math.abs(ug(V.at(j.v,j.sv).a+(d<0?Math.PI:0)-c.r))<2.4);return L[Math.random()*L.length|0]};
const preuzmi=c=>{if(c.x==null)return;let d=1e9;for(const u of U)for(let s=2;s<u.L;s+=4){const q=V.at(u,s),e=Math.hypot(q.x-c.x,q.z-c.z)+(Math.abs(Math.sin(q.a-c.r))>.6?6:0);if(e<d){d=e;c.u=u;c.s=s;c.d=Math.cos(q.a-c.r)>0?1:-1}}Object.assign(c,{kr:null,ceka:0,obl:0,zad:null,ras:null,tr:1.9});if(d>25)c.x=null};
return{stavi,preuzmi,korak(dt,P,prep){dt=Math.min(dt,.05);const n=cars.length;for(let i=0;i<n;i++){const c=cars[i];if(c.x==null&&!stavi(c,P))continue;let dP=Math.hypot(c.x-P.x,c.z-P.z);for(const q of prep)if(!q.pj&&q.l<1||q.v)dP=Math.min(dP,Math.hypot(c.x-q.x,c.z-q.z));
let tx,tz,mx=c.u.n.startsWith('Mag')?16:c.m;
if(c.kr){const k=c.kr,E=V.at(k.u,k.s,k.d*1.9),t=Math.atan2(c.z,c.x),te=Math.atan2(E.z,E.x),o=((t-te)%TAU+TAU)%TAU;mx=5.5;if(o<.75||k.t>14){tx=E.x;tz=E.z;if(Math.hypot(tx-c.x,tz-c.z)<5||Math.hypot(c.x,c.z)>19.5){c.u=k.u;c.d=k.d;c.s=k.s;c.kr=null}}else{const a=t-.62;tx=Math.cos(a)*RR();tz=Math.sin(a)*RR()}k.t+=dt}
if(!c.kr){const p=V.at(c.u,c.s),dx=Math.sin(p.a),dz=Math.cos(p.a),st=c.s;c.s=cl(c.s+cl((c.x-p.x)*dx+(c.z-p.z)*dz,-3,3),0,c.u.L);
const kraj=c.d>0?c.u.L-c.s:c.s,uk=kraj<14&&Math.hypot(c.x,c.z)<34&&kruzni.find(k=>k.u===c.u&&(c.d>0)==!!k.e);
if(uk&&kruzni.length>1){const L=kruzni.filter(k=>k.u!==c.u);c.kr={...L[Math.random()*L.length|0],t:0};continue}
const J=raskr.get(c.u)||[],ja=J.filter(j=>j!==c.zad&&(c.d>0?j.s-c.s:c.s-j.s)<7&&(c.d>0?j.s-c.s:c.s-j.s)>-2);
if(ja.length&&c.ras!==ja[0]){c.ras=ja[0];const q=(kraj<12||Math.random()<.35)&&biraj(c,ja);if(q){c.u=q.j.v;c.d=q.d;c.s=q.j.sv;c.zad=(raskr.get(c.u)||[]).find(k=>k.v===q.j.u&&Math.abs(k.s-c.s)<8)||null;c.ras=null}}
else if(kraj<5){const q=biraj(c,J.filter(j=>Math.abs(j.s-c.s)<12));if(q){c.u=q.j.v;c.d=q.d;c.s=q.j.sv}else if(dP>75&&stavi(c,P,90))continue;else{c.d*=-1;c.okr=4}}
c.obl=(c.obl||0)>0?c.obl-dt:0;c.tr=(c.tr??1.9)+((c.obl?-2.2:1.9)-(c.tr??1.9))*Math.min(1,dt*(c.obl?5:1.5));const q=V.at(c.u,cl(c.s+c.d*(4.5+c.v*.35),0,c.u.L),c.d*c.tr);tx=q.x;tz=q.z;if(Math.hypot(tx-c.x,tz-c.z)>32){stavi(c,P,60);continue}
const q2=V.at(c.u,cl(c.s+c.d*(9+c.v*.9),0,c.u.L));mx*=1-Math.min(.62,Math.abs(ug(q2.a+(c.d<0?Math.PI:0)-c.r))*.75)}
const gr=ug(Math.atan2(tx-c.x,tz-c.z)-c.r);if(Math.abs(gr)>.5)mx=Math.min(mx,4.2);if(c.okr>0){c.okr-=dt;mx=3}
// šta je ispred: ista traka, pa ukrštanje putanja
const S=Math.sin(c.r),C=Math.cos(c.r);let blok=0,stat=0;const gled=(x,z,r,v,l,w,pr,j,pj)=>{const X=x-c.x,Z=z-c.z;if(X*X+Z*Z>1600)return;const u=X*S+Z*C,b=X*C-Z*S,dr=ug(r-c.r),kos=Math.abs(Math.sin(dr)),pol=2.35+l*Math.abs(Math.cos(dr))+w*kos,sir=.95+w*Math.abs(Math.cos(dr))+l*kos+.15,skr=b-(gr*.35)*Math.max(0,u),mir=pr==2&&v<.3&&l>1&&!pj;if(mir&&c.obl&&Math.abs(b)<6&&u>-6.5&&u<16)c.obl=Math.max(c.obl,.5);
if(u>.5&&Math.abs(skr)<sir){const raz=u-pol,vu=Math.max(0,v*Math.cos(dr)),g=raz-(mir?9.5:1.6);if(raz<(mir?11:2)+c.v*1.7){mx=Math.min(mx,g<.2?0:vu+g*.75);if(g<1){blok=1;if(v<.3&&pr==2&&!pj)stat=1}}return}
if(pr==1&&(i<j||c.ceka>3)||c.ceka>7||v<.5)return;if(Math.abs(dr)<.45||Math.abs(dr)>2.75)return;const vc=Math.max(c.v,2.5);for(const t of[.5,1,1.5,2,2.5]){if(Math.hypot(X+Math.sin(r)*v*t-S*vc*t,Z+Math.cos(r)*v*t-C*vc*t)<3.4&&u>-1){mx=0;blok=1;return}}};
for(let j=0;j<n;j++)if(j!==i&&cars[j].x!=null){const k=cars[j];gled(k.x,k.z,k.r,k.v,AUTA[k.mod].L/2,.9,1,j)}for(const q of prep)gled(q.x,q.z,q.r,q.v,q.l,q.w,2,-1,q.pj);
c.ceka=c.v<.4&&blok?(c.ceka||0)+dt:0;if(stat&&c.ceka>1.4&&!c.obl&&!c.kr){c.obl=5;c.ceka=0}if(c.obl&&stat)mx=Math.max(mx,2.4);if(c.ceka>12&&dP>55){stavi(c,P,70);continue}
c.v+=cl(mx-c.v,-(mx<.1?11:7)*dt,2.6*dt);if(c.v<.02)c.v=0;c.st=(c.st||0)+(cl(gr*2.1,-1.25,1.25)-(c.st||0))*Math.min(1,dt*7);c.r+=c.st*Math.min(c.v/3.4,1.15)*dt;const vx=Math.sin(c.r)*c.v*dt,vz=Math.cos(c.r)*c.v*dt;c.x+=vx;c.z+=vz}}}};
