// Jednom u minuti javi serveru nadimak, marke i auta za vlasnikov panel, i primijeni ono što je vlasnik promijenio. Samo u web verziji.
if(window.SERVER?.zahtjev){
const N=()=>window.NOVAC.N,km=v=>window.NOVAC.km(v),javi=(t,c='#7a3fa0ee')=>IG.log('',t,c);let radi=false,zad=0;
const IME={d5:'Kruna',d6:'Zimska kapa',d7:'Cilindar',d8:'Slušalice',r5:'Zlatni dres',r6:'Dugini dres',v1:'Kombi',v2:'Motor',v3:'Traktor',p1:'Smeđi pas',p2:'Crni pas',p3:'Bijeli pas'},ime=i=>IME[i]||'Farba za vozilo';
function primijeni([id,t,x]){const n=N();if(!Number.isInteger(id)||id<=(n.adm||0))return;n.adm=id;
if(t==='k'&&x>=0){n.k=Math.round(x*100)/100;javi('Vlasnik igre je postavio tvoje stanje na '+km(n.k)+'.')}
else if(t==='d'&&Number.isFinite(x)){n.k=Math.max(0,Math.round((n.k+x)*100)/100);javi(x>=0?'Dobio/la si '+km(x)+' od vlasnika igre.':'Vlasnik igre ti je skinuo '+km(-x)+'.')}
else if(t==='o'&&typeof x=='string'){if(!n.kup.includes(x))n.kup.push(x);javi('Otključano: '+ime(x)+'. Nađi u prodavnici.')}
else if(t==='u'&&typeof x=='string'){n.kup=n.kup.filter(q=>q!==x);if(x[0]=='p'&&n.pas==x[1])n.pas=0;if(x[0]=='b'&&n.boja===+x.slice(1))n.boja=null;const i=x[0]=='d'?5:x[0]=='r'?6:0;if(i&&IG.me.a[i]==x[1]){IG.me.a[i]=0;IG.save();IG.dress(IG.P(),IG.me.a);IG.send(1)}javi('Vlasnik igre je zaključao: '+ime(x)+'.')}
else if(t==='ao'){window.GARAZA.otkljucaj(x);if(AUTA[x])javi('Dobio/la si auto: '+AUTA[x].n+'. Vidi ga u meniju, Moje auto.')}
else if(t==='au'){window.GARAZA.oduzmi(x);if(AUTA[x])javi('Vlasnik igre je zaključao auto: '+AUTA[x].n+'.')}
else if(t==='fo'||t==='fu')window.GARAZA.felge(x,t==='fo');
else if(t==='m'&&typeof x=='string')window.PROZOR.prozor('Poruka od vlasnika igre',window.PROZOR.tekst(x.slice(0,300)),window.PROZOR.dug('U redu',IG.closeAll,'main'));
window.NOVAC.cuvaj()}
const paket=()=>{let u='';try{u=localStorage.vitezId||''}catch{}const n=N(),q=window.__na?.nal;return{a:'s_javi',u,n:IG.me.n,na:q?.ime||'',t:q?.t||'',ack:n.adm||0,d:{k:n.k,kup:n.kup,auto:n.auto||null,g:IG.uk({x:IG.P().x,z:IG.P().z})?.n||''}}};
async function posalji(){if(radi||document.hidden||IG.$('hud').hidden||!IG.P())return;radi=true;zad=Date.now();try{const o=await window.SERVER.zahtjev(paket());if(Array.isArray(o.c)&&o.c.length){o.c.forEach(primijeni);zad=0;await window.SERVER.zahtjev(paket());zad=Date.now();window.__na?.cuvaj()}}catch{}radi=false}
setInterval(()=>{if(Date.now()-zad>45000)posalji()},2500);addEventListener('pagehide',()=>{if(zad)window.SERVER.zahtjev(paket(),1)});
window.__sj={posalji:()=>{zad=0;return posalji()}};
}
