(function(){
/* cada etapa é uma página; o que não existe nesta página vira um elemento solto e não atrapalha */
var solto={},$=function(i){return document.getElementById(i)||solto[i]||(solto[i]=document.createElement('textarea'))},aqui=function(i){return !!document.getElementById(i)},
RAIZ=new URL('.',document.currentScript.src).href,ir=function(p){location.href=RAIZ+p},
ses=function(k,v){try{if(v==null){v=sessionStorage.getItem(k)||'';return v}sessionStorage.setItem(k,v)}catch(x){return''}},
e=FCW.e,rs=FCW.rs,T=FC.TIPOS,nb=FC.nb,R,buscando=false;
function zero(p){return{o:Object.assign(FC.exemplo(),{circ:[],extra:[]}),ex:false,p:p||{},q:{},esc:{},usa:'medio',mao:0,marg:0,cli:'',id:''}}
var D=zero(),salvo=null;
try{var g=JSON.parse(localStorage.getItem('fc_orc')||'null');if(g&&g.o&&Array.isArray(g.o.circ)&&!g.ex)D=g}catch(x){}
function num(v){v=parseFloat(String(v).replace(/\./g,function(p,i,s){return s.indexOf(',')>=0?'':'.'}).replace(',','.'));return isFinite(v)&&v>=0?v:0}
function salvaLocal(){try{var t=JSON.stringify(D);localStorage.setItem('fc_orc',t);salvo=t}catch(x){}}
var OPC=[['menor','Mais barato'],['medio','Médio'],['maior','Mais caro']];
if(!D.esc)D.esc={};if(!D.usa)D.usa='medio';
function escolha(m){return D.esc[m.id]||D.usa}
function valor(m,k){var p=D.p[m.id];return p&&p.medio?(p[k]||p.medio)/m.emb:0}
function preco(m){var p=D.p[m.id];return!p?0:p.manual!=null?p.manual:valor(m,escolha(m))}
function qtd(m){var q=D.q[m.id];return q!=null?q:m.qtd}

/* voltou para esta página e o orçamento mudou em outra: abre de novo com o valor certo */
function confere(){try{if(salvo&&!buscando&&localStorage.getItem('fc_orc')!==salvo)location.reload()}catch(x){}}
window.addEventListener('pageshow',function(ev){if(ev.persisted)confere()});document.addEventListener('visibilitychange',function(){if(!document.hidden)confere()});
window.addEventListener('beforeunload',function(ev){if(buscando){ev.preventDefault();ev.returnValue=''}});

/* ---------- quadro desenhado ---------- */
var LARGO=window.matchMedia('(min-width:561px)');
/* na página inicial o quadro é só um exemplo: não mexe no orçamento da pessoa */
function desenha(){if(!aqui('demo'))return pinta();var d=D,r=R;D={o:FC.exemplo()};R=FC.materiais(D.o);pinta();D=d;R=r;$('qobs').textContent='Exemplo do que sai daqui: o quadro de uma casa pequena.'}
function pinta(){
 var h='',q=R.quadro,f=+D.o.fases,col=LARGO.matches?12:8,pos=0,usados=0,vagos=0,
 fio=function(n,neu){var s='';for(var i=0;i<n;i++)s+='<b'+(neu&&i===n-1?' class="a"':i===1?' class="v"':'')+'></b>';return'<i>'+s+'</i>'},
 livre='<span class="mod livre" aria-hidden="true"></span>',
 poe=function(p,cl,t,b,extra){while(pos%col+p>col){h+=livre;pos++;vagos++} /* não cabe no fim do trilho: passa para o de baixo */
  h+='<button type="button" class="mod p'+p+' '+cl+'" style="grid-column:span '+p+'" '+extra+'>'+t+'<span>'+b[0]+'</span><span class="al"></span><em>'+e(b[1])+'</em><small>'+(b[2]||'&nbsp;')+'</small></button>';pos+=p;usados+=p};
 if(q){poe(f,'',fio(f),[R.geral.dj+' A','Geral'],'data-ir="caixa" aria-label="Disjuntor geral de '+R.geral.dj+' ampères"');
  for(var i=0;i<q.dps;i++)poe(1,'dps',fio(1,i===q.dps-1),['DPS','Raio',i===q.dps-1?'N':'F'+(i+1)],'data-ir="caixa" aria-label="Protetor contra raio"');
  q.drl.forEach(function(z){poe(z[0],'dr',fio(z[0],true),[(z[0]>2?'DR ':'')+z[1]+' A','Contra choque','30 mA'],'data-ir="caixa" aria-label="Interruptor DR, protege contra choque"')})}
 R.circ.forEach(function(c,i){var o=D.o.circ[i];poe(c.polos,c.avisos.length?'ruim':'',fio(c.polos),[c.dj+' A',FC.etiqueta(o),String(i+1)],'data-ir="c'+i+'" aria-label="Circuito '+(i+1)+', '+e(FC.etiqueta(o))+', '+e(o.nome)+', '+c.dj+' ampères'+(c.avisos.length?', com aviso':'')+'"')});
 if(q)for(i=usados+vagos;i<q.tam;i++)h+=livre;
 $('trilhos').innerHTML=h;
 var leg=R.circ.map(function(c,i){var o=D.o.circ[i];return'<li><b>'+(i+1)+'. '+e(FC.etiqueta(o))+'</b> '+e(o.nome)+', '+c.dj+' A</li>'}).join('');$('legenda').innerHTML=leg;$('ilegenda').innerHTML=leg;
 $('qtit').textContent=q?'Quadro de '+q.tam+' módulos':'Circuitos';$('qres').textContent=(R.geral.total/1000).toFixed(1).replace('.',',')+' kW instalados';
 $('qobs').textContent=q?'Geral de '+R.geral.dj+' A, '+(R.geral.fraco?'pequeno para esta carga':'para '+R.geral.I.toFixed(0)+' A de demanda estimada')+'. Toque num disjuntor para mudar o cômodo ou o circuito.':'';
}
if(LARGO.addEventListener)LARGO.addEventListener('change',function(){desenha()});
/* ---------- circuitos ---------- */
function op(v,t,s){return'<option value="'+v+'"'+(String(v)===String(s)?' selected':'')+'>'+t+'</option>'}
function linhaCirc(i){var r=R.circ[i],c=D.o.circ[i];return'<span class="num">'+(i+1)+'</span><b>'+e(c.nome)+(c.local?' <span class="loc">'+e(c.local)+'</span>':'')+'</b><span class="res">'+r.dj+' A, '+nb(r.bit)+' mm²</span><span class="conta">'+(T[c.tipo].pts?c.qtd+' pontos, ':c.tipo==='ind'?c.pinos+' pontas, ':c.qtd>1?c.qtd+' aparelhos, ':'')+r.S+' W em '+r.V+' V, puxa '+r.I.toFixed(1).replace('.',',')+' A</span>'+r.avisos.map(function(a){return'<p class="av alerta">'+e(a)+'</p>'}).join('')+(r.grave.length?'<p class="av alerta"><b>Fora da lista até corrigir.</b></p>':'')}
function circuitos(abre){
 $('circ').innerHTML=D.o.circ.map(function(c,i){var t=T[c.tipo],C=function(k,l,h){return'<div><label for="'+k+i+'">'+l+'</label>'+h+'</div>'},N=function(k,l,min,max,st){return C(k,l,'<input id="'+k+i+'" data-i="'+i+'" data-k="'+k+'" type="number" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+(st||1)+'" value="'+c[k]+'">')},
  X=function(k,l,h){return C(k,l,'<select id="'+k+i+'" data-i="'+i+'" data-k="'+k+'">'+h+'</select>')};
  return'<li id="c'+i+'"><details'+(abre===i?' open':'')+'><summary>'+linhaCirc(i)+'</summary><div class="corpo"><div class="campos">'+
  C('local','Cômodo (vai escrito no disjuntor)','<input id="local'+i+'" data-i="'+i+'" data-k="local" list="locais" maxlength="20" autocomplete="off" placeholder="Sala" value="'+e(c.local||'')+'">')+
  C('nome','Nome','<input id="nome'+i+'" data-i="'+i+'" data-k="nome" maxlength="50" value="'+e(c.nome)+'">')+
  (c.tipo==='ind'?X('pinos','Pontas',op(3,'3 (2P+T)',c.pinos)+op(4,'4 (3P+T, sem neutro)',c.pinos)+op(5,'5 (3P+N+T)',c.pinos))+X('amp','Ampères gravados na tomada',[16,32,63,125].map(function(b){return op(b,b+' A',c.amp)}).join(''))+N('w','Watts do aparelho (0 se não souber)',0,90000):N('qtd',t.pts?'Pontos':'Quantos',1,60)+(c.tipo==='luz'?N('inter','Interruptores',0,60):'')+N('w',c.tipo==='mot'?'Watts (1 cv = 736 W)':'Watts de cada',1,30000))+
  (FC.tri(c)?'':X('v','Tensão',op('fn',(D.o.rede==='220'?'220':'127')+' V',c.v)+(D.o.rede==='220'?'':op('220','220 V',c.v))))+N('dist','Metros até o 1º ponto',1,300)+
  X('bit','Cabo',op(0,'Calcular',c.bit)+FC.BIT.map(function(b){return op(b,nb(b)+' mm²',c.bit)}).join(''))+(c.tipo==='ind'?'':X('dj','Disjuntor',op(0,'Calcular',c.dj)+FC.DJ.slice(0,9).map(function(b){return op(b,b+' A',c.dj)}).join('')))+
  X('ag','Circuitos no mesmo eletroduto',[1,2,3,4,5,6].map(function(b){return op(b,b,c.ag)}).join(''))+
  '</div><label class="ver"><input type="checkbox" data-i="'+i+'" data-k="dr"'+(c.dr?' checked':'')+'> Proteger com DR (área molhada ou externa)</label><div class="acoes">'+(c.falta?'<button type="button" class="botao" data-ok="'+i+'">Conferi, pode montar</button>':'')+'<button type="button" class="botao claro" data-guia="g'+i+'">Como ligar este circuito</button></div><button type="button" class="liga" data-tira="'+i+'">Tirar este circuito</button></div></details></li>'}).join('')||'<li><p>Nenhum circuito ainda. <a href="../">Escreva o que precisa</a>, acrescente abaixo ou <button type="button" class="liga" data-exemplo="1">veja um exemplo</button>.</p></li>'}
/* ---------- lista e preços ---------- */
/* item extra antigo ganha a pesquisa certa */
D.o.extra.forEach(function(x){if(!x.q)for(var k in FC_USO)if(FC_USO[k][0]===x.n)x.q=FC_USOQ[k][0]});
function poeExtra(n,q,qt){var a=D.o.extra.filter(function(x){return x.n===n})[0];if(a)return false;if(D.o.extra.length>=120)return false;var x={n:n,qtd:qt||1};if(q)x.q=q;D.o.extra.push(x);return true}
function lista(){
 var g='',h='',ab={},G={};[].forEach.call(document.querySelectorAll('#lista>details[open]'),function(d){ab[d.getAttribute('data-g')]=1});
 R.lista.forEach(function(m){var x=G[m.g]=G[m.g]||{n:0,s:0,f:0},u=preco(m);x.n++;x.s+=u*qtd(m);if(!u&&qtd(m)>0)x.f++});
 R.lista.forEach(function(m){if(m.g!==g){var x=G[m.g];h+=(g?'</details>':'')+'<details class="grupo" data-g="'+e(m.g)+'"'+(ab[m.g]?' open':'')+'><summary><b>'+e(m.g)+'</b><span class="res">'+(x.s?rs(x.s):'')+'</span><span class="conta">'+x.n+(x.n===1?' material':' materiais')+(x.f?', '+x.f+' sem preço':'')+'</span></summary>';g=m.g}
  var p=D.p[m.id],u=preco(m),id=e(m.id),busca='https://www.google.com/search?tbm=shop&hl=pt-BR&gl=br&q='+encodeURIComponent(m.q);
  h+='<div class="it"><div class="n"><b>'+e(m.n)+'</b>'+(m.nota?'<small>'+e(m.nota)+'</small>':'')+'</div>'+
  '<div><label for="q_'+id+'">Quantidade ('+m.u+')</label><input id="q_'+id+'" data-q="'+id+'" inputmode="decimal" aria-label="Quantidade de '+e(m.n)+' em '+m.u+'" value="'+String(qtd(m)).replace('.',',')+'"></div>'+
  '<div><label for="p_'+id+'">Preço por '+m.u+'</label><input id="p_'+id+'" data-p="'+id+'" inputmode="decimal" aria-label="Preço de '+e(m.n)+' por '+m.u+'" placeholder="R$" value="'+(u?u.toFixed(2).replace('.',','):'')+'"></div><div class="t">'+(u?rs(u*qtd(m)):'')+'</div>'+
  (p&&p.medio&&p.maior>p.menor?'<div class="opc" role="group" aria-label="Qual preço usar em '+e(m.n)+'">'+OPC.map(function(o){var lj=o[0]==='medio'?null:(p.lojas||[]).filter(function(l){return Math.abs(l.preco-p[o[0]])<.005})[0];return'<button type="button" data-esc="'+id+'" data-k="'+o[0]+'" aria-pressed="'+(p.manual==null&&escolha(m)===o[0])+'">'+o[1]+'<b>'+rs(p[o[0]])+'</b><small>'+(o[0]==='medio'?p.n+' ofertas':lj?e(lj.loja):'')+(m.loja?(o[0]==='medio'||lj?', ':'')+e(m.loja):'')+'</small></button>'}).join('')+'</div>':'')+
  '<details><summary>'+(p&&p.manual!=null?'Preço digitado por você':p&&p.medio?p.n+(p.n===1?' oferta':' ofertas')+' de '+rs(p.menor)+' a '+rs(p.maior)+(p.data?', em '+e(String(p.data).slice(0,10)):''):p?'Nenhuma oferta certa no Google':'Sem preço ainda')+'</summary>'+
  (p&&p.lojas&&p.lojas.length?'<ul>'+p.lojas.map(function(l){return'<li>'+rs(l.preco)+' na '+(/^https:\/\//.test(l.url)?'<a href="'+e(l.url)+'" target="_blank" rel="noopener noreferrer nofollow">'+e(l.loja)+'</a>':e(l.loja))+': '+e(l.nome)+'</li>'}).join('')+'</ul>':'')+
  '<p><a href="'+e(busca)+'" target="_blank" rel="noopener noreferrer">Ver no Google</a>'+(m.x!=null?' <button type="button" class="liga" data-xt="'+m.x+'">Tirar da lista</button>':'')+'</p></details></div>'});
 $('ilista').innerHTML='';$('ilista').innerHTML=R.lista.filter(function(m){return qtd(m)>0}).map(function(m){var u=preco(m)*(1+D.marg/100);return'<tr><td>'+e(m.n)+'</td><td>'+String(qtd(m)).replace('.',',')+' '+e(m.u)+'</td><td>'+(u?rs(u):'')+'</td><td>'+(u?rs(u*qtd(m)):'')+'</td></tr>'}).join('');
 if(h)h+='</details>';$('lista').innerHTML=h||'<p>A lista aparece quando houver um circuito.</p>';
 var com=R.lista.filter(function(m){return D.p[m.id]&&D.p[m.id].medio}),so=!Object.keys(D.esc).some(function(k){return com.some(function(m){return m.id===k})});$('tudo').hidden=!com.length;
 $('otudo').innerHTML=OPC.map(function(o){var t=0;R.lista.forEach(function(m){var p=D.p[m.id];t+=(p&&p.manual!=null?p.manual:valor(m,o[0]))*qtd(m)});return'<button type="button" data-tudo="'+o[0]+'" aria-pressed="'+(so&&D.usa===o[0])+'">'+o[1]+'<b>'+rs(t)+'</b></button>'}).join('');soma()}
/* ---------- ferramentas e respostas da caixa ---------- */
function usar(k){return'<ul class="usar">'+k.map(function(x){var u=FC_USO[x];return'<li><b>'+e(u[0])+'</b>: '+e(u[1])+(u[3]?'. <span class="lim">'+e(u[3][0])+' <a href="'+e(u[3][1])+'" target="_blank" rel="noopener noreferrer">Catálogo</a></span>':'')+'</li>'}).join('')+'</ul><p><button type="button" class="botao claro" data-fer="'+k.join(' ')+'">Pôr na lista de compras</button></p>'}
/* ficha de equipamento: f.g pede engenheiro ou empresa habilitada e só recebe o aviso */
/* equipamentos e dúvidas que têm circuito no simulador */
function simula(t){var k=/^(Chave de partida direta|Chave estrela|Revers[aã]o de motor|Interruptor (simples 1|interm|paralelo|duplo)|Sensor de presença|Quadro de comando de bomba|Pulsador|Tomada USB|Torre sinaliz|Esteira transp|Campainha|Gerador com chave|Rel. falta de fase|Motor Dahlander|Temporizador|Contator|Chave compensadora|Compressor|Pressostato|Cortina.persiana|Central de ilumina|Aquecedor el.trico de passagem)/.test(t)?FC_SIM.acha(t):'';return k?'<p><a class="botao claro" href="'+RAIZ+'simulador/#'+k+'">Simular este circuito</a></p>':''}
function ficha(f,aberta){var li=function(l){return l.map(function(x){return'<li>'+e(x)+'</li>'}).join('')},k=['multi','det','chave','trava'].concat(/ind|com[eé]rcio|gerador|rural|obra/.test(f.a)?['ilhos','cili','amp']:['desc','wago','fita']).concat(/rural|obra/.test(f.a)?['auto']:[]);
 return'<li><details'+(aberta?' open':'')+'><summary><b>'+e(f.t)+'</b><span class="conta">'+e(f.a)+'</span></summary><div class="corpo">'+(f.g?'<p class="alerta">Este serviço pede engenheiro ou empresa habilitada. Aqui não há passo a passo.</p><h4>Separe estas informações para pedir o serviço</h4><ul>'+li(f.d)+'</ul><p class="dica">Peça a ART ou o TRT do responsável.</p>':
 simula(f.t)+'<p>Desligue o disjuntor, trave e confirme com o multímetro que não há tensão.</p><h4>O que vai em cada ponta</h4><p>'+e(f.b)+'</p><h4>Como montar</h4><ol>'+li(f.s)+'</ol><h4>O que usar</h4>'+usar(k)+'<h4>Nunca faça</h4><ul>'+li(f.n)+'</ul><p class="dica">'+(f.l?'Material consultado: <a href="'+e(f.l)+'" target="_blank" rel="noopener noreferrer">'+e(f.l.split('/')[2].replace('www.',''))+'</a>. ':'')+'O texto é técnica geral. Bornes e limites mudam de um modelo para outro: siga o manual do seu.</p>')+'</div></details></li>'}
function carta(p,aberta){var f=(p.f||[]).map(FC_PFONTE).filter(Boolean),li=function(l){return l.map(function(x){return'<li>'+e(x)+'</li>'}).join('')},base=p.p?[]:FC_BASE;
 return'<li><details'+(aberta?' open':'')+'><summary><b>'+e(p.t)+'</b></summary><div class="corpo">'+(p.urg?'<p class="alerta">'+e(p.urg)+'</p>':'')+simula(p.t)+
 (p.c?'<h4>Antes de abrir qualquer coisa</h4><p>Desligue o disjuntor, trave e confirme com o multímetro que não há tensão. Só meça com energia se você é profissional.</p><h4>Causas, da mais comum para a menos comum</h4><ol>'+p.c.map(function(c){return'<li><b>'+e(c[0])+'</b><br>Como saber: '+e(c[1])+'<br>O que fazer: '+e(c[2])+'</li>'}).join('')+'</ol>':'<h4>Como executar</h4><ol>'+li(p.s)+'</ol>')+
 '<h4>O que usar</h4>'+usar(base.concat((p.u||[]).filter(function(x){return base.indexOf(x)<0})))+'<h4>Nunca faça</h4><ul>'+li(p.n||[])+'</ul><p class="dica">'+(f.length?'Fontes usadas: '+f.map(function(x){return'<a href="'+e(x[1])+'" target="_blank" rel="noopener noreferrer">'+e(x[0])+'</a>'}).join('; ')+'. O que não está nelas é técnica geral.':'Técnica geral de diagnóstico, ainda sem manual citado.')+'</p></div></details></li>'}
var espera=null;
function google(t){return'<a class="botao claro" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q='+encodeURIComponent(String(t).slice(0,150)+' instalação elétrica')+'">Ver mais no Google</a>'}
function curta(de){return D.o.circ.slice(de,de+4).map(function(c,i){var r=R.circ[de+i];return c.nome+(r.grave.length?': confira antes, veja o aviso':': disjuntor '+r.dj+' A, cabo '+nb(r.bit)+' mm²')}).join('. ')}
/* ---------- como ligar ---------- */
function guias(){var ab={},trava=function(g){return'<p class="alerta">O passo a passo aparece quando isto for corrigido:</p><ul>'+g.map(function(x){return'<li>'+e(x)+'</li>'}).join('')+'</ul></div></details></li>'};[].forEach.call(document.querySelectorAll('#guia details[open]'),function(d){ab[d.id]=1});
 var bloco=function(id,tit,sub,m){return'<li id="'+id+'_"><details id="'+id+'"'+(ab[id]?' open':'')+'><summary><b>'+e(tit)+'</b><span class="conta">'+e(sub)+'</span></summary><div class="corpo">'+(m.grave?trava(m.grave):(m.resumo?'<p>'+e(m.resumo)+'</p>':'')+(m.svg?'<figure>'+m.svg+'<figcaption>Tomada vista de frente. Por trás, a ordem aparece invertida: siga a letra gravada.</figcaption></figure>':'')+'<h4>O que vai em cada borne</h4><table><thead><tr><th scope="col">Borne</th><th scope="col">O que ligar</th><th scope="col">Cor do fio</th></tr></thead><tbody>'+m.bornes.map(function(b){return'<tr><th scope="row">'+e(b[0])+'</th><td>'+e(b[1])+'</td><td>'+e(b[2])+'</td></tr>'}).join('')+'</tbody></table><h4>Passo a passo</h4><ol>'+m.passos.map(function(p){return'<li>'+e(p)+'</li>'}).join('')+'</ol>'+(m.kit?'<h4>O que usar</h4><ul>'+m.kit.dicas.map(function(d){return'<li>'+e(d)+'</li>'}).join('')+'</ul>'+usar(m.kit.itens):'')+'<h4>Nunca faça</h4><ul>'+m.nunca.map(function(p){return'<li>'+e(p)+'</li>'}).join('')+'</ul><p class="dica">Fontes usadas: '+m.fontes.map(function(f){return'<a href="'+e(f[1])+'" target="_blank" rel="noopener noreferrer">'+e(f[0])+'</a>'}).join('; ')+'. Se o manual da peça que você comprou disser outra coisa, siga o manual.</p></div></details></li>')},q=FC_MQUADRO(R,D.o);
 $('guia').innerHTML=(q?bloco('gq','Quadro de disjuntores','Geral de '+R.geral.dj+' A, '+R.quadro.tam+' módulos',q):'')+R.circ.map(function(r,i){var c=D.o.circ[i];return bloco('g'+i,(i+1)+'. '+c.nome,(c.local?c.local+', ':'')+r.dj+' A, '+nb(r.bit)+' mm²'+(r.grave.length?', corrija antes':r.avisos.length?', com aviso':''),r.grave.length?{grave:r.grave}:Object.assign(FC_MONTA(c,r,D.o),{kit:FC_KIT(c,r)}))}).join('')}
function conta(){var s=0,f=0;R.lista.forEach(function(m){var u=preco(m);if(u)s+=u*qtd(m);else if(qtd(m)>0)f++});var ma=s*(D.marg/100);return{mat:s,falta:f,marg:ma,total:s+ma+D.mao}}
function soma(){var c=conta();$('smat').textContent=rs(c.mat);$('smar').textContent=rs(c.marg);$('smao').textContent=rs(D.mao);$('stot').textContent=rs(c.total);$('lmar').hidden=$('smar').hidden=!D.marg;
 $('sfal').textContent=c.falta?(c.falta===1?'Falta o preço de 1 material.':'Faltam os preços de '+c.falta+' materiais.'):'';$('icli').textContent=(D.cli?'Cliente: '+D.cli+'. ':'')+'Data: '+new Date().toLocaleDateString('pt-BR')}
function calcula(){var c=D.o.circ.length;R=FC.materiais(c?D.o:Object.assign({},D.o,{quadro:false,padrao:false}));if(!c)R.lista=R.lista.filter(function(m){return m.x!=null});var v=!c&&(!D.o.extra.length||aqui('plist')||aqui('guia'));$('vazio').hidden=!v;$('cheio').hidden=v}
function tudo(abre){calcula();desenha();projeto();circuitos(abre);lista();guias();ajustaCaixa();$('ex').hidden=!D.ex;salvaLocal()}
function parte(){calcula();desenha();projeto();D.o.circ.forEach(function(c,i){var s=document.querySelector('#c'+i+' summary');if(s)s.innerHTML=linhaCirc(i)});lista();guias();avisoCaixa();salvaLocal()}
/* ---------- página do projeto: resumo, mudança por escrito e modo de instalação ---------- */
var antes=null;
function projeto(){if(!aqui('plist'))return;var o=D.o,q=R.quadro,G=R.geral,av=(o.av||[]).slice(),nc=o.circ.length;
 $('ptit').textContent=o.titulo||'Projeto elétrico';$('psup').hidden=!(o.sup&&o.sup.length&&nc);$('psup').textContent='Considerei: '+(o.sup||[]).join('; ')+'.';
 if(q&&q.nq>1)av.push('Não cabe em um quadro só: a lista tem '+q.nq+' quadros de 72 módulos. Separe por área, cada um com seu disjuntor geral.');if(G.dj>125)av.push('O disjuntor geral é de caixa moldada, de '+G.dj+' A. Fica em painel próprio, com barramento de cobre.');if(G.fraco)av.push('A carga passa do maior disjuntor geral desta conta. Peça projeto com subestação ou medição especial.');
 $('pav').hidden=!av.length;$('pav').innerHTML=av.map(function(x){return'<li>'+e(x)+'</li>'}).join('');
 $('plist').innerHTML=o.circ.map(function(c,i){var r=R.circ[i];return'<li class="pl"><span class="num">'+(i+1)+'</span><div><b>'+e(c.nome)+'</b>'+(c.sup?' <span class="sug">sugerido</span>':'')+'<span class="conta">'+(c.local?e(c.local)+', ':'')+(T[c.tipo].pts?c.qtd+' pontos, ':'')+r.dj+' A, '+nb(r.bit)+' mm²'+(c.dr?', com DR':'')+'</span>'+r.grave.map(function(a){return'<span class="alerta conta">'+e(a)+'</span>'}).join('')+'</div><button type="button" class="liga" data-ptira="'+i+'" aria-label="Tirar '+e(c.nome)+'">Tirar</button></li>'}).join('');
 $('pvolta').hidden=!antes;
 var F=['','uma fase','duas fases','três fases'][+o.fases],M=q?FC_MQUADRO(R,o):null;
 $('pinst').innerHTML=(M?['Confira a entrada: '+F+', disjuntor geral de '+G.dj+' A e cabo de '+nb(G.bit)+' mm². Se o padrão não aguenta, peça aumento de carga à distribuidora antes de começar.','Escolha um lugar seco, ventilado e fácil de alcançar para o quadro, longe de fogão, água e gás. Fixe com o centro a cerca de 1,5 m do chão.','Marque os pontos na parede e no teto e passe os eletrodutos do quadro até cada um. No máximo três circuitos por eletroduto.','Puxe os cabos: neutro azul-claro, terra verde e fase de outra cor. Deixe 50 cm de sobra no quadro e 15 cm em cada caixa. Escreva o número do circuito nas duas pontas.'].concat(M.passos.slice(2),['Antes de ligar, meça continuidade do terra e isolação dos cabos com o megômetro.','Entregue ao cliente o desenho do quadro com a lista dos circuitos.']):[]).map(function(x){return'<li>'+e(x)+'</li>'}).join('')}
$('fmuda').addEventListener('submit',function(ev){ev.preventDefault();var t=$('muda').value.trim(),m=$('mmuda');if(!t)return;var g=JSON.stringify(D),x=FC_MUDA(D.o,t);if(x.fez.length){antes=g;D.ex=false;$('muda').value='';tudo();completa()}
 m.textContent=(x.fez.length?x.fez.join('. ')+'. ':'')+(x.nao.length?'Não entendi: '+x.nao.join('; ')+'. Escreva, por exemplo: tira a fritadeira, põe 2 chuveiros.':'')});
$('pvolta').addEventListener('click',function(){if(!antes)return;D=JSON.parse(antes);antes=null;$('mmuda').textContent='Desfeito.';tudo()});
/* ---------- caixa de luz ---------- */
var CX=['dis','rede','fases','geral','dr','ramal','duto'],CB=['quadro','qext','padrao','lamp'];
function ajustaCaixa(){CX.forEach(function(k){$('k_'+k).value=D.o[k]==null?'':D.o[k]});CB.forEach(function(k){$('k_'+k).checked=!!D.o[k]});avisoCaixa()}
function avisoCaixa(){var a=[],G=R.geral;if(G.fraco)a.push('O disjuntor geral ou o cabo de entrada está pequeno: a demanda estimada é de '+G.I.toFixed(0)+' A.');if(R.quadro&&R.quadro.cheio)a.push('Passou de 72 módulos: a lista tem '+R.quadro.nq+' quadros.');
 if(D.o.circ.length)$('ventr').textContent='Entrada calculada: disjuntor geral de '+G.dj+' A e cabo de '+nb(G.bit)+' mm².';else $('ventr').innerHTML='Seu projeto está vazio, então ainda não há conta da entrada. <a href="'+RAIZ+'projeto/">Montar o projeto</a>';$('acx').textContent=a.join(' ');norma()}
/* ---------- o que a distribuidora pede ---------- */
function norma(){var b=$('dist'),v=D.o.dis||'',n=R.geral.nor,G=R.geral,h='',F=['','uma fase','duas fases','três fases'][+D.o.fases];b.hidden=!v;$('dica').hidden=!!n;if(!v){b.innerHTML='';return}
 var V=function(x){return String(x).replace('.',',')};
 if(!n)h='<p><b>'+e(v.replace(/^sem:/,''))+'</b>: ainda não temos a norma desta distribuidora conferida. O site usa o cálculo pela NBR 5410. Confira disjuntor, cabo e caixa na norma dela antes de comprar.</p>';
 else{h='<h3>Padrão '+e(n.d.n)+' ('+e(n.d.uf)+')</h3>';
  if(!n.fases)h+='<p class="alerta">A tabela desta distribuidora não tem entrada com '+F+' em '+(D.o.rede==='220'?'220/380':'127/220')+' V. Mude as fases.</p>';
  else if(!n.c)h+='<p class="alerta">'+(n.k?'A demanda de '+V((G.S/1000).toFixed(1))+' kVA':'A carga de '+V((G.total/1000).toFixed(1))+' kW')+' não cabe numa entrada com '+F+'. A maior é a '+e(n.max[0])+', até '+V(n.max[1])+(n.k?' kVA':' kW')+' e '+n.max[2]+' A.'+(+D.o.fases<3?' Aumente as fases.':' Consulte a distribuidora.')+'</p>';
  else{var c=n.c;h+='<dl><dt>Categoria</dt><dd>'+e(c.cat)+', até '+V(c.ate)+(n.k?' kVA de demanda':' kW instalados')+'</dd><dt>Disjuntor geral</dt><dd>'+c.dj+' A</dd><dt>Cabo de entrada</dt><dd>'+(c.bit?nb(c.bit)+' mm² de cobre, no mínimo':'fornecido pela distribuidora')+'</dd><dt>Eletroduto</dt><dd>'+e(c.duto)+'</dd><dt>DPS no padrão</dt><dd>'+(n.d.dps?'obrigatório':'a norma dela não obriga')+'</dd></dl>';
   if(c.dj>125)h+='<p class="alerta">Acima de 125 A o disjuntor é de caixa moldada. A lista de materiais abaixo não cobre essa entrada: peça projeto.</p>';
   else if(G.dj!==c.dj)h+='<p class="alerta">Você escolheu '+G.dj+' A no disjuntor geral, mas a tabela da distribuidora pede '+c.dj+' A nesta categoria.</p>'}
  var menos=+D.o.fases>1&&n.c&&!(+D.o.fases===2&&D.o.rede!=='220'&&R.circ.some(function(c){return c.polos===2}))?FC_CAT(D.o.dis,D.o.rede,D.o.fases-1,G.total/1000,G.S/1000,0,0):null;
  if(menos&&menos.c)h+='<p>Esta carga também cabe numa entrada com '+(+D.o.fases===3?'duas fases':'uma fase')+', categoria '+e(menos.c.cat)+'. Confirme se a distribuidora aceita mais fases para ela.</p>';
  if(n.d.obs)h+='<p>'+e(n.d.obs)+'</p>';
  h+='<p class="dica">Fonte: <a href="'+e(n.d.link)+'" target="_blank" rel="noopener noreferrer">'+e(n.d.norma)+'</a>, '+(n.d.pag.indexOf(' e ')+n.d.pag.indexOf(' a ')>-2?'páginas ':'página ')+n.d.pag+'. Conferido em 30/12/2026, para rede aérea. A demanda é estimada: quem confirma a categoria é a distribuidora.</p>'}
 b.innerHTML=h}
CX.forEach(function(k){$('k_'+k).addEventListener('change',function(){D.o[k]=k==='dis'||k==='rede'||k==='dr'||k==='duto'?this.value:Math.min(500,num(this.value));var dd=k==='dis'&&FC_DIS[this.value];if(dd){D.o.geral=0;if(!dd.r[D.o.rede])D.o.rede=Object.keys(dd.r)[0]}D.ex=false;k==='rede'||k==='dis'?tudo():parte()})});
CB.forEach(function(k){$('k_'+k).addEventListener('change',function(){D.o[k]=this.checked;D.ex=false;parte()})});

$('circ').addEventListener('change',function(ev){var t=ev.target,k=t.getAttribute('data-k'),c=D.o.circ[t.getAttribute('data-i')];if(!k||!c)return;
 if(k==='nome')c.nome=t.value.trim()||T[c.tipo].n;else if(k==='local')c.local=t.value.trim().slice(0,20);else if(k==='v')c.v=t.value;else if(k==='dr')c.dr=t.checked;else{var v=num(t.value);if(t.min!==''&&t.type==='number'){v=Math.min(+t.max,Math.max(+t.min,v));if(k!=='dist')v=Math.round(v);t.value=v}c[k]=v}
 D.ex=false;var fl=D.o.circ[+t.getAttribute('data-i')];if(fl&&fl.falta&&/^(pinos|amp|v|w)$/.test(k)&&!/^Sem aterr/.test(fl.falta)){delete fl.falta;tudo(+t.getAttribute('data-i'));return}
 k==='pinos'?tudo(+t.getAttribute('data-i')):parte()});
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var v;
 if(v=b.getAttribute('data-esc')){D.esc[v]=b.getAttribute('data-k');if(D.p[v])delete D.p[v].manual;lista();salvaLocal();var nb2=document.querySelector('[data-esc="'+v+'"][data-k="'+D.esc[v]+'"]');if(nb2)nb2.focus({preventScroll:true});return}
 if(v=b.getAttribute('data-tudo')){D.usa=v;D.esc={};lista();salvaLocal();document.querySelector('[data-tudo="'+v+'"]').focus({preventScroll:true});return}
 if(v=b.getAttribute('data-novo')){if(D.o.circ.length>=60)return;D.o.circ.push(FC.novo(v));D.ex=false;tudo(D.o.circ.length-1);$('c'+(D.o.circ.length-1)).scrollIntoView({block:'center'})}
 if(v=b.getAttribute('data-guia')){ir('ligar/#'+v);return}
 if(b.getAttribute('data-exemplo')){D=Object.assign(zero(D.p),{o:FC.exemplo(),ex:true});tudo();return}
 if(v=b.getAttribute('data-fer')){var ja=0;v.split(' ').forEach(function(k){var n=FC_USO[k][0];if(poeExtra(n,FC_USOQ[k][0],FC_USOQ[k][1]))ja++});b.textContent=ja?'Entraram na lista: '+ja:'Já estão na lista';calcula();lista();salvaLocal();return}
 if((v=b.getAttribute('data-ok'))!=null){delete D.o.circ[+v].falta;D.ex=false;tudo(+v);return}
  if(v=b.getAttribute('data-monta')){if(espera){aplica(espera,v==='junta');ses('fc_msg',$('mler').textContent);ir('projeto/')}return}
 if((v=b.getAttribute('data-ptira'))!=null){antes=JSON.stringify(D);var tz=D.o.circ.splice(+v,1)[0];D.ex=false;$('mmuda').textContent='Tirei: '+tz.nome+'.';tudo();return}
 if((v=b.getAttribute('data-tira'))!=null){D.o.circ.splice(+v,1);D.ex=false;tudo()}
 if((v=b.getAttribute('data-xt'))!=null){var t0=D.o.extra.splice(+v,1)[0];if(t0){delete D.p['x'+t0.n];delete D.q['x'+t0.n]}parte()}
 if(v=b.getAttribute('data-ir'))ir(v==='caixa'?'entrada/':'circuitos/#'+v)});
$('limpa').addEventListener('click',function(){D=zero(D.p);campos();$('mler').textContent='';tudo();$('novo').open=true});
$('lista').addEventListener('change',function(ev){var t=ev.target,q=t.getAttribute('data-q'),p=t.getAttribute('data-p');
 if(q){if(t.value.trim()==='')delete D.q[q];else D.q[q]=num(t.value)}
 if(p){var v=num(t.value),a=D.p[p];if(v)D.p[p]=Object.assign({},a,{manual:v});else if(a){delete a.manual;if(!a.medio)delete D.p[p]}}
 if(q||p){lista();salvaLocal()}});
$('fx').addEventListener('submit',function(ev){ev.preventDefault();var n=$('xn').value.trim(),q=num($('xq').value)||1;if(!n)return;n=n.slice(0,80);if(!poeExtra(n,'',q)){D.o.extra.forEach(function(x){if(x.n===n)x.qtd=num(x.qtd)+q})}$('xn').value='';$('xq').value='1';parte();var g=document.querySelector('[data-g="Outros materiais"]');if(g)g.open=true;completa()});
function campos(){$('mao').value=D.mao?String(D.mao).replace('.',','):'';$('marg').value=D.marg||'';$('cli').value=D.cli||'';$('serv').value=D.serv||'';$('so').checked=!!D.so}
['mao','marg','cli'].forEach(function(k){$(k).addEventListener('input',function(){D[k]=k==='cli'?this.value.slice(0,60):Math.min(k==='marg'?500:1e7,num(this.value));soma();salvaLocal()})});

/* ---------- pesquisa no Google, 6 materiais por vez ---------- */
function procura(fila){
 if(buscando||!fila.length)return;var n=fila.length,feito=0,aviso='',b=$('buscar');
 buscando=true;b.disabled=true;$('prog').hidden=false;$('mbusca').textContent='Pesquisando '+n+(n===1?' material':' materiais')+' no Google…';
 (function vai(){
  if(!fila.length)return fim();var l=fila.splice(0,6);
  FCW.pede({acao:'precos',itens:l.map(function(m){return{id:m.id,q:m.q,tem:m.tem,nao:m.nao}})}).then(function(j){
   if(!j.ok){aviso=j.sair&&FCW.livre?'A pesquisa sem cadastro ainda está sendo ligada. Digite os preços ou entre na sua conta.':j.desligado?'A pesquisa automática ainda está sendo ligada. Você já pode digitar os preços ou abrir cada material no Google.':j.erro;fila=[];return fim()}
   l.forEach(function(m){var p=j.precos[m.id];if(p&&p.medio){var a=D.p[m.id];D.p[m.id]=a&&a.manual!=null?Object.assign({},p,{manual:a.manual}):p}else{if(!D.p[m.id])D.p[m.id]={semPreco:true};
     /* não achou o nome inteiro: tenta de novo com menos palavras */
     if(m.x!=null&&!m.f&&!m.de2)fila.push({id:m.id,q:m.q.split(/\s+/).slice(0,3).join(' '),tem:[],nao:m.nao,x:m.x,de2:1})}});
   if(j.aviso)aviso=j.aviso;feito+=l.length;$('pbar').style.width=Math.min(100,feito/n*100)+'%';lista();salvaLocal();vai()})
 })();
 function fim(){buscando=false;b.disabled=false;$('prog').hidden=true;$('pbar').style.width=0;var c=conta();$('mbusca').textContent=c.falta?(aviso?aviso+' ':'')+'O Google não trouxe preço de '+c.falta+(c.falta===1?' material':' materiais')+'. Digite em: '+semPreco().slice(0,3).join(', ')+(c.falta>3?' e mais '+(c.falta-3):'')+'.':aviso||'Pesquisa pronta. Todos os materiais têm preço.';soma()}
}
function semPreco(){return R.lista.filter(function(m){return qtd(m)>0&&!preco(m)}).map(function(m){return m.n})}
/* nada fica sem preço: o que ainda não foi pesquisado é pesquisado sozinho */
function completa(){if(FCW.pode&&window.FC_API&&(aqui('lista')||aqui('stot')))procura(R.lista.filter(function(m){return qtd(m)>0&&!preco(m)&&!(D.p[m.id]&&D.p[m.id].semPreco)}))}
$('buscar').addEventListener('click',function(){procura(R.lista.filter(function(m){return qtd(m)>0}))});
/* só sai orçamento com todos os preços */
function pronto(){var f=semPreco();if(buscando){$('msai').textContent='Espere a pesquisa de preços terminar.';return false}if(!f.length)return true;$('msai').innerHTML='Falta o preço de '+e(f.slice(0,5).join(', '))+(f.length>5?' e mais '+(f.length-5):'')+'. <a href="../material/">Digitar em Material</a>';return false}
/* ---------- leitura do texto ---------- */
function aplica(L,junta){var m=$('mler'),o=junta?D.o:Object.assign(FC.exemplo(),{circ:[],extra:D.ex?[]:D.o.extra.slice(),dis:D.o.dis||''}),antes=o.circ.length;if(FC_DIS[o.dis]&&!FC_DIS[o.dis].r[o.rede])o.rede=Object.keys(FC_DIS[o.dis].r)[0];
  if(L.rede==='220'||L.rede==='127')o.rede=L.rede;if(L.fases>=1&&L.fases<=3)o.fases=Math.round(L.fases);if(L.geral>0)o.geral=FC.DJ.indexOf(L.geral)>=0?L.geral:0;if(L.ramal>0)o.ramal=Math.min(500,L.ramal);if(L.padrao||!junta)o.padrao=!!L.padrao;
  L.circuitos.slice(0,Math.max(0,60-antes)).forEach(function(x){if(!T[x.tipo])return;if(L.nome){o.circ.push(FC_CIRC(x));return}var c=FC.novo(x.tipo),lim=function(v,a,z){return Math.min(z,Math.max(a,Math.round(v)))};if(x.nome)c.nome=String(x.nome).slice(0,50);if(x.local)c.local=String(x.local).slice(0,20);if(x.qtd>0)c.qtd=lim(x.qtd,1,60);if(x.w>0)c.w=lim(x.w,1,30000);if(x.v==='220')c.v='220';if(x.v==='127')c.v='fn';if(x.dist>0)c.dist=lim(x.dist,1,300);if(FC.BIT.indexOf(x.bit)>=0)c.bit=x.bit;if(FC.DJ.indexOf(x.dj)>=0)c.dj=x.dj;if(x.tipo==='ind'){c.pinos=x.pinos;c.amp=x.amp}if(x.falta)c.falta=x.falta;if(x.tipo==='luz')c.inter=x.inter>0?lim(x.inter,0,60):Math.ceil(c.qtd*.7);if(o.rede==='220')c.v='fn';var mx={tom:12,coz:8}[c.tipo],nx=mx?Math.ceil(c.qtd/mx):1;if(nx>1){for(var z=0;z<nx;z++){var d=Object.assign({},c);d.qtd=Math.floor((c.qtd+z)/nx);d.nome=c.nome+' '+(z+1);if(c.dj>20)d.dj=0;o.circ.push(d)}}else o.circ.push(c)});
  (L.extra||[]).slice(0,20).forEach(function(x){if(x.nome)o.extra.push({n:String(x.nome).slice(0,80),qtd:x.qtd>0?x.qtd:1})});if(L.nome){if(!junta){o.uso=L.uso;if(L.dr)o.dr=L.dr;o.m2=L.m2;o.ag=0}o.titulo=L.nome;o.sup=L.sup;o.av=L.avisos}
  D.o=o;D.ex=false;if(!junta){D.q={};D.id='';D.mo=0}tudo();var n=o.circ.length-antes;m.textContent='Montei '+n+(n===1?' circuito':' circuitos')+'. '+(n&&n<5&&!L.nome?curta(antes)+'. ':'')+(L.sobra&&L.sobra.length?' Não entendi: '+L.sobra.slice(0,4).join('; ')+'.':'')+(L.duvida?' '+L.duvida:'')}
/* tudo é lido no aparelho, sem inteligência artificial e sem limite */
function responde(){var t=$('texto').value,m=$('mler'),A=FC_ACHA(t),K=A.proibido||A.defeito&&!/\bip ?[0-6x]\d|kva|rele de impulso|telerruptor/i.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g,''))?null:FC_CONTA(t),L=FC.lerTexto(t),tem=L.circuitos.length||L.extra.length,s=$('resposta'),F=A.proibido||A.defeito||A.lista.some(function(p){return p.id==='enterra'})?[]:FC_FICHA(t).filter(function(f){return f.g||L.circuitos.length<2}),mud=!D.ex&&D.o.circ.length&&!A.proibido&&!A.defeito&&/^\s*(tir[ae]|remov[ae]|retir[ae]|exclu[ia]|p[oõ]e|ponha|coloca|coloque|inclu[ia]|acrescenta|acrescente|adiciona|adicione|troca|troque|muda|mude)\s/i.test(t)?FC_MUDA(D.o,t):null,PJ=A.proibido||(A.defeito&&!/(solar|motor ?home|trailer|automa).*(falta de (luz|energia)|para quando|com reserva|h[ií]brid)/i.test(t))?null:FC_PROJ.acha(t),LG=A.proibido||A.defeito?null:FC_LUGAR(t),eng,h;
 /* pediu para simular: abre o simulador no circuito certo */
 if(/s[ií]mbolos?\b|simbologia/i.test(t)&&t.length<110){ir('simbolos/');return}
 if(/\bsimul/i.test(t)){ir('simulador/#'+FC_SIM.acha(t));return}
 /* código de erro, compra, MEI, preço da hora e tabelas */
 var gu=!A.proibido&&FC_GUIA.caminho(t);if(gu){ir(gu);return}
 /* uso, manutenção e manual de ferramenta */
 if(!A.proibido&&FC_MAN.caminho(t)){ir(FC_MAN.caminho(t));return}
 /* equipamento de proteção e curso */
 var dq=t.length<90&&!L.circuitos.length?(/\brecibo/i.test(t)?'recibo':/ordem de servi[cç]o/i.test(t)?'os':/(modelo|fazer|preciso|meu)\b.*\bcontrato|contrato (de|para) (presta|servi|eletric)/i.test(t)?'contrato':/termo de garantia/i.test(t)?'garantia':/termo de recusa/i.test(t)?'recusa':/relat[oó]rio de visita/i.test(t)?'visita':''):'';if(dq){ir('documentos/#'+dq);return}
  if(!A.proibido&&!L.circuitos.length&&FC_EPI.caminho(t)){ir(FC_EPI.caminho(t));return}
 /* conta rápida: responde só a conta */
 if(K){F=[];A.lista=[];PJ=LG=mud=null;L={circuitos:[],extra:[]};tem=0}
 /* já existe projeto e a pessoa só quer mudar */
 if(mud&&mud.fez.length){D.ex=false;salvaLocal();ses('fc_msg',mud.fez.join('. ')+'.'+(mud.nao.length?' Não entendi: '+mud.nao.join('; ')+'.':''));ir('projeto/');return}
 if(LG&&!(PJ&&PJ[0]!=='solar')&&!(PJ&&!/\b(quadro|painel eletrico|eletrica)\b/.test(t.toLowerCase()))){PJ=null;F.filter(function(f){return f.g}).forEach(function(f){LG.avisos.push(f.t+' pede engenheiro ou empresa habilitada. Não entrou no projeto.')});F=[];A.lista=[];L=LG;tem=1}
 if(PJ&&!aqui('rlista')){ses('fc_txt',t);ir('montagens/'+PJ[0]+'/');return}
 if(PJ){F=[];if(PJ[0]==='motorhome'||L.circuitos.length<2)L.circuitos=[],L.extra=[],tem=0}
 eng=F.some(function(f){return f.g});
 if(eng){F=F.filter(function(f){return f.g});A.lista=[];L.circuitos=L.circuitos.filter(function(c){return/^(luz|tom|coz|chu|ar|forno|cook)$/.test(c.tipo)});if(L.circuitos.length<2)L.circuitos=[];tem=L.circuitos.length||L.extra.length}
 h=A.lista.length+F.length>0||!!PJ||!!K;
 if(!A.proibido&&tem&&!h&&!D.o.circ.length){aplica(L);ses('fc_msg',m.textContent);aqui('rlista')?location.replace(RAIZ+'projeto/'):ir('projeto/');return}
 if(!aqui('rlista')){ses('fc_txt',t);ir('resposta/');return}
 m.textContent='';espera=null;$('rbot').hidden=true;$('rlista').innerHTML=$('rmais').innerHTML='';s.hidden=true;
 if(A.proibido){s.hidden=false;$('rlista').innerHTML='<li><p class="alerta" style="padding:14px 0;margin:0">'+e(A.proibido)+'</p></li>'}
 else{
  if(h){s.hidden=false;$('rlista').innerHTML=(K?'<li><div class="corpo" style="padding-top:14px"><p><b>'+e(K.t)+'</b></p><p class="valor">'+e(K.v)+'</p>'+K.p.map(function(x){return'<p>'+e(x)+'</p>'}).join('')+(K.sim?'<p><a class="botao claro" href="'+RAIZ+'simulador/#'+K.sim+'">Simular este circuito</a></p>':'')+(K.n?'<p class="dica">'+e(K.n)+'</p>':'')+'</div></li>':'')+(PJ?'<li><div class="corpo" style="padding-top:14px"><p><b>'+e(PJ[1])+'</b></p><p>Veja a conta, o material com preço e a montagem passo a passo.</p><a class="botao" href="../montagens/'+PJ[0]+'/">Montar agora</a></div></li>':'')+F.map(function(f,i){return ficha(f,i===0)}).concat(A.lista.map(function(p,i){return carta(p,!PJ&&!F.length&&i===0)})).join('');$('rmais').innerHTML=google(t);m.textContent=K||PJ&&!A.lista.length?'':'Achei '+(A.lista.length+F.length===1?'uma resposta':A.lista.length+F.length+' respostas')+' abaixo.'}
  if(tem&&!(A.defeito&&L.circuitos.every(function(c){return/^(luz|tom|coz|bomba)$/.test(c.tipo)}))){espera=L;s.hidden=false;$('rbot').hidden=false;$('rjunta').hidden=!D.o.circ.length;if(!h){$('rlista').innerHTML='<li><p style="padding:14px 0;margin:0">Entendi: '+e(L.nome||L.circuitos.map(function(c){return c.nome}).join(', '))+'. Junto ao orçamento que está aberto ou começo outro?</p></li>'}}
  if(!h&&!tem){s.hidden=false;$('rlista').innerHTML='<li><p style="padding:14px 0;margin:0">Ainda não sei responder isso com segurança. Diga o aparelho, a tensão e o que acontece, ou pesquise no Google.</p></li>';$('rmais').innerHTML=google(t)}}}
/* link que leva à caixa já deixa o cursor nela */
[].forEach.call(document.querySelectorAll('a[href="#texto"]'),function(l){l.addEventListener('click',function(ev){ev.preventDefault();$('fler').scrollIntoView({block:'center'});$('texto').focus({preventScroll:true})})});
$('fler').addEventListener('submit',function(ev){ev.preventDefault();responde()});
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR&&window.FC_API){var bv=$('voz'),r=null;bv.hidden=false;bv.addEventListener('click',function(){if(r){r.stop();return}r=new SR();r.lang='pt-BR';r.onresult=function(x){$('texto').value=($('texto').value+' '+x.results[0][0].transcript).trim().slice(0,1500)};r.onend=function(){r=null;bv.textContent='Falar'};bv.textContent='Ouvindo, toque para parar';try{r.start()}catch(x){r=null;bv.textContent='Falar'}})}
/* ---------- saída ---------- */
function texto(){var c=conta(),l=['*Orçamento de instalação elétrica*'];if(D.cli)l.push('Cliente: '+D.cli);l.push('Data: '+new Date().toLocaleDateString('pt-BR'),'');R.lista.forEach(function(m){if(qtd(m)>0)l.push('- '+m.n+': '+String(qtd(m)).replace('.',',')+' '+m.u+(preco(m)?', '+rs(preco(m)*qtd(m)*(1+D.marg/100)):''))});l.push('','Materiais: '+rs(c.mat+c.marg));if(D.mao)l.push('Mão de obra: '+rs(D.mao));l.push('*Total: '+rs(c.total)+'*');if(c.falta)l.push('Faltam os preços de '+c.falta+' materiais.');l.push('Preços de anúncios da internet, sem frete.');return l.join('\n')}
$('zap').addEventListener('click',function(ev){if(!pronto()){ev.preventDefault();return}this.href='https://wa.me/?text='+encodeURIComponent(texto())});
/* PDF com o logo e os dados da empresa */
function le(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(x){return null}}
function pdf(){var c=conta(),mg=1+D.marg/100,ag=le('fc_neg')||{},cl=(ag.clientes||[]).filter(function(x){return x.nome===D.cli})[0]||{nome:D.cli},emp=le('fc_emp');
 return(emp?Promise.resolve(emp):FCW.pede({acao:'empresa'}).then(function(j){if(j.ok&&j.empresa)try{localStorage.setItem('fc_emp',JSON.stringify(j.empresa))}catch(x){}return j.empresa||null})).then(function(E){
  return FC_PDF({emp:E,cli:cl,data:new Date().toLocaleDateString('pt-BR'),servico:D.serv||(D.o.proj||[]).concat(D.o.titulo?[D.o.titulo+'. Circuitos: '+D.o.circ.map(function(c){return c.nome}).join(', ')]:D.o.circ.map(function(c){return c.nome+(c.local?' ('+c.local+')':'')})).join(', '),so:D.so,mat:rs(c.mat+c.marg),mao:rs(D.mao),total:rs(c.total),falta:c.falta,
   itens:R.lista.filter(function(m){return qtd(m)>0}).map(function(m){var u=preco(m)*mg;return[m.n,String(qtd(m)).replace('.',',')+' '+m.u,u?rs(u):'',u?rs(u*qtd(m)):'']})})})}
function nomePdf(){return('Orcamento '+(D.cli||'instalacao')).normalize('NFD').replace(/[^\w ]/g,'').trim().replace(/ +/g,'-')+'.pdf'}
function fazPdf(b,usa){if(!pronto())return;var m=$('msai');b.disabled=true;m.textContent='Montando o PDF…';pdf().then(function(d){m.textContent='PDF pronto.';return usa(d)}).catch(function(x){if(!x||x.name!=='AbortError')m.textContent='Não consegui montar o PDF. Confira a internet e tente de novo.'}).then(function(){b.disabled=false})}
$('baixa').addEventListener('click',function(){fazPdf(this,function(d){d.save(nomePdf())})});
try{if(navigator.canShare&&navigator.canShare({files:[new File(['a'],'a.pdf',{type:'application/pdf'})]}))$('manda').hidden=false}catch(x){}
$('manda').addEventListener('click',function(){fazPdf(this,function(d){return navigator.share({files:[new File([d.output('blob')],nomePdf(),{type:'application/pdf'})],title:'Orçamento'})})});
$('serv').addEventListener('input',function(){D.serv=this.value.slice(0,600);salvaLocal()});$('so').addEventListener('change',function(){D.so=this.checked;salvaLocal()});
$('salva').addEventListener('click',function(){var m=$('msai');if(!FCW.eu){m.innerHTML='Para guardar, <a href="'+RAIZ+'conta/">entre ou crie sua conta grátis</a>. Este orçamento continua aqui.';return}m.textContent='Guardando…';
 var P={};R.lista.forEach(function(x){var p=D.p[x.id];if(p)P[x.id]=Object.assign({},p,{lojas:(p.lojas||[]).slice(0,4).map(function(l){return{loja:l.loja,preco:l.preco,nome:l.nome.slice(0,60),url:l.url.length<260?l.url:''}})})});
 FCW.pede({acao:'salvar',id:D.id,nome:D.cli||'Orçamento de '+new Date().toLocaleDateString('pt-BR'),total:rs(conta().total),dados:{o:D.o,p:P,q:D.q,esc:D.esc,usa:D.usa,mao:D.mao,marg:D.marg,cli:D.cli,serv:D.serv||'',so:!!D.so}}).then(function(j){if(j.ok){D.id=j.id;salvaLocal()}m.textContent=j.ok?'Orçamento guardado na sua conta.':j.erro})});
if(!D.cli&&ses('fc_cli')){D.cli=ses('fc_cli')}ses('fc_cli','');
campos();tudo();completa();
/* mão de obra por serviço */
(function(){if(!aqui('dmao'))return;var A=FC_MAO,S=A.sugere(D.o);
 if(!D.mo){D.mo={};for(var k in S.q)D.mo[k]={q:S.q[k],v:A.P[k].m}}
 var som=function(){var s=0;for(var k in D.mo)s+=D.mo[k].q*D.mo[k].v;$('mosoma').textContent='Soma dos serviços: '+rs(s);return s},
 pinta=function(){$('molista').innerHTML=A.L.filter(function(x){return D.mo[x.i]}).map(function(x){var m=D.mo[x.i];return'<tr><th scope="row">'+x.n+'<span class="conta">Publicado: R$ '+x.a.toLocaleString('pt-BR')+' a R$ '+x.b.toLocaleString('pt-BR')+' por '+x.u+(x.f===1?', uma origem só':'')+'</span></th><td data-r="Quantidade"><input inputmode="decimal" data-moq="'+x.i+'" aria-label="Quantidade de '+x.n+'" value="'+String(m.q).replace('.',',')+'"></td><td data-r="Seu preço (R$)"><input inputmode="decimal" data-mov="'+x.i+'" aria-label="Preço de '+x.n+'" value="'+String(m.v).replace('.',',')+'"></td><td data-r="Total" data-mot="'+x.i+'">'+rs(m.q*m.v)+'</td></tr>'}).join('')||'<tr><td colspan="4">Nenhum serviço. Acrescente abaixo.</td></tr>';
  $('moadd').innerHTML='<option value="">Escolha</option>'+A.L.filter(function(x){return!D.mo[x.i]}).map(function(x){return'<option value="'+x.i+'">'+x.n+'</option>'}).join('');som()};
 $('mosem').hidden=!S.sem.length;$('mosem').textContent='Sem preço publicado com fonte, some por hora ou diária: '+S.sem.join(', ')+'.';pinta();
 $('molista').addEventListener('input',function(ev){var t=ev.target,k=t.getAttribute('data-moq')||t.getAttribute('data-mov');if(!k)return;D.mo[k][t.hasAttribute('data-moq')?'q':'v']=Math.min(1e6,num(t.value));document.querySelector('[data-mot="'+k+'"]').textContent=rs(D.mo[k].q*D.mo[k].v);som();salvaLocal()});
 $('moadd').addEventListener('change',function(){var k=this.value;if(!k)return;D.mo[k]={q:1,v:A.P[k].m};pinta();salvaLocal()});
 $('mousa').addEventListener('click',function(){D.mao=Math.round(som()*100)/100;$('mao').value=String(D.mao).replace('.',',');soma();salvaLocal();$('dmao').open=false;$('mao').focus()})})();
if(aqui('ncli'))$('ncli').innerHTML=((le('fc_neg')||{}).clientes||[]).map(function(c){return'<option value="'+e(c.nome)+'">'}).join('');
if(aqui('rlista')){if(/^#q=/.test(location.hash))try{ses('fc_txt',decodeURIComponent(location.hash.slice(3)).slice(0,300));history.replaceState(null,'',location.pathname)}catch(x){}$('texto').value=ses('fc_txt');if($('texto').value){$('perg').textContent=$('texto').value;responde()}else $('rlista').innerHTML='<li><p style="padding:14px 0;margin:0">Escreva na página inicial o que você precisa.</p></li>'}
/* aparelho escolhido na página dele entra no projeto */
if(/^#ap=/.test(location.hash)&&aqui('plist')&&FCW.pode){var ap=location.hash.slice(4).split(','),ac=FC.TIPOS[ap[0]]&&+ap[1]>=10&&+ap[1]<=25000?FC.novo(ap[0]):null;history.replaceState(null,'',location.pathname);if(ac&&D.o.circ.length<60){ac.w=+ap[1];ac.v=ap[2]==='220'?'220':'fn';ac.dist=Math.min(300,Math.max(1,+ap[3]||10));try{ac.nome=decodeURIComponent(ap[4]||'').slice(0,50)||ac.nome}catch(x){}if(D.ex||!D.o.circ.length){D=zero(D.p);if(ac.v==='220'&&+D.o.fases===1)D.o.fases=2}D.o.circ.push(ac);D.ex=false;tudo();ses('fc_msg',ac.nome+' entrou no projeto.')}}
if((aqui('circ')||aqui('plist'))&&FCW.pode){$('mler').textContent=ses('fc_msg');ses('fc_msg','');$('novo').open=!D.o.circ.length}
/* início: continuar ou cancelar o orçamento aberto. Cancelar pode ser desfeito até sair do site */
function aberto(){return D.o.circ.length||(D.o.extra||[]).length}
function cancela(){ses('fc_desf',JSON.stringify(D));D=zero();ses('fc_msg','');ses('fc_cli','');salvaLocal()}
function continua(){if(!aqui('cont'))return;var c=$('cont'),d=ses('fc_desf'),n=D.o.circ.length,x=(D.o.extra||[]).length,tt;
 if(aberto()){tt=conta().total;c.innerHTML='<a href="'+(n?'projeto/':'material/')+'">Continuar meu orçamento</a><span>'+(n?n+(n===1?' circuito':' circuitos'):x+(x===1?' material':' materiais'))+(tt?', '+rs(tt):'')+'</span><button type="button" class="liga" id="cancela">Cancelar orçamento</button>'}
 else if(d){var g=null;try{g=JSON.parse(d)}catch(z){}c.innerHTML='<span role="status">Orçamento cancelado.'+(g&&g.id?' A cópia guardada na sua conta continua lá.':'')+'</span><button type="button" class="liga" id="desfaz">Desfazer</button>'}
 c.hidden=!(aberto()||d)}
document.addEventListener('click',function(ev){var k=ev.target.id;if(k==='cancela'){cancela();if(aqui('cont')){tudo();continua();$('desfaz').focus()}else ir('')}
 else if(k==='desfaz'){try{D=JSON.parse(ses('fc_desf'))}catch(x){return}ses('fc_desf','');campos();tudo();continua();$('cancela').focus()}});
if(aberto())ses('fc_desf','');continua();
/* EPI escolhido na página de EPI entra na lista de material */
if(/^#epi=/.test(location.hash)&&aqui('lista')&&FCW.pode){var nep=0;location.hash.slice(5).split(',').forEach(function(k){var x=FC_EPI.P[k];if(x&&poeExtra(x.n,x.q,1)){D.o.extra[D.o.extra.length-1].tem=x.m;nep++}});D.ex=false;history.replaceState(null,'',location.pathname);parte();$('mbusca').textContent=nep?'Entraram '+nep+(nep===1?' item':' itens')+' de EPI na lista. Pesquise o preço.':'Esses EPI já estão na lista.';var gep=document.querySelector('[data-g="Outros materiais"]');if(gep)gep.open=true}
/* veio de outra página direto para um circuito */
if(/^#[cg][q\d]+$/.test(location.hash)&&aqui(location.hash.slice(1))){var al=$(location.hash.slice(1)),dt=al.tagName==='DETAILS'?al:al.querySelector('details');dt.open=true;setTimeout(function(){dt.scrollIntoView({block:'start'});dt.querySelector('summary').focus({preventScroll:true})},60)}
if(window.FC_API)FCW.pede({acao:'aviso'}).then(function(j){if(j.ok&&j.aviso){$('aviso').textContent=j.aviso;$('aviso').hidden=false}});
})();
