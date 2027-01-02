// Igre za više ljudi: Čovječe, ne ljuti se i pikado za više igrača (turnir ili svi zajedno).
// Kako radi mreža: svaki učesnik u presence polju "i" drži {g: partija, q: broj poteza, a: potez ili h: strelice}.
// Domaćin (prvi prisutan na listi) uz to objavljuje i cijelo stanje "s". Ako ode, stanje preuzima sljedeći.
{
const {$,esc,num,peers,moj,uk,G2}=IG,BOJE=['#c8412b','#1d5fae','#2f7d4f','#d99a0b'],BIME=['Crveni','Plavi','Zeleni','Žuti'],OUT='!';
const IME={c:'Čovječe, ne ljuti se',t:'Pikado za više igrača'},MAX={c:4,t:8};
const css=document.createElement('style');css.textContent=`
#p-igra{width:min(600px,calc(100% - 16px))}#p-igra .ig{display:grid;gap:8px}#ig-pl{display:flex;flex-wrap:wrap;gap:6px}#ig-pl span{flex:1 1 44%;background:var(--soft);border-radius:8px;padding:5px 9px;border-left:8px solid var(--c,#8a9099);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ig-pl span.on{background:var(--ink);color:#fff}
#ig-b{display:block;margin:0 auto;width:min(100%,calc(100dvh - 330px));min-width:240px;aspect-ratio:1;touch-action:manipulation}#ig-m{margin:0;min-height:1.4em}#ig-d{display:grid;gap:7px}#ig-d .rw{display:flex;gap:7px;flex-wrap:wrap}#ig-d .rw button{flex:1 1 90px}#ig-d button[aria-pressed=true]{background:var(--plate);color:#fff}#ig-d button:disabled{opacity:.45}#ig-d ol{margin:0;padding-left:22px}
#kocka{height:56px;font-size:19px;display:flex;align-items:center;justify-content:center;gap:12px}#kocka i{font-style:normal;width:40px;height:40px;border-radius:9px;background:#fff;color:#152238;font:700 28px/40px "Barlow Condensed",sans-serif;text-align:center}
.igram #mini,.igram #top,.igram #joy,.igram #talk,.igram #kmh,.igram #street,.igram #seen,.igram #acts>:not(#b-mic){display:none!important}.igram #acts{display:block!important;top:calc(8px + var(--t));bottom:auto;right:calc(10px + var(--r));z-index:5}.igram #acts #b-mic{width:52px;height:52px}#p-igra h2{font-size:25px}
#ds.puno{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}#ds.puno div{padding:3px 7px;font-size:13px}#ds.puno b{font-size:23px}
@media(orientation:landscape) and (max-height:560px){#p-igra{width:min(600px,calc(100% - 144px))}#p-igra .ig.plo{grid-template-columns:auto 1fr;align-items:start}#ig-b{width:min(calc(100dvh - 124px),44vw);min-width:0;grid-row:1/9}}`;document.head.append(css);
const pn=document.createElement('div');pn.id='p-igra';pn.className='panel';pn.hidden=true;pn.innerHTML='<header><h2 id="ig-n"></h2><button class="sec" id="ig-x">Izađi</button></header><div class="ig"><canvas id="ig-b" width="880" height="880" aria-label="Ploča"></canvas><div id="ig-pl"></div><p id="ig-m" aria-live="polite"></p><div id="ig-d"></div></div>';$('hud').append(pn);

let st=null,g='',mv={},soba=-1,zadnje='',cekam=0,tP=0,kP='',nema={},vidj=0,tH=0,nH=0,poruka='',disp=[],kot=0,kotP=-1,ui='',mojId='-',javljeno=new Set;
const sad=()=>performance.now()/1000,ja=()=>st.P.findIndex(p=>p[0]===moj()),bot=i=>st.P[i][0]==='',van=i=>st.P[i][0]===OUT,ime=i=>st.P[i]?.[1]??'?';
const tu=i=>{const id=st.P[i][0];if(id===moj())return true;const o=peers.get(id);return !!o&&uk(o)===uk(IG.P())&&o.i?.g===g};
const domacin=()=>{for(let i=0;i<st.P.length;i++)if(!bot(i)&&!van(i)&&tu(i))return st.P[i][0]===moj();return true};
// --- provjera onoga što stigne od drugih
const ce=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,niz=(L,m,a,b)=>Array.isArray(L)&&L.length<=m&&L.every(v=>ce(v,a,b));
const strel=h=>Array.isArray(h)?h.slice(0,3).map(q=>[num(q?.[0],-400,400),num(q?.[1],-400,400)]).filter(q=>q[0]!=null&&q[1]!=null):[];
function cist(s){if(!s||typeof s!='object'||!IME[s.t]||!ce(s.v,0,1e7)||!ce(s.p,0,1e7)||!ce(s.f,0,2)||!Array.isArray(s.P)||!s.P.length||s.P.length>MAX[s.t])return null;
const n=s.P.length,o={t:s.t,v:s.v,p:s.p,f:s.f,P:s.P.map(p=>[String(p?.[0]??'').slice(0,80),String(p?.[1]??'Gost').slice(0,20)]),w:ce(s.w,-1,n-1)?s.w:-1};
if(s.t=='c'){if(s.f){if(!niz(s.b,16,-1,43)||s.b.length!=n*4||!ce(s.r,0,n-1)||!ce(s.k,0,6)||!ce(s.n,0,3))return null;Object.assign(o,{b:s.b.slice(),r:s.r,k:s.k,n:s.n})}}
else{o.m=s.m=='z'?'z':'k';o.o=[101,301,501].includes(s.o)?s.o:101;if(s.f){if(!niz(s.S,8,0,501)||s.S.length!=n||!niz(s.A,8,0,n-1)||!s.A.length||!ce(s.c,0,s.A.length-1)||!niz(s.Z,8,0,n-1)||!niz(s.D,8,0,n-1)||!Array.isArray(s.H)||s.H.length>8||!s.H.every(h=>niz(h,3,0,n-1)&&h.length==3))return null;Object.assign(o,{S:s.S.slice(),A:s.A.slice(),c:s.c,Z:s.Z.slice(),D:s.D.slice(),H:s.H.map(h=>h.slice()),h:strel(s.h),l:typeof s.l=='string'?s.l.slice(0,120):''})}}
return o}
function objavi(){const d=st?{g,n:IG.me.n,...mv,...(domacin()&&ja()>=0?{s:st}:{})}:null,k=JSON.stringify(d);if(k===zadnje)return;zadnje=k;IG.room()?.presence({i:d}).catch(()=>{})}
const nova=()=>{st.v++};
// --- ulaz i izlaz
function ukljuci(){soba=IG.soba();document.body.classList.add('igram');IG.closeAll();IGRE.on=true;ui='';disp=[];kP='';nema={};poruka='';vidj=0}
function otvori(t){if(st)return;g=Math.random().toString(36).slice(2,10);mojId=moj();st={t,v:1,p:0,f:0,P:[[mojId,IG.me.n]],w:-1,...(t=='t'?{m:'k',o:101}:{})};mv={};ukljuci();if(t=='c')sjedi();crtaj();objavi()}
function pridruzi(id){const o=peers.get(id),s=cist(o?.i?.s);if(st||!s||s.f||s.P.length>=MAX[s.t]){IG.log('','Ova partija više ne prima igrače.');return}g=o.i.g;st=s;mojId=moj();mv={};cekam=sad();ukljuci();if(s.t=='c')sjedi();crtaj();objavi()}
function sjedi(){const s=IG.SB(),P=IG.P(),q=s?.sjed.slice(6,9).find(q=>![...peers.values()].some(p=>Math.hypot(p.x-s.ox-q.x,p.z-q.z)<.4));if(q&&!P.sit){P.sit={x:s.ox+q.x,z:q.z,r:q.r};IG.send(1)}}
function izadji(t){if(!st)return;if(G2.on&&G2.m=='t')zatvoriTablu();st=null;mv={};IGRE.on=false;document.body.classList.remove('igram');pn.hidden=true;IG.closeAll();zadnje='';IG.room()?.presence({i:null}).catch(()=>{});if(t)IG.log('',t)}
$('ig-x').onclick=()=>izadji();
// --- Čovječe: pravila. Položaj figure: -1 kućica, 0–39 staza (od svog polja), 40–43 cilj
const sj=i=>st.P.length==2?i*2:i,rot=([x,y],n)=>{while(n--)[x,y]=[10-y,x];return[x,y]},BAZA=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0]],polje=k=>rot(BAZA[k%10],k/10|0);
const mjesto=(i,f,p)=>{const s=sj(i);return p<0?rot([[0,0],[1,0],[0,1],[1,1]][f],s):p<40?polje((s*10+p)%40):rot([p-39,5],s)};
function smije(i,k,b=st.b){const M=b.slice(i*4,i*4+4),L=[];for(let f=0;f<4;f++){const p=M[f],t=p<0?0:p+k;if(p<0&&k!=6||t>43||M.includes(t))continue;if(t>40&&M.some(q=>q>=40&&q>p&&q<t))continue;L.push(f)}return L}
const triput=i=>st.b.slice(i*4,i*4+4).every(p=>p<0||p>39)&&[1,2,3,4,5].every(k=>!smije(i,k).length);
function red(i){st.r=i;st.k=0;st.n=triput(i)?3:1}
const pojede=(i,t)=>{if(t>39)return[];const a=(sj(i)*10+t)%40,L=[];st.b.forEach((p,j)=>{const q=j>>2;if(q!=i&&p>=0&&p<40&&(sj(q)*10+p)%40==a)L.push(j)});return L};
function botBira(i,L){const o=f=>{const p=st.b[i*4+f],t=p<0?0:p+st.k;return(pojede(i,t).length?200:0)+(t>39?120:0)+(p<0?90:0)+(p==0?40:0)+t};return L.slice().sort((a,b)=>o(b)-o(a))[0]}
function potez(i,f){const j=i*4+f,t=st.b[j]<0?0:st.b[j]+st.k;for(const q of pojede(i,t))st.b[q]=-1;st.b[j]=t;st.p++;if(st.b.slice(i*4,i*4+4).every(p=>p>39)){st.f=2;st.w=i;return}red(st.k==6?i:(i+1)%st.P.length)}
function vodiC(T){const i=st.r,b=bot(i),z=b?null:zahtjev(i);
if(!st.k){if(b?T>.9:z==='b'||T>45){st.k=1+Math.floor(Math.random()*6);st.p++;nova()}return}
const L=smije(i,st.k);if(!L.length){if(T>1.5){st.p++;if(st.k==6)red(i);else if(st.n>1){st.n--;st.k=0}else red((i+1)%st.P.length);nova()}return}
if(L.includes(z)){potez(i,z);nova()}else if(L.length==1?T>1.3:b?T>1.4:T>45){potez(i,botBira(i,L));nova()}}
const zahtjev=i=>{const m=st.P[i][0]===moj()?mv:peers.get(st.P[i][0])?.i;return m&&m.q===st.p?m.a:undefined};
// --- pikado: turnir na ispadanje (k) ili svi zajedno (z)
const mijesaj=L=>{for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
const strelice=()=>{const i=st.A[st.c];if(bot(i))return st.h;if(st.P[i][0]===moj())return mv.q===st.p?mv.h||[]:[];const o=peers.get(st.P[i][0])?.i;return o?.q===st.p?strel(o.h):[]};
function racun(i,H){let s=st.S[i],n=0,u=0;for(const h of H){const v=IG.bod(...h)[0];n++;u+=v;if(s-v<0)return{s:st.S[i],kraj:true,preko:true,u,n};s-=v;if(!s)return{s,kraj:true,u,n}}return{s,kraj:n>2,u,n}}
function sljedeciMec(){for(;;){if(st.Z.length>1){const a=st.Z.shift(),b=st.Z.shift(),A=[a,b];if(van(a)||van(b)||bot(a)&&bot(b)){const w=van(a)?b:van(b)?a:A[Math.random()*2|0];st.H.push([a,b,w]);st.D.push(w);continue}st.A=A;st.c=0;A.forEach(i=>st.S[i]=st.o);return}
if(st.Z.length)st.D.push(st.Z.shift());if(st.D.length==1){st.f=2;st.w=st.D[0];return}st.Z=st.D;st.D=[]}}
function pobjeda(w){if(st.m=='z'){st.f=2;st.w=w;return}st.H.push([...st.A,w]);st.D.push(w);st.l=ime(w)+' prolazi dalje.';sljedeciMec()}
function krajReda(H){const i=st.A[st.c],r=racun(i,H);st.p++;st.h=[];st.S[i]=r.s;if(r.kraj&&!r.s){pobjeda(i);return}st.l=ime(i)+': '+(r.preko?'previše, ostaje '+r.s:r.u+', ostaje '+r.s)+'.';dalje()}
function dalje(){for(let k=0;k<st.A.length;k++){st.c=(st.c+1)%st.A.length;if(!van(st.A[st.c]))return}}
function vodiT(T){const z=st.A.filter(i=>!van(i));if(z.length<2){st.p++;st.h=[];if(z.length)pobjeda(z[0]);else{st.D.push(st.A[0]);sljedeciMec()}nova();return}if(van(st.A[st.c])){st.p++;st.h=[];dalje();nova();return}
const i=st.A[st.c],H=strelice(),r=racun(i,H);if(H.length!==nH){nH=H.length;tH=sad()}const t=sad()-Math.max(tH,tP);
if(r.kraj){if(t>2){krajReda(H.slice(0,r.n));nova()}}else if(bot(i)){if(t>(H.length?1.2:1.8)){const[x,y]=IG.cilj(r.s);st.h=[...H,[Math.round(x+IG.gauss()*21),Math.round(y+IG.gauss()*21)]];nova()}}else if(t>50){krajReda(H);nova()}}
function pocni(){const n=st.P.length;st.f=1;st.p++;st.w=-1;if(st.t=='c'){st.b=Array(n*4).fill(-1);red(Math.random()*n|0)}else{const L=mijesaj([...Array(n).keys()]);Object.assign(st,{S:Array(n).fill(st.o),A:[0],c:0,Z:[],D:[],H:[],h:[],l:''});if(st.m=='z')st.A=L;else{st.Z=L;sljedeciMec()}}nova()}
// --- otkucaj: radi i kad se slika ne crta
function otkucaj(){najavi();if(!st)return;if(IG.soba()!==soba){izadji('Izašao/la si iz partije.');return}
if(moj()!==mojId){st.P.forEach(p=>{if(p[0]===mojId)p[0]=moj()});mojId=moj()}
for(const o of peers.values())if(o.i?.g===g&&o.i.s?.v>st.v&&uk(o)===uk(IG.P())){const s=cist(o.i.s);if(s)st=s}
if(ja()<0){if(st.f||sad()-cekam>9){izadji(st.f?'Partija je već počela.':'Nema mjesta ili domaćin ne odgovara.');return}crtaj();objavi();return}
const k=st.p+'|'+st.f;if(k!==kP){kP=k;tP=sad();if(st.f==2&&st.w===ja()&&st.P.some(p=>p[0]&&p[0]!==OUT&&p[0]!==moj()))window.DOG?.('pobjeda',st.t=='c'?'covjece':'pikado');if(st.f==2)window.DOG?.('odigrano',st.t);nH=-1;vidj=0;mv=st.f==1?{q:st.p}:{};if(G2.on&&G2.m=='t'){G2.let=null;IG.pocisti()}}
if(domacin()){for(let i=st.P.length-1;i>=0;i--){if(bot(i)||van(i)||tu(i)){delete nema[st.P[i][0]];continue}nema[st.P[i][0]]??=sad();if(sad()-nema[st.P[i][0]]<3)continue;if(!st.f)st.P.splice(i,1);else st.P[i]=st.t=='c'?['',ime(i).slice(0,16)]:[OUT,ime(i)];nova()}
if(!st.f)for(const[id,o]of peers)if(o.i?.g===g&&uk(o)===uk(IG.P())&&st.P.length<MAX[st.t]&&!st.P.some(p=>p[0]===id)){st.P.push([id,o.name]);nova()}
if(st.f==1)(st.t=='c'?vodiC:vodiT)(sad()-tP)}
crtaj();objavi()}
setInterval(()=>{try{otkucaj()}catch(e){console.error(e)}},120);
function najavi(){if(st||!IG.P()||IG.soba()<0)return;for(const o of peers.values()){const s=o.i?.s;if(s&&s.f===0&&IME[s.t]&&uk(o)===uk(IG.P())&&!javljeno.has(o.i.g)){javljeno.add(o.i.g);IG.log('',o.name+' skuplja igrače: '+IME[s.t]+'.','#2f7d4fee')}}}
// --- prikaz
const dg=(t,f,c='sec',o={})=>{const b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;b.onclick=f;if(o.p!=null)b.setAttribute('aria-pressed',o.p);b.disabled=!!o.d;return b},rw=(...L)=>{const d=document.createElement('div');d.className='rw';d.append(...L);return d};
function crtaj(){if(st.t=='t'&&st.f==1&&ja()>=0){tabla();return}if(G2.on&&G2.m=='t'){if(st.f==2&&sad()-tP<1.2)return;zatvoriTablu()}
pn.hidden=false;const ploca=st.t=='c'&&st.f>0;$('ig-b').hidden=!ploca;pn.querySelector('.ig').classList.toggle('plo',ploca);const d=domacin(),k=[st.v,st.p,st.f,d,mv.a,mv.q].join();if(k!==ui){ui=k;
$('ig-n').textContent=IME[st.t];$('ig-pl').innerHTML=st.P.map((p,i)=>`<span class="${st.f==1&&st.r===i?'on':''}" style="--c:${st.t=='c'?BOJE[st.f?sj(i):i]:'#14498f'}">${esc(p[1])}${p[0]===moj()?' (ti)':p[0]===''&&!/^Računa(r|lo)/.test(p[1])?' (računalo)':''}${ploca?' '+st.b.slice(i*4,i*4+4).filter(q=>q>39).length+'/4':''}</span>`).join('');
const D=$('ig-d'),L=[];if(!st.f){$('ig-m').textContent=ja()<0?'Prijavljujem te…':st.P.length+' od '+MAX[st.t]+' mjesta. Drugi se prijavljuju dugmetom kad su u istom lokalu.';
if(d){if(st.t=='t'){L.push(rw(...[['k','Turnir na ispadanje'],['z','Svi zajedno']].map(([m,t])=>dg(t,()=>{st.m=m;nova();crtaj()},'sec',{p:st.m==m}))),rw(...[101,301,501].map(o=>dg('Od '+o,()=>{st.o=o;nova();crtaj()},'sec',{p:st.o==o}))))}
const nb=st.P.filter(p=>p[0]==='').length;L.push(rw(dg('Dodaj računalo',()=>{let q=1;while(st.P.some(p=>p[1]=='Računalo '+q))q++;st.P.push(['','Računalo '+q]);nova();crtaj()},'sec',{d:st.P.length>=MAX[st.t]}),dg('Ukloni računalo',()=>{st.P.splice(st.P.findLastIndex(p=>p[0]===''),1);nova();crtaj()},'sec',{d:!nb})),dg(st.P.length<2?'Trebaju bar dva igrača':'Počni',()=>{pocni();otkucaj()},'main',{d:st.P.length<2}))}else{const p=document.createElement('p');p.textContent=(st.t=='t'?(st.m=='k'?'Turnir na ispadanje, od ':'Svi zajedno, od ')+st.o+'. ':'')+'Čekamo da domaćin počne.';L.push(p)}}
else if(st.f==2){$('ig-m').textContent='Pobjednik: '+ime(st.w)+'!';if(st.t=='t'){const o=document.createElement('ol');const R=st.m=='k'?st.H.map(h=>`${ime(h[0])} – ${ime(h[1])}: prolazi ${ime(h[2])}`):st.A.slice().sort((a,b)=>st.S[a]-st.S[b]).map(i=>ime(i)+': ostalo '+st.S[i]);o.append(...R.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));L.push(o)}
L.push(d?dg('Igraj opet',()=>{const P=st.P.filter(p=>p[0]!==OUT);st={t:st.t,v:st.v+1,p:st.p+1,f:0,P,w:-1,...(st.t=='t'?{m:st.m,o:st.o}:{})};otkucaj()},'main'):dg('Čekamo domaćina',()=>{},'sec',{d:true}))}
else{const b=dg('',()=>baciK(),'main');b.id='kocka';b.innerHTML='<i></i><span></span>';L.push(b)}
D.replaceChildren(...L)}
if(ploca){if(st.f==1){const m=st.r===ja(),ceka=mv.a!=null&&mv.q===st.p;$('kocka').disabled=!m||!!st.k||ceka;if(st.k&&kotP!==st.p){kotP=st.p;kot=sad()+.6}const v=kot>sad();$('kocka').firstChild.textContent=v?1+Math.random()*6|0:st.k||'–';$('kocka').lastChild.textContent=m?(st.k?'Tvoj potez':'Baci kocku'):'Na redu: '+ime(st.r);
const L=st.k&&!v?smije(st.r,st.k):null;$('ig-m').textContent=v?'Kocka se kotrlja…':L?(L.length?m?(L.length>1?'Dodirni figuru koju pomjeraš.':'Samo jedna figura može.'):ime(st.r)+' bira figuru.':(m?'Nemaš potez':ime(st.r)+' nema potez')+(st.n>1&&st.k!=6?(m?', bacaš ponovo.':', baca ponovo.'):'.')):m?(st.n>1?'Imaš još '+st.n+' bacanja da dobiješ šesticu.':'Ti si na redu.'):'Čekamo bacanje.'}}}
const baciK=()=>{if(st?.t=='c'&&st.f==1&&st.r===ja()&&!st.k&&mv.a==null){mv={q:st.p,a:'b'};otkucaj()}};
function bira(f){if(st?.t=='c'&&st.f==1&&st.r===ja()&&st.k&&kot<sad()&&smije(st.r,st.k).includes(f)){mv={q:st.p,a:f};otkucaj()}}
$('ig-b').onclick=e=>{if(!st?.b)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*11-.5,y=(e.clientY-r.top)/r.height*11-.5,i=ja();if(i<0||!st.k)return;let b=null,d=1.1;for(const f of smije(i,st.k)){const[a,c]=mjesto(i,f,st.b[i*4+f]),q=Math.hypot(a-x,c-y);if(q<d){d=q;b=f}}if(b!=null)bira(b)};
function ploca2(c,S,figure){const q=S/11,krug=(x,y,r,f,s='#152238',w=.05)=>{c.beginPath();c.arc((x+.5)*q,(y+.5)*q,r*q,0,7);c.fillStyle=f;c.fill();c.lineWidth=w*q;c.strokeStyle=s;c.stroke()};c.fillStyle='#f6e7b8';c.fillRect(0,0,S,S);c.strokeStyle='#152238';c.lineWidth=q*.06;c.beginPath();for(let k=0;k<=40;k++){const[x,y]=polje(k%40);c.lineTo((x+.5)*q,(y+.5)*q)}c.stroke();
for(let k=0;k<40;k++){const[x,y]=polje(k);krug(x,y,.41,k%10?'#fff':BOJE[k/10])}for(let s=0;s<4;s++)for(let f=0;f<4;f++){const[x,y]=rot([f+1,5],s),[a,b]=rot([[0,0],[1,0],[0,1],[1,1]][f],s);krug(x,y,.36,BOJE[s]+'66',BOJE[s],.09);krug(a,b,.41,BOJE[s]+'66',BOJE[s],.09)}figure?.(krug,q)}
const teks=(()=>{const c=document.createElement('canvas');c.width=c.height=256;ploca2(c.getContext('2d'),256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t});
let zt=0;function slika(ms){requestAnimationFrame(slika);const dt=Math.min(.1,(ms-zt)/1000);zt=ms;if(!st?.b||pn.hidden||$('ig-b').hidden)return;if(disp.length!=st.b.length)disp=st.b.slice();
let ide=false;st.b.forEach((t,j)=>{if(t>disp[j]&&disp[j]>=0){disp[j]=Math.min(t,disp[j]+dt*7);ide=true}else if(t>=0&&disp[j]<0)disp[j]=0});if(!ide)st.b.forEach((t,j)=>{if(t<disp[j])disp[j]=t});
const L=st.f==1&&st.r===ja()&&st.k&&kot<sad()&&mv.a==null?smije(st.r,st.k):[];ploca2($('ig-b').getContext('2d'),880,krug=>disp.forEach((p,j)=>{const i=j>>2,f=j&3,a=mjesto(i,f,Math.floor(p)),b=p<0||p%1==0?a:mjesto(i,f,Math.ceil(p)),u=p<0?0:p%1,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*.25;if(i===st.r&&L.includes(f))krug(x,y,.42+.05*Math.sin(ms/160),'#ffd23e');krug(x,y,.35,'#152238');krug(x,y,.29,BOJE[sj(i)],'#fff',.07);krug(x,y,.11,'#ffffffaa','#fff0')}))}
requestAnimationFrame(slika);
// --- pikado tabla
const faza=()=>{if(st.m=='z')return'Svi zajedno';const n=st.Z.length+st.D.length+st.A.length;return n<=2?'Finale':n<=4?'Polufinale':'Četvrtfinale'};
function zatvoriTablu(){G2.m='v';IG.dartKraj();document.body.classList.toggle('igram',!!st);ui='';$('ds').classList.remove('puno')}
function tabla(){pn.hidden=true;if(!G2.on){IG.pikado('t');Object.assign(G2,{red:false,pogodak(x,y){if(!st||mv.q!==st.p)return;mv={q:st.p,h:[...(mv.h||[]),[Math.round(x),Math.round(y)]]};vidj=mv.h.length;otkucaj()},ui:tablaUI,izlaz(){izadji()}})}
const i=st.A[st.c],H=strelice(),r=racun(i,H),m=st.P[i][0]===moj();if(!m&&H.length>vidj&&!G2.let){const h=H[vidj++];IG.baci(h[0],h[1],()=>{},'#6fb0ff')}
G2.red=m&&!r.kraj;const P=IG.P(),x=IG.SB().ox+IG.PLOCA.x+(m?0:-1.6+ja()*.4),z=m?-1.93:-1.1+(ja()%2)*.4;if(P.x!==x||P.z!==z){P.x=x;P.z=z;IG.send(1)}
const zad=H.length&&vidj>=H.length&&!G2.let?IG.bod(...H[H.length-1])[1]+'. ':'',ost=r.preko?'Previše, vraća se na '+st.S[i]+'.':!r.s?'Gotovo!':'Ostaje '+r.s+'.';poruka=faza()+'. '+(H.length?(m?'':ime(i)+': ')+zad+(G2.let?'':ost):(st.l?st.l+' ':'')+(m?'Ti bacaš.':'Baca '+ime(i)+'.'));tablaUI()}
function tablaUI(){if(!st?.A||ja()<0)return;const i=st.A[st.c],r=racun(i,strelice().slice(0,vidj)),k=[poruka,st.v,r.s,G2.red,!!G2.let].join();if(k===G2.uk2)return;G2.uk2=k;$('ds').classList.toggle('puno',st.A.length>3);$('ds').innerHTML=st.A.map(q=>`<div class="${q===i?'on':''}">${esc(ime(q))}<b>${van(q)?'–':q===i?r.s:st.S[q]}</b></div>`).join('');$('dh').textContent=poruka;$('dt').disabled=!G2.red||!!G2.let;$('dt').textContent=G2.red?'Drži pa pusti':st.P[i][0]===moj()?'Računam':'Na redu je '+ime(i)}
// --- veza s ostatkom igre
window.IGRE={on:false,otvori,teks,ponude(L,a){for(const[id,o]of peers){const s=o.i?.s;if(s&&s.f===0&&IME[s.t]&&Array.isArray(s.P)&&s.P.length<MAX[s.t]&&uk(o)&&uk(o)===uk(IG.P()))L.push([-1,'Pridruži se: '+(s.t=='c'?'Čovječe':'pikado')+' ('+o.name+')',()=>pridruzi(id)])}const S=IG.SB();if(S&&!S.vani&&!S.stan&&!S.ustanova){const d=Math.hypot(IG.P().x-S.ox+.5,IG.P().z);if(d<1.4)L.push([d/1.4-1,'Igraj Čovječe, ne ljuti se',()=>otvori('c')])}},
tipka(e){if(!st)return false;if(st.t=='t'&&st.f==1)return false;if(e.code=='Escape')izadji();else if(e.code=='Space'){if(e.target.tagName!='BUTTON'){e.preventDefault();baciK()}}else if(/^Digit[1-4]$/.test(e.code))bira(+e.code[5]-1);return true},stanje:()=>st,bira,baciK};
}
