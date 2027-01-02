// Frizure iz salona (brojevi 4–13 u me.a[3]; 0–3 su besplatne iz igra.js). Svaka ima dio u boji kose i, po potrebi, kraće ošišane strane.
window.FRIZ=(()=>{
const IME={4:'Fade',5:'Undercut',6:'Nularica',7:'Irokeza',8:'Razdjeljak',9:'Kovrdže',10:'Afro',11:'Punđa',12:'Pletenice',13:'Tarzanica'},G={};
const T=(g,x,y,z,rx=0,ry=0,rz=0)=>{if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);return g},si=i=>['#ffffff','#e4e4e4','#cfcfcf','#f2f2f2'][i%4];
// kapa: dio lopte oko glave; t je koliko se spušta, n nagib prema potiljku
const kapa=(r,t,n,sx=.97,sy=1.14,sz=1.06)=>{const g=new THREE.SphereGeometry(r,MOB?14:20,MOB?8:12,0,Math.PI*2,0,t);g.scale(sx,sy,sz);g.rotateX(n);return g},pram=(r,l)=>new THREE.CapsuleGeometry(r,l,3,MOB?6:8);
// tačke ravnomjerno po glavi, samo tamo gdje raste kosa
const tacke=(n,f)=>{const o=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-y*y),x=Math.cos(a)*q,z=Math.sin(a)*q;if(f(x,y,z))o.push([x,y,z])}return o},kosa=(x,y,z)=>y>.42-Math.min(0,z+.1)*-1.15&&!(z>.55&&y<.62);
const strane=()=>kapa(.1405,1.72,-.5,.945,1.12,1.03);
const B={
4(){const L=[];for(let i=0;i<7;i++)L.push([T(pram(.021,.115),(i-3)*.027,.155-Math.abs(i-3)**2*.0042,.008,Math.PI/2-.08),si(i)]);L.push([kapa(.15,.98,-.14,.95,1.14,1.05),'#dcdcdc']);return{g:L,s:strane(),m:.62}},
5(){const L=[[kapa(.152,1.08,-.26,.95,1.14,1.06),'#dedede']];for(let i=0;i<8;i++){const x=(i-3.5)*.027;L.push([T(pram(.025,.15),x,.17-x*x*3.4,.004,Math.PI/2+.12),si(i)],[T(pram(.021,.06),x*.95,.108-x*x*3,-.117,.8),si(i+1)])}return{g:L,s:strane(),m:.6}},
6(){return{g:[],s:kapa(.1395,1.68,-.42,.95,1.13,1.04),m:.82}},
7(){const L=[];for(let i=0;i<11;i++){const a=.62-i*.235,h=.105+.03*Math.sin(i/10*Math.PI),g=new THREE.ConeGeometry(.036,h,7);g.scale(.5,1,1.15);L.push([T(g,0,Math.cos(a)*(.147+h*.42),Math.sin(a)*(.138+h*.42),a),si(i)])}return{g:L,s:strane(),m:.42}},
8(){const L=[[kapa(.1475,1.5,-.36),'#e2e2e2']];for(let i=0;i<8;i++){const z=.088-i*.03;L.push([T(pram(.024,.125),.018,.137-z*z*3.2,z,0,.12,Math.PI/2-.2),si(i)])}for(let i=0;i<4;i++)L.push([T(pram(.019,.06),.104,.07-i*.006,.062-i*.036,0,0,.32),si(i+2)]);L.push([T(new THREE.BoxGeometry(.006,.01,.13),-.066,.144,.02),'#6b6b6b']);return{g:L}},
9(){const L=[[kapa(.14,1.5,-.36),'#bdbdbd']];tacke(MOB?120:170,kosa).forEach(([x,y,z],i)=>L.push([T(new THREE.SphereGeometry(.026+.006*(i%3),7,5),x*.142,y*.165,z*.15),si(i)]));return{g:L}},
10(){const L=[[kapa(.16,1.5,-.38),'#9a9a9a']];tacke(MOB?90:130,kosa).forEach(([x,y,z],i)=>L.push([T(new THREE.SphereGeometry(.058+.007*(i%3),8,6),x*.172,y*.19+.018,z*.172-.018),si(i)]));return{g:L}},
11(){const L=[[kapa(.1465,1.6,-.34),'#ececec']];for(let i=0;i<7;i++){const x=(i-3)*.034;L.push([T(pram(.0105,.12),x,.158-x*x*4.6,-.01,Math.PI/2+.06),'#c9c9c9'])}L.push([T(new THREE.SphereGeometry(.058,12,9),0,.13,-.145),'#ffffff'],[T(new THREE.TorusGeometry(.036,.011,6,14),0,.105,-.112,.72),'#3a3a3a'],[T(new THREE.TorusGeometry(.04,.014,6,14),0,.135,-.158,.75),'#d2d2d2']);return{g:L}},
12(){const L=[[kapa(.1465,1.6,-.34),'#d6d6d6']];for(let i=0;i<9;i++){const x=(i-4)*.027;L.push([T(pram(.0125,.15),x,.153-x*x*4.4,-.012,Math.PI/2+.08),si(i)])}for(let i=0;i<15;i++){const a=(i-7)*.262,x=Math.sin(a)*.131,z=-Math.cos(a)*.131;L.push([T(pram(.0125,.15),x*1.02,-.095,z*1.03),'#b5b5b5']);for(let k=0;k<6;k++)L.push([T(new THREE.SphereGeometry(.0185,6,5),x*(1+k*.01),-.015-k*.029,z*(1+k*.016)),si(i+k)]);L.push([T(new THREE.SphereGeometry(.012,6,5),x*1.06,-.19,z*1.1),'#ffffff'])}return{g:L}},
13(){const L=[[kapa(.1475,1.45,-.36),'#e6e6e6']];for(let i=0;i<7;i++){const x=(i-3)*.03;L.push([T(pram(.021,.045),x,.143-x*x*4,.07,Math.PI/2-.35),si(i)])}for(let i=0;i<9;i++){const a=(i-4)*.23,x=Math.sin(a)*.125;L.push([T(pram(.024,.17),x,-.085,-Math.cos(a)*.118-.006,.14),si(i)],[T(new THREE.ConeGeometry(.022,.07,6),x*1.05,-.2,-Math.cos(a)*.118-.034,Math.PI+.4),si(i+1)])}return{g:L}}
};
return{IME,OD:4,DO:13,geo:h=>G[h]??=(()=>{const b=B[h]();return{g:b.g.length?V.mg(b.g):null,s:b.s||null,m:b.m||0}})()}})();
