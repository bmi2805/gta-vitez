// Svijet: teren, ulice, zgrade, drveće, znamenitosti. Koordinate: 1 jedinica = 1 metar, istok = +x, jug = +z.
const M=1.0773, OX=948, OY=1077;            // metara po pikselu karte; ishodište je kružni tok
const wx=px=>(px-OX)*M, wz=py=>(py-OY)*M, MOB=matchMedia('(pointer:coarse)').matches;
const V={}; // sve što igra koristi
function rng(s){return()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0)>>>0)/4294967296}
const rnd=rng(77);
const MJESTA=[['Gradski park',862,1287],['Autobuska stanica',905,1030],['Gradski stadion',637,955],['Sportska dvorana',689,1127],['Dom zdravlja',770,1100],['Osnovna škola',765,1190],['Srednja škola',693,1235],['Kino',851,1212],['Općina',1024,1135],['Trgovački centar',931,1169],['Dječije igralište',908,1399],['Biblioteka',998,1517],['Župna crkva',221,271],['Džamija u Starom Vitezu',717,731],['Džamija u Novom naselju',258,715],['Vatrogasci Stari Vitez',555,590],['Šetalište uz Lašvu',600,312],['Igralište Krčevine',421,79],['Most preko Lašve',1090,960],['Šuma iznad grada',432,1660]].map(([n,x,y])=>({n,x:wx(x),z:wz(y)}));
async function img(u){const b=await fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()}),i=new Image;i.src=URL.createObjectURL(b);await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return{c,w:i.width,h:i.height,d:g.getImageData(0,0,i.width,i.height).data}}
const U={time:{value:0},snow:{value:0},night:{value:0}};
function smp(I,ch,x,z){const w=I.w,h=I.h;let u=Math.min(w-1.01,Math.max(0,x/M+OX-.5)),v=Math.min(h-1.01,Math.max(0,z/M+OY-.5));const i=u|0,j=v|0,a=u-i,b=v-j,k=(j*w+i)*4+ch,d=I.d;return(d[k]*(1-a)+d[k+4]*a)*(1-b)+(d[k+w*4]*(1-a)+d[k+w*4+4]*a)*b}
async function gradi(prog){
const[g1,g2,g3,hi,G]=await Promise.all(['g1.png','g2.png','g3.png','h.png'].map(img).concat(fetch('grad.json').then(r=>r.json())));prog(.45);
Object.assign(V,{g1,g2,g3,G});const W=G.w,H=G.h;
V.road=(x,z)=>(smp(g1,0,x,z)-128)/12;V.water=(x,z)=>(smp(g1,1,x,z)-128)/12;V.bld=(x,z)=>smp(g1,2,x,z)>120;V.forest=(x,z)=>smp(g2,0,x,z)-128;V.yard=(x,z)=>smp(g2,2,x,z)-128;V.park=(x,z)=>smp(g3,1,x,z)-128;V.pitch=(x,z)=>smp(g3,0,x,z)-128;
const hw=hi.w,hh=hi.h,hv=new Float32Array(hw*hh);for(let i=0;i<hv.length;i++)hv[i]=(hi.d[i*4]*256+hi.d[i*4+1])/500;
const x0=wx(0),z0=wz(0),LX=W*M,LZ=H*M;Object.assign(V,{x0,z0,x1:x0+LX,z1:z0+LZ});
V.h=(x,z)=>{if(x>3000)return 0;const u=Math.min(hw-1.001,Math.max(0,(x-x0)/LX*(hw-1))),v=Math.min(hh-1.001,Math.max(0,(z-z0)/LZ*(hh-1))),i=u|0,j=v|0,a=u-i,b=v-j,k=j*hw+i;return(hv[k]*(1-a)+hv[k+1]*a)*(1-b)+(hv[k+hw]*(1-a)+hv[k+hw+1]*a)*b};
const scene=V.scene=new THREE.Scene();scene.fog=new THREE.Fog(0xbcd6e8,140,1100);
// --- teren
const ex=[25,60,110,180,280,400,560,760,1000,1300],ax=[],az=[];
for(const e of[...ex].reverse()){ax.push(x0-e);az.push(z0-e)}for(let i=0;i<hw;i++)ax.push(x0+LX*i/(hw-1));for(let i=0;i<hh;i++)az.push(z0+LZ*i/(hh-1));for(const e of ex){ax.push(x0+LX+e);az.push(z0+LZ+e)}
const pos=[],ix=[],nx=ax.length;
const mt=(x,z)=>{const dx=Math.max(x0-x,x-x0-LX,0),dz=Math.max(z0-z,z-z0-LZ,0);if(!dx&&!dz)return 0;const s=(d,a)=>{d=Math.min(1,d/1100);return a*d*d*(3-2*d)};return(s(dz,z>0?330:250)+s(dx,x>0?170:210))*(.72+.28*Math.sin(x*.0047+z*.0031)*Math.cos(z*.0056-x*.002)+.1*Math.sin(x*.019)*Math.sin(z*.017))+(dz&&z>0?230*Math.exp(-(((x-150)/520)**2+((z-1750)/480)**2)):0)};
for(const z of az)for(const x of ax)pos.push(x,V.h(x,z)+mt(x,z),z);
for(let j=0;j<az.length-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
const tg=new THREE.BufferGeometry;tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setIndex(ix);tg.computeVertexNormals();
const tx=I=>{const t=new THREE.CanvasTexture(I.c);t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;return t};
const tu={A:{value:tx(g1)},B:{value:tx(g2)},C:{value:tx(g3)}};
const NOISE='float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const gm=new THREE.MeshLambertMaterial();gm.onBeforeCompile=s=>{Object.assign(s.uniforms,tu,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp;uniform sampler2D A,B,C;uniform float time,snow;'+NOISE).replace('#include <color_fragment>',`
vec2 uv=(wp.xz/${M.toFixed(4)}+vec2(${OX}.,${OY}.))/vec2(${W}.,${H}.);
vec3 a=(texture2D(A,uv).rgb*255.-128.)/12.,b=(texture2D(B,uv).rgb*255.-128.)/12.,c=(texture2D(C,uv).rgb*255.-128.)/12.;
float n1=vn(wp.xz*.09),n2=vn(wp.xz*.7),n3=vn(wp.xz*4.);float e=clamp(length(fwidth(wp.xz)),.02,3.);
#define E(d) smoothstep(-e,e,d)
vec3 grass=mix(vec3(.10,.20,.035),vec3(.19,.29,.06),n1*.6+n2*.4)*(.8+.25*n3+.2*vn(wp.xz*17.)*(1.-smoothstep(.03,.12,e)));
vec3 col=grass;
col=mix(col,mix(vec3(.23,.28,.10),vec3(.33,.33,.14),n1),E(c.b)*.75);
vec3 yard=mix(grass*1.05,vec3(.34,.32,.28)*(.9+.2*n3),smoothstep(.42,.62,n1*.55+n2*.45));
col=mix(col,yard,E(b.b));
col=mix(col,vec3(.24,.24,.235)*(.88+.2*n2+.08*n3),E(b.g));
col=mix(col,mix(vec3(.12,.27,.05),vec3(.17,.33,.07),n2),E(c.g));
col=mix(col,mix(vec3(.055,.095,.025),vec3(.11,.10,.045),n2),E(b.r));
float str=step(.5,fract((wp.x*.62+wp.z*.78)/9.));
col=mix(col,mix(vec3(.09,.29,.05),vec3(.13,.36,.07),str),E(c.r));
float urb=max(E(b.b+1.),max(E(b.g),E(c.g+1.)));
vec2 tl=abs(fract(wp.xz*.8)-.5);float jo=smoothstep(.5,.5-min(.5,.05+e*.8),max(tl.x,tl.y));
col=mix(col,vec3(.36,.345,.32)*(.86+.12*jo+.08*n2),E(a.r+2.1)*urb*(1.-E(a.g)));
col=mix(col,vec3(.55,.54,.52),E(a.r+.32)*urb);
vec3 asf=vec3(.082,.085,.092)*(.86+.22*n2+.12*n3);
asf=mix(asf,vec3(.6),(smoothstep(.12,.18,a.r)-smoothstep(.3,.36,a.r))*E(a.r)*.0);
float wv=vn(wp.xz*.35+vec2(time*.5,time*.3))*.6+vn(wp.xz*1.3-vec2(time*.7,-time*.4))*.4;
vec3 wat=mix(vec3(.025,.13,.15),vec3(.12,.30,.31),wv)+smoothstep(.72,.9,wv)*.22;
float bank=E(a.g+1.6)*(1.-E(a.g));col=mix(col,vec3(.30,.27,.21)*(.8+.4*n3),bank*(1.-E(a.r+2.)));
col=mix(col,vec3(.93,.95,1.)*(.86+.12*n2),snow*(1.-E(b.r)*.45)*(1.-E(a.r)*.8));
asf=mix(asf,vec3(.55,.57,.6),snow*.45*n2);
col=mix(col,wat,E(a.g)*(1.-E(a.r+.6)));col=mix(col,asf,E(a.r));
vec2 o=max(-uv,uv-1.);float od=smoothstep(0.,.02,max(o.x,o.y));
vec3 far=mix(vec3(.045,.10,.03),vec3(.17,.26,.07),smoothstep(.45,.62,vn(wp.xz*.009)*.7+n1*.3));far=mix(far,vec3(.8,.85,.9),snow*.75);
col=mix(col,far,od);
diffuseColor.rgb=col;`)};
const ter=new THREE.Mesh(tg,gm);ter.receiveShadow=true;scene.add(ter);prog(.6);
// --- teksture fasada (4x4 prozora)
function fas(kind,em){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=rng(kind.length*31+5);g.fillStyle=em?'#000':'#fff';g.fillRect(0,0,512,512);
for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*128,y=j*128,lit=r()<.45,lc=['#ffd9a0','#ffc677','#ffe9c8'][r()*3|0];const w=(X,Y,A,B)=>{if(em){g.fillStyle=lit?lc:'#05070c';g.fillRect(X,Y,A,B)}else{g.fillStyle='#e8e4dc';g.fillRect(X-5,Y-5,A+10,B+12);const q=g.createLinearGradient(X,Y,X+A,Y+B);q.addColorStop(0,'#56718a');q.addColorStop(.5,'#25384a');q.addColorStop(1,'#3b5468');g.fillStyle=q;g.fillRect(X,Y,A,B);g.fillStyle='#f4f1ea';g.fillRect(X+A/2-2,Y,4,B)}};
if(kind=='kuca'){w(x+36,y+30,56,58);if(!em&&r()<.3){g.fillStyle='#b9b3a6';g.fillRect(x+36,y+30,56,20)}}
if(kind=='blok'){if(!em){g.fillStyle='#cfcac0';g.fillRect(x,y+120,128,8)}if(!em){const q=g.createLinearGradient(0,y,0,y+128);q.addColorStop(0,'#0000');q.addColorStop(1,'#5a503f22');g.fillStyle=q;g.fillRect(x+r()*70,y,30+r()*20,128)}if(i%2){w(x+26,y+30,76,54);if(!em){g.fillStyle='#f4f1ea';g.fillRect(x+50,y+30,4,54);g.fillRect(x+75,y+30,4,54)}}else w(x+38,y+30,52,54);if(!em&&r()<.3){g.fillStyle='#d8d2c4';g.fillRect(x+(i%2?26:38),y+30,i%2?76:52,12+r()*26)}}
if(kind=='lodja'){if(!em){g.fillStyle='#d8d3c8';g.fillRect(x,y,128,128)}w(x+12,y+18,34,104);w(x+58,y+18,54,62)}
if(kind=='md'){w(x,y+44,128,44);if(!em){g.fillStyle='#ffffff18';for(let k=0;k<16;k++)g.fillRect(x+k*8,y,2,40)}}
if(kind=='gradnja'){if(!em){g.fillStyle='#d6d4ce';g.fillRect(x,y+116,128,12);g.fillStyle='#1c1d1f';g.fillRect(x+30,y+34,68,66)}}
if(kind=='traka'){w(x,y+34,128,52);if(!em){g.fillStyle='#f4f1ea';for(let k=0;k<4;k++)g.fillRect(x+k*32,y+34,5,52)}}
if(kind=='staklo'){w(x+4,y+4,120,120);if(!em){g.fillStyle='#b9d6dc55';g.fillRect(x+4,y+4,120,120);g.fillStyle='#e6ecee';g.fillRect(x+62,y,4,128)}}
if(kind=='radnja'){w(x+10,y+34,108,86);if(!em){g.fillStyle=['#b8432f','#2f6a4f','#2d5a94','#d29b34'][r()*4|0];g.fillRect(x+4,y+8,120,20)}}
if(kind=='hala'){if(!em){for(let k=0;k<16;k++){g.fillStyle=k%2?'#e9ecef':'#d6dade';g.fillRect(x+k*8,y,8,128)}}if(j==0)w(x+20,y+30,88,30)}}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;return t}
const roofT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=rng(4);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=200+r()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i*16+(j%2)*8-8,j*16,16,16);g.fillStyle='#0003';g.fillRect(0,j*16+13,128,3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})();
const B={};for(const k of['kuca','blok','radnja','hala','lodja','traka','staklo','md','gradnja','krov','ravni','beton'])B[k]={p:[],n:[],u:[],c:[]};V.B=B;
const v3=(a,b,c)=>new THREE.Vector3(a,b,c);
function tri(k,a,b,c,ua,ub,uc,col){const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),t=B[k];for(const[p,u]of[[a,ua],[b,ub],[c,uc]]){t.p.push(p.x,p.y,p.z);t.n.push(n.x,n.y,n.z);t.u.push(u[0],u[1]);t.c.push(col.r,col.g,col.b)}}
function quad(k,a,b,c,d,u0,v0,u1,v1,col){tri(k,a,b,c,[u0,v0],[u1,v0],[u1,v1],col);tri(k,a,c,d,[u0,v0],[u1,v1],[u0,v1],col)}
const C=h=>new THREE.Color(h),pick=a=>a[rnd()*a.length|0];
const zid=['#f4f1e8','#f1ece0','#f6f3ec','#eee4cf','#efe2c0','#e6e6e0','#f2efe9','#f5f0e2','#ded0b8','#eae3cf','#b8694a','#b0613f','#d9cba8'].map(C),zb=['#e9e2d2','#dcd3c1','#efe6cf','#d5dadb','#e6cfae'].map(C),kr=['#c4683f','#bd5d38','#c97248','#b35636','#a94b31','#6e4b3c','#5a5350','#7b3033','#c06a48'].map(C),siv=C('#8d8b87'),tam=C('#b8b3aa');
function wallE(a,b,y0,y1,k,fl,col){const L=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.round(L/3.3),s=(rnd()*4|0)/4,vv=(rnd()*4|0)/4;quad(k,v3(b[0],y0,b[1]),v3(a[0],y0,a[1]),v3(a[0],y1,a[1]),v3(b[0],y1,b[1]),s,vv,s+n/4,vv+fl/4,col)}
function walls(P,...q){P.forEach((a,i)=>wallE(a,P[(i+1)%P.length],...q))}
function face(k,q,nr,col){const n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0]));if(n.dot(nr)<0)q.reverse();quad(k,q[0],q[1],q[2],q[3],0,0,0,0,col)}
// kvadar uz ivicu zgrade: od odmaka d0 do d1 prema van, dio f0..f1 dužine
function rub(a,b,f0,f1,d0,d1,y0,y1,col,k='beton'){const L=Math.hypot(a[0]-b[0],a[1]-b[1]),nx=(b[1]-a[1])/L,nz=(a[0]-b[0])/L,p=(f,d,y)=>v3(a[0]+(b[0]-a[0])*f+nx*d,y,a[1]+(b[1]-a[1])*f+nz*d),N=v3(nx,0,nz),T=v3(b[0]-a[0],0,b[1]-a[1]),U=v3(0,1,0);
face(k,[p(f0,d1,y0),p(f1,d1,y0),p(f1,d1,y1),p(f0,d1,y1)],N,col);if(d0>.3)face(k,[p(f0,d0,y0),p(f1,d0,y0),p(f1,d0,y1),p(f0,d0,y1)],N.clone().negate(),col);face(k,[p(f0,d0,y1),p(f1,d0,y1),p(f1,d1,y1),p(f0,d1,y1)],U,col);face(k,[p(f0,d0,y0),p(f1,d0,y0),p(f1,d1,y0),p(f0,d1,y0)],v3(0,-1,0),col);face(k,[p(f1,d0,y0),p(f1,d1,y0),p(f1,d1,y1),p(f1,d0,y1)],T,col);face(k,[p(f0,d0,y0),p(f0,d1,y0),p(f0,d1,y1),p(f0,d0,y1)],T.clone().negate(),col)}
const obb=P=>{let bi=0,bl=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(l>bl){bl=l;bi=i}});const a=P[bi],b=P[(bi+1)%P.length],ux=(b[0]-a[0])/bl,uz=(b[1]-a[1])/bl;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of P){const u=p[0]*ux+p[1]*uz,v=-p[0]*uz+p[1]*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}return[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[u*ux-v*uz,u*uz+v*ux])};
const rec=(x,z,w,d,a)=>{const c=Math.cos(a),s=Math.sin(a);return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([p,q])=>[x+(p*c-q*s)/2,z+(p*s+q*c)/2])};
const GL=['Kralja Tvrtka','Stjepana Radića','Hrvatskih branitelja','Josipa Kurevije'].flatMap(n=>{const p=G.s.find(q=>q[0]==n)[1].map(([a,b])=>[wx(a),wz(b)]);return p.slice(1).map((b,i)=>[p[i],b])}),glavna=(x,z)=>Math.min(...GL.map(([a,b])=>{const l=(b[0]-a[0])**2+(b[1]-a[1])**2,f=Math.min(1,Math.max(0,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l));return Math.hypot(x-a[0]-(b[0]-a[0])*f,z-a[1]-(b[1]-a[1])*f)}));
const balB=['#cfc8b8','#e08a5a','#aebfb8','#d9d2c0','#c77f57','#b8c6cf'].map(C),nad=['#3f6b57','#8f3a2c','#33547d','#5b5a57'].map(C),crep=C('#a8452c'),bela=C('#f3f1ea');
// zgrada iz centra: zidovi, balkoni po modulu, lokali, krov na četiri vode ili ravan s dimnjacima
function blok(q,y0){const P=q.r.map(p=>[...p]);let ar=0;P.forEach((p,i)=>{const n=P[(i+1)%4];ar+=p[0]*n[1]-n[0]*p[1]});if(ar<0)P.reverse();const hs=P.map(p=>V.h(p[0],p[1])),y=y0??Math.max(...hs),lo=Math.min(...hs)-.4,wc=C(q.c),t=q.t,H=t=='pumpa'?0:q.f*3+(q.f>1?.6:.8),L=[0,1].map(i=>Math.hypot(P[i][0]-P[i+1][0],P[i][1]-P[i+1][1])),li=L[0]>L[1]?0:1,cx=(P[0][0]+P[2][0])/2,cz=(P[0][1]+P[2][1])/2;
 if(t=='pumpa'){P.forEach((a,i)=>rub(a,P[(i+1)%4],0,1,0,.15,y+4.4,y+5.3,wc));flat(P,y+5.300,'ravni',C('#e8ebee'));flat([...P].reverse(),y+4.4,'beton',C('#e8ebee'));for(const p of P){const u=[cx+(p[0]-cx)*.7,cz+(p[1]-cz)*.7];walls(rec(u[0],u[1],.4,.4,0),y,y+4.4,'beton',0,C('#dfe3e6'))}for(const s of[-.3,.3]){const u=[cx+(P[1][0]-P[0][0])*s,cz+(P[1][1]-P[0][1])*s],r1=rec(u[0],u[1],1.2,.7,.6);walls(r1,y,y+1.700,'beton',0,wc);flat(r1,y+1.700,'beton',bela)}return}
 P.forEach((a,i)=>{const b=P[(i+1)%4],l=L[i%2],du=i%2==li;if(y-lo>.45)quad('ravni',v3(b[0],lo,b[1]),v3(a[0],lo,a[1]),v3(a[0],y,a[1]),v3(b[0],y,b[1]),0,0,0,0,C('#a39e94'));
  if(t&&!['hotel','opcina'].includes(t)){wallE(a,b,y,y+H,t,q.f,wc);return}
  const gr=q.s&&l>6?3.300:0;if(gr){wallE(a,b,y,y+gr,'radnja',1,C('#ffffff'));rub(a,b,0,1,0,1.400,y+3.100,y+3.300,pick(nad))}
  if(!du&&!t&&(l<17||q.m)){wallE(a,b,y+gr,y+H,'beton',1,q.z?C(q.z):wc);if(q.m)return;const w=.55/l;for(let f=gr?1:0;f<q.f;f++)for(const u of l>11?[.32,.68]:[.5])rub(a,b,u-w,u+w,0,.05,y+f*3+1.200,y+f*3+2.500,C('#26323c'));return}
  wallE(a,b,y+gr,y+H,q.f>1||t?'blok':'kuca',q.f-(gr?1:0),wc);if(q.f<2)return;
  const m=Math.max(1,Math.round(l/6.600)),bc=C(pick(['#cfc6b4','#b9b2a4','#a34b3a','#e6e1d4','#8f9aa0']));if(q.z)for(let u=0;u<m;u+=2)rub(a,b,(u+.02)/m,(u+.24)/m,0,.06,y,y+H,C(q.z));
  for(let f=1;f<q.f;f++)for(let u=0;u<m;u++){if(t=='opcina'||(t=='hotel'&&f<q.f-1)||rnd()<.12)continue;const c=(u+(u%2?.3:.7))/m,w=(t=='hotel'?3:1.450)/l,yb=y+f*3+.25,g=rnd()<.28;rub(a,b,c-w,c+w,0,1.150,yb-.14,yb,tam);rub(a,b,c-w,c+w,1.060,1.150,yb,yb+.95,bc);for(const s of[-1,1])rub(a,b,c+s*w-.04/l,c+s*w+.04/l,0,1.150,yb,yb+.95,bc);if(g){rub(a,b,c-w,c+w,1.080,1.130,yb+.95,yb+2.500,C('#5d7484'));for(const s of[-1,0,1])rub(a,b,c+s*w*.96-.05/l,c+s*w*.96+.05/l,1.060,1.150,yb+.95,yb+2.500,bela)}else rub(a,b,c-w*.62,c+w*.62,0,.04,yb,yb+2.150,C('#2c3a45'))}});
 const kut=(u,v,s,h0,h1,c)=>{const a=P[li],b=P[(li+1)%4],d=P[(li+3)%4],x=a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v,z=a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v,r=rec(x,z,s,s,0);walls(r,y+H+h0,y+H+h1,'beton',0,c);flat(r,y+H+h1,'beton',siv)},S=Math.min(...L),N=Math.max(2,Math.round(Math.max(...L)/9));
 if(q.k){const rh=t=='hotel'?2.800:S*.24;kos(P,y+H,rh,t!='opcina',C(q.k),wc,.7);if(t!='hala')for(let i=0;i<N;i++)kut((i+.7)/(N+.4),.5+(i%2?.12:-.12),.7,rh*.4,rh+.9,C(q.k==='#c4653d'?'#b98a72':'#cfc8ba'));if(t=='hotel'){const m=f=>P.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f]);const g=m(.42);walls(g,y+H+1,y+H+2.900,'beton',0,bela);kos(g,y+H+2.900,1.600,true,C('#dfe9ec'),bela,.2);const a=P[0],b=P[1];V.hot={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,y:y+H+1.200,nx:(b[1]-a[1])/L[0],nz:(a[0]-b[0])/L[0]}}}
 else{flat(P,y+H,'ravni',C(t=='gradnja'?'#9a9a96':'#77736c'));P.forEach((a,i)=>rub(a,P[(i+1)%4],0,1,-.25,.12,y+H-.1,y+H+.5,C(q.o||(t=='md'?'#1f1b1a':'#d9d5ca'))));if(!t&&q.f>3){kut(.5,.5,S*.38,0,1.700,C('#a39d92'));for(let i=0;i<N;i++)kut((i+.6)/(N+.2),i%2?.25:.75,.8,0,1.300,C('#7d5a4c'))}}
 if(q.m)(V.mur??=[]).push({P,y,H,m:q.m});V.zg.push(P)}
// posebne zgrade po fotografijama i karti: px, py, poluprečnik, izgled
const POS=[[742,1055,20,{col:'#cf8a62',vrtic:1}],[765,1190,48,{col:'#f3f2ee',tex:'traka',h:8.4}],[770,1108,30,{col:'#eef1ee',tex:'traka',h:7}],[693,1240,30,{col:'#ece4d2',tex:'traka',h:9}],[700,1008,1,{}]];
function flat(P,y,k,col){const s=P.map(p=>new THREE.Vector2(p[0],p[1]));for(const f of THREE.ShapeUtils.triangulateShape(s,[])){const q=f.map(i=>v3(P[i][0],y,P[i][1])),n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0]));if(n.y<0)q.reverse();tri(k,q[0],q[1],q[2],[q[0].x/4,q[0].z/4],[q[1].x/4,q[1].z/4],[q[2].x/4,q[2].z/4],col)}}
function kos(P,y,rh,hip,col,wc,o=.55){// krov na dvije ili četiri vode
 let[a,b,c,d]=P;if(Math.hypot(a[0]-b[0],a[1]-b[1])<Math.hypot(b[0]-c[0],b[1]-c[1]))[a,b,c,d]=[b,c,d,a];
 const L=Math.hypot(a[0]-b[0],a[1]-b[1]),S=Math.hypot(b[0]-c[0],b[1]-c[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,px=(c[0]-b[0])/S,pz=(c[1]-b[1])/S,cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2;
 const P3=(s,t,h)=>v3(cx+ux*s+px*t,y+h,cz+uz*s+pz*t),l=L/2+o,w=S/2+o,r=hip?Math.max(0,L/2-S/2):l,dr=-o*rh/(S/2);
 const A=P3(-l,-w,dr),Bq=P3(l,-w,dr),Cq=P3(l,w,dr),D=P3(-l,w,dr),R1=P3(-r,0,rh),R2=P3(r,0,rh),f=(p,q,s,t,u)=>{const n=q.clone().sub(p).cross(s.clone().sub(p));const sw=n.y<0;if(t){const ul=u/2.4,vl=w/1.6;sw?(tri('krov',p,s,q,[0,0],[ul,vl],[ul,0],col),tri('krov',p,t,s,[0,0],[0,vl],[ul,vl],col)):(tri('krov',p,q,s,[0,0],[ul,0],[ul,vl],col),tri('krov',p,s,t,[0,0],[ul,vl],[0,vl],col))}else sw?tri('krov',p,s,q,[0,0],[w/2.4,w/1.6],[w/1.2,0],col):tri('krov',p,q,s,[0,0],[w/1.2,0],[w/2.4,w/1.6],col)};
 f(A,Bq,R2,R1,l*2);f(Cq,D,R1,R2,l*2);
 if(hip){f(Bq,Cq,R2);f(D,A,R1)}else for(const s of[-1,1]){const p=P3(s*L/2,-S/2,0),q=P3(s*L/2,S/2,0),t=P3(s*L/2,0,rh);tri('kuca',p,q,t,[0,0],[0,0],[0,0],wc);tri('kuca',q,p,t,[0,0],[0,0],[0,0],wc)}}
V.walls=walls;
V.zg=[];G.z.forEach(q=>blok({...q,r:q.r.map(([a,b])=>[wx(a),wz(b)])}));
for(const[oi,o]of G.b.entries()){const P=[];for(let i=2;i<o.length;i+=2)P.push([wx(o[i]/10),wz(o[i+1]/10)]);let ar=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)P.reverse();
 const cx=P.reduce((q,p)=>q+p[0],0)/P.length,cz=P.reduce((q,p)=>q+p[1],0)/P.length;if(o[0]==3&&Math.hypot(cx-wx(689),cz-wz(1127))<9)continue;const ps=POS.find(q=>Math.hypot(cx-wx(q[0]),cz-wz(q[1]))<q[2]*M)?.[3];V.zg.push(P);
 const hs=P.map(p=>V.h(p[0],p[1])),y=Math.max(...hs),lo=Math.min(...hs)-.4,t=o[0],h=o[1],A=Math.abs(ar/2);
 const col=oi==G.zel?C('#2fa866'):pick(t==1?zb:zid);if(y-lo>.45){const q=C('#a39e94');P.forEach((a,i)=>{const b=P[(i+1)%P.length];quad('ravni',v3(b[0],lo,b[1]),v3(a[0],lo,a[1]),v3(a[0],y,a[1]),v3(b[0],y,b[1]),0,0,0,0,q)})}
 if(ps&&A>70){const c=C(ps.col),H=ps.h||6;if(ps.vrtic){const Q=obb(P);walls(Q,y,y+4,'kuca',1,c);kos(Q,y+4,4,true,crep,c,1)}else{walls(P,y,y+H,ps.tex,Math.round(H/3),c);flat(P,y+H,'ravni',siv);P.forEach((a,i)=>rub(a,P[(i+1)%P.length],0,1,0,.25,y+H-.5,y+H+.5,ps.tex=='staklo'?C('#39434d'):bela))}continue}
 if(t==0){const L=P.map((a,i)=>Math.hypot(a[0]-P[(i+1)%4][0],a[1]-P[(i+1)%4][1])),sh=Math.min(L[0],L[1]),rh=sh*(.27+rnd()*.12),li=L[0]>L[1]?0:1,lok=h>5&&rnd()<.6&&glavna(cx,cz)<19;
  if(lok){walls(P,y,y+3,'radnja',1,C('#ffffff'));walls(P,y+3,y+h+.4,'kuca',1,col);const n=pick(nad);for(const e of[li,li+2])rub(P[e],P[(e+1)%4],0,1,0,1.300,y+2.9,y+3.08,n)}else walls(P,y,y+h,'kuca',Math.round(h/2.9),col);
  const ye=y+h+(lok?.4:0);kos(P,ye,rh,rnd()<.4,oi==G.zel?C('#2c7d55'):pick(kr),col);
  if(h>5&&L[li]>7&&rnd()<.5){const e=li+(rnd()<.5?2:0),w=1.700/L[li],a=P[e],b=P[(e+1)%4],f=.3+rnd()*.4,yb=y+(lok?3.08:2.8);rub(a,b,f-w,f+w,0,1.200,yb,yb+.14,tam);const bc=pick(balB);rub(a,b,f-w,f+w,1.120,1.200,yb+.14,yb+1.050,bc)}
  const q=rec(cx+(P[1][0]-P[0][0])*.17,cz+(P[1][1]-P[0][1])*.17,.6,.6,0);walls(q,ye+rh*.3,ye+rh+.75,'beton',0,C('#b06a50'));flat(q,ye+rh+.75,'beton',siv)}
 else if(t==1)blok({r:obb(P),c:pick(['#d8cbb0','#f0ede4','#b9b5ab','#e4dccb']),f:h>13?4:3,k:pick(['#4d423c','#c4653d','#c4653d'])},y);
 else{const sl=t==2&&rnd()<.45,k=sl?'staklo':t==2?'hala':h>10?'hala':'traka';walls(P,y,y+h,k,t==2?(sl?2:1):Math.round(h/3.1),sl?C('#e4eef0'):t==2?pick([C('#e8ecef'),C('#b9cbd8'),C('#d8d2c2')]):pick(zb));{const pl=t==2&&rnd()<.6,kc=C(pl?pick(['#2f62a5','#35699f','#28548f']):pick(['#c9cdd0','#b4b9bc']));if(t==2&&P.length==4&&!sl){const S=Math.min(Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]),Math.hypot(P[1][0]-P[2][0],P[1][1]-P[2][1]));kos(P,y+h,S*.09,false,kc,C('#d9dde0'),.5)}else flat(P,y+h,'ravni',t==2?kc:siv)}const f=sl?pick([C('#23282e'),C('#1f3a5f'),C('#7d1f1f')]):t==2?C('#4d6f8d'):tam;P.forEach((a,i)=>rub(a,P[(i+1)%P.length],0,1,0,.3,y+h-(sl?2:.7),y+h+.5,f));if(sl)for(let q=0;q<4;q++){const a=P[0],b=P[1],L=Math.hypot(a[0]-b[0],a[1]-b[1]),fx=(q+.5)/4,w=.05/L;rub(a,b,fx-w,fx+w,6,6.100,y,y+8,tam);rub(a,b,fx,fx+1.300/L,6.030,6.070,y+4.500,y+7.900,pick(nad))}}}
// --- posebni objekti
const extra=new THREE.Group;scene.add(extra);const mat=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o});V.mat=mat;
const add=(g,m,x,y,z,ry=0,sh=1)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.y=ry;q.castShadow=!!sh;q.receiveShadow=true;extra.add(q);return q};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=16)=>new THREE.CylinderGeometry(a,b,h,n),bije=mat('#f2eee4'),crv=mat('#9b3f2a'),bak=mat('#5f8f84'),zla=mat('#d8b048'),kam=mat('#b9b2a4'),drv=mat('#7a5230'),met=mat('#6b747d');
{// župna crkva po fotografiji: krem zidovi, toranj naprijed, zeleni bakreni šiljak
 const x=wx(219),z=wz(270),a=25*Math.PI/180,y=V.h(x,z),K=C('#eee6d0'),Z='#6f9a86',L=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v],sok=C('#8d897f'),mz=mat(Z),mk=mat('#eee6d0'),mb=mat('#f7f1e0'),tam2=mat('#2a3138'),
 R=(u,v,w,d)=>{const q=L(u,v);return rec(q[0],q[1],w,d,a)},cg=C('#8f3a28'),bx=(w,h,d,m,u,h0,v,r=0)=>{const q=L(u,v);return add(box(w,h,d),m,q[0],y+h0,q[1],-a+r)};
 const luk=(u,v,h0,w,h,r)=>{bx(w,h,.12,tam2,u,h0+h/2,v,r);const q=L(u,v),g=new THREE.CylinderGeometry(w/2,w/2,.12,16);g.rotateX(Math.PI/2);add(g,tam2,q[0],y+h0+h,q[1],-a+r,0);bx(w+.5,.18,.2,mb,u,h0-.1,v,r)};
 const nv=R(-3,0,29,14);walls(nv,y+1,y+10,'beton',0,K);nv.forEach((p,i)=>rub(p,nv[(i+1)%4],0,1,0,.18,y-.4,y+1.200,sok));nv.forEach((p,i)=>rub(p,nv[(i+1)%4],0,1,0,.22,y+9.500,y+10,bela));kos(nv,y+10,7.600,false,cg,K,.5);
 {const c=document.createElement('canvas');c.width=1024;c.height=340;const g=c.getContext('2d');g.fillStyle='#c4573b';g.fillRect(0,0,1024,340);g.fillStyle='#3a78b5';g.fillRect(0,300,1024,40);for(let i=0;i<5;i++){const m=i*240+20;g.beginPath();g.moveTo(m-68,301);g.lineTo(m,215);g.lineTo(m+68,301);g.fill()}const ro=(x,y,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(x,y-34);g.lineTo(x+27,y);g.lineTo(x,y+34);g.lineTo(x-27,y);g.fill()};for(let i=0;i<4;i++){const m=140+i*240;ro(m,100,i%3?'#4a4f55':'#3a78b5');ro(m-30,168,'#4a4f55');ro(m+30,168,'#4a4f55')}g.fillStyle='#0002';for(let y=0;y<340;y+=11)g.fillRect(0,y,1024,2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 for(const s of[-1,1]){const p=(u,v,h)=>{const q=L(u,v);return[q[0],y+h,q[1]]},A=p(-18,s*7.560,9.560),B=p(12,s*7.560,9.560),D=p(-18,s*.02,17.720),E=p(12,s*.02,17.720),bg=new THREE.BufferGeometry;bg.setAttribute('position',new THREE.Float32BufferAttribute([...A,...B,...E,...A,...E,...D],3));bg.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));bg.computeVertexNormals();const m=new THREE.Mesh(bg,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;extra.add(m)}}
 for(const s of[-1,1])for(let i=0;i<5;i++)for(const d of[-.8,.8])luk(-14+i*5.300+d,s*7.040,3.600,.95,3.600,0);
 for(const s of[-1,1]){const p=R(14,s*4.700,5.500,4.600);walls(p,y,y+4.600,'beton',0,K);kos(p,y+4.600,2.200,true,cg,K,.35);luk(16.800,s*4.700,1.700,.8,1.600,Math.PI/2)}
 const tw=(h0,h1,w)=>{const p=R(15,0,w,w);walls(p,y+h0,y+h1,'beton',0,K)};tw(0,9.500,6);tw(9.500,18,5.500);tw(18,23,5.100);for(const[h,w]of[[9.400,6.500],[17.900,6],[6,6.400]])bx(w,.4,w,mb,15,h,0);bx(6.300,1.200,6.300,mat('#8d897f'),15,.6,0);
 for(let i=0;i<4;i++){const r=i*Math.PI/2,c=Math.cos(r),s=Math.sin(r);for(const d of[-.8,.8])luk(15+c*2.600-s*d,s*2.600+c*d,19,1,2.300,-r+Math.PI/2);luk(15+c*2.800,s*2.800,11.200,1.200,3.600,-r+Math.PI/2);const q=L(15+c*2.750,s*2.750),g=new THREE.CylinderGeometry(.75,.75,.14,24);g.rotateX(Math.PI/2);add(g,mb,q[0],y+16.400,q[1],-a-r+Math.PI/2,0);
  const sh=new THREE.Shape([[-2.550,0],[2.550,0],[0,4.300]].map(p=>new THREE.Vector2(...p))),t=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}),q2=L(15+c*2.300,s*2.300);add(t,mk,q2[0],y+23,q2[1],-a-r+Math.PI/2);
  const rf=new THREE.CylinderGeometry(0,1.900,3.100,4),q3=L(15+c*1.700-s*1.700,s*1.700+c*1.700);add(rf,mz,q3[0],y+24.400,q3[1],-a+Math.PI/4)}
 const q=L(15,0);add(new THREE.ConeGeometry(2.750,14.500,8),mz,q[0],y+31.200,q[1],-a+Math.PI/8);add(new THREE.SphereGeometry(.32,12,8),mz,q[0],y+38.500,q[1]);add(box(.12,2,.12),met,q[0],y+39.600,q[1]);add(box(.12,.12,1.100),met,q[0],y+39.900,q[1],-a);
 bx(.3,3.600,2,mat('#6b4526'),18.050,1.900,0);{const w=L(18.060,0),g=new THREE.TorusGeometry(1.500,.18,8,20,Math.PI);add(g,mb,w[0],y+3.600,w[1],-a+Math.PI/2)}}
{// sportska dvorana: tamnoplavo pročelje, plitak krov
 const x=wx(689),z=wz(1127),a=-6*Math.PI/180,y=V.h(x,z),W=48,D=62,c=Math.cos(a),s=Math.sin(a),pl=C('#46587c'),sv=C('#d5dadd'),L=(u,v)=>[x+u*c-v*s,z+u*s+v*c],Q=rec(x,z,W,D,a),N=14,prof=u=>9.500+3.800*(1-(2*u/W)**2);walls(Q,y,y+3.200,'traka',1,C('#eef0f0'));
 for(const e of[1,3])wallE(Q[e],Q[(e+1)%4],y+3.200,y+9.500,'beton',1,pl);
 for(const g of[-1,1])for(let i=0;i<N;i++){const u0=-W/2+W*i/N,u1=u0+W/N,p=(u,h,o=0)=>{const q=L(u,g*(D/2+o));return v3(q[0],y+h,q[1])},n=v3(-s*g,0,c*g);face('beton',[p(u0,3.200),p(u1,3.200),p(u1,prof(u1)),p(u0,prof(u0))],n,pl);face('beton',[p(u0,prof(u0)-.2,1.400),p(u1,prof(u1)-.2,1.400),p(u1,prof(u1)+1,1.400),p(u0,prof(u0)+1,1.400)],n,sv);face('beton',[p(u0,prof(u0)-.2),p(u1,prof(u1)-.2),p(u1,prof(u1)-.2,1.400),p(u0,prof(u0)-.2,1.400)],v3(0,-1,0),sv)}
 for(let i=0;i<N;i++){const u0=-W/2+W*i/N,u1=u0+W/N,p=(u,v)=>{const q=L(u,v);return v3(q[0],y+prof(u)+1,q[1])};face('ravni',[p(u0,-D/2-1.400),p(u1,-D/2-1.400),p(u1,D/2+1.400),p(u0,D/2+1.400)],v3(0,1,0),sv)}
 for(const e of[1,3])rub(Q[e],Q[(e+1)%4],0,1,0,.4,y+9.300,y+10.500,sv);rub(Q[0],Q[1],.1,.9,0,2,y+3.100,y+3.400,bela)}
const dz=(px,py,s,a)=>{const x=wx(px),z=wz(py),y=V.h(x,z);{const Q=rec(x,z,13*s,13*s,a),sd=C(s==1?'#d9cba8':'#f5f1e6');walls(Q,y,y+7*s,'kuca',2,sd);Q.forEach((p,i)=>rub(p,Q[(i+1)%4],0,1,0,.35,y+6.7*s,y+7.1*s,bela));for(let i=0;i<4;i++)rub(Q[1],Q[2],.04+i*.29,.07+i*.29,2.6,2.95,y,y+3.6*s,bela);rub(Q[1],Q[2],0,1,0,3.2,y+3.6*s,y+4*s,crep)}flat(rec(x,z,13*s,13*s,a),y+7*s,'ravni',siv);add(cyl(5.2*s,5.800*s,2*s,8),bije,x,y+8*s,z);add(new THREE.SphereGeometry(5.2*s,24,12,0,7,0,Math.PI/2),bak,x,y+9*s,z);add(cyl(.08,.08,1.600),zla,x,y+14.800*s,z);const mx=x+Math.cos(a)*8*s+Math.sin(a)*5*s,mz=z+Math.sin(a)*8*s-Math.cos(a)*5*s;add(cyl(1.050*s,1.300*s,25*s),bije,mx,y+12.500*s,mz);add(cyl(1.900*s,1.200*s,1.300*s),bije,mx,y+21*s,mz);add(new THREE.ConeGeometry(1.300*s,6*s,16),bak,mx,y+28*s,mz);add(new THREE.SphereGeometry(.22),zla,mx,y+31.200*s,mz)};
dz(717,731,1,.7);dz(258,715,.9,.45);
{// stadion
 const x=wx(637),z=wz(955),a=.9,c=Math.cos(a),s=Math.sin(a),y=V.h(x,z),L=(u,v)=>[x+u*c-v*s,z+u*s+v*c],w=mat('#ffffff');
 for(const g of[-1,1]){const[p,q]=L(g*46,0);for(const o of[-3.660,3.660]){const[i,j]=L(g*46,o);add(cyl(.07,.07,2.440,8),w,i,y+1.220,j)}add(box(.14,.14,7.400),w,p,y+2.440,q,-a)}
 const ln=(u,v,l,b)=>{const[p,q]=L(u,v),m=add(box(l,.02,b),w,p,y+.04,q,-a,0);m.receiveShadow=false};ln(0,-29,92,.14);ln(0,29,92,.14);ln(-46,0,.14,58);ln(46,0,.14,58);ln(0,0,.14,58);for(const g of[-1,1]){ln(g*30,0,.14,38);ln(g*38,19,16,.14);ln(g*38,-19,16,.14)}const[kx,kz]=L(0,0),rg=add(new THREE.RingGeometry(9,9.140,48),w,kx,y+.05,kz,0,0);rg.rotation.x=-Math.PI/2;
 for(let i=0;i<6;i++){const[p,q]=L(0,38+i*.9);add(box(60,.5+i*.5,.9),i%2?kam:mat('#7db3dc'),p,y+(.5+i*.5)/2,q,-a)}
 for(const[u,v]of[[-52,-34],[52,-34],[-52,34],[52,34]]){const[p,q]=L(u,v);add(cyl(.18,.32,20,8),met,p,y+10,q);const l=add(box(3.500,1.800,.3),mat('#fff',{emissive:'#fff4d6',emissiveIntensity:.25}),p,y+20.500,q,Math.atan2(x-p,z-q));l.name='refl'}}
{// betonska ograda i zeleni pojas stadiona
 const T=[[604,1004],[562,942],[563,905],[584,878],[620,871],[652,882],[690,925],[718,988],[716,1002],[655,1056],[630,1034]].map(([a,b])=>[wx(a),wz(b)]),c=C('#a9a79f'),c2=C('#8f8d86');V.seg=[];T.slice(1).forEach((b,i)=>{const a=T[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(i==6){return}V.seg.push([...a,...b]);const n=Math.round(L/4);for(let k=0;k<n;k++){const m=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],p=m(k/n),q=m((k+1)/n),y=Math.min(V.h(...p),V.h(...q));rub(p,q,0,.985,-.09,.09,y-.3,y+2.3,k%3==1?c2:c);rub(q,p,0,.985,-.09,.09,y-.3,y+2.3,k%3==1?c2:c);rub(p,q,.96,1.02,-.14,.14,y-.3,y+2.4,c2)}})}
{// park: fontana i klupe
 const[x,z]=[wx(862),wz(1287)],y=V.h(x,z);add(cyl(11,11,.06,40),kam,x,y+.03,z,0,0);add(cyl(4,4.200,.7,32),kam,x,y+.35,z);add(cyl(3.600,3.600,.08,32),mat('#3f8fa5'),x,y+.68,z,0,0);add(cyl(.5,.8,1.700,16),kam,x,y+.95,z);add(cyl(1.500,.4,.4,20),kam,x,y+1.900,z);V.font=v3(x,y+2.100,z);V.klupe=[];
 const kl=(bx,bz,r)=>{const h=V.h(bx,bz);V.klupe.push([bx,bz]);add(box(1.900,.09,.5),drv,bx,h+.47,bz,r);const o=add(box(1.900,.5,.07),drv,bx-Math.sin(r)*.24,h+.78,bz-Math.cos(r)*.24,r);for(const s of[-.75,.75])add(box(.08,.46,.45),met,bx+Math.cos(r)*s,h+.23,bz-Math.sin(r)*s,r)};
 for(let i=0;i<8;i++){const t=i/8*6.283+.39;kl(x+Math.sin(t)*8.500,z+Math.cos(t)*8.500,t+Math.PI)}
 // igralište
 const px=wx(908),pz=wz(1399),h=V.h(px,pz),r=mat('#d8452f'),b=mat('#2d6fc0'),ž=mat('#efb92f');add(cyl(17,17,.05,36),mat('#c98f62'),px,h+.03,pz,0,0);add(box(2,.12,2),ž,px-5,h+2,pz);for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(cyl(.07,.07,3.400,8),b,px-5+i*.95,h+1.700,pz+j*.95);add(new THREE.ConeGeometry(1.900,1.200,4),r,px-5,h+3.900,pz,Math.PI/4);const t=add(box(.9,.08,4),r,px-5,h+1.050,pz+2.700);t.rotation.x=.5;for(const s of[-2,2])for(const d of[-.8,.8]){const q=add(cyl(.06,.06,2.900,8),b,px+6+s,h+1.400,pz+d*.7);q.rotation.x=-d*.3}add(cyl(.06,.06,4.200,8),b,px+6,h+2.700,pz).rotation.z=Math.PI/2;V.lj=[];V.krug=[];for(const s of[-.9,.9]){const g=new THREE.Group;g.position.set(px+6+s,h+2.700,pz);const q=new THREE.Mesh(box(.5,.06,.28),r);q.position.y=-2.100;g.add(q);for(const k of[-.22,.22]){const c=new THREE.Mesh(cyl(.015,.015,2.100,4),met);c.position.set(k,-1.050,0);g.add(c)}extra.add(g);V.lj.push(g)}for(let i=0;i<4;i++){const t=i/4*6.283+.6;kl(px+Math.sin(t)*14,pz+Math.cos(t)*14,t+Math.PI)}
 // ograda mosta i sredina kružnog toka
 for(const s of[-1,1])for(let i=0;i<=12;i++){const f=i/12,ax1=wx(1052)+(wx(1118)-wx(1052))*f,az1=wz(1022)+(wz(915)-wz(1022))*f,n=[.851,.525];add(cyl(.05,.05,1.100,6),met,ax1+n[0]*s*6.300,V.h(ax1,az1)+.55,az1+n[1]*s*6.300);if(i<12){const q=add(box(.07,.07,11.300),met,ax1+n[0]*s*6.300+(wx(1118)-wx(1052))/24,V.h(ax1,az1)+1.080,az1+n[1]*s*6.300+(wz(915)-wz(1022))/24,Math.atan2(wx(1118)-wx(1052),wz(915)-wz(1022)))}}
 add(cyl(8,8.300,.5,32),mat('#4c8a35'),0,V.h(0,0)+.25,0);add(new THREE.SphereGeometry(3,16,8,0,7,0,1.500),mat('#b8405a'),0,V.h(0,0)+.2,0).scale.y=.5}
const mg=(ps)=>{const p=[],n=[],c=[];for(const[g,col,x=0,y=0,z=0,sy=1]of ps){const q=g.toNonIndexed?(g.index?g.toNonIndexed():g):g;q.scale(1,sy,1);q.translate(x,y,z);const k=C(col);p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)c.push(k.r,k.g,k.b)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};V.mg=mg;
Object.assign(V,{add,box,cyl,rub,C,extra});
for(const q of V.mur||[]){// brojevi na zabatima okrenutim prema raskrsnici
 let b=null;q.P.forEach((a,i)=>{const c=q.P[(i+1)%4],l=Math.hypot(a[0]-c[0],a[1]-c[1]),nx=(c[1]-a[1])/l,nz=(a[0]-c[0])/l;if(!b||nz<b.nz)b={a,c,nx,nz}});const f=q.m=='0'?.5:.8,x1=b.a[0]<b.c[0]?b.a:b.c,x2=x1==b.a?b.c:b.a,x=x1[0]+(x2[0]-x1[0])*f,z=x1[1]+(x2[1]-x1[1])*f,c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#2b4aa0';g.font='700 250px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(q.m,128,138);const m=new THREE.Mesh(new THREE.PlaneGeometry(5.400,6.400),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x+b.nx*.1,q.y+(q.m=='0'?5.500:10),z+b.nz*.1);m.rotation.y=Math.atan2(b.nx,b.nz);extra.add(m)}
if(V.hot){const m=new THREE.Mesh(new THREE.PlaneGeometry(9,1.700),new THREE.MeshBasicMaterial({map:natpis('HOTEL','#7d232c'),side:THREE.DoubleSide}));m.position.set(V.hot.x,V.hot.y,V.hot.z);m.rotation.y=Math.atan2(V.hot.nx,V.hot.nz);extra.add(m)}kafici();
V.wm=[];for(const k in B){const b=B[k];if(!b.p.length)continue;const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
 const o={vertexColors:true,side:k=='beton'?THREE.DoubleSide:THREE.FrontSide};if(k=='krov')o.map=roofT;else if(k!='ravni'&&k!='beton'){o.map=fas(k);o.emissiveMap=fas(k,1);o.emissive=C('#ffffff');o.emissiveIntensity=0}const m=new THREE.MeshLambertMaterial(o);if(o.emissiveMap)V.wm.push(m);if(k=='krov'||k=='ravni')m.onBeforeCompile=s=>{s.uniforms.snow=U.snow;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float snow;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.95,1.),snow*.9);')};
 const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;scene.add(q);b.p=b.n=b.u=b.c=null}
prog(.78);
// --- drveće po poljima od 170 m

const ico=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),jela=mg([[cyl(.16,.22,1.600,5),'#5b4130',0,.8],[new THREE.ConeGeometry(2.100,3.600,7),'#2c5a2c',0,3],[new THREE.ConeGeometry(1.600,3.200,7),'#326432',0,4.900],[new THREE.ConeGeometry(1,2.800,7),'#3a703a',0,6.800]]),list=mg([[cyl(.15,.24,2.600,5),'#6a4d38',0,1.300],[ico(1.900),'#4c8033',0,3.900,0],[ico(1.400),'#5a9139',1,4.700,.5],[ico(1.300),'#437530',-.9,4.500,-.6]]);
const cells=new Map,T=(k,x,z,s)=>{const K=Math.floor(x/170)+','+Math.floor(z/170);let c=cells.get(K);c||cells.set(K,c={x:(Math.floor(x/170)+.5)*170,z:(Math.floor(z/170)+.5)*170,a:[[],[]]});c.a[k].push([x,z,s])};
const okT=(x,z,m=2.2)=>!V.krug.some(k=>Math.hypot(x-k[0],z-k[1])<3)&&V.road(x,z)<-m&&V.water(x,z)<-1.500&&!V.bld(x,z)&&!V.bld(x+1.800,z)&&!V.bld(x-1.800,z)&&!V.bld(x,z+1.800)&&!V.bld(x,z-1.800);
const st=MOB?11.500:9;for(let z=z0+4;z<V.z1-4;z+=st)for(let x=x0+4;x<V.x1-4;x+=st){const X=x+(rnd()-.5)*st*.9,Z=z+(rnd()-.5)*st*.9,f=V.forest(X,Z);if(f>8){if(okT(X,Z,1.500))T(rnd()<.55?0:1,X,Z,.9+rnd()*.8)}else{const pk=V.park(X,Z)>8;if(V.pitch(X,Z)>-30)continue;const w=V.water(X,Z),p=w>-7&&w<-1.500?.4:pk?.1:V.yard(X,Z)>0?.11:.02;if(rnd()<p&&okT(X,Z,3)&&Math.hypot(X-V.font.x,Z-V.font.z)>13&&Math.hypot(X-wx(908),Z-wz(1399))>18){const sm=X>wx(640)&&X<wx(1120)&&Z>wz(1000);T(rnd()<(sm?.55:.2)?0:1,X,Z,(sm?1:.6)+rnd()*.6)}}}
for(let i=0;i<13;i++)for(const s of[-1,1]){const f=i/12,x=wx(805+f*110)+s*9*.57,z=wz(1335-f*82)+s*9*.82;if(Math.hypot(x-V.font.x,z-V.font.z)>13&&okT(x,z,1))T(i%3?0:1,x,z,i%3?1.5:1)}
// planine oko grada
for(let i=0;i<(MOB?900:2200);i++){const a=rnd()*6.283,x=(V.x0+V.x1)/2+Math.cos(a)*(830+rnd()*420),z=(V.z0+V.z1)/2+Math.sin(a)*(1090+rnd()*420);if(x>V.x0-20&&x<V.x1+20&&z>V.z0-20&&z<V.z1+20)continue;T(rnd()<.7?0:1,x,z,1.200+rnd())}
const tm=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});tm.onBeforeCompile=s=>{s.uniforms.snow=U.snow;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float snow;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.97),snow*step(.12,diffuseColor.g-diffuseColor.r*.5)*.7);')};
const o3=new THREE.Object3D;V.cells=[];for(const c of cells.values()){c.m=[];c.a.forEach((l,k)=>{if(!l.length)return;const m=new THREE.InstancedMesh(k?list:jela,tm,l.length);l.forEach(([x,z,s],i)=>{o3.position.set(x,V.h(x,z)+mt(x,z)-.1,z);o3.rotation.set(0,rnd()*6,0);o3.scale.set(s,s*(.9+rnd()*.3),s);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);const b=.8+rnd()*.4;m.setColorAt(i,new THREE.Color(b,b,b*.95))});m.receiveShadow=false;m.computeBoundingSphere();scene.add(m);c.m.push(m)});V.cells.push(c)}
// --- ulice, rasvjeta i parkirana auta
V.ul=G.s.map(([n,p])=>({n,p:p.map(([a,b])=>[wx(a),wz(b)])}));for(const u of V.ul){u.l=[0];for(let i=1;i<u.p.length;i++)u.l.push(u.l[i-1]+Math.hypot(u.p[i][0]-u.p[i-1][0],u.p[i][1]-u.p[i-1][1]));u.L=u.l.at(-1)}
V.at=(u,s,off=0)=>{s=Math.max(0,Math.min(u.L-.01,s));let i=1;while(u.l[i]<s)i++;const a=u.p[i-1],b=u.p[i],d=u.l[i]-u.l[i-1],f=(s-u.l[i-1])/d,dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d;return{x:a[0]+dx*f*d-dz*off,z:a[1]+dz*f*d+dx*off,a:Math.atan2(dx,dz)}};
const LP=[],CP=[];for(const u of V.ul){const big=u.n.startsWith('Mag');for(let s=14;s<u.L-8;s+=32){for(let o=3;o<12;o+=.5){const q=V.at(u,s,o);if(V.road(q.x,q.z)<-.5){if(okT(q.x,q.z,.4))LP.push(q);break}}}if(!big)for(let s=22;s<u.L-15;s+=11){if(rnd()>.24)continue;const sg=rnd()<.5?-1:1;for(let o=2;o<11;o+=.4){const q=V.at(u,s,o*sg);if(V.road(q.x,q.z)<-1){if(okT(q.x,q.z,.8)&&V.yard(q.x,q.z)>0){if(sg<0)q.a+=Math.PI;CP.push(q)}break}}}}
const lg=mg([[cyl(.06,.1,6.500,6),'#59616a',0,3.250],[box(.1,.1,1.600),'#59616a',0,6.500,-.7],[box(.28,.12,.6),'#f7f0dc',0,6.440,-1.400]]),lm=new THREE.MeshLambertMaterial({vertexColors:true}),im=new THREE.InstancedMesh(lg,lm,LP.length);LP.forEach((q,i)=>{o3.position.set(q.x,V.h(q.x,q.z),q.z);o3.rotation.set(0,q.a+Math.PI/2+Math.PI,0);o3.scale.set(1,1,1);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);q.lx=q.x-Math.sin(q.a+Math.PI*1.500)*1.400;q.lz=q.z-Math.cos(q.a+Math.PI*1.500)*1.400});im.castShadow=true;im.computeBoundingSphere();scene.add(im);
const gc=document.createElement('canvas');gc.width=gc.height=64;{const g=gc.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#ffe2a8');q.addColorStop(.25,'#ffc86680');q.addColorStop(1,'#ffb84000');g.fillStyle=q;g.fillRect(0,0,64,64)}const gt=new THREE.CanvasTexture(gc);
const pg=new THREE.BufferGeometry;pg.setAttribute('position',new THREE.Float32BufferAttribute(LP.flatMap(q=>[q.lx,V.h(q.x,q.z)+6.300,q.lz]),3));V.glow=new THREE.Points(pg,new THREE.PointsMaterial({map:gt,color:'#ffc27a',size:3.6,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(V.glow);
const dg=new THREE.PlaneGeometry(15,15);dg.rotateX(-Math.PI/2);V.pool=new THREE.InstancedMesh(dg,new THREE.MeshBasicMaterial({map:gt,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}),LP.length);LP.forEach((q,i)=>{o3.position.set(q.lx,V.h(q.lx,q.lz)+.12,q.lz);o3.rotation.set(0,0,0);o3.updateMatrix();V.pool.setMatrixAt(i,o3.matrix)});V.pool.computeBoundingSphere();scene.add(V.pool);
const wh=(x,z)=>{const g=cyl(.33,.33,.22,12);g.rotateZ(Math.PI/2);return[g,'#15171a',x,.33,z]};
const cab=box(1.500,.55,2.100);{const a=cab.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*.82);a.setZ(i,a.getZ(i)*.72-.1)}cab.computeVertexNormals()}
V.cg=[mg([[box(1.720,.62,4.100),'#ffffff',0,.68],[box(1.480,.06,1.400),'#ffffff',0,1.530,-.1]]),mg([[cab,'#1f2d38',0,1.250],wh(.8,1.300),wh(-.8,1.300),wh(.8,-1.300),wh(-.8,-1.300),[box(1.400,.14,.06),'#fff6d8',0,.78,2.060],[box(1.500,.14,.06),'#c22a20',0,.82,-2.060]])];
V.cars=(list)=>V.cg.map((g,k)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true}),list.length);m.castShadow=true;m.frustumCulled=false;if(!k)list.forEach((q,i)=>m.setColorAt(i,C(pick(['#d8dadc','#2a2f36','#8e1f1b','#2b4f7d','#6d737a','#f1efe9','#35543f','#c9a24a']))));scene.add(m);return m});
const pm=V.cars(CP);CP.forEach((q,i)=>{o3.position.set(q.x,V.h(q.x,q.z)+.02,q.z);o3.rotation.set(0,q.a,0);o3.scale.set(1,1,1);o3.updateMatrix();pm.forEach(m=>m.setMatrixAt(i,o3.matrix))});V.parked=CP;V.pm=pm;V.parkiraj=(i,x,z,a)=>{const q=CP[i];if(x==null)q.gone=true;else Object.assign(q,{x,z,a,gone:false});o3.position.set(q.x,q.gone?-500:V.h(q.x,q.z)+.02,q.z);o3.rotation.set(0,q.a,0);o3.scale.set(1,1,1);o3.updateMatrix();pm.forEach(m=>{m.setMatrixAt(i,o3.matrix);m.instanceMatrix.needsUpdate=true})};
// --- nebo i svjetlo
const sk=V.sky={t:{value:C('#3f86cf')},b:{value:C('#cfe3ee')},s:{value:v3(.5,.6,.3)},n:U.night};
const sm=new THREE.Mesh(new THREE.SphereGeometry(2600,24,14),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{...sk,time:U.time},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec3 d;uniform vec3 t,b,s;uniform float n,time;void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(b,t,pow(y,.55));vec2 p=q.xz/(y+.12);float cl=vn(p*1.300+time*.006)*.55+vn(p*3.100+time*.01)*.3+vn(p*7.)*.15;c=mix(c,mix(vec3(1.),b,.25)*(1.-n*.85),smoothstep(.52,.78,cl)*smoothstep(.02,.2,y)*.75);float a=max(dot(q,normalize(s)),0.);c+=vec3(1.,.85,.6)*(pow(a,900.)*2.+pow(a,14.)*.22)*(1.-n);c+=vec3(.95,.97,1.)*smoothstep(.9994,.9996,dot(q,normalize(vec3(-.4,.55,-.6))))*n;c+=step(.9975,h2(floor(q.xz/(y+.4)*260.)))*n*.8*step(.05,y);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sm.renderOrder=-1;scene.add(sm);V.skym=sm;
V.hemi=new THREE.HemisphereLight(0xcfe4f7,0x6b6a4a,1.5);scene.add(V.hemi);const sun=V.sun=new THREE.DirectionalLight(0xfff0d2,2.7);sun.castShadow=true;sun.shadow.mapSize.setScalar(MOB?1024:2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-70;sc.right=sc.top=70;sc.near=1;sc.far=420;sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;scene.add(sun,sun.target);
// --- crtež karte
const mc=V.map=document.createElement('canvas');mc.width=W/2;mc.height=H/2;{const g=mc.getContext('2d'),D=g.createImageData(mc.width,mc.height);for(let j=0;j<mc.height;j++)for(let i=0;i<mc.width;i++){const k=(j*2*W+i*2)*4,o=(j*mc.width+i)*4;let c=[222,222,214];if(g3.d[k+2]>128)c=[221,227,190];if(g2.d[k+1]>128)c=[214,206,208];if(g3.d[k+1]>128)c=[186,222,164];if(g2.d[k]>128)c=[140,182,122];if(g3.d[k]>128)c=[92,170,98];if(g1.d[k+1]>124)c=[92,160,196];if(g1.d[k]>128)c=[255,255,255];if(g1.d[k+2]>128)c=[176,96,74];D.data.set([...c,255],o)}g.putImageData(D,0,0)}
prog(.95)}
