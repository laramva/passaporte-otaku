'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const V=(document.currentScript.src.split('?')[1]||'');
// clima: rótulo, marcas, som desenhado no mangá, cor, classe, o que o som quer dizer
const CL={'':['Tanto faz','','おまかせ','#fff','l','omakase, escolhe por mim'],rir:['Quero rir','hum','ワハハ','#ffd92e','','wahaha, gargalhada'],emo:['Quero me emocionar','mel rom','うるうる','#a9dcf7','','uru uru, olho marejado'],adr:['Quero adrenalina','act','ドドド','#f0716a','','dododo, estrondo'],aco:['Quero aconchego','aco','ぽかぽか','#f6c79a','','poka poka, quentinho'],pirar:['Quero pirar','sur','ぐるぐる','#c9b6ee','l','guru guru, cabeça girando']};
const TP={filme:'Só uma noite',curta:'Uma semana',longa:'Quero me apegar'};
const PEGA={est:'o visual',fut:'a tecnologia',mel:'a melancolia',aco:'o aconchego',sur:'a esquisitice',act:'a ação',hum:'o humor',mis:'o mistério',ave:'a aventura',rom:'o romance',fan:'a fantasia',jaz:'a música',esp:'a competição'};
const FAMOSOS=['naruto','demon','death','chihiro','jjk','nome','akira','bebop','spy','chainsaw','voz','fma'];
const ST={quero:'Quero ver',vendo:'Estou vendo',visto:'Já vi',larguei:'Larguei'};
const TOTAL=100,LIVRE=3;
const monta=a=>({id:a[0],n:a[1],ano:a[2],t:a[3],q:a[4],tg:vecR(a[5]),al:a[6]?a[6].split(' '):[],m:a[7],s:a[8],te:a[9],p:a[10],dir:DIR[a[0]]||'',dificil:DIFICIL.includes(a[0])});
let A=DADOS.map(monta),by={},TR=[],pago=false;const indexa=()=>by=Object.fromEntries(A.map(a=>[a.id,a]));indexa();
const dur=a=>a.t=='f'?`Filme, ${a.q} min`:`Série, ${a.q} episódios`;
// mesma cena, enquadramentos diferentes, para dois animes vizinhos não parecerem iguais
const foto=a=>{let h=0;for(const c of a.id)h=(h*31+c.charCodeAt(0))>>>0;const z=[1,1.25,1.5][h%3],x=[20,50,80][(h>>3)%3],y=[25,50,70][(h>>5)%3];return{z,x,y,f:(h>>7)%2}};
const img=(a,ansioso)=>{const f=foto(a);return`<img class="art" src="arte/${a.m}.jpg" alt="" ${ansioso?'':'loading="lazy"'} style="object-position:${f.x}% ${f.y}%;transform-origin:${f.f?50:f.x}% ${f.y}%;transform:scale(${f.z*(f.f?-1:1)},${f.z})">`};
// --- estado, só neste aparelho ---
const K='passaporte-otaku',KC='passaporte-otaku-chave',KCOD='passaporte-otaku-codigo';
const novo=()=>({p:{gosta:[],evitar:[],clima:'',tempo:'',foco:{},semente:1+Math.floor(Math.random()*1e9),mostrou:{},adiou:{},up:0},d:{}});
const tem=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k);
const idOk=k=>/^[a-z0-9]{2,20}$/.test(k),dia=v=>Number.isInteger(v)&&v>0&&v<1e5;
function limpa(o){const r=novo(),p=o?.p||{},agora=Date.now(),up=v=>Math.max(0,Math.min(+v||0,agora));
r.p={gosta:(Array.isArray(p.gosta)?p.gosta:[]).filter(x=>tem(S,x)),evitar:(Array.isArray(p.evitar)?p.evitar:[]).filter(x=>tem(AL,x)),clima:tem(CL,p.clima)?p.clima:'',tempo:tem(TP,p.tempo)?p.tempo:'',foco:{},semente:Number.isInteger(p.semente)&&p.semente>0?p.semente:r.p.semente,mostrou:{},adiou:{},up:up(p.up)};
for(const[k,v]of Object.entries(p.foco||{}))if(tem(S,k)&&tem(PEGA,v)&&S[k][1].includes(v))r.p.foco[k]=v;
for(const[k,v]of Object.entries(p.adiou||{}))if(idOk(k)&&dia(v))r.p.adiou[k]=v;
for(const[k,v]of Object.entries(p.mostrou||{}))if(idOk(k)&&Array.isArray(v)&&v.length==5&&dia(v[0])&&dia(v[1])&&v.slice(2).every(x=>x===null||dia(x)))r.p.mostrou[k]=v;
for(const[k,e]of Object.entries(o?.d||{}).slice(0,400))if(idOk(k)&&e&&typeof e=='object')r.d[k]={st:tem(ST,e.st)?e.st:'',nota:Math.max(0,Math.min(5,Math.round(+e.nota||0))),pers:String(e.pers??'').slice(0,40),txt:String(e.txt??'').slice(0,280),up:up(e.up)};return r}
let E=novo();try{E=limpa(JSON.parse(localStorage.getItem(K)))}catch{}
let tAv;const avisa=t=>{$('av').textContent=t;clearTimeout(tAv);tAv=setTimeout(()=>$('av').textContent='',3500)};
const local=()=>{try{localStorage.setItem(K,JSON.stringify(E));return true}catch{avisa('Não consegui salvar neste aparelho. O navegador está bloqueando.');return false}};
const salvaP=()=>{E.p.up=Date.now();local()};
const marca=(id,o)=>{E.d[id]={...(E.d[id]||{}),...o,up:Date.now()};local()};
const st=id=>E.d[id]?.st||'',feito=id=>['vendo','visto','larguei'].includes(st(id));
const vazio=()=>!E.p.gosta.length&&!Object.values(E.d).some(x=>x.st);
// --- levar para outro aparelho ---
const b64=u=>btoa(Array.from(u,c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const de64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const base=()=>location.href.split('#')[0].split('?')[0];
const link=()=>base()+'#levar='+b64(new TextEncoder().encode(JSON.stringify(E)));
function junta(o){if(!vazio()&&!confirm('Quer juntar esses gostos e esse diário com o que já está neste aparelho?'))return;if(o.p.up>=(E.p.up||0))E.p=o.p;for(const k in o.d)if(o.d[k].up>=(E.d[k]?.up||0))E.d[k]=o.d[k];local();avisa('Pronto, seus gostos e seu diário estão aqui.')}
function recebe(){let o;try{o=limpa(JSON.parse(new TextDecoder().decode(de64(location.hash.slice(7)))))}catch{}history.replaceState(null,'','#hoje');if(!o)return alert('Este link veio cortado. Volta no outro aparelho e copia de novo, por favor.');junta(o)}
function salvaCopia(){const u=URL.createObjectURL(new Blob([JSON.stringify({passaporte:1,...E})],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='meu-diario-otaku.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
async function abreCopia(f){try{const o=JSON.parse(await f.text());if(o?.passaporte!=1)throw 0;junta(limpa(o));tudo()}catch{avisa('Não consegui ler esse arquivo. Confere se é a cópia salva por aqui.')}}
// --- acesso: o código abre a chave do conteúdo, que está cifrado em conteudo.json ---
const sub=()=>crypto.subtle,hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const normal=c=>(c.split('codigo=')[1]||c).toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^OTK/,'');
async function abreConteudo(raw){const j=await(await fetch('conteudo.json?'+V)).json(),k=await sub().importKey('raw',raw,'AES-GCM',false,['decrypt']);const t=await sub().decrypt({name:'AES-GCM',iv:de64(j.iv)},k,de64(j.dados));const c=JSON.parse(new TextDecoder().decode(t));A=[...DADOS,...c.animes].map(monta);TR=c.trilhas;pago=true;indexa()}
const deriva=async(m,sal)=>new Uint8Array(await sub().deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(sal),iterations:100000},m,256));
async function ativa(cod){const c=normal(cod);if(c.length!=12)throw Error('formato');const m=await sub().importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']),id=hex(await deriva(m,'passaporte-id')).slice(0,16);
const l=await(await fetch('acessos.json',{cache:'no-store'})).json(),r=tem(l,id)&&l[id];if(!r)throw Error('codigo');
const k=await sub().importKey('raw',await deriva(m,id),'AES-GCM',false,['decrypt']),raw=new Uint8Array(await sub().decrypt({name:'AES-GCM',iv:de64(r[0])},k,de64(r[1])));
await abreConteudo(raw);try{localStorage.setItem(KC,b64(raw));localStorage.setItem(KCOD,'OTK-'+c.match(/.{4}/g).join('-'));navigator.storage?.persist?.().catch(()=>{})}catch{avisa('Liberado, mas este navegador não está guardando o acesso.')}}
const meuCodigo=()=>{try{return localStorage.getItem(KCOD)||''}catch{return''}};
const erroCod=e=>e.message=='formato'||e instanceof URIError?'O código tem este formato: OTK-XXXX-XXXX-XXXX. Confere se não faltou um pedaço.':e.message=='codigo'?'Não encontrei esse código. Tenta copiar de novo da mensagem da compra, porque às vezes falta uma letra.':'Não consegui conferir agora. Dá uma olhada na internet e tenta de novo.';
// --- recomendação ---
const hojeN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
let baseR,chaveR;const baseDe=()=>{const k=pago+JSON.stringify(E.p.foco);if(k!=chaveR){chaveR=k;const s={...S};for(const g in E.p.foco)s[g]=[S[g][0],S[g][1].split(' ').map(x=>x.startsWith(E.p.foco[g])?x.slice(0,3)+x.slice(3)*1.5:x).join(' ')];baseR=preparaR(A,s)}return baseR};
let razao={};function trilha(){const r=trilhaR({A,CL,base:baseDe(),perfil:E.p,diario:E.d,hoje:hojeN(),semente:E.p.semente,mostrou:E.p.mostrou,adiou:E.p.adiou});razao=Object.fromEntries(r.map(x=>[x.id,x]));return r.map(x=>by[x.id])}
const tagsDe=o=>Object.entries(o).sort((x,y)=>y[1]-x[1]);
// devolve [começo em destaque, frase]; a primeira é a que aparece nos cartões
function porque(a){const p=E.p,z=razao[a.id],mot=(z?.motivos.length?z.motivos:p.gosta.filter(s=>a.p[s])),r=mot.map(s=>['Por causa de '+S[s][0]+':',a.p[s]]);
const irmao=A.find(x=>x.id!=a.id&&x.dir&&x.dir==a.dir&&(E.d[x.id]?.nota>=4||p.gosta.includes(x.id)));
if(irmao)r.push(['',`É de ${a.dir}, que também dirigiu ${irmao.n}, então deve bater com o seu gosto.`]);
else if(z?.pai&&by[z.pai])r.push(['',E.d[z.pai]?.nota>=4?`Como você deu ${E.d[z.pai].nota} estrelas para ${by[z.pai].n}, achei que valia tentar este também.`:`Quem gosta de ${by[z.pai].n} costuma se dar bem com este aqui.`]);
if(!r.length&&z?.surpresa)r.push(['','Esse aqui foge um pouco do que você marcou, só que eu acho que você pode gostar.']);
if(!r.length){const af=baseDe().af[a.id],g=[...p.gosta].sort((x,y)=>af[y]-af[x])[0],c=g&&tagsDe(vecR(S[g][1])).find(x=>a.tg[x[0]]);r.push(['',c?[(x,t)=>`Não é igual a ${x}, mas também tem ${t}, e foi por isso que eu pensei nele.`,(x,t)=>`Se você procura ${t}, que é uma das coisas que ${x} tem, aqui você também encontra.`,(x,t)=>`Fui atrás de ${t} porque você marcou ${x}, e aí lembrei deste.`,(x,t)=>`É bem diferente de ${x}, só que os dois têm ${t}.`][Math.max(0,Object.keys(razao).indexOf(a.id))%4](S[g][0],TG[c[0]]):`É um bom jeito de conhecer anime com ${TG[tagsDe(a.tg)[0][0]]}.`])}
if(st(a.id)=='quero')r.push(['','E você já tinha deixado este na sua lista.']);return r}
const fala=r=>(r[0]?`<b>${r[0]}</b> `:'')+r[1];
// --- níveis e carimbos ---
const NV=[[0,'Turista','','','Você ainda está na plataforma, mas o primeiro anime já resolve isso.'],[1,'Kouhai','後輩','kōhai, quem acabou de chegar','É como chamam o novato no Japão, e todo mundo que entende de anime já foi um.'],[5,'Nakama','仲間','nakama, companheiro de jornada','Com cinco animes na bagagem você já pega as referências das conversas.'],[12,'Senpai','先輩','senpai, o veterano','Daqui a pouco alguém mais perdido que você vai pedir uma indicação.'],[25,'Sensei','先生','sensei, quem ensina','Você já deve ter opinião formada sobre dublado e legendado.'],[50,'Lenda','','','Você já viu tanto anime que as pessoas começam a te pedir indicação.']];
const vistos=()=>A.filter(a=>st(a.id)=='visto');
const nivel=()=>{const n=vistos().length,i=NV.findLastIndex(x=>n>=x[0]);return{n,i,a:NV[i],p:NV[i+1]}};
const SE=[['始','始め','hajime, começo','Primeira parada','Marque um anime como visto',()=>vistos().length>0],['声','声','koe, voz','Minha voz','Escreva uma opinião',()=>Object.values(E.d).some(e=>e.txt?.trim())],['映','映画','eiga, filme','Sessão da meia-noite','Veja 3 filmes',()=>vistos().filter(a=>a.t=='f').length>2],['捨','捨てる','suteru, largar','Larguei e tudo bem','Largue um anime que não te pegou',()=>Object.values(E.d).some(e=>e.st=='larguei')],['電','電気','denki, eletricidade','Neon nas veias','Veja 3 que se passam no futuro',()=>vistos().filter(a=>a.tg.fut>1).length>2],['古','古い','furui, antigo','Fã das antigas','Veja 3 de antes de 2000',()=>vistos().filter(a=>a.ano<2000).length>2],['走','走る','hashiru, correr','Maratonista','Termine um com mais de 50 episódios',()=>vistos().some(a=>a.t=='s'&&!(a.q<=50))],['旅','旅','tabi, viagem','Topa de tudo','Veja animes de 6 climas diferentes',()=>new Set(vistos().flatMap(a=>Object.keys(a.tg).filter(k=>a.tg[k]>2))).size>5],['心','心','kokoro, coração','Coração mole','Dê 5 estrelas para um que emociona',()=>A.some(a=>a.tg.mel>2&&E.d[a.id]?.nota==5)],['極','極み','kiwami, o auge','Passaporte cheio','Veja 20 animes',()=>vistos().length>19]];
// --- telas ---
const jp=(t,l)=>`<p class="jp"><span lang="ja">${t}</span> <span>${l}</span></p>`;
const bi=(id,t,on,at,cl='')=>`<button type="button" class="bilhete ${cl}" data-${at}="${id}" aria-pressed="${!!on}">${esc(t)}</button>`;
const caixa=(id,t,on,at)=>`<button type="button" class="caixa" data-${at}="${id}" aria-pressed="${!!on}"><i aria-hidden="true"></i>${esc(t)}</button>`;
const quadro=([k,v],on)=>`<button type="button" class="quadro ${v[4]}" style="--f:${v[3]}" data-clima="${k}" aria-pressed="${on}"><i lang="ja" aria-hidden="true">${v[2]}</i><small aria-hidden="true">${v[5]}</small><span>${v[0]}</span></button>`;
const CAPAS=[['#b3170f'],['#12335f'],['#17131f'],['#fff','#17131f'],['#1c6b4a'],['#4db3ec','#17131f']];
const vol=(a,i)=>{const c=CAPAS[i%6];return`<li><button type="button" class="vol" style="--c:${c[0]};--t:${c[1]||'#fff'}" data-vi="${a.id}" aria-pressed="${feito(a.id)}"><i aria-hidden="true">${i+1}</i><span>${a.n}</span><b aria-hidden="true">já vi</b></button></li>`};
const tranca=(t,x)=>`<div class="cadeado"><p class="tit" style="font-size:21px">${t}</p><p>${x}</p><a class="b p" href="#acesso">Ver o Passaporte completo</a></div>`;
const cz=(a,x)=>`<button class="cz" data-a="${a.id}"><span class="foto">${img(a)}</span><b>${a.n}</b><small>${x}</small></button>`;
const tk=(a,r)=>`<button class="tk" data-a="${a.id}"><span class="foto">${img(a)}</span><span class="d"><b>${a.n}</b><span class="meta">${dur(a)}</span><span>${r}</span></span></button>`;
function hoje(){const t=trilha(),a=t[0],p=E.p;
$('principal').innerHTML=a?`<div class="foto">${img(a,1)}</div><div class="dentro">${jp('今日の一本','kyō no ippon, a pedida de hoje')}<h1>${a.n}</h1><p class="meta">${dur(a)}, ${a.ano}</p><p class="sin">${a.s}</p><div class="row acoes"><button class="b p" data-comeca="${a.id}">Vou ver este</button><button class="b" data-pula="${a.id}">Hoje não</button><button class="b" data-a="${a.id}">Saber mais</button></div><p class="fala">${fala(porque(a)[0])}</p><p style="margin-top:8px"><b>Até onde insistir:</b> ${a.te}</p></div>`:`<div class="dentro" style="grid-column:1/-1"><h1>Não achei nenhum desta vez</h1><p>Com o clima, o tempo e as coisas que você prefere evitar, não sobrou nenhum anime. Tenta afrouxar um desses três que eu procuro de novo.</p></div>`;
$('climas').innerHTML=Object.entries(CL).map(e=>quadro(e,p.clima==e[0])).join('');$('tempos').innerHTML=Object.entries(TP).map(([k,v])=>bi(k,v,p.tempo==k,'tempo','liso')).join('');
const r=t.slice(1,pago?10:LIVRE);$('trilha').innerHTML=r.map(a=>`<li>${tk(a,fala(porque(a)[0]))}</li>`).join('')+(pago||t.length<=LIVRE?'':`<li>${tranca('Sua trilha tem 10 paradas','De graça você vê as 3 primeiras. No Passaporte aparecem todas, e eu posso escolher entre 100 animes em vez de 37.')}</li>`)}
const anota=()=>{if($('v-hoje').hidden||vazio())return;anotaR(E.p.mostrou,Object.keys(razao),hojeN());local()};
let passo=0;const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function gosto(){const g=k=>bi(k,S[k][0],E.p.gosta.includes(k),'g');$('q1').innerHTML=Object.keys(S).filter(k=>!SA.includes(k)).map(g).join('');$('q1b').innerHTML=SA.map(g).join('');
$('qf').innerHTML=E.p.gosta.slice(-3).map(k=>`<div class="campo" role="group" aria-labelledby="f-${k}"><p id="f-${k}">Em <b>${S[k][0]}</b>, o que mais te pega?</p><div class="bilhetes">${tagsDe(vecR(S[k][1])).map(x=>bi(k+' '+x[0],PEGA[x[0]],E.p.foco[k]==x[0],'foco','liso')).join('')}</div></div>`).join('');$('qfT').hidden=!E.p.gosta.length;
$('q4').innerHTML=Object.entries(AL).map(([k,v])=>caixa(k,v,E.p.evitar.includes(k),'ev')).join('');pilha();
document.querySelectorAll('[data-passo]').forEach(x=>x.hidden=x.dataset.passo!=passo);$('volta').hidden=!passo;$('embarca').textContent=passo<2?'Continuar':'Embarcar';const n=E.p.gosta.length;$('conta').textContent=`${passo+1} de 3${n&&!passo?`\n${n} ${n==1?'carimbado':'carimbados'}`:''}`}
function pilha(){const q=sem($('jaq').value.trim()),l=q?A.filter(a=>sem(a.n).includes(q)).slice(0,12):[...FAMOSOS.map(x=>by[x]).filter(Boolean),...A.filter(a=>feito(a.id)&&!FAMOSOS.includes(a.id))];$('q2').innerHTML=l.map(vol).join('')||'<li class="dentro">Esse eu ainda não tenho aqui, mas confere se o nome não está em japonês ou em inglês.</li>'}
function vaiPasso(n){passo=n;gosto();scrollTo(0,0);const h=document.querySelector(`[data-passo="${n}"] h1`);h.tabIndex=-1;h.focus({preventScroll:true})}
let aberta=-1;function trilhas(){if(!pago){$('tr').innerHTML=TITULOS.map(([n,d,m])=>`<button data-ac><span class="foto"><img class="art" src="arte/${m}.jpg" alt="" loading="lazy"></span><span class="d"><span class="tit">${n}</span><span>${d}</span><span class="lab">No Passaporte</span></span></button>`).join('');$('trAberta').innerHTML='';return}
$('tr').innerHTML=TR.map(([n,d,l,m],i)=>{const v=l.filter(x=>st(x)=='visto').length;return`<button data-tr="${i}" aria-expanded="${aberta==i}"><span class="foto"><img class="art" src="arte/${m}.jpg" alt="" loading="lazy"></span><span class="d"><span class="tit">${n}</span><span>${d}</span><span class="lab">${v} de ${l.length} vistos</span></span></button>`}).join('');
$('trAberta').innerHTML=aberta<0?'':`<h2 id="trT" tabindex="-1" style="margin-block:14px">${TR[aberta][0]}</h2><ol class="trilha">${TR[aberta][2].map(x=>`<li>${tk(by[x],(st(x)?`<b>${ST[st(x)]}.</b> `:'')+by[x].te)}</li>`).join('')}</ol>`}
const GEN=['','act','ave','fan','fut','hum','rom','mel','mis','aco','sur','est','jaz','esp'],nomeG=k=>k?TG[k][0].toUpperCase()+TG[k].slice(1):'Todos';let gen='',ate=24;
function catalogo(){const q=sem($('busca').value.trim());$('gen').innerHTML=GEN.map(k=>`<button type="button" class="aba" data-gen="${k}" aria-pressed="${gen==k}">${nomeG(k)}</button>`).join('');$('genS').innerHTML=GEN.map(k=>`<option value="${k}" ${gen==k?'selected':''}>${nomeG(k)}</option>`).join('');
const l=A.filter(a=>sem(a.n).includes(q)&&(!gen||(a.tg[gen]||0)>1)).sort((x,y)=>x.n.localeCompare(y.n,'pt'));$('qt').textContent=l.length?`${l.length} ${l.length==1?'anime':'animes'}`:'Esse eu ainda não tenho aqui, mas confere se o nome não está em japonês ou em inglês.';$('grade').innerHTML=l.slice(0,ate).map(a=>cz(a,st(a.id)?ST[st(a.id)]:dur(a))).join('');$('mais').hidden=l.length<=ate;$('catT').innerHTML=pago?'':tranca(`Tem mais ${TOTAL-DADOS.length} animes no Passaporte`,'Evangelion, Haikyuu, Nana e Bocchi the Rock! estão lá, por exemplo.')}
function diario(){const v=nivel(),f=v.p?v.p[0]-v.n:0;$('nivel').innerHTML=`${v.a[2]?jp(v.a[2],v.a[3]):''}<h1 style="font-size:clamp(30px,5vw,48px)">Nível: ${v.a[1]}</h1><p>${v.a[4]}</p><div class="barra" role="img" aria-label="${v.n} animes vistos"><i style="width:${v.p?Math.max(3,100*(v.n-v.a[0])/(v.p[0]-v.a[0])):100}%"></i></div><p class="lab">${v.n} ${v.n==1?'visto':'vistos'}${v.p?`, ${f==1?'falta 1':'faltam '+f} para virar ${v.p[1]}`:''}</p>`;
const g=['vendo','quero','visto','larguei'].map(s=>[s,A.filter(a=>st(a.id)==s)]).filter(x=>x[1].length);
$('listas').innerHTML=g.length?g.map(([s,l])=>`<h2>${ST[s]}</h2><div class="grade">${l.map(a=>{const e=E.d[a.id];return cz(a,e.nota?`<span role="img" aria-label="${e.nota} de 5 estrelas">${'★'.repeat(e.nota)}</span>${e.txt?' com opinião':''}`:s=='quero'?dur(a):'Toque para opinar')}).join('')}</div>`).join(''):`<div class="kippu"><img src="arte/mascote.jpg" alt=""><p class="fala">Aqui vão aparecer os animes que você começar, então quando escolher o primeiro é só tocar em “Vou ver este”.</p></div>`;
$('selos').innerHTML=pago?`<div class="car">${SE.map(([k,w,l,n,d,t])=>{const ok=t();return`<div class="selo ${ok?'ok':''}"><i lang="ja" aria-hidden="true">${k}</i><b>${n}</b><small><span lang="ja">${w}</span> ${l}</small><span>${ok?'Conquistado':d}</span></div>`}).join('')}</div>`:tranca('São 10 carimbos para juntar','Cada um marca uma coisa que você fez, como ver o primeiro filme ou largar um anime sem peso na consciência.')}
function manual(){$('guia').innerHTML=GUIA.map(([p,r],i)=>`<details ${i?'':'open'}><summary>${p}</summary><p>${r}</p></details>`).join('');$('glos').innerHTML=GLOS.map(([t,j,d])=>`<div class="verbete"><dt>${t} <span class="jp" lang="ja">${j}</span></dt><dd>${d}</dd></div>`).join('')}
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),noApp=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function acesso(){const c=meuCodigo();$('acesso').innerHTML=pago?`<div class="kippu"><img src="arte/mascote.jpg" alt=""><div class="fala"><h1>Seu Passaporte está ativo</h1><p>Os ${A.length} animes, as trilhas prontas, os carimbos e as opiniões sem limite já estão liberados neste aparelho.</p></div></div><div><a class="b p" href="#hoje">Ver meu anime de hoje</a></div>
<div class="painel dentro"><h2>Guarde o seu código</h2>${c?`<p class="cod">${esc(c)}</p><div><button class="b" id="copiaCod">Copiar código</button></div>`:'<p>Ele está na mensagem que você recebeu quando comprou.</p>'}<p>Você vai precisar dele se trocar de aparelho, usar outro navegador ou limpar os dados deste aqui.</p></div>
${noApp?'':`<div class="painel dentro"><h2>Quer deixar na tela inicial?</h2>${ios?'<ol><li>No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.</li><li>Abra pelo ícone novo. Ele vai aparecer bloqueado, e é normal, porque o iPhone e o iPad guardam os dados do ícone separados do Safari.</li><li>Lá dentro, toque em “Código de acesso” no fim da página e cole o seu código.</li></ol><p>Se você já escreveu no diário, salve uma cópia na tela Diário e abra essa cópia lá dentro também.</p>':'<p>No celular, abra o menu do navegador e toque em “Adicionar à tela inicial” ou “Instalar app”. O acesso e o diário vão junto.</p>'}</div>`}`:
`<div>${jp('切符','kippu, bilhete em japonês, e é daí que vem o nome do nosso maquinista')}<h1>O Passaporte completo</h1></div><div class="painel dentro"><ul><li>Sua trilha com as 10 paradas, escolhidas entre 100 animes</li><li>12 trilhas prontas, como “Depois de Cowboy Bebop” e “Dia ruim? Entre aqui”</li><li>Opiniões sem limite</li><li>10 carimbos para juntar</li></ul><p class="tit" style="font-size:30px">R$ ${esc(CONFIG.preco)}</p><p>Você paga uma vez só e não tem mensalidade.</p><div>${/^https:\/\//.test(CONFIG.checkout)?`<a class="b p" href="${esc(CONFIG.checkout)}">Comprar agora</a>`:'<p class="lab">As vendas ainda não abriram, mas a parte grátis já está funcionando.</p>'}</div></div><form class="painel dentro" id="fc"><h2>Já comprou?</h2>${ios&&noApp?'<p>Se você já tinha ativado no Safari, é só colar o mesmo código aqui, porque o ícone da tela inicial guarda os dados separados.</p>':''}<label class="campo" for="cod"><span class="lab">Cole aqui o código ou o link que você recebeu</span><input type="text" id="cod" placeholder="OTK-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div><button class="b s">Ativar</button></div><p id="fm" role="alert"></p></form>`}
function tudo(){hoje();gosto();trilhas();catalogo();diario();acesso();anota()}
// --- ficha ---
let foco=null,urlC=null,voltando=false;
const opinioes=()=>Object.entries(E.d).filter(([,e])=>e.txt?.trim()||e.pers?.trim()).map(x=>x[0]);
function abre(id,volta){const a=by[id];if(!a)return;if(!volta&&!voltando)history[history.state?.ficha?'replaceState':'pushState']({ficha:id},'');const e=E.d[id]||{},pode=pago||opinioes().length<LIVRE||opinioes().includes(id);foco=id;$('topoD').innerHTML=img(a,1);
$('dc').innerHTML=`<div><h2 id="dt">${a.n}</h2><p class="meta">${dur(a)}, ${a.ano}</p></div><p>${a.s}</p><div class="fala">${porque(a).map(x=>`<p>${fala(x)}</p>`).join('')}</div><p style="margin-top:8px"><b>Até onde insistir:</b> ${a.te}</p><p><b>Alertas:</b> ${a.al.length?a.al.map(x=>AL[x].toLowerCase()).join(', '):'nenhum dos que a gente acompanha'}.</p><div class="row"><a class="b s" target="_blank" rel="noopener" href="https://www.justwatch.com/br/busca?q=${encodeURIComponent(a.n)}">Onde assistir no Brasil</a><a class="b" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(a.n+' anime trailer oficial')}">Procurar o trailer</a></div><div class="campo"><h3 id="stT">Em que pé vocês estão?</h3><div class="quatro" id="sts" role="group" aria-labelledby="stT"></div></div><h3>Sua opinião</h3><div class="est" id="est" role="group" aria-label="Nota"></div>${pode?`<label class="campo" for="pers"><span class="lab">Personagem favorito</span><input type="text" id="pers" maxlength="40" value="${esc(e.pers)}"></label><label class="campo" for="txt"><span class="lab">O que você achou?</span><textarea id="txt" maxlength="280">${esc(e.txt)}</textarea></label>`:tranca('Você já escreveu 3 opiniões','Esse é o limite da parte grátis. No Passaporte dá para escrever sobre todos.')}<div class="row"><button class="b p" id="gera">Criar cartão para stories</button></div><div id="cartao" class="campo"></div>`;det();if(!$('d').open)$('d').showModal();$('d').scrollTop=0}
function det(){const e=E.d[foco]||{};$('sts').innerHTML=Object.entries(ST).map(([k,v])=>`<button type="button" data-st="${k}" aria-pressed="${e.st==k}">${v}</button>`).join('');$('est').innerHTML=[1,2,3,4,5].map(i=>`<button data-n="${i}" class="${i<=(e.nota||0)?'on':''}" aria-label="${i} de 5" aria-pressed="${e.nota==i}">★</button>`).join('')}
async function cartao(){const a=by[foco],e=E.d[foco]||{},c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');try{await Promise.all([document.fonts.load('80px "Dela Gothic One"','Aã'),document.fonts.load('800 40px "M PLUS Rounded 1c"','Aã')])}catch{}
const T='"Dela Gothic One",sans-serif',C='"M PLUS Rounded 1c",sans-serif',ink='#17131f';
const quebra=(t,max,lin)=>{const w=[];let l='';for(const p of t.split(/\s+/)){if(l&&x.measureText(l+' '+p).width>max){w.push(l);l=p}else l=l?l+' '+p:p}w.push(l);const v=w.slice(0,lin);if(w.length>lin)v[lin-1]+='…';return v};
const im=new Image();im.src=`arte/${a.m}.jpg`;await im.decode();const F=foto(a);
x.fillStyle='#ffd92e';x.fillRect(0,0,1080,1920);x.fillStyle='#17131f1c';for(let i=0;i<54;i++)for(let j=0;j<96;j++){x.beginPath();x.arc(i*20+10,j*20+10,3,0,7);x.fill()}
// painel da arte, com corte diagonal de mangá
x.save();x.beginPath();x.moveTo(60,170);x.lineTo(1020,170);x.lineTo(1020,960);x.lineTo(60,1070);x.closePath();x.clip();const lw=im.width/F.z,lh=lw*900/960,sx=(im.width-lw)*F.x/100,sy=Math.max(0,(im.height-lh)*F.y/100);if(F.f){x.translate(1080,0);x.scale(-1,1)}x.drawImage(im,sx,sy,lw,Math.min(lh,im.height-sy),60,170,960,900);x.restore();
x.strokeStyle=ink;x.lineWidth=10;x.beginPath();x.moveTo(60,170);x.lineTo(1020,170);x.lineTo(1020,960);x.lineTo(60,1070);x.closePath();x.stroke();
x.fillStyle='#fff';x.beginPath();x.moveTo(60,1100);x.lineTo(1020,990);x.lineTo(1020,1740);x.lineTo(60,1740);x.closePath();x.fill();x.stroke();
x.fillStyle=ink;x.textAlign='left';x.font='50px '+T;x.fillText('Passaporte Otaku',60,115);
x.fillStyle='#df2f27';x.font='38px '+T;x.fillText(e.st&&e.st!='quero'?'O que eu achei':'Quero ver',110,1180);
x.fillStyle=ink;x.font='66px '+T;let y=1262;for(const l of quebra(a.n,860,2)){x.fillText(l,110,y,860);y+=78}
if(e.nota){x.font='68px sans-serif';for(let i=0;i<5;i++){x.fillStyle=i<e.nota?'#df2f27':'#d5d1dc';x.fillText('★',106+i*78,y+10)}y+=84}
x.fillStyle=ink;x.font='700 39px '+C;const corpo=e.txt?.trim()||(e.st&&e.st!='quero'?'':a.s);for(const l of corpo?quebra(corpo,850,Math.max(2,Math.floor((1690-(e.pers?.trim()?56:0)-y)/52))):[]){x.fillText(l,110,y+6);y+=52}
if(e.pers?.trim()){x.font='800 37px '+C;x.fillStyle='#df2f27';x.fillText('Favorito: '+e.pers.trim(),110,Math.min(y+20,1705),850)}
x.fillStyle=ink;x.font='800 40px '+C;x.fillText({quero:'Na minha lista',vendo:'Assistindo agora',visto:'Já vi. Nível: '+nivel().a[1],larguei:'Larguei, e tudo bem'}[e.st]||'Minha próxima parada',60,1830);
const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(urlC)URL.revokeObjectURL(urlC);urlC=URL.createObjectURL(blob);$('cartao').innerHTML=`<img src="${urlC}" alt="Cartão sobre ${esc(a.n)}"><div class="row" style="justify-content:center"><button class="b s" id="baixa">Compartilhar ou baixar</button></div>`;$('cartao').scrollIntoView({block:'nearest'});
const arq=new File([blob],'passaporte-'+a.id+'.png',{type:'image/png'});$('baixa').onclick=async()=>{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[arq]})){try{await navigator.share({files:[arq]})}catch{}return}const l=document.createElement('a');l.href=urlC;l.download=arq.name;l.click()}}
// --- eventos ---
const alt=(l,v)=>l.includes(v)?l.filter(x=>x!=v):[...l,v];
let indo=false;
document.addEventListener('click',ev=>{const b=ev.target.closest('button,a');if(!b)return;if(b.tagName=='A'){if(b.hash=='#acesso'&&$('d').open){indo=true;$('d').close()}return}const s=b.dataset;let r;
if('a'in s)return abre(s.a);if('ac'in s)return void(location.hash='#acesso');if(b.id=='fecha')return $('d').close();
if(b.id=='gera'){b.disabled=true;cartao().catch(()=>$('cartao').textContent='Não consegui criar o cartão. Tente de novo.').finally(()=>b.disabled=false);return}
if(b.id=='leva'){const u=link(),i=$('lk');i.hidden=false;i.value=u;const ok=()=>avisa('Link copiado');navigator.clipboard?navigator.clipboard.writeText(u).then(ok,()=>i.select()):i.select();return}
if(b.id=='volta')return vaiPasso(passo-1);if(b.id=='mais'){const n=ate;ate+=24;catalogo();$('grade').children[n]?.focus();return}
if(b.id=='copia')return salvaCopia();if(b.id=='copiaCod'){navigator.clipboard?.writeText(meuCodigo()).then(()=>avisa('Código copiado'),()=>avisa('Não consegui copiar. Segura o dedo em cima do código para selecionar.'));return}
if('st'in s){marca(foco,{st:st(foco)==s.st?'':s.st});det();if(st(foco)=='larguei')avisa('Tudo bem largar, acontece com todo mundo, e isso me ajuda a não te indicar outro parecido.');r=`#sts [data-st="${s.st}"]`}
else if('n'in s){marca(foco,{nota:E.d[foco]?.nota==+s.n?0:+s.n,st:st(foco)||'visto'});det();r=`#est [data-n="${s.n}"]`}
else if('comeca'in s){marca(s.comeca,{st:'vendo'});tudo();avisa('Boa! Já coloquei no seu diário.');return abre(s.comeca)}
else if('pula'in s){E.p.adiou[s.pula]=hojeN();salvaP();hoje();anota();avisa('Beleza, esse eu só volto a mostrar daqui a umas três semanas.');document.querySelector('[data-pula]')?.focus({preventScroll:true});return}
else if('clima'in s){E.p.clima=s.clima;salvaP();r=`[data-clima="${s.clima}"]`}
else if('tempo'in s){E.p.tempo=E.p.tempo==s.tempo?'':s.tempo;salvaP();r=`[data-tempo="${s.tempo}"]`}
else if('foco'in s){const[g,t]=s.foco.split(' ');if(E.p.foco[g]==t)delete E.p.foco[g];else E.p.foco[g]=t;salvaP();r=`[data-foco="${s.foco}"]`}
else if('g'in s){E.p.gosta=alt(E.p.gosta,s.g);if(!E.p.gosta.includes(s.g))delete E.p.foco[s.g];salvaP();r=`[data-g="${s.g}"]`}
else if('ev'in s){E.p.evitar=alt(E.p.evitar,s.ev);salvaP();r=`[data-ev="${s.ev}"]`}
else if('vi'in s){marca(s.vi,{st:feito(s.vi)?'':'visto'});r=`[data-vi="${s.vi}"]`}
else if('gen'in s){gen=s.gen;ate=24;catalogo();document.querySelector(`[data-gen="${gen}"]`)?.focus();return}
else if('tr'in s){aberta=aberta==+s.tr?-1:+s.tr;trilhas();$('trT')?.focus();$('trT')?.scrollIntoView();return}
else return;tudo();const el=r&&document.querySelector(r);if(el){el.classList.add('novo');el.focus({preventScroll:true})}});
document.addEventListener('input',ev=>{const i=ev.target.id;if(i=='busca'){ate=24;return catalogo()}if(i=='jaq')return pilha();if((i=='txt'||i=='pers')&&foco)marca(foco,{[i]:ev.target.value,st:st(foco)||'visto'})});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id=='genS'){gen=t.value;ate=24;catalogo()}if(t.id=='traz'&&t.files[0]){abreCopia(t.files[0]);t.value=''}});
document.addEventListener('submit',async ev=>{if(ev.target.id!='fc')return;ev.preventDefault();const b=ev.target.querySelector('button');b.disabled=true;$('fm').textContent='Conferindo…';try{await ativa($('cod').value);tudo();scrollTo(0,0)}catch(e){$('fm').textContent=erroCod(e)}b.disabled=false});
$('d').addEventListener('click',e=>{if(e.target==$('d'))$('d').close()});
// a ficha é uma parada do histórico: o voltar do celular fecha a ficha em vez de trocar a tela de trás
$('d').addEventListener('close',()=>{if($('d').open||!foco)return;const id=foco;foco=null;if(!indo&&!voltando&&history.state?.ficha){voltando=true;history.back()}tudo();if(!indo)([...document.querySelectorAll(`[data-a="${id}"]`)].find(x=>x.offsetParent)||document.querySelector('section:not([hidden]) h1'))?.focus({preventScroll:true});indo=false});
addEventListener('popstate',()=>{const f=history.state?.ficha,v=voltando;voltando=false;if(v&&!f&&$('d').open)return history.pushState({ficha:foco},'');if(f){if(foco!=f)abre(f,true)}else if($('d').open)$('d').close()});
const VS=['hoje','gosto','trilhas','catalogo','diario','manual','acesso'];
const NOME={hoje:'Hoje',gosto:'Seus gostos',trilhas:'Trilhas',catalogo:'Catálogo',diario:'Diário',manual:'Manual',acesso:'Código de acesso'};let andou=false;
async function rota(){let falha='';if(location.hash.startsWith('#levar=')){recebe();tudo()}
if(location.hash.startsWith('#gosto=')){const k=location.hash.slice(7);history.replaceState(null,'','#gosto');if(tem(S,k)&&!E.p.gosta.includes(k)){E.p.gosta.push(k);salvaP()}passo=0;tudo()}
if(location.hash.startsWith('#codigo=')){const c=location.hash.slice(8);history.replaceState(null,'','#acesso');if(!pago||!meuCodigo())try{await ativa(decodeURIComponent(c));tudo()}catch(e){falha=pago?'':'O link não funcionou. '+erroCod(e)}}
let h=location.hash.slice(1);if(!VS.includes(h))h='hoje';if(h=='hoje'&&vazio()){h='gosto';history.replaceState(null,'','#gosto')}for(const v of VS)$('v-'+v).hidden=v!=h;document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+(h=='gosto'?'hoje':h)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
document.title=NOME[h]+' | Passaporte Otaku';if(h=='gosto'&&andou){passo=0;gosto()}scrollTo(0,0);anota();if(falha&&$('fm')){$('fm').textContent=falha;const mostra=()=>$('fc')?.scrollIntoView({block:'center',behavior:'instant'});mostra();if(document.readyState!='complete')addEventListener('load',()=>setTimeout(mostra,60),{once:true})}
if(andou){const t=[...$('v-'+h).querySelectorAll('h1')].find(x=>x.offsetParent);if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}andou=true}
addEventListener('hashchange',rota);
$('embarca').addEventListener('click',()=>{if(vazio())return avisa('Escolha pelo menos um para o Kippu ter por onde começar.');if(passo<2)return vaiPasso(passo+1);location.hash='#hoje'});
(async()=>{if(history.state?.ficha)history.replaceState(null,'');manual();tudo();const k=(()=>{try{return localStorage.getItem(KC)}catch{}})();if(k)try{await abreConteudo(de64(k));tudo()}catch{avisa('Não consegui abrir a parte paga agora. Se continuar assim, cole seu código de novo.')}await rota();if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})})();
