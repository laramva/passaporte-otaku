'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const vec=s=>{const o={};s.split(' ').forEach(x=>o[x.slice(0,3)]=+x[3]);return o};
const CL={'':['Tanto faz',''],rir:['Quero rir','hum'],emo:['Quero me emocionar','mel rom'],adr:['Quero adrenalina','act'],aco:['Quero aconchego','aco'],pirar:['Quero pirar','sur']};
const TP={'':'Tanto faz',filme:'Só uma noite',curta:'Uma semana',longa:'Quero me apegar'};
const ST={quero:'Quero ver',vendo:'Estou vendo',visto:'Já vi',larguei:'Larguei'};
const TOTAL=100,LIVRE=3;
const monta=a=>({id:a[0],n:a[1],ano:a[2],t:a[3],q:a[4],tg:vec(a[5]),al:a[6]?a[6].split(' '):[],m:a[7],s:a[8],te:a[9],p:a[10]});
let A=DADOS.map(monta),by={},TR=[],pago=false;const indexa=()=>by=Object.fromEntries(A.map(a=>[a.id,a]));indexa();
const dur=a=>a.t=='f'?`Filme, ${a.q} min`:`Série, ${a.q} episódios`;
// mesma cena, enquadramentos diferentes, para dois animes vizinhos não parecerem iguais
const foto=a=>{let h=0;for(const c of a.id)h=(h*31+c.charCodeAt(0))>>>0;const z=[1,1.25,1.5][h%3],x=[20,50,80][(h>>3)%3],y=[25,50,70][(h>>5)%3];return{z,x,y,f:(h>>7)%2}};
const img=(a,ansioso)=>{const f=foto(a);return`<img class="art" src="arte/${a.m}.jpg" alt="" ${ansioso?'':'loading="lazy"'} style="object-position:${f.x}% ${f.y}%;transform-origin:${f.f?50:f.x}% ${f.y}%;transform:scale(${f.z*(f.f?-1:1)},${f.z})">`};
// --- estado, só neste aparelho ---
const K='passaporte-otaku',KC='passaporte-otaku-chave';
const novo=()=>({p:{gosta:[],evitar:[],clima:'',tempo:'',up:0},d:{}});
const tem=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k);
function limpa(o){const r=novo(),p=o?.p||{},agora=Date.now(),up=v=>Math.max(0,Math.min(+v||0,agora));
r.p={gosta:(Array.isArray(p.gosta)?p.gosta:[]).filter(x=>tem(S,x)),evitar:(Array.isArray(p.evitar)?p.evitar:[]).filter(x=>tem(AL,x)),clima:tem(CL,p.clima)?p.clima:'',tempo:tem(TP,p.tempo)?p.tempo:'',up:up(p.up)};
for(const[k,e]of Object.entries(o?.d||{}).slice(0,400))if(/^[a-z0-9]{2,20}$/.test(k)&&e&&typeof e=='object')r.d[k]={st:tem(ST,e.st)?e.st:'',nota:Math.max(0,Math.min(5,Math.round(+e.nota||0))),pers:String(e.pers??'').slice(0,40),txt:String(e.txt??'').slice(0,280),up:up(e.up)};return r}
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
function recebe(){let o;try{o=limpa(JSON.parse(new TextDecoder().decode(de64(location.hash.slice(7)))))}catch{}history.replaceState(null,'','#hoje');if(!o)return alert('Este link está incompleto. Copie de novo no outro aparelho.');
if(!vazio()&&!confirm('Juntar os gostos e o diário deste link ao que está neste aparelho?'))return;if(o.p.up>=(E.p.up||0))E.p=o.p;for(const k in o.d)if(o.d[k].up>=(E.d[k]?.up||0))E.d[k]=o.d[k];local();avisa('Tudo a bordo!')}
// --- acesso: o código abre a chave do conteúdo, que está cifrado em conteudo.json ---
const sub=()=>crypto.subtle,hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const normal=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^OTK/,'');
async function abreConteudo(raw){const j=await(await fetch('conteudo.json')).json(),k=await sub().importKey('raw',raw,'AES-GCM',false,['decrypt']);const t=await sub().decrypt({name:'AES-GCM',iv:de64(j.iv)},k,de64(j.dados));const c=JSON.parse(new TextDecoder().decode(t));A=[...DADOS,...c.animes].map(monta);TR=c.trilhas;pago=true;indexa()}
async function ativa(cod){const c=normal(cod);if(c.length!=12)throw Error('formato');const e=new TextEncoder(),id=hex(await sub().digest('SHA-256',e.encode('id:'+c))).slice(0,16);
const l=await(await fetch('acessos.json',{cache:'no-store'})).json(),r=tem(l,id)&&l[id];if(!r)throw Error('codigo');
const m=await sub().importKey('raw',e.encode(c),'PBKDF2',false,['deriveKey']),k=await sub().deriveKey({name:'PBKDF2',hash:'SHA-256',salt:e.encode(id),iterations:100000},m,{name:'AES-GCM',length:256},false,['decrypt']);
const raw=new Uint8Array(await sub().decrypt({name:'AES-GCM',iv:de64(r[0])},k,de64(r[1])));await abreConteudo(raw);try{localStorage.setItem(KC,b64(raw))}catch{avisa('Liberado, mas este navegador não guarda o acesso.')}}
// --- recomendação ---
const cos=(a,b)=>{let s=0,x=0,y=0;for(const k in a){x+=a[k]**2;s+=a[k]*(b[k]||0)}for(const k in b)y+=b[k]**2;return x&&y?s/Math.sqrt(x*y):0};
const obra={ghibli:'chihiro',sailor:'sailormoon'},pula=new Set();
function trilha(){const p=E.p,g={};p.gosta.forEach(s=>{for(const[k,v]of Object.entries(vec(S[s][1])))g[k]=(g[k]||0)+v});
const cabe=a=>!p.tempo||(p.tempo=='filme'?a.t=='f':p.tempo=='curta'?a.t=='s'&&a.q<=13:a.t=='s'&&!(a.q<=13));
const c=A.filter(a=>!feito(a.id)&&cabe(a)&&!a.al.some(x=>p.evitar.includes(x))).map(a=>{const li=Object.keys(a.p);let n=.5*cos(g,a.tg)+.5*Math.max(0,...p.gosta.map(s=>cos(vec(S[s][1]),a.tg)))+Math.min(3,li.filter(s=>p.gosta.includes(s)).length)*.14;
if(st(a.id)=='quero')n+=.1;if(li.some(s=>E.d[obra[s]||s]?.nota==5))n+=.18;if(a.al.includes('abuso'))n-=.03;if(typeof a.q=='string'||(a.t=='s'&&a.q>60))n-=.15;if(p.clima)n+=Math.max(...CL[p.clima][1].split(' ').map(k=>a.tg[k]||0))*.17;return{a,n,v:0}});
const out=[];while(c.length&&out.length<10+pula.size){c.forEach(o=>o.v=o.n-.22*Math.max(0,...out.slice(-3).map(z=>cos(z.tg,o.a.tg)))-(out.slice(-2).some(z=>z.m==o.a.m)?.08:0));c.sort((x,y)=>y.v-x.v);out.push(c.shift().a)}
return[...out.filter(a=>!pula.has(a.id)),...out.filter(a=>pula.has(a.id))].slice(0,10)}
function porque(a){const p=E.p,r=Object.keys(a.p).filter(s=>p.gosta.includes(s)).map(s=>[S[s][0],a.p[s]]);if(!r.length){const g=p.gosta.map(s=>[s,cos(vec(S[s][1]),a.tg)]).sort((x,y)=>y[1]-x[1])[0],t=Object.entries(a.tg).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>TG[x[0]]).join(' e ');r.push(g&&g[1]>.35?[S[g[0]][0],`Aqui também há ${t}.`]:['',`Boa porta de entrada para ${t}.`])}
if(st(a.id)=='quero')r.push(['','Você já estava de olho nele.']);return r}
const fala=r=>(r[0]?`<b>Se você ama ${r[0]}:</b> `:'')+r[1];
// --- níveis e carimbos ---
const NV=[[0,'Turista','観光客','Ainda na plataforma. O trem já vem.'],[1,'Kouhai','後輩','Novato oficial. Todo senpai começou aqui.'],[5,'Nakama','仲間','Você já é da tripulação.'],[12,'Senpai','先輩','Os novatos já pedem dica para você.'],[25,'Sensei','先生','Você recomenda de cabeça.'],[50,'Lenda','伝説','Otaku lendário. Curvem-se.']];
const vistos=()=>A.filter(a=>st(a.id)=='visto');
const nivel=()=>{const n=vistos().length,i=NV.findLastIndex(x=>n>=x[0]);return{n,i,a:NV[i],p:NV[i+1]}};
const SE=[['始','Primeira parada','Marque um anime como visto',()=>vistos().length>0],['声','Minha voz','Escreva uma opinião',()=>Object.values(E.d).some(e=>e.txt?.trim())],['映','Sessão da meia-noite','Veja 3 filmes',()=>vistos().filter(a=>a.t=='f').length>2],['捨','Sem culpa','Largue um anime',()=>Object.values(E.d).some(e=>e.st=='larguei')],['電','Neon nas veias','Veja 3 de futuro',()=>vistos().filter(a=>a.tg.fut>1).length>2],['古','Raiz','Veja 3 de antes de 2000',()=>vistos().filter(a=>a.ano<2000).length>2],['走','Maratonista','Termine um com mais de 50 episódios',()=>vistos().some(a=>a.t=='s'&&!(a.q<=50))],['旅','Mente aberta','Veja animes de 6 climas',()=>new Set(vistos().flatMap(a=>Object.keys(a.tg).filter(k=>a.tg[k]>2))).size>5],['心','Coração mole','Dê 5 estrelas a um que emociona',()=>A.some(a=>a.tg.mel>2&&E.d[a.id]?.nota==5)],['極','Passaporte cheio','Veja 20 animes',()=>vistos().length>19]];
// --- telas ---
const chip=(id,t,on,at)=>`<button class="c" data-${at}="${id}" aria-pressed="${!!on}">${esc(t)}</button>`;
const tranca=(t,x)=>`<div class="cadeado"><p class="tit" style="font-size:21px">${t}</p><p>${x}</p><a class="b p" href="#acesso">Abrir o Passaporte</a></div>`;
const cz=(a,x)=>`<button class="cz" data-a="${a.id}"><span class="foto">${img(a)}</span><b>${a.n}</b><small>${x}</small></button>`;
const tk=(a,r)=>`<button class="tk" data-a="${a.id}"><span class="foto">${img(a)}</span><span class="d"><h3>${a.n}</h3><span class="meta">${dur(a)}</span><span>${r}</span></span></button>`;
function hoje(){const t=trilha(),a=t[0],p=E.p;
$('principal').innerHTML=a?`<div class="foto">${img(a,1)}</div><div class="dentro"><div><span class="jp" lang="ja">今日の一本</span><p class="lab">Seu anime de hoje</p></div><h1>${a.n}</h1><p class="meta">${dur(a)}, ${a.ano}</p><p>${a.s}</p><p class="fala">${fala(porque(a)[0])}</p><p style="margin-top:8px"><b>Sem desperdiçar tempo:</b> ${a.te}</p><div class="row"><button class="b p" data-comeca="${a.id}">Vou ver este</button><button class="b" data-pula="${a.id}">Hoje não</button><button class="b" data-a="${a.id}">Saber mais</button></div></div>`:`<div class="dentro" style="grid-column:1/-1"><h1>Nenhum trem nesta linha</h1><p>Nenhum anime cabe nesses filtros. Mude o clima ou o tempo aqui embaixo, ou reveja o que você prefere evitar.</p></div>`;
$('climas').innerHTML=Object.entries(CL).map(([k,v])=>chip(k,v[0],p.clima==k,'clima')).join('');$('tempos').innerHTML=Object.entries(TP).map(([k,v])=>chip(k,v,p.tempo==k,'tempo')).join('');
const r=t.slice(1,pago?10:LIVRE);$('trilha').innerHTML=r.map(a=>`<li>${tk(a,fala(porque(a)[0]))}</li>`).join('')+(pago||t.length<=LIVRE?'':`<li>${tranca('Sua trilha tem 10 paradas','No grátis você vê as 3 primeiras. O Passaporte mostra todas e escolhe entre 100 animes.')}</li>`)}
function gosto(){const g=k=>chip(k,S[k][0],E.p.gosta.includes(k),'g');$('q1').innerHTML=Object.keys(S).filter(k=>!SA.includes(k)).map(g).join('');$('q1b').innerHTML=SA.map(g).join('');
$('q2').innerHTML=A.map(a=>chip(a.id,a.n,feito(a.id),'vi')).join('');$('q3').innerHTML=A.filter(a=>!feito(a.id)).map(a=>chip(a.id,a.n,st(a.id)=='quero','olho')).join('');$('q4').innerHTML=Object.entries(AL).map(([k,v])=>chip(k,v,E.p.evitar.includes(k),'ev')).join('')}
let aberta=-1;function trilhas(){if(!pago){$('tr').innerHTML=TITULOS.map(([n,d,m])=>`<button data-ac><span class="foto"><img class="art" src="arte/${m}.jpg" alt="" loading="lazy"></span><span class="d"><span class="tit">${n}</span><span>${d}</span><span class="lab">No Passaporte</span></span></button>`).join('');$('trAberta').innerHTML='';return}
$('tr').innerHTML=TR.map(([n,d,l,m],i)=>{const v=l.filter(x=>st(x)=='visto').length;return`<button data-tr="${i}" aria-expanded="${aberta==i}"><span class="foto"><img class="art" src="arte/${m}.jpg" alt="" loading="lazy"></span><span class="d"><span class="tit">${n}</span><span>${d}</span><span class="lab">${v} de ${l.length} vistos</span></span></button>`}).join('');
$('trAberta').innerHTML=aberta<0?'':`<h2 id="trT" tabindex="-1" style="margin-block:14px">${TR[aberta][0]}</h2><ol class="trilha">${TR[aberta][2].map(x=>`<li>${tk(by[x],(st(x)?`<b>${ST[st(x)]}.</b> `:'')+by[x].te)}</li>`).join('')}</ol>`}
let gen='';function catalogo(){const nor=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=nor($('busca').value.trim());$('gen').innerHTML=['','act','ave','fan','fut','hum','rom','mel','mis','aco','sur','est','jaz','esp'].map(k=>chip(k,k?TG[k][0].toUpperCase()+TG[k].slice(1):'Todos',gen==k,'gen')).join('');
const l=A.filter(a=>nor(a.n).includes(q)&&(!gen||(a.tg[gen]||0)>1)).sort((x,y)=>x.n.localeCompare(y.n,'pt'));$('qt').textContent=l.length?`${l.length} ${l.length==1?'anime':'animes'}`:'Nenhum anime com esse nome aqui ainda.';$('grade').innerHTML=l.map(a=>cz(a,st(a.id)?ST[st(a.id)]:dur(a))).join('')+(pago?'':tranca(`Mais ${TOTAL-DADOS.length} animes`,'De Evangelion a Bocchi the Rock!, no Passaporte.'))}
function diario(){const v=nivel(),f=v.p?v.p[0]-v.n:0;$('nivel').innerHTML=`<span class="jp" lang="ja">${v.a[2]}</span><h1 style="font-size:clamp(30px,5vw,48px)">Nível: ${v.a[1]}</h1><p>${v.a[3]}</p><div class="barra" role="img" aria-label="${v.n} animes vistos"><i style="width:${v.p?Math.max(3,100*(v.n-v.a[0])/(v.p[0]-v.a[0])):100}%"></i></div><p class="lab">${v.n} ${v.n==1?'visto':'vistos'}${v.p?`. ${f==1?'Falta 1':'Faltam '+f} para virar ${v.p[1]}.`:'.'}</p>`;
const g=['vendo','quero','visto','larguei'].map(s=>[s,A.filter(a=>st(a.id)==s)]).filter(x=>x[1].length);
$('listas').innerHTML=g.length?g.map(([s,l])=>`<h2>${ST[s]}</h2><div class="grade">${l.map(a=>{const e=E.d[a.id];return cz(a,e.nota?`<span aria-label="${e.nota} de 5 estrelas">${'★'.repeat(e.nota)}</span>${e.txt?' com opinião':''}`:s=='quero'?dur(a):'Toque para opinar')}).join('')}</div>`).join(''):`<div class="kippu"><img src="arte/mascote.jpg" alt=""><p class="fala">Seu diário está em branco, e isso é emocionante. Toque em “Vou ver este” na tela Hoje para começar.</p></div>`;
$('selos').innerHTML=pago?`<div class="car">${SE.map(([k,n,d,t])=>{const ok=t();return`<div class="selo ${ok?'ok':''}"><i lang="ja">${k}</i><b>${n}</b><span>${ok?'Conquistado':d}</span></div>`}).join('')}</div>`:tranca('10 carimbos para conquistar','Cada marco da sua jornada vira um selo no Passaporte.')}
function manual(){$('guia').innerHTML=GUIA.map(([p,r],i)=>`<details ${i?'':'open'}><summary>${p}</summary><p>${r}</p></details>`).join('');$('glos').innerHTML=GLOS.map(([t,j,d])=>`<div class="painel"><span class="jp" lang="ja">${j}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
function acesso(){$('acesso').innerHTML=pago?`<div class="kippu"><img src="arte/mascote.jpg" alt=""><p class="fala">Passaporte carimbado! Os ${A.length} animes, as trilhas prontas, os carimbos e as opiniões sem limite estão liberados neste aparelho.</p></div><div><a class="b p" href="#hoje">Seguir viagem</a></div>`:`<div><span class="jp" lang="ja">切符</span><h2>Abra o Passaporte completo</h2></div><div class="painel dentro"><ul><li>Trilha pessoal com 10 paradas, escolhida entre 100 animes</li><li>12 trilhas prontas, de “Depois de Cowboy Bebop” a “Dia ruim? Entre aqui”</li><li>Opiniões e cartões para stories sem limite</li><li>10 carimbos para conquistar</li></ul><p class="tit" style="font-size:30px">R$ ${esc(CONFIG.preco)}</p><p>Pagamento único. Sem mensalidade.</p><div>${/^https:\/\//.test(CONFIG.checkout)?`<a class="b p" href="${esc(CONFIG.checkout)}">Comprar agora</a>`:'<p class="lab">As vendas abrem em breve.</p>'}</div></div><form class="painel dentro" id="fc"><label class="campo" for="cod"><span class="lab">Já tenho um código</span><input type="text" id="cod" placeholder="OTK-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div><button class="b s">Ativar</button></div><p id="fm" role="alert"></p></form>`}
function tudo(){hoje();gosto();trilhas();catalogo();diario();acesso()}
// --- ficha ---
let foco=null,urlC=null;
const opinioes=()=>Object.entries(E.d).filter(([,e])=>e.txt?.trim()||e.pers?.trim()).map(x=>x[0]);
function abre(id){const a=by[id];if(!a)return;const e=E.d[id]||{},pode=pago||opinioes().length<LIVRE||opinioes().includes(id);foco=id;$('topoD').innerHTML=img(a,1);
$('dc').innerHTML=`<div><h2 id="dt">${a.n}</h2><p class="meta">${dur(a)}, ${a.ano}</p></div><p>${a.s}</p><div class="fala">${porque(a).map(x=>`<p>${fala(x)}</p>`).join('')}</div><p style="margin-top:8px"><b>Sem desperdiçar tempo:</b> ${a.te}</p><p><b>Alertas:</b> ${a.al.length?a.al.map(x=>AL[x].toLowerCase()).join(', '):'nenhum dos que acompanhamos'}.</p><div><a class="b s" target="_blank" rel="noopener" href="https://www.justwatch.com/br/busca?q=${encodeURIComponent(a.n)}">Onde assistir no Brasil</a></div><div class="campo"><span class="lab">Em que pé vocês estão?</span><div class="row" id="sts"></div></div><h3>Sua opinião</h3><div class="est" id="est" role="group" aria-label="Nota"></div>${pode?`<label class="campo" for="pers"><span class="lab">Personagem favorito</span><input type="text" id="pers" maxlength="40" value="${esc(e.pers)}"></label><label class="campo" for="txt"><span class="lab">O que você achou?</span><textarea id="txt" maxlength="280">${esc(e.txt)}</textarea></label>`:tranca('Você já escreveu 3 opiniões','No Passaporte não há limite.')}<div class="row"><button class="b p" id="gera">Criar cartão para stories</button></div><div id="cartao" class="campo"></div>`;det();if(!$('d').open)$('d').showModal();$('d').scrollTop=0}
function det(){const e=E.d[foco]||{};$('sts').innerHTML=Object.entries(ST).map(([k,v])=>chip(k,v,e.st==k,'st')).join('');$('est').innerHTML=[1,2,3,4,5].map(i=>`<button data-n="${i}" class="${i<=(e.nota||0)?'on':''}" aria-label="${i} de 5" aria-pressed="${e.nota==i}">★</button>`).join('')}
async function cartao(){const a=by[foco],e=E.d[foco]||{},c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');try{await Promise.all([document.fonts.load('80px "Dela Gothic One"','Aã'),document.fonts.load('800 40px "M PLUS Rounded 1c"','Aã'),document.fonts.load('80px "Dela Gothic One"','今日の一本感想')])}catch{}
const T='"Dela Gothic One",sans-serif',C='"M PLUS Rounded 1c",sans-serif',ink='#17131f';
const quebra=(t,max,lin)=>{const w=[];let l='';for(const p of t.split(/\s+/)){if(l&&x.measureText(l+' '+p).width>max){w.push(l);l=p}else l=l?l+' '+p:p}w.push(l);const v=w.slice(0,lin);if(w.length>lin)v[lin-1]+='…';return v};
const im=new Image();im.src=`arte/${a.m}.jpg`;await im.decode();const F=foto(a);
x.fillStyle='#ffd92e';x.fillRect(0,0,1080,1920);x.fillStyle='#17131f1c';for(let i=0;i<54;i++)for(let j=0;j<96;j++){x.beginPath();x.arc(i*20+10,j*20+10,3,0,7);x.fill()}
// painel da arte, com corte diagonal de mangá
x.save();x.beginPath();x.moveTo(60,170);x.lineTo(1020,170);x.lineTo(1020,960);x.lineTo(60,1070);x.closePath();x.clip();const lw=im.width/F.z,lh=lw*900/960,sx=(im.width-lw)*F.x/100,sy=Math.max(0,(im.height-lh)*F.y/100);if(F.f){x.translate(1080,0);x.scale(-1,1)}x.drawImage(im,sx,sy,lw,Math.min(lh,im.height-sy),60,170,960,900);x.restore();
x.strokeStyle=ink;x.lineWidth=10;x.beginPath();x.moveTo(60,170);x.lineTo(1020,170);x.lineTo(1020,960);x.lineTo(60,1070);x.closePath();x.stroke();
x.fillStyle='#fff';x.beginPath();x.moveTo(60,1100);x.lineTo(1020,990);x.lineTo(1020,1740);x.lineTo(60,1740);x.closePath();x.fill();x.stroke();
x.fillStyle=ink;x.textAlign='left';x.font='50px '+T;x.fillText('Passaporte Otaku',60,115);
x.fillStyle='#df2f27';x.font='38px '+T;x.fillText(e.st&&e.st!='quero'?'感想':'今日の一本',110,1180);
x.fillStyle=ink;x.font='66px '+T;let y=1262;for(const l of quebra(a.n,860,2)){x.fillText(l,110,y,860);y+=78}
if(e.nota){x.font='68px sans-serif';for(let i=0;i<5;i++){x.fillStyle=i<e.nota?'#df2f27':'#d5d1dc';x.fillText('★',106+i*78,y+10)}y+=84}
x.fillStyle=ink;x.font='700 39px '+C;const corpo=e.txt?.trim()||(e.st&&e.st!='quero'?'':a.s);for(const l of corpo?quebra(corpo,850,Math.max(2,Math.floor((1690-(e.pers?.trim()?56:0)-y)/52))):[]){x.fillText(l,110,y+6);y+=52}
if(e.pers?.trim()){x.font='800 37px '+C;x.fillStyle='#df2f27';x.fillText('Favorito: '+e.pers.trim(),110,Math.min(y+20,1705),850)}
x.fillStyle=ink;x.font='800 40px '+C;x.fillText({quero:'Na minha lista',vendo:'Assistindo agora',visto:'Já vi. Nível: '+nivel().a[1],larguei:'Larguei sem culpa'}[e.st]||'Minha próxima parada',60,1830);
const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(urlC)URL.revokeObjectURL(urlC);urlC=URL.createObjectURL(blob);$('cartao').innerHTML=`<img src="${urlC}" alt="Cartão sobre ${esc(a.n)}"><div class="row" style="justify-content:center"><button class="b s" id="baixa">Compartilhar ou baixar</button></div>`;$('cartao').scrollIntoView({block:'nearest'});
const arq=new File([blob],'passaporte-'+a.id+'.png',{type:'image/png'});$('baixa').onclick=async()=>{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[arq]})){try{await navigator.share({files:[arq]})}catch{}return}const l=document.createElement('a');l.href=urlC;l.download=arq.name;l.click()}}
// --- eventos ---
const alt=(l,v)=>l.includes(v)?l.filter(x=>x!=v):[...l,v];
document.addEventListener('click',ev=>{const b=ev.target.closest('button,a');if(!b)return;if(b.tagName=='A'){if(b.hash=='#acesso'&&$('d').open)$('d').close();return}const s=b.dataset;let r;
if('a'in s)return abre(s.a);if('ac'in s)return void(location.hash='#acesso');if(b.id=='fecha')return $('d').close();
if(b.id=='gera'){b.disabled=true;cartao().catch(()=>$('cartao').textContent='Não consegui criar o cartão. Tente de novo.').finally(()=>b.disabled=false);return}
if(b.id=='leva'){const u=link(),i=$('lk');i.hidden=false;i.value=u;const ok=()=>avisa('Link copiado');navigator.clipboard?navigator.clipboard.writeText(u).then(ok,()=>i.select()):i.select();return}
if('st'in s){marca(foco,{st:st(foco)==s.st?'':s.st});det();r=`#sts [data-st="${s.st}"]`}
else if('n'in s){marca(foco,{nota:E.d[foco]?.nota==+s.n?0:+s.n,st:st(foco)||'visto'});det();r=`#est [data-n="${s.n}"]`}
else if('comeca'in s){marca(s.comeca,{st:'vendo'});tudo();avisa('Embarcou! Já está no seu diário.');return abre(s.comeca)}
else if('pula'in s){if(pula.has(s.pula))pula.clear();pula.add(s.pula);hoje();document.querySelector('[data-pula]')?.focus({preventScroll:true});return}
else if('clima'in s){E.p.clima=s.clima;pula.clear();salvaP();r=`[data-clima="${s.clima}"]`}
else if('tempo'in s){E.p.tempo=s.tempo;pula.clear();salvaP();r=`[data-tempo="${s.tempo}"]`}
else if('g'in s){E.p.gosta=alt(E.p.gosta,s.g);salvaP();r=`[data-g="${s.g}"]`}
else if('ev'in s){E.p.evitar=alt(E.p.evitar,s.ev);salvaP();r=`[data-ev="${s.ev}"]`}
else if('vi'in s){marca(s.vi,{st:feito(s.vi)?'':'visto'});r=`[data-vi="${s.vi}"]`}
else if('olho'in s){marca(s.olho,{st:st(s.olho)=='quero'?'':'quero'});r=`[data-olho="${s.olho}"]`}
else if('gen'in s){gen=s.gen;catalogo();document.querySelector(`[data-gen="${gen}"]`)?.focus();return}
else if('tr'in s){aberta=aberta==+s.tr?-1:+s.tr;trilhas();$('trT')?.focus();$('trT')?.scrollIntoView();return}
else return;tudo();if(r)document.querySelector(r)?.focus({preventScroll:true})});
document.addEventListener('input',ev=>{const i=ev.target.id;if(i=='busca')return catalogo();if((i=='txt'||i=='pers')&&foco)marca(foco,{[i]:ev.target.value,st:st(foco)||'visto'})});
document.addEventListener('submit',async ev=>{if(ev.target.id!='fc')return;ev.preventDefault();const b=ev.target.querySelector('button');b.disabled=true;$('fm').textContent='Conferindo…';try{await ativa($('cod').value);tudo();scrollTo(0,0)}catch(e){$('fm').textContent=e.message=='formato'?'O código tem este formato: OTK-XXXX-XXXX-XXXX.':e.message=='codigo'?'Não encontrei esse código. Confira se copiou inteiro.':'Não consegui conferir agora. Veja sua internet e tente de novo.'}b.disabled=false});
$('d').addEventListener('click',e=>{if(e.target==$('d'))$('d').close()});$('d').addEventListener('close',()=>{foco=null;tudo()});
const VS=['hoje','gosto','trilhas','catalogo','diario','manual','acesso'];
async function rota(){if(location.hash.startsWith('#levar=')){recebe();tudo()}
if(location.hash.startsWith('#codigo=')){const c=decodeURIComponent(location.hash.slice(8));history.replaceState(null,'','#acesso');if(!pago)try{await ativa(c);tudo()}catch{avisa('Não consegui ativar por este link. Digite o código.')}}
let h=location.hash.slice(1);if(!VS.includes(h))h='hoje';if(h=='hoje'&&vazio()){h='gosto';history.replaceState(null,'','#gosto')}for(const v of VS)$('v-'+v).hidden=v!=h;document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+(h=='gosto'?'hoje':h)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)}
addEventListener('hashchange',rota);
$('embarca').addEventListener('click',()=>{if(vazio())return avisa('Escolha pelo menos um para o Kippu ter por onde começar.');location.hash='#hoje'});
(async()=>{manual();tudo();const k=(()=>{try{return localStorage.getItem(KC)}catch{}})();if(k)try{await abreConteudo(de64(k));tudo()}catch{avisa('Não consegui abrir a parte paga agora. Se continuar, digite seu código de novo.')}await rota();if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})})();
