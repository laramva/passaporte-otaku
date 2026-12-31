'use strict';
/* Recomendador. Puro: recebe tudo por parâmetro, não toca na tela nem no localStorage.
   A: animes já montados ({id,t,q,ano,tg,al,m,p,...}); S: gostos {id:[nome,'tag3 tag2']}; CL: climas.
   perfil: {gosta,evitar,clima,tempo}; diario: E.d; hoje: número do dia (dias desde 1970, no fuso da pessoa);
   semente: número sorteado UMA vez por pessoa e guardado; mostrou: {id:[ultimoDia,vezes,diaAnterior,ultimoDiaEm1o,anteriorEm1o]}; adiou: {id:dia do "Hoje não"} */
const vecR=s=>{const o={};s.split(' ').forEach(x=>o[x.slice(0,3)]=+x.slice(3));return o};
const sorte=(...k)=>{let h=2166136261;for(const c of k.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);return((h^h>>>15)>>>0)/4294967296};
const OBRA={ghibli:['chihiro','totoro','kiki','laputa','howl','mononoke'],sailor:['sailormoon','sakuracc'],bebop:['bebop'],akira:['akira'],demon:['demon'],danda:['danda'],naruto:['naruto']};

// quem dirigiu, para puxar obras da mesma pessoa; e as que pedem mais paciência de quem está começando
const DIR=Object.fromEntries(Object.entries({"Shinichiro Watanabe":"bebop champloo dandy","Satoshi Kon":"perfect paprika millennium godfathers","Masaaki Yuasa":"tatami pingpong noite eizouken","Hayao Miyazaki":"chihiro totoro kiki laputa howl mononoke","Naoko Yamada":"voz kon","Makoto Shinkai":"nome garden","Mamoru Hosoda":"wolf summer toki","Keiichiro Saito":"frieren bocchi","Tetsuro Araki":"aot death","Hiroyuki Imaishi":"gurren edge","Takahiro Omori":"natsume baccano","Tatsuyuki Nagai":"toradora anohana"}).flatMap(([d,l])=>l.split(' ').map(i=>[i,d])));
const DIFICIL='tatami lain eva paprika flcl onepiece monster orb gits'.split(' ');

function preparaR(A,S){ // roda uma vez, quando o catálogo carrega (e de novo após a ativação)
  const df={};A.forEach(a=>Object.keys(a.tg).forEach(k=>df[k]=(df[k]||0)+1));
  const peso=k=>Math.log(1+A.length/(df[k]||1));                       // gosto raro (jazz, esporte) pesa mais que gosto comum
  const sim=(x,y)=>{let s=0,a=0,b=0;for(const k in x){const w=peso(k);a+=w*x[k]**2;s+=w*x[k]*(y[k]||0)}for(const k in y)b+=peso(k)*y[k]**2;return a&&b?s/Math.sqrt(a*b):0};
  const af={},media={},ids=Object.keys(S),vs=Object.fromEntries(ids.map(s=>[s,vecR(S[s][1])]));
  A.forEach(a=>{af[a.id]=Object.fromEntries(ids.map(s=>[s,sim(vs[s],a.tg)+(a.p[s]?.3:0)]));media[a.id]=ids.reduce((n,s)=>n+af[a.id][s],0)/ids.length});
  return{sim,af,media}}

/* O que valia ANTES de hoje: por isso recarregar no mesmo dia não muda nada */
const antes=(m,hoje)=>{if(!m)return null;const h=m[0]==hoje,dia=h?m[2]:m[0],em1=m[3]==hoje?m[4]:m[3];return dia==null?null:{dia,vezes:h?m[1]-1:m[1],em1}};

function trilhaR({A,CL,base,perfil:p,diario:d={},hoje,semente=1,mostrou={},adiou={},n=10}){
  const{sim,af,media}=base,by=Object.fromEntries(A.map(a=>[a.id,a])),st=id=>d[id]?.st||'';
  const amados=new Set(p.gosta.flatMap(s=>OBRA[s]?.length==1?OBRA[s]:[])); // marcou Cowboy Bebop como gosto: já conhece, não indicar
  const viu=id=>['vendo','visto','larguei'].includes(st(id))||amados.has(id);
  const novato=Object.values(d).filter(e=>e.st=='visto').length<3;
  const amou=A.filter(a=>(d[a.id]?.nota>=4&&st(a.id)!='larguei')||(amados.has(a.id)&&!d[a.id]?.nota)),fugiu=A.filter(a=>st(a.id)=='larguei'||(d[a.id]?.nota>0&&d[a.id].nota<=2));
  const cabe=a=>!p.tempo||(p.tempo=='filme'?a.t=='f':p.tempo=='curta'?a.t=='s'&&a.q<=13:a.t=='s'&&!(a.q<=13));
  const cand=A.filter(a=>!viu(a.id)&&cabe(a)&&!a.al.some(x=>p.evitar.includes(x))).map(a=>{
    // 1. afinidade própria: quanto combina com ESTA pessoa além do que combina com qualquer uma
    const g=p.gosta.map(s=>[s,af[a.id][s]-.55*media[a.id]]).sort((x,y)=>y[1]-x[1]);
    let v=g.length?.6*g[0][1]+.25*(g[1]?.[1]??g[0][1])+.15*g.reduce((t,x)=>t+x[1],0)/g.length:0;
    // 2. diário: nota 4 e 5 puxam parecidos; nota 1, 2 e "larguei" afastam
    let pai=null;if(amou.length){const m=amou.map(x=>[x,sim(x.tg,a.tg)*(d[x.id]?.nota==5?1:.7)]).sort((x,y)=>y[1]-x[1])[0];v+=.3*m[1];if(m[1]>.62)pai=m[0].id;const irmao=amou.find(x=>x.dir&&x.dir==a.dir);if(irmao){v+=.07;pai=irmao.id}}
    if(fugiu.length)v-=.22*Math.max(...fugiu.map(x=>sim(x.tg,a.tg)))**2;
    // 3. momento e cuidado
    if(p.clima)v+=.2*Math.max(...CL[p.clima][1].split(' ').map(k=>a.tg[k]||0))/3*1.6;
    if(st(a.id)=='quero')v+=.12;if(novato&&a.dificil)v-=.04;if(a.al.includes('abuso'))v-=.05;if(typeof a.q=='string'||(a.t=='s'&&a.q>60))v-=.12;
    // 4. memória: o que já apareceu nos últimos dias descansa; o que foi recusado some por 21 dias
    const m=antes(mostrou[a.id],hoje);if(m)v-=Math.min(.36,.14*m.vezes)*Math.exp(-(hoje-m.dia)/10);
    const fora=adiou[a.id]!=null&&hoje-adiou[a.id]<21;
    // 5. variação do dia: só desempata entre bons. Muda uma vez por dia, nunca ao recarregar
    v+=.09*sorte(semente,hoje,a.id);
    return{a,v,foi1:!!m&&m.em1!=null&&hoje-m.em1<5,dono:g[0]?.[0]||'',pai,fora,motivos:g.filter(x=>a.p[x[0]]).map(x=>x[0])}});
  const out=[],uso={};
  const tira=(fil)=>{let m=null,mv=-9;for(const c of cand){if(out.includes(c)||c.fora||(fil&&!fil(c)))continue;
    const parecido=Math.max(0,...out.slice(-4).map(o=>sim(o.a.tg,c.a.tg)));
    const v=c.v+(out.length>5?.2*sorte(semente,hoje,c.a.id,7):0)-.2*parecido-.07*(uso[c.dono]||0)-(out.slice(-3).some(o=>o.a.m==c.a.m)?.06:0);if(v>mv){mv=v;m=c}}
    if(m){out.push(m);uso[m.dono]=(uso[m.dono]||0)+1}return m};
  while(out.length<n){
    const k=out.length;let ok=null;
    if(k==0&&p.gosta.length)ok=tira(c=>c.motivos.length&&!c.foi1&&!c.a.al.includes('abuso'))||tira(c=>c.motivos.length&&!c.foi1);    // a primeira tem motivo escrito à mão e não repete a dos últimos 4 dias
    else if(k>0&&k<Math.min(p.gosta.length,5))ok=tira(c=>!uso[c.dono]);                     // cada gosto marcado aparece cedo
    else if(k==5)ok=tira(c=>!c.motivos.length&&!c.pai);                                      // parada surpresa: perto do gosto, fora do óbvio
    if(!ok&&!tira())break;if(k==5&&ok)ok.surpresa=true}
  if(out.length<n)cand.filter(c=>c.fora&&!out.includes(c)).sort((x,y)=>y.v-x.v).slice(0,n-out.length).forEach(c=>out.push(c));
  return out.map(o=>({id:o.a.id,dono:o.dono,motivos:o.motivos,pai:o.pai,surpresa:!!o.surpresa}))}

/* Chamar quando a tela Hoje mostra a trilha (pode chamar várias vezes no mesmo dia) */
function anotaR(mostrou,ids,hoje){ids.slice(0,3).forEach((id,i)=>{let m=mostrou[id];if(!m)m=mostrou[id]=[hoje,1,null,null,null];else if(m[0]<hoje){m[2]=m[0];m[0]=hoje;m[1]=Math.min(9,m[1]+1)}
if(i==0&&m[3]!=hoje){m[4]=m[3];m[3]=hoje}});for(const id in mostrou)if(hoje-mostrou[id][0]>60)delete mostrou[id];return mostrou}
if(typeof module!='undefined')module.exports={preparaR,trilhaR,anotaR,vecR,sorte};
