// Veza s api.php na istom hostingu. Igri daje isti „room“ kakav koristi u Claude verziji.
window.MREZA=true;
{const hex=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
let ja='-',v=0,n=-1,moje={},red=[],T={},H=[],radi=false,tajmer=0,uToku=false,lj=new Map,snap=[],greske=0,lozinka='',rezq=null,cekaL=[],rtt=1e9,uid='';window.SATPOMAK=0;try{uid=localStorage.vitezId||'';if(!/^[a-f0-9]{32}$/.test(uid))localStorage.vitezId=uid=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')}catch{}try{lozinka=sessionStorage.vitezLozinka||''}catch{}
const slozi=()=>{snap=[{peer:ja,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:moje},...[...lj].map(([peer,presence])=>({peer,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence}))];H.forEach(h=>h({peers:snap}))};
const poslije=ms=>{clearTimeout(tajmer);tajmer=setTimeout(krug,ms)};
const status=t=>window.dispatchEvent(new CustomEvent('mreza',{detail:t}));
async function krug(){if(uToku)return;uToku=true;const rz=rezq,tl=!!cekaL.length,tp=Date.now();rezq=null;const m=red.splice(0,10);let cekaj=lj.size?330:1500;if(document.hidden)cekaj=3000;
try{const r=await fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:hex,p:moje,v,n,m,lozinka,...(rz?{rez:rz}:{}),...(tl?{lista:1}:{})})});
if(r.status==401){const l=await window.pitajLozinku?.();if(l!=null){lozinka=l;try{sessionStorage.vitezLozinka=l}catch{}cekaj=50}else cekaj=1e9}
else if(!r.ok){const o=await r.json().catch(()=>({})),g=o.g;if(rz)rezq??=rz;status(g=='izbačen'?'Izbačen/a si iz grada. Pokušaj ponovo za '+(o.do||1)+' min.':g=='puno'?'Grad je trenutno pun. Pokušavam ponovo.':'Server ne odgovara ('+r.status+(g?': '+g:'')+').');cekaj=5000;lj.clear();v=0;slozi()}
else{const o=await r.json(),sadT=Date.now();if(o.vr&&sadT-tp<=rtt+40){rtt=Math.min(rtt,sadT-tp);window.SATPOMAK=o.vr-(tp+sadT)/2}if(o.lista)cekaL.splice(0).forEach(f=>f(o.lista));greske=0;status('');ja=o.ja;const svi=new Set(o.svi);if(o.v<v)v=0;else v=o.v;n=o.n;for(const k of lj.keys())if(!svi.has(k))lj.delete(k);for(const k in o.lj)lj.set(k,o.lj[k]);slozi();for(const q of o.m)(T[q.k]||[]).forEach(h=>h({topic:q.k,data:q.d,peer:q.o,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false}))}}
catch{greske++;cekaj=Math.min(15000,1500*greske);if(greske>2){lj.clear();v=0;slozi();status('Nema veze sa serverom. Pokušavam ponovo.')}}
uToku=false;poslije(red.length?40:cekaj)}
const room={presence(p){moje={...moje};for(const k in p)p[k]===null?delete moje[k]:moje[k]=p[k];if(!radi){radi=true;poslije(0)}return Promise.resolve()},peers:()=>snap,onPeers(h){H.push(h);setTimeout(slozi);return()=>H=H.filter(q=>q!==h)},on(t,h){(T[t]??=[]).push(h);return()=>{}},emit(t,d){if(red.length<30)red.push({t,d});if(!uToku)poslije(30);return Promise.resolve()}};
addEventListener('visibilitychange',()=>{if(!document.hidden&&radi&&!uToku)poslije(0)});
addEventListener('pagehide',()=>{if(radi)navigator.sendBeacon?.('api.php',new Blob([JSON.stringify({id:hex,odlazi:1,lozinka})],{type:'application/json'}))});
window.SERVER={zahtjev:async(r,zadnji)=>{const b=JSON.stringify({id:hex,lozinka,r});if(zadnji){navigator.sendBeacon?.('api.php',new Blob([b],{type:'application/json'}));return}const q=await fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:b}),o=await q.json().catch(()=>({}));if(!q.ok)throw Error(o.g||'Server ne odgovara.');return o},rez(g,v){if(uid){rezq={g,v,u:uid};if(!uToku&&radi)poslije(30)}},lista:()=>new Promise((ok,ne)=>{cekaL.push(ok);setTimeout(()=>ne(Error()),9000);if(!uToku&&radi)poslije(30)})};
window.claude={use:async k=>k=='room'?room:null}}
