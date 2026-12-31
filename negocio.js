/* Empresa, clientes e agenda de quem tem conta. Cada página usa só a parte dela. */
(function(){
var $=function(i){return document.getElementById(i)},e=FCW.e,v=function(i){return $(i).value.trim()},N=null,muda='';
var RAIZ=new URL('.',document.currentScript.src).href;
function guarda(k,x){try{localStorage.setItem(k,JSON.stringify(x))}catch(z){}}
function le(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(z){return null}}
function novo(j){return Number(j.versaoPlanilha||0)<8&&!j.sair?'Esta parte ainda está sendo ligada. Tente mais tarde.':j.erro}
function saiu(j){if(j.sair){try{sessionStorage.setItem('fc_volta',location.href)}catch(z){}location.href=RAIZ+'conta/'}return j.sair}
if(!FCW.eu)return;
var p2=function(n){return('0'+n).slice(-2)},iso=function(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())},HOJE=iso(new Date());
function dia(s){var d=new Date(s+'T12:00');return(s===HOJE?'Hoje, ':'')+d.toLocaleDateString('pt-BR',{weekday:s===HOJE?undefined:'long',day:'2-digit',month:'2-digit',year:s.slice(0,4)===HOJE.slice(0,4)?undefined:'numeric'})}
function cliente(id){return N.clientes.filter(function(c){return c.id===id})[0]||{nome:'Cliente apagado',telefone:'',endereco:''}}
function contato(c){var t=c.telefone.replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');return(c.telefone?'<p>'+(/^\d{10,11}$/.test(t)?'<a href="https://wa.me/55'+t+'" target="_blank" rel="noopener">WhatsApp '+e(c.telefone)+'</a>, <a href="tel:+55'+t+'">ligar</a>':e(c.telefone))+'</p>':'')+(c.endereco?'<p><a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.endereco)+'" target="_blank" rel="noopener">'+e(c.endereco)+'</a></p>':'')}
/* abre o Google Agenda já preenchido; quem salva é a pessoa */
function google(x,c){var d=x.dia.replace(/-/g,''),h=x.hora,f=new Date(x.dia+'T'+(h||'12:00'));if(h)f.setHours(f.getHours()+1);else f.setDate(f.getDate()+1);
 var fim=iso(f).replace(/-/g,'')+(h?'T'+p2(f.getHours())+p2(f.getMinutes())+'00':'');
 return'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=America/Sao_Paulo&text='+encodeURIComponent((x.servico||'Visita')+', '+c.nome)+'&dates='+d+(h?'T'+h.replace(':','')+'00':'')+'/'+fim+'&location='+encodeURIComponent(c.endereco)+'&details='+encodeURIComponent((c.telefone?'Telefone: '+c.telefone+'\n':'')+(x.quem?'Quem vai: '+x.quem:''))}
function busca(){return FCW.pede({acao:'agenda'}).then(function(j){if(saiu(j))return false;if(!j.ok){$('mneg').textContent=novo(j);return false}N={clientes:j.clientes,visitas:j.visitas};N.clientes.sort(function(a,b){return a.nome.localeCompare(b.nome,'pt-BR')});guarda('fc_neg',N);return true})}
function manda(d,m,ok){m.textContent='Guardando…';FCW.pede(d).then(function(j){if(saiu(j))return;m.textContent=j.ok?'':novo(j);if(j.ok)busca().then(ok)})}
function apaga(b,tipo,id){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=tipo==='cliente'?'Apagar cliente e visitas?':'Apagar mesmo?';return}manda({acao:'tirar',tipo:tipo,id:id},$('mneg'),mostra)}
var mostra=function(){};

/* ---------- clientes ---------- */
if($('fcli')){
 mostra=function(){var q=v('cbusca').toLowerCase(),l=N.clientes.filter(function(c){return!q||(c.nome+' '+c.telefone+' '+c.endereco).toLowerCase().indexOf(q)>=0});$('bcli').hidden=N.clientes.length<8;
  $('clis').innerHTML=l.map(function(c){var n=N.visitas.filter(function(x){return x.cliente===c.id&&x.situacao==='MARCADA'&&x.dia>=HOJE}).sort(function(a,b){return a.dia<b.dia?-1:1})[0];
   return'<li><details><summary><b>'+e(c.nome)+'</b><span class="conta">'+(n?'Visita: '+e(dia(n.dia))+(n.hora?' às '+e(n.hora):''):'Sem visita marcada')+'</span></summary><div class="corpo">'+contato(c)+(c.nota?'<p>'+e(c.nota)+'</p>':'')+'<div class="acoes"><button type="button" class="botao" data-orc="'+e(c.id)+'">Fazer orçamento</button><a class="botao claro" href="../agenda/#novo='+e(c.id)+'">Marcar visita</a></div><button type="button" class="liga" data-mudac="'+e(c.id)+'">Mudar dados</button> <button type="button" class="liga" data-tirac="'+e(c.id)+'">Apagar</button></div></details></li>'}).join('')||'<li><p style="padding:12px 0;margin:0">'+(q?'Ninguém com esse nome.':'Nenhum cliente ainda. Cadastre o primeiro acima.')+'</p></li>'};
 $('cbusca').addEventListener('input',mostra);
 $('fcli').addEventListener('submit',function(ev){ev.preventDefault();manda({acao:'guardar',tipo:'cliente',id:muda,dados:{nome:v('l1'),telefone:v('l2'),endereco:v('l3'),nota:v('l4')}},$('mcli'),function(){muda='';$('fcli').reset();$('bnovo').open=false;$('tnovo').textContent='Cadastrar cliente';mostra()})});
 $('clis').addEventListener('click',function(ev){var b=ev.target.closest('button'),x;if(!b)return;
  if(x=b.getAttribute('data-mudac')){var c=cliente(x);muda=x;$('l1').value=c.nome;$('l2').value=c.telefone;$('l3').value=c.endereco;$('l4').value=c.nota;$('tnovo').textContent='Mudar dados de '+c.nome;$('bnovo').open=true;$('l1').focus()}
  if(x=b.getAttribute('data-tirac'))apaga(b,'cliente',x);
  if(x=b.getAttribute('data-orc')){var a=le('fc_orc');if(a&&a.o&&a.o.circ&&a.o.circ.length&&!a.id&&!b.dataset.ok){b.dataset.ok=1;b.textContent='Trocar o orçamento aberto, sem guardar?';return}try{localStorage.removeItem('fc_orc');sessionStorage.setItem('fc_cli',cliente(x).nome)}catch(z){}location.href='../'}})}

/* ---------- agenda ---------- */
if($('fvis')){
 var opc=function(){var a=$('g1').value;$('g1').innerHTML='<option value="">Escolha</option>'+N.clientes.map(function(c){return'<option value="'+e(c.id)+'">'+e(c.nome)+'</option>'}).join('');$('g1').value=a;$('semcli').hidden=N.clientes.length>0;$('bnovo').hidden=!N.clientes.length};
 var linha=function(x){var c=cliente(x.cliente),f=x.situacao==='FEITA';return'<li><details><summary><b>'+(x.hora?e(x.hora)+' ':'')+e(c.nome)+'</b><span class="conta">'+(f?e(dia(x.dia))+', ':'')+e(x.servico||'Visita')+(x.quem?', com '+e(x.quem):'')+'</span></summary><div class="corpo">'+contato(c)+'<div class="acoes"><button type="button" class="botao" data-feita="'+e(x.id)+'">'+(f?'Marcar como não feita':'Marcar como feita')+'</button>'+(f?'':'<a class="botao claro" target="_blank" rel="noopener" href="'+e(google(x,c))+'">Pôr no Google Agenda</a>')+'</div><button type="button" class="liga" data-mudav="'+e(x.id)+'">Mudar</button> <button type="button" class="liga" data-tirav="'+e(x.id)+'">Apagar</button></div></details></li>'};
 mostra=function(){opc();var ord=function(a,b){return a.dia+a.hora<b.dia+b.hora?-1:1},m=N.visitas.filter(function(x){return x.situacao!=='FEITA'}).sort(ord),f=N.visitas.filter(function(x){return x.situacao==='FEITA'}).sort(ord).reverse(),h='',ult='';
  m.forEach(function(x){if(x.dia!==ult){h+=(ult?'</ol>':'')+'<h2 class="dia">'+(x.dia<HOJE?'Atrasada, ':'')+e(dia(x.dia))+'</h2><ol class="circ guia">';ult=x.dia}h+=linha(x)});
  $('vis').innerHTML=h?h+'</ol>':N.clientes.length?'<p>Nenhuma visita marcada.</p>':'';$('bfeitas').hidden=!f.length;$('nfeitas').textContent='Já feitas ('+f.length+')';$('feitas').innerHTML=f.slice(0,60).map(linha).join('')};
 $('fvis').addEventListener('submit',function(ev){ev.preventDefault();var a=muda&&N.visitas.filter(function(x){return x.id===muda})[0];manda({acao:'guardar',tipo:'visita',id:muda,dados:{cliente:v('g1'),dia:v('g2'),hora:v('g3'),servico:v('g4'),quem:v('g5'),situacao:a?a.situacao:'MARCADA'}},$('mvis'),function(){muda='';$('fvis').reset();$('bnovo').open=false;$('tnovo').textContent='Marcar visita';mostra()})});
 $('vis').parentNode.addEventListener('click',function(ev){var b=ev.target.closest('button'),x,o;if(!b)return;o=function(i){return N.visitas.filter(function(z){return z.id===i})[0]};
  if(x=b.getAttribute('data-feita')){var z=Object.assign({},o(x));z.situacao=z.situacao==='FEITA'?'MARCADA':'FEITA';manda({acao:'guardar',tipo:'visita',id:x,dados:z},$('mneg'),mostra)}
  if(x=b.getAttribute('data-mudav')){z=o(x);muda=x;$('g1').value=z.cliente;$('g2').value=z.dia;$('g3').value=z.hora;$('g4').value=z.servico;$('g5').value=z.quem;$('tnovo').textContent='Mudar visita';$('bnovo').open=true;$('g1').focus()}
  if(x=b.getAttribute('data-tirav'))apaga(b,'visita',x)})}
if($('fcli')||$('fvis')){N=le('fc_neg');if(N&&N.clientes&&N.visitas)mostra();else{N={clientes:[],visitas:[]};$('mneg').textContent='Buscando…'}
 busca().then(function(ok){if(!ok)return;$('mneg').textContent='';mostra();var h=/^#novo=(\w+)$/.exec(location.hash);if(h&&$('fvis')){$('g1').value=h[1];$('bnovo').open=true;$('g2').focus()}})}

/* ---------- empresa ---------- */
if($('femp')){var logo='',C=['nome','cnpj','telefone','email','endereco','registro','validade','condicoes'];
 var poe=function(x){C.forEach(function(k){$('m_'+k).value=x[k]||''});logo=x.logo||'';ver()},ver=function(){$('vlogo').hidden=$('xlogo').hidden=!logo;if(logo)$('vlogo').src=logo};
 var g=le('fc_emp');if(g)poe(g);
 FCW.pede({acao:'empresa'}).then(function(j){if(saiu(j))return;if(!j.ok){$('memp').textContent=novo(j);return}if(j.empresa){poe(j.empresa);guarda('fc_emp',j.empresa)}});
 /* reduz o logo no aparelho até caber na planilha */
 $('m_logo').addEventListener('change',function(){var f=this.files[0],m=$('memp');if(!f)return;var u=URL.createObjectURL(f),i=new Image();i.onerror=function(){m.textContent='Não consegui abrir esta imagem. Use PNG ou JPG.'};
  i.onload=function(){var w=i.naturalWidth||600,h=i.naturalHeight||300,t='',T=[520,400,300,220,160];for(var n=0;n<T.length*2;n++){var jp=n>=2&&n%2,z=Math.min(1,T[n>>1]/w,T[n>>1]*.6/h),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.max(1,Math.round(w*z));c.height=Math.max(1,Math.round(h*z));if(jp||n===1){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(i,0,0,c.width,c.height);t=n%2?c.toDataURL('image/jpeg',.88):c.toDataURL('image/png');if(t.length<44000)break}
   URL.revokeObjectURL(u);if(t.length>=44000){m.textContent='Esta imagem é pesada demais. Tente outra.';return}logo=t;ver();m.textContent='Logo pronto. Toque em Guardar.'};i.src=u});
 $('xlogo').addEventListener('click',function(){logo='';$('m_logo').value='';ver();$('memp').textContent='Logo tirado. Toque em Guardar.'});
 $('femp').addEventListener('submit',function(ev){ev.preventDefault();var m=$('memp'),d={logo:logo};C.forEach(function(k){d[k]=v('m_'+k)});m.textContent='Guardando…';FCW.pede({acao:'empresa',dados:d}).then(function(j){if(saiu(j))return;if(j.ok)guarda('fc_emp',d);m.textContent=j.ok?'Guardado. Já sai no próximo PDF.':novo(j)})})}
})();
