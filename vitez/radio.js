// Radio stanice u autu i na džuboksu u kafićima. Pušta se zvanični prenos uživo direktno sa servera stanice; ništa se ne snima ni ne čuva.
// Nova stanica = novi red. Adresa mora početi sa https, jer pregledač na https stranici ne pušta http zvuk.
// Prva stanica je rezervna: na nju se vraća kad druga ne krene.
window.RADIO=[
['Naxi','https://naxi128ssl.streaming.rs:9152/;'],
['Radio Vitez','https://solid41.streamupsolutions.com:8073/stream'],
['Naxi Ex Yu','https://naxidigital-exyu128ssl.streaming.rs:8242/;'],
['Naxi Boem','https://naxidigital-boem128ssl.streaming.rs:8162/;'],
['Naxi 80-e','https://naxidigital-80s128ssl.streaming.rs:8042/;'],
['Naxi Rock','https://naxidigital-rock128ssl.streaming.rs:8182/;']
];
// Za iPhone: tamo stranica ne smije mijenjati jačinu običnog <audio> prenosa. Zato igra sama čita MP3 prenos, dekodira ga
// u komadima od oko 1,5 s i pušta kroz WebAudio, gdje jačina radi. Moguće je samo ako stanica dozvoljava čitanje (CORS).
window.TOK=(()=>{
const BR1=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],BR2=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],HZ=[44100,48000,32000];
function okvir(b,i){if(b[i]!==255||(b[i+1]&0xE6)!==0xE2)return null;const v=b[i+1]>>3&3,br=b[i+2]>>4,h=b[i+2]>>2&3;if(v===1||h===3||br===0||br===15)return null;const hz=HZ[h]/(v===3?1:v===2?2:4);return{d:Math.floor((v===3?144:72)*(v===3?BR1:BR2)[br]*1000/hz)+(b[i+2]>>1&1),n:v===3?1152:576,hz}}
const zna={};
return{
zna:u=>zna[u],
async probaj(u){if(zna[u]!=null)return zna[u];const c=new AbortController,t=setTimeout(()=>c.abort(),6000);try{const r=await fetch(u,{signal:c.signal,cache:'no-store'});zna[u]=r.ok&&!!r.body&&/mpeg|mp3/i.test(r.headers.get('content-type')||'audio/mpeg')}catch{zna[u]=false}clearTimeout(t);c.abort();return zna[u]},
pusti(u,ac,izlaz,{svira,pao}){const c=new AbortController,izvori=new Set;let kraj=false,buf=new Uint8Array(0),F=[],br=0,od=0,t0=0,jav=false,lanac=Promise.resolve();
const PRE=3,KOM=56,POS=2;
function komad(){const L=F.slice(0,PRE+KOM+POS),prvi=od;F.splice(0,KOM);od+=KOM;const duz=L.reduce((s,f)=>s+f.b.length,0),q=new Uint8Array(duz);let k=0;for(const f of L){q.set(f.b,k);k+=f.b.length}const tr=L[0].n/L[0].hz;
lanac=lanac.then(()=>new Promise((ok,ne)=>ac.decodeAudioData(q.buffer,ok,ne))).then(a=>{if(kraj)return;let t=t0+prvi*tr;if(!t0||t<ac.currentTime+.05){t0+=ac.currentTime+.7-t;t=t0+prvi*tr}const s=ac.createBufferSource(),g=ac.createGain(),A=t+PRE*tr,B=t+(PRE+KOM)*tr,p=tr*.8;s.buffer=a;g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,A);g.gain.linearRampToValueAtTime(1,A+p);g.gain.setValueAtTime(1,B);g.gain.linearRampToValueAtTime(0,B+p);s.connect(g);g.connect(izlaz);izvori.add(s);s.onended=()=>{izvori.delete(s);g.disconnect()};s.start(t);if(!jav){jav=true;svira()}}).catch(()=>{})}
(async()=>{try{const r=await fetch(u,{signal:c.signal,cache:'no-store'});if(!r.ok||!r.body)throw Error();const R=r.body.getReader();for(;;){const{done,value}=await R.read();if(kraj)return;if(done)throw Error();const n=new Uint8Array(buf.length+value.length);n.set(buf);n.set(value,buf.length);let i=0;while(i+4<n.length){const f=okvir(n,i);if(!f){i++;continue}if(i+f.d+2>n.length)break;if(n[i+f.d]!==255||(n[i+f.d+1]&0xE6)!==0xE2){i++;continue}F.push({b:n.slice(i,i+f.d),n:f.n,hz:f.hz});i+=f.d}buf=n.slice(i);while(F.length>=PRE+KOM+POS)komad()}}catch(e){if(!kraj)pao(e)}})();
return()=>{kraj=true;c.abort();izvori.forEach(s=>{try{s.stop()}catch{}})}}}})();
