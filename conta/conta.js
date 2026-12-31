(function(){
var solto={},$=function(i){return document.getElementById(i)||solto[i]||(solto[i]=document.createElement('form'))},RAIZ=new URL('../',document.currentScript.src).href,e=FCW.e,v=function(i){return $(i).value.trim()};
function mostra(){var s=FCW.eu;$('fora').hidden=!!s;$('dentro').hidden=!s;if(!s)return;$('ola').textContent='Olá, '+(s.nome||s.nick)+'!';$('ladm').hidden=s.perfil==='USER';excluir();if(document.getElementById('orcs'))lista()}
function excluir(){var s=FCW.eu,b=$('bexc');if(b)b.hidden=!s||s.perfil!=='USER'||Number(FCW.pla||0)<6} // só aparece quando a planilha já sabe excluir
function vista(n){['fent','fcri','fesq'].forEach(function(f){$(f).hidden=f!==n});document.querySelectorAll('[data-vai]').forEach(function(b){b.hidden=b.getAttribute('data-vai')===n})}
document.querySelectorAll('[data-vai]').forEach(function(b){b.addEventListener('click',function(){vista(b.getAttribute('data-vai'));$('mfora').textContent=''})});
function entrou(j){if(!j.ok){$('mfora').textContent=j.erro;return}FCW.guarda({nick:j.nick,nome:j.nome,perfil:j.perfil,token:j.token});$('mfora').textContent='';['s1','c5'].forEach(function(i){$(i).value=''});var vt='';try{vt=sessionStorage.getItem('fc_volta')||'';sessionStorage.removeItem('fc_volta')}catch(z){}if(vt.indexOf(RAIZ)===0){location.href=vt;return}mostra()}
function envia(f,d,ok){$(f).addEventListener('submit',function(ev){ev.preventDefault();$('mfora').textContent='Aguarde…';FCW.pede(d()).then(ok)})}
envia('fent',function(){return{acao:'entrar',nick:v('u1'),senha:v('s1'),senhaLogin:1}},entrou);
envia('fcri',function(){return{acao:'criar',nome:v('c1'),nick:v('c2'),email:v('c3'),celular:v('c4'),senha:v('c5'),aceite:$('c6').checked,senhaLogin:1}},entrou);
envia('fesq',function(){return{acao:'esqueci',nick:v('e1'),email:v('e2'),senhaLogin:1}},function(j){$('mfora').textContent=j.ok?'Se o usuário e o e-mail estiverem certos, a senha nova chega em alguns minutos. Olhe também o spam.':j.erro;if(j.ok)vista('fent')});
function lista(){$('orcs').innerHTML='<li>Buscando…</li>';FCW.pede({acao:'lista'}).then(function(j){if(j.sair)return mostra();excluir();if(!j.ok){$('orcs').innerHTML='<li>'+e(j.erro)+'</li>';return}
 $('orcs').innerHTML=j.lista.map(function(o){return'<li><p><b>'+e(o.nome)+'</b><br>'+e(o.data)+', '+e(o.total)+'</p><div class="acoes"><button class="botao" data-abre="'+e(o.id)+'">Abrir</button><button class="botao claro" data-apaga="'+e(o.id)+'">Apagar</button></div></li>'}).join('')||'<li><p>Nenhum orçamento guardado. <a href="../">Fazer o primeiro</a></p></li>'})}
$('orcs').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var a=b.getAttribute('data-abre'),x=b.getAttribute('data-apaga');
 if(a){b.textContent='Abrindo…';FCW.pede({acao:'abrir',id:a}).then(function(j){if(!j.ok){b.textContent=j.erro;return}try{localStorage.setItem('fc_orc',JSON.stringify(Object.assign({ex:false,id:j.id},j.dados)))}catch(z){}location.href=RAIZ+'circuitos/'})}
 if(x){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Apagar mesmo?';return}FCW.pede({acao:'apagar',id:x}).then(function(j){j.ok?lista():b.textContent=j.erro})}});
$('ftro').addEventListener('submit',function(ev){ev.preventDefault();FCW.pede({acao:'senha',senha:v('t1'),nova:v('t2')}).then(function(j){if(j.sair)return mostra();$('mtro').textContent=j.ok?'Senha trocada.':j.erro;if(j.ok){FCW.guarda({nick:j.nick,nome:j.nome,perfil:j.perfil,token:j.token});ev.target.reset()}})});
$('fexc').addEventListener('submit',function(ev){ev.preventDefault();var m=$('mexc'),bt=ev.target.querySelector('button');if(!$('x2').checked){m.textContent='Marque a caixa para confirmar.';return}bt.disabled=true;m.textContent='Excluindo…';
 FCW.pede({acao:'excluir',senha:v('x1')}).then(function(j){bt.disabled=false;if(j.sair)return mostra();if(!j.excluida){m.textContent=j.erro||'Não deu certo. Tente de novo.';return}
  try{localStorage.removeItem('fc_orc')}catch(z){}FCW.guarda(null);ev.target.reset();m.textContent='';$('dentro').innerHTML='<p><b>Conta excluída. Seus dados foram apagados.</b></p><p><a class="botao" href="'+RAIZ+'">Ir para o início</a></p>'})});
$('sai').addEventListener('click',function(){FCW.guarda(null);location.href=RAIZ});
vista(location.hash==='#criar'?'fcri':'fent');mostra();
if(FCW.eu&&document.getElementById('bexc')&&!FCW.pla)FCW.pede({acao:'aviso'}).then(excluir);
})();
