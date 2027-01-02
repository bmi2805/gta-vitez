// Stanje igrača (marke, stvari, auta, stan) vodi server. Igra odmah pokaže promjenu, pošalje je, a server izračuna i vrati šta važi.
// Bez servera (Claude verzija) ovaj fajl ne radi ništa i sve ostaje na uređaju.
if(window.SERVER?.zahtjev){
const N=()=>window.NOVAC.N,km=v=>window.NOVAC.km(v),javi=(t,c='#7a3fa0ee')=>IG.log('',t,c),hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const IME={d5:'Kruna',d6:'Zimska kapa',d7:'Cilindar',d8:'Slušalice',r5:'Zlatni dres',r6:'Dugini dres',v1:'Kombi',v2:'Motor',v3:'Traktor',p1:'Smeđi pas',p2:'Crni pas',p3:'Bijeli pas',l1:'Metalik lak',l2:'Mat lak',u1:'Dvije pruge',u2:'Široka pruga',u3:'Bočna linija',m1:'Čipovan motor',m2:'Turbo motor',m3:'Trkaći motor',x1:'Nitro',z1:'Mali spojler',z2:'Sportski spojler',z3:'Trkaće krilo',n1:'Plavi neon',n2:'Crveni neon',n3:'Zeleni neon',n4:'Ljubičasti neon'},ime=i=>IME[i]||(i[0]=='a'?'Auto '+AUTA[i.slice(1)]?.n:i[0]=='f'?'Felge':i[0]=='s'?'Namještaj':'Farba za vozilo');
const uid=()=>{try{return localStorage.vitezId||''}catch{return''}};
// [izabrano, kupljeno, slovo oznake, ključ na serveru]
const TJ=[['u','ui','m','mt'],['x','xi','x','ni'],['s','si','z','sp'],['n','ni','n','ne']];
// sve što igrač ima, kao kratke oznake
const stvari=()=>{const n=N();return[...n.kup,...(n.auto?.ima||[]).map(m=>'a'+m),...(n.auto?.fi||[]).filter(f=>f>0).map(f=>'f'+f),...(n.auto?.li||[]).filter(f=>f>0).map(f=>'l'+f),...(n.auto?.pi||[]).filter(f=>f>0).map(f=>'u'+f),...TJ.flatMap(([,l,z])=>(n.auto?.[l]||[]).filter(f=>f>0).map(f=>z+f)),...(n.stan?.kup||[]).map(q=>'s'+q)]};
const izgled=()=>{const n=N(),s=n.stan||{},a=n.auto;return{pas:+n.pas||0,boja:n.boja??null,l:Array.isArray(s.l)?s.l:[],po:!!s.po,adr:Number.isInteger(s.adr)?s.adr:0,...(a?{m:a.m,b:a.b,f:a.f||0,t:a.t||'',lk:a.l||0,pr:a.p||0,pb:a.pb||0,...Object.fromEntries(TJ.map(([v,,,k])=>[k,a[v]||0]))}:{})}};
let R;try{R=JSON.parse(localStorage.vitezRed)}catch{}if(!R||R.u!==uid()||!Array.isArray(R.e))R={u:uid(),dev:hex(4),n:0,e:[],im:stvari()};
const pisi=()=>{try{localStorage.vitezRed=JSON.stringify(R)}catch{}},dog=(...x)=>{R.n=Math.max(R.n+1,Date.now());R.e.push([R.n,...x]);R.e=R.e.slice(-200);rev++;pisi()};
let rev=0,tiho=false,uT=null,zad=0,kad=Infinity,gran='';const uskoro=ms=>{kad=Math.min(kad,Date.now()+ms)};
function usvoji(s){const n=N(),a=JSON.stringify([n.auto,n.stan?.adr,n.stan?.l]);tiho=true;const p=(z,k)=>s.im.filter(x=>x[0]==z).map(x=>k?x.slice(1):+x.slice(1));
n.k=s.k;n.kup=s.im.filter(x=>'drvbp'.includes(x[0]));n.pas=s.pas;n.boja=s.boja;Object.assign(n.stan??={},{kup:p('s',1),l:s.l,po:s.po,adr:s.adr});n.auto=s.m==null?null:{ima:p('a'),m:s.m,b:s.b,f:s.f,fi:[0,...p('f')],t:s.t,l:s.lk||0,li:[0,...p('l')],p:s.pr||0,pi:[0,...p('u')],pb:s.pb||0,...Object.fromEntries(TJ.flatMap(([v,l,z,k])=>[[v,s[k]||0],[l,[0,...p(z)]]]))};n.srv=1;R.im=stvari();window.NOVAC.cuvaj();pisi();
const me=IG.me;let ob=false;for(const[i,z]of[[5,'d'],[6,'r']])if(me.a[i]>=5&&!n.kup.includes(z+me.a[i])){me.a[i]=0;ob=true}if(ob){IG.save();IG.dress(IG.P(),me.a);IG.send(1)}
if(a!==JSON.stringify([n.auto,n.stan.adr,n.stan.l])){const b=JSON.parse(a);if(JSON.stringify(b[0])!==JSON.stringify(n.auto))window.GARAZA.osvjezi();if(b[1]!==n.stan.adr)delete IG.dod.ad}tiho=false}
// obavijesti od vlasnika; samo promjenu je server već uračunao
function poruka([id,t,x]){const n=N();if(!Number.isInteger(id)||id<=(n.adm||0))return;n.adm=id;const T={k:()=>'Vlasnik igre je postavio tvoje stanje na '+km(x)+'.',d:()=>x>=0?'Dobio/la si '+km(x)+' od vlasnika igre.':'Vlasnik igre ti je skinuo '+km(-x)+'.',o:()=>'Otključano: '+ime(x)+'. '+('lumxzn'.includes(x[0])?'Vidi u garaži.':'Nađi u prodavnici.'),u:()=>'Vlasnik igre je zaključao: '+ime(x)+'.',ao:()=>'Dobio/la si auto: '+AUTA[x]?.n+'. Vidi ga u meniju, Garaža.',au:()=>'Vlasnik igre je zaključao auto: '+AUTA[x]?.n+'.'};
if(T[t])javi(T[t]());else if(t=='m'&&typeof x=='string')window.PROZOR.prozor('Poruka od vlasnika igre',window.PROZOR.tekst(x.slice(0,300)),window.PROZOR.dug('U redu',IG.closeAll,'main'))}
const paket=()=>{const n=N(),q=window.__na?.nal;return{a:'s_javi',u:uid(),n:IG.me.n,na:q?.ime||'',t:q?.t||'',ack:n.adm||0,dev:R.dev,e:R.e,sv:R.sv??-1,iz:izgled(),srv:n.srv?1:0,...(n.srv?{}:{uvoz:{k:n.k,im:stvari()}}),pon:IG.dod.pi||null,g:IG.uk({x:IG.P().x,z:IG.P().z})?.n||''}};
async function salji(){zad=Date.now();kad=Infinity;const r0=rev;try{const o=await window.SERVER.zahtjev(paket());if(!o.s)return;R.e=R.e.filter(x=>x[0]>o.es);pisi();const c=(o.c||[]).filter(q=>q[0]>(N().adm||0));
if(rev===r0&&!R.e.length){R.sv=o.sv;usvoji(o.s);for(const x of o.odb||[])javi(ime(x)+': kupovina nije prošla, nemaš dovoljno maraka.','#a3301bee');c.forEach(poruka);if(c.length){tiho=true;window.NOVAC.cuvaj();tiho=false;uskoro(500)}}else uskoro(400);
if(o.gran&&gran!==new Date().toDateString()){gran=new Date().toDateString();javi('Danas si zaradio/la najviše što se može ('+km(o.gran)+'). Sutra opet.','#b07a00ee')}}catch{uskoro(N().srv?8000:1500)}}
const sync=()=>uT||(uT=salji().finally(()=>uT=null)),spreman=()=>!document.hidden&&IG.$('hud').hidden===false&&IG.P();
window.STANJE={marke(v){if(!tiho&&v)dog('d',Math.round(v*100)/100),uskoro(4000)},dogadjaj(...x){if(!tiho)dog(...x),uskoro(1500)},pogledaj(){if(tiho)return;const s=stvari(),nove=s.filter(x=>!R.im.includes(x));for(const x of nove)dog('+',x);R.im=s;rev++;uskoro(nove.length?250:3000)},
async sync(){if(uT)await uT;await sync()},async kupi(o,g){await this.sync();await window.SERVER.zahtjev({a:'s_kupi',u:uid(),o,g});await this.sync()}};
setInterval(()=>{if(spreman()&&(Date.now()>=kad||Date.now()-zad>45000))sync()},250);addEventListener('pagehide',()=>{if(zad)window.SERVER.zahtjev(paket(),1)});
}
