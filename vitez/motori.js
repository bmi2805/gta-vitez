// Zvuk motora. Snimki nema: svaka vrsta se složi u kodu, od paljenja cilindara do auspuha.
{
// c: kad koji cilindar pali (dio ciklusa) i koliko jako, pr: praznina hod, mo: najviše okretaja, br: brzine (km/h do kojih ide), fo: šupljine auspuha [Hz, oštrina, jačina]
const VR={
stari:{ime:'Stari dizel',pr:820,mo:4300,br:[24,46,76,115,160],ub:.62,c:[[0,1],[.25,.86],[.5,1],[.75,.8]],tup:5.5,klep:.95,sum:.16,fo:[[95,1.2,5],[240,1.5,5],[1900,1.1,6]],lp:[2600,3600],gr:.5,ti:.7,ja:1},
tdi:{ime:'Turbo dizel',pr:800,mo:4500,br:[32,62,102,150,200],ub:.9,c:[[0,1],[.25,.94],[.5,1],[.75,.92]],tup:7,klep:.42,sum:.1,fo:[[85,1.3,7],[190,1.4,5],[1500,1.2,2]],lp:[1600,2600],gr:.4,ti:.55,tu:1,ja:1.05},
mali:{ime:'Mali benzinac',pr:920,mo:5900,br:[28,54,88,125,155],ub:.65,c:[[0,1],[.333,.9],[.667,.95]],tup:9,klep:.1,sum:.07,fo:[[210,1.6,6],[520,1.6,5],[1250,1.4,3]],lp:[1500,3400],gr:.4,ti:.6,ja:.85},
benz:{ime:'Obični benzinac',pr:800,mo:6200,br:[40,74,114,158,195],ub:.8,c:[[0,1],[.25,.96],[.5,.99],[.75,.95]],tup:10,klep:.05,sum:.05,fo:[[130,1.3,6],[330,1.4,4],[800,1.2,2]],lp:[1000,2900],gr:.3,ti:.5,ja:.9},
sport:{ime:'Sportski četverac',pr:950,mo:7400,br:[52,88,128,175,225],ub:1.25,c:[[0,1],[.25,.84],[.5,1],[.75,.88]],tup:9,klep:.03,sum:.13,fo:[[115,1.8,8],[290,2,7],[720,1.6,6],[1700,1.2,3]],lp:[1100,6000],gr:1.5,pu:1,tu:.45,ja:1.05},
v8:{ime:'V8 mangup',pr:720,mo:6600,br:[62,102,150,200,250],ub:1.4,c:[[0,1],[.125,.62],[.25,.95],[.375,1],[.5,.6],[.625,.92],[.75,1],[.875,.66]],tup:6,klep:.02,sum:.09,fo:[[72,1.6,9],[155,1.8,8],[420,1.5,5],[1100,1.1,2]],lp:[1100,4800],gr:1,ti:.36,pu:.6,ja:.9},
moto:{ime:'Motocikl',pr:1250,mo:10500,br:[62,98,135,172,215],ub:1.5,c:[[0,1],[.5,.9]],tup:13,klep:.03,sum:.09,fo:[[180,1.5,6],[460,1.7,7],[1150,1.5,5],[2600,1.2,3]],lp:[1900,7000],gr:1.3,ti:.45,ja:.9}};
const CI=24,KES=new WeakMap;
// petlja od 24 ciklusa na zadanim okretajima (jedna za ler, jedna za visoke, pa se pretapaju): svako paljenje malo drugačije, da ne zuji kao brijač
function petlja(ac,k,BO){let m=KES.get(ac);if(!m)KES.set(ac,m={});const kl=k+BO;if(m[kl])return m[kl];const q=VR[k],sr=ac.sampleRate,T=120/BO,n=Math.round(T*CI*sr),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
for(let c=0;c<CI;c++)for(const[f,a]of q.c){const t0=(c+f+(R()-.5)*.012)*T*sr|0,A=a*(.88+R()*.24),W=Math.min(T/q.c.length,.013),L=W*sr*1.9|0;
for(let i=0;i<L;i++){const u=i/(W*sr),e=Math.min(1,i/14)*Math.exp(-u*q.tup*.5);d[(t0+i+n)%n]+=A*e*(Math.sin(u*Math.PI*2.1)+.35*Math.sin(u*Math.PI*5.3)+q.sum*3*(R()-.5))}
if(q.klep){const K=.0065*sr|0,t1=t0+(.0008*sr|0),f1=1750+R()*500,g=q.klep*A*(.7+R()*.6);for(let i=0;i<K;i++)d[(t1+i+n)%n]+=g*Math.exp(-i/K*5)*(Math.sin(i/sr*f1*6.283)*.55+(R()-.5)*1.1)}}
let p=0,sr0=0;for(const x of d)sr0+=x;sr0/=n;for(let i=0;i<n;i++){d[i]-=sr0;p=Math.max(p,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]/=p;return m[kl]=b}
const SU=new WeakMap;function sum(ac){let b=SU.get(ac);if(!b){const n=ac.sampleRate*2;b=ac.createBuffer(1,n,ac.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SU.set(ac,b)}return b}
// novi motor na izlaz `iz`. set(km/h, gas 0..1, dt) zovi svaku sliku
function motor(ac,iz,k){const q=VR[k],n1=q.pr*1.3,n2=q.mo*.72,s=ac.createBufferSource(),s2=ac.createBufferSource(),g1=ac.createGain(),g2=ac.createGain(),pg=ac.createGain(),ws=ac.createWaveShaper(),lp=ac.createBiquadFilter(),g=ac.createGain(),hp=ac.createBiquadFilter();s.buffer=petlja(ac,k,n1);s2.buffer=petlja(ac,k,n2);s.loop=s2.loop=true;g2.gain.value=0;s.connect(g1);s2.connect(g2);g1.connect(pg);g2.connect(pg);
const kr=new Float32Array(513),G=1+q.gr*3;for(let i=0;i<513;i++){const x=i/256-1;kr[i]=Math.tanh(x*G)/Math.tanh(G)}ws.curve=kr;pg.gain.value=.5;lp.type='lowpass';lp.Q.value=.6;hp.type='highpass';hp.frequency.value=38;g.gain.value=0;
pg.connect(ws);let z=ws;for(const[f,Q,d]of q.fo){const e=ac.createBiquadFilter();e.type='peaking';e.frequency.value=f;e.Q.value=Q;e.gain.value=d;z.connect(e);z=e}z.connect(lp);lp.connect(hp);hp.connect(g);g.connect(iz);
const ns=ac.createBufferSource(),nf=ac.createBiquadFilter(),ng=ac.createGain();ns.buffer=sum(ac);ns.loop=true;nf.type='bandpass';nf.Q.value=.7;ng.gain.value=0;ns.connect(nf);nf.connect(ng);ng.connect(g);
let to,tg;if(q.tu){to=ac.createOscillator();tg=ac.createGain();to.type='sine';tg.gain.value=0;to.connect(tg);tg.connect(g);to.start()}
{const t=ac.currentTime+.02;s.start(t);s2.start(t)}ns.start();let r=q.pr,b=0,mj=0,bio=0,tb=0,puc=0;
const M={k,vrsta:q,dop:1,tih(t=ac.currentTime){g.gain.setTargetAtTime(0,t,.05)},get rpm(){return r},get brzina(){return b+1},set(v,f,dt,t=ac.currentTime){v=Math.abs(v);f=Math.max(0,f);
// mjenjač: gore na vrhu, dole kad padne ispod polovice
const lim=q.br[b]*(f>.3?.96:.66);if(mj<=0){if(v>lim&&b<q.br.length-1){b++;mj=k=='moto'||k=='sport'?.13:.26}else if(b&&v<q.br[b-1]*(f>.3?.72:.5)){b--;mj=.14}}else mj-=dt;
let c=q.pr+(q.mo-q.pr)*Math.min(1.02,v/q.br[b]);if(b==0&&v<14)c=Math.max(c,q.pr+f*(q.mo-q.pr)*.3);const gf=mj>0?f*.12:f;r+=(c-r)*Math.min(1,dt*(mj>0?9:7));const o=r/q.mo;
const titr=1+(1-o)*.012*Math.sin(t*21)+.004*Math.sin(t*57);s.playbackRate.setTargetAtTime(r/n1*titr*M.dop,t,.02);s2.playbackRate.setTargetAtTime(r/n2*titr*M.dop,t,.02);const mj2=Math.min(1,Math.max(0,(r-n1*1.1)/(n2*.8-n1*1.1)));g1.gain.setTargetAtTime(1-mj2,t,.04);g2.gain.setTargetAtTime(mj2,t,.04);pg.gain.setTargetAtTime(.28+gf*.5+o*.15,t,.04);lp.frequency.setTargetAtTime(q.lp[0]*(.6+o*.7)+gf*(q.lp[1]-q.lp[0])*(.4+o*.6),t,.05);
g.gain.setTargetAtTime(q.ja*((q.ti||.42)+gf*.3+o*.2),t,.05);nf.frequency.setTargetAtTime(300+o*1500,t,.06);ng.gain.setTargetAtTime(q.sum*(.08+gf*o*.9),t,.06);
if(to){tb+=((gf*Math.min(1,o*1.7))-tb)*Math.min(1,dt*(gf>.3?2.2:5));to.frequency.setTargetAtTime(1900+tb*5200,t,.05);tg.gain.setTargetAtTime(tb*tb*.022*q.tu,t,.06)}
// pucketanje iz auspuha kad se pusti gas ili promijeni brzina
if(q.pu){if(bio>.5&&gf<.3&&o>.5)puc=f>.3?.1:.7;if(puc>0){puc-=dt;if(Math.random()<dt*(f>.3?26:15))prasak(t+Math.random()*.02,q.pu*(.35+Math.random()*.65))}}bio=gf},
stop(t=ac.currentTime){g.gain.setTargetAtTime(0,t,.07);for(const x of[s,s2,ns,to])x?.stop(t+.5);ns.onended=()=>g.disconnect()}};
function prasak(t,v){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();n.buffer=sum(ac);f.type='lowpass';f.frequency.value=700+Math.random()*1900;f.Q.value=2;h.gain.setValueAtTime(v*.9,t);h.gain.exponentialRampToValueAtTime(.001,t+.05+Math.random()*.05);n.connect(f);f.connect(h);h.connect(g);n.start(t,Math.random()*1.5);n.stop(t+.12)}
return M}
// tko ima koji motor: redom kao AUTA u auta.js; kombi, motor i traktor imaju svoj
const PO=['benz','sport','tdi','tdi','tdi','mali','v8','stari','stari','stari','mali'],OST=[,'tdi','moto','stari'],MAX=[97,90,133,34];
const za=(tip,mod)=>tip?OST[tip]||'benz':PO[mod]||'benz';
// auti u igri idu sporije od pravih, pa se brzina rastegne da motor prođe sve brzine mjenjača
const omjer=(tip,mod)=>VR[za(tip,mod)].br[4]*.9/((MAX[tip||0]||97)*(tip?1:AUTA[mod]?.mx||1));
window.MOTORI={VR,motor,za,omjer};
}
