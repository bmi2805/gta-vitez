// Zvuk grada. Sve se pravi u kodu, bez snimaka: motori, koraci, ptice, Lašva, kiša, vjetar i žamor kod kafića.
{
let A=null,Z=null,jac=1;try{const q=parseFloat(localStorage.vitezZvuk);if(q>=0&&q<=1)jac=q}catch{}
const P=()=>IG.P(),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sad=()=>A.currentTime;
function napravi(){const a=A=IG.zvuk();if(!a||a.state!='running')return false;const gl=a.createGain();gl.gain.value=0;const ko=a.createDynamicsCompressor();gl.connect(ko);ko.connect(a.destination);
const sum=(sm)=>{const n=a.sampleRate*3|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(sm){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}/* spoji kraj s početkom */const m=2000;for(let i=0;i<m;i++)d[n-m+i]=d[n-m+i]*(1-i/m)+d[i]*(i/m);return b},B=sum(0),S=sum(1);
const pan=x=>{if(!a.createStereoPanner){const g=a.createGain();g.connect(gl);return{n:g,p:null}}const p=a.createStereoPanner();p.pan.value=x;p.connect(gl);return{n:p,p:p.pan}};
const sloj=(b,tip,f,q)=>{const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain(),p=pan(0);s.buffer=b;s.loop=true;l.type=tip;l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l);l.connect(g);g.connect(p.n);s.start(0,Math.random()*2);return{g:g.gain,f:l.frequency,p:p.p,v:-1}};
Z={gl,B,S,pan,vjetar:sloj(S,'lowpass',420,.3),rijeka:sloj(B,'bandpass',850,.45),kisa:sloj(B,'highpass',2300,.2),zam:[[340,2.2],[620,2.6],[1150,3]].map(([f,q])=>sloj(B,'bandpass',f,q)),
mot:[0,1,2,3].map(()=>{const o=a.createOscillator(),o2=a.createOscillator(),l=a.createBiquadFilter(),g=a.createGain(),p=pan(0),t=sloj(B,'bandpass',620,.6);o.type='sawtooth';o2.type='triangle';l.type='lowpass';l.frequency.value=240;g.gain.value=0;o.connect(l);o2.connect(l);l.connect(g);g.connect(p.n);o.start();o2.start();return{o:o.frequency,o2:o2.frequency,l:l.frequency,g:g.gain,p:p.p,t,k:null,d:0}})};return true}
const na=(p,v,t=.25)=>p.setTargetAtTime(v,sad(),t),slo=(s,v,t)=>{if(Math.abs(v-s.v)>.0008){s.v=v;na(s.g,v,t)}};
// gdje je zvuk u odnosu na kameru
const uho=(x,z)=>{const c=IG.cam(),e=c.matrixWorld.elements,dx=x-c.position.x,dz=z-c.position.z,d=Math.hypot(dx,dz)||1;return{d,p:cl((dx*e[0]+dz*e[2])/d,-1,1)*Math.min(1,d/7)*.85}};
function pucketak(f,q,v,tr,p,tip='bandpass'){const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain(),t=sad(),k=Z.pan(p);s.buffer=Z.B;l.type=tip;l.frequency.value=f;l.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+tr);s.connect(l);l.connect(g);g.connect(k.n);s.start(t,Math.random()*2);s.stop(t+tr+.02);s.onended=()=>k.n.disconnect()}
function korak(o,v,p){const u=IG.soba()>=0,sn=V.sky&&window.SNIJEG?.(),tvrdo=u||V.road(o.x,o.z)>-2.3;const f=u?300:sn?1500:tvrdo?520:260;pucketak(f*(.9+Math.random()*.2),sn?.5:1.1,v*(sn?.6:1),sn?.13:tvrdo?.07:.1,p,sn?'bandpass':'lowpass');if(tvrdo&&!sn)pucketak(1900,1.5,v*.16,.03,p)}
function ptica(){const p=Math.random()*1.6-.8,vr=Math.random()*3|0,n=vr==2?3:2+(Math.random()*4|0),b=2600+Math.random()*1800,k=Z.pan(p),v=.012+Math.random()*.016;let t=sad()+.02;for(let i=0;i<n;i++){const o=A.createOscillator(),g=A.createGain(),d=vr==2?.16:.05+Math.random()*.06,f=vr==2?1500:b*(1+Math.random()*.15);o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(vr==0?f*1.35:vr==1?f*.72:f*.93,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(k.n);o.start(t);o.stop(t+d+.02);if(i==n-1)o.onended=()=>k.n.disconnect();t+=d+(vr==2?.12:.03+Math.random()*.07)}}
let T=0,pt=2,zt=0,zv=[0,0,0],salica=3;
IG.tik.push(dt=>{if(!Z){if(jac>0&&IG.ac?.()?.state=='running')napravi();return}
const p=P(),soba=IG.soba(),un=IG.unutra(),svira=IG.svira();
// koraci: na svaki prelaz noge preko sredine
for(const o of[p,...IG.peers.values(),...IG.npc]){const k=Math.floor(o.ph/Math.PI+.5);if(o.kk!==k){const pr=o.kk;o.kk=k;if(pr==null||o.mode!==0||o.sp<.6||o.air||o!==p&&soba>=0)continue;const u=uho(o.x,o.z);if(u.d>16)continue;korak(o,(o===p?.085:.06)*(o.sp>4?1.35:1)/(1+u.d*.22),o===p?0:u.p)}}
if((T+=dt)<.12)return;const d=T;T=0;na(Z.gl.gain,jac*(svira?.55:1),.3);const auto=p.auto||p.suv;
const vis=cl((p.y-15)/60,0,1);slo(Z.vjetar,un?0:.05+vis*.07+(auto?Math.min(.12,p.sp*.005):0),.5);slo(Z.kisa,window.KISA?un?.006:auto?.03:.045:0,.6);
let r=0,rp=0;if(!un&&soba<0){let nd=40;for(let a=0;a<8;a++)for(const R of[0,10,22,34]){const x=p.x+Math.sin(a*.785)*R,z=p.z+Math.cos(a*.785)*R;if(R<nd&&V.water(x,z)>0){nd=R;rp=uho(x,z).p}}r=nd<40?.075*(1-nd/42)**1.4:0}else if(soba>=0&&IG.SB().vani)r=.012;slo(Z.rijeka,r,.6);if(Z.rijeka.p)na(Z.rijeka.p,rp*.6,.5);
// žamor
let zz=0,zp=0;if(soba>=0){const s=IG.SB();zz=!s.vani&&!s.stan&&!s.ustanova?.05:s.ustanova&&!s.stan?.014:.0}else for(const s of V.sobe){if(s.vani||s.stan||s.ustanova||s.vx>3000)continue;const u=uho(s.vx,s.vz);if(u.d<26){const q=.03*(1-u.d/26);if(q>zz){zz=q;zp=u.p}}}if(svira)zz*=.6;
if((zt-=d)<0){zt=.14+Math.random()*.2;zv=zv.map(()=>.25+Math.random()**2*1.3)}Z.zam.forEach((s,i)=>{slo(s,zz*zv[i]*[1,.8,.35][i]*2.2,.07);if(s.p)na(s.p,zp,.3)});if(zz>.02&&(salica-=d)<0){salica=2+Math.random()*6;const f=2600+Math.random()*1500,o=A.createOscillator(),g=A.createGain(),t=sad(),k=Z.pan(Math.random()-.5);o.frequency.value=f;g.gain.setValueAtTime(zz*.35,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(k.n);o.start();o.stop(t+.2);o.onended=()=>k.n.disconnect()}
// ptice danju, van zgrada
if(!un&&U.night.value<.5&&!window.KISA&&(pt-=d)<0){const drv=V.forest(p.x,p.z)>-20||V.park(p.x,p.z)>0;pt=drv?.8+Math.random()*3:3+Math.random()*8;ptica()}
// najbliža auta
const L=[];if(soba<0){for(const c of IG.auta())if(c.x!=null)L.push([c,c.v]);for(const o of IG.peers.values())if(o.au&&o!==IG.peers.get(p.suv))L.push([o,o.sp]);else if(p.suv&&o===IG.peers.get(p.suv))L.push([o,o.sp])}
const N=L.map(([c,v])=>({c,v,u:uho(c.x,c.z)})).filter(q=>q.u.d<65).sort((a,b)=>a.u.d-b.u.d).slice(0,4),slob=Z.mot.filter(m=>!N.some(q=>q.c===m.k));for(const m of slob)m.k=null;
for(const q of N){let m=Z.mot.find(m=>m.k===q.c);if(!m){m=slob.pop();m.k=q.c;m.d=q.u.d}const pri=cl((m.d-q.u.d)/d,-25,25);m.d=q.u.d;const dop=1+pri/340*1.6,g=.05/(1+(q.u.d/7)**1.7),v=Math.abs(q.v),b=(v%8)/8;m.z=1;na(m.o,(36+v*2.1+b*22)*dop,.1);na(m.o2,(72+v*4.2+b*44)*dop,.1);na(m.l,190+v*22,.12);na(m.g,g*(.7+v*.03),.12);if(m.p)na(m.p,q.u.p,.12);slo(m.t,g*Math.min(1.1,v*.075)*(window.KISA?1.8:1),.12);na(m.t.f,(520+v*28)*dop,.12);if(m.t.p)na(m.t.p,q.u.p,.12)}
for(const m of Z.mot)if(!m.k&&m.z){m.z=0;na(m.g,0,.2);slo(m.t,0,.2)}});
document.addEventListener('visibilitychange',()=>{if(Z&&document.hidden)Z.gl.gain.setTargetAtTime(0,sad(),.05)});
// vrata auta, sirena drugih
window.ZVUK={vrata(){if(Z&&jac){pucketak(180,.8,.5*jac,.14,0,'lowpass');pucketak(900,1,.07*jac,.05,0)}},auto(x,z){if(!Z||!jac)return;const u=uho(x,z);if(u.d>60)return;const k=Z.pan(u.p),t=sad();for(const f of[392,494]){const o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=f;const v=.035/(1+u.d*.12);g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+.28,.03);o.connect(g);g.connect(k.n);o.start(t);o.stop(t+.5)}},stanje:()=>Z&&{mot:Z.mot.filter(m=>m.k).length,rijeka:Z.rijeka.v,zam:Z.zam[0].v,kisa:Z.kisa.v}};
const{prozor,dug,tekst,el}=window.PROZOR;function meni(){const b=(t,v)=>{const d=dug(t,()=>{jac=v;try{localStorage.vitezZvuk=v}catch{}if(!Z&&v)napravi();meni()});d.setAttribute('aria-pressed',jac===v);return d};prozor('Zvuk grada',tekst('Motori, koraci, ptice, Lašva, kiša i žamor kod kafića. Muzika se podešava posebno, na radiju.'),el('div',{className:'sw tx'},b('Isključen',0),b('Tiho',.45),b('Normalno',1)))}
MENI.push(['Zvuk grada',meni]);
}
