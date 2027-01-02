/* Conversa com a planilha, entrada do usuário e formulário de contato. */
(function(){
var S=null;try{S=JSON.parse(localStorage.getItem('fc_eu')||'null')}catch(e){}
var W=window.FCW={
 get eu(){return S},
 /* até 20/02/2027 qualquer um monta orçamento sem cadastro; depois a porta fecha sozinha. A mesma data está em LIVRE_ATE no Codigo.gs */
 get livre(){return Date.now()<Date.parse('2027-02-21T00:00:00-03:00')},
 get pode(){return !!S||W.livre},
 guarda:function(s){S=s;if(!s)['fc_emp','fc_neg'].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});try{s?localStorage.setItem('fc_eu',JSON.stringify(s)):localStorage.removeItem('fc_eu')}catch(e){}},
 aparelho:function(){var i='';try{i=localStorage.getItem('fc_ap')||''}catch(e){}if(!i){i=(Math.random().toString(36)+'00000000').slice(2,10);try{localStorage.setItem('fc_ap',i)}catch(e){}}return i},
 e:function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})},
 rs:function(n){return'R$ '+Number(n||0).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')},
 pede:function(d){
  if(!window.FC_API)return Promise.resolve({ok:false,desligado:true,erro:'Esta parte do site ainda está sendo ligada.'});
  d.aparelho=W.aparelho();if(S&&!d.senhaLogin){d.nick=d.nick||S.nick;d.token=S.token}delete d.senhaLogin;
  var c=window.AbortController?new AbortController():null,t=c&&setTimeout(function(){c.abort()},90000);
  return fetch(window.FC_API,{method:'POST',body:JSON.stringify(d),signal:c?c.signal:undefined}).then(function(r){return r.json()}).then(function(j){if(j.versaoPlanilha)W.pla=j.versaoPlanilha;if(j.sair)W.guarda(null);return j},function(){return{ok:false,erro:'Sem resposta. Confira a internet e tente de novo.'}}).then(function(j){clearTimeout(t);return j})}
};
document.addEventListener('change',function(ev){var v=ev.target.getAttribute('data-ver');if(v)v.split(' ').forEach(function(i){document.getElementById(i).type=ev.target.checked?'text':'password'})});
var ct=document.getElementById('fcont');
if(ct)ct.addEventListener('submit',function(ev){ev.preventDefault();var m=document.getElementById('mcont'),v=function(i){return document.getElementById(i).value};m.textContent='Enviando…';
 W.pede({acao:'contato',nome:v('cnome'),email:v('cmail'),mensagem:v('cmsg'),site:v('csite')}).then(function(j){m.textContent=j.ok?'Mensagem enviada. A resposta chega no seu e-mail.':j.erro;if(j.ok)ct.reset()})});
/* páginas só para quem tem cadastro: depois de entrar, volta para cá */
var po=document.getElementById('porta');if(po&&!S&&!(W.livre&&!po.hasAttribute('data-conta'))){po.hidden=false;document.getElementById('so_conta').hidden=true;try{sessionStorage.setItem('fc_volta',location.href)}catch(e){}}
var lv=document.getElementById('livre');if(lv&&!S&&W.livre)lv.hidden=false;
var ln=document.getElementById('lconta');if(ln&&S)ln.textContent=S.perfil==='USER'?'Minha conta':S.nick;
})();

/* menu do topo: marca a página atual e fecha ao tocar fora ou no Esc */
(function(){var m=document.querySelector('.mnav');if(!m)return;[].forEach.call(m.querySelectorAll('a'),function(a){if(a.pathname===location.pathname)a.setAttribute('aria-current','page');a.addEventListener('click',function(){m.open=false})});
document.addEventListener('click',function(ev){if(!m.contains(ev.target))m.open=false});document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}})})();

/* favoritos e páginas recentes: ficam só neste aparelho, sem conta */
(function(){var le=function(k){try{return JSON.parse(localStorage.getItem(k)||'[]')||[]}catch(e){return[]}},gr=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 raiz=new URL('.',document.currentScript.src).pathname,u=location.pathname.slice(raiz.length),h=document.querySelector('main h1'),fora=/^$|^(conta|admin|busca|resposta|sem-internet|404|clientes|agenda|empresa)/.test(u)||!h||document.querySelector('meta[name=robots]')&&!/^manual/.test(u),meus=document.getElementById('meus');
if(!fora){var t=h.textContent.trim().slice(0,80),b=document.createElement('button');b.type='button';b.className='fav nimp';
 var pinta=function(){var s=le('fc_fav').some(function(x){return x[0]===u});b.setAttribute('aria-pressed',s);b.textContent=s?'★ Favorito':'☆ Favoritar'};
 b.onclick=function(){var l=le('fc_fav'),n=l.filter(function(x){return x[0]!==u});if(n.length===l.length)n.unshift([u,t]);gr('fc_fav',n.slice(0,40));pinta()};pinta();h.insertAdjacentElement('afterend',b);
 gr('fc_rec',[[u,t]].concat(le('fc_rec').filter(function(x){return x[0]!==u})).slice(0,8))}
if(meus){var lis=function(tit,l,k){if(!l.length)return;var H=document.createElement('h2'),U=document.createElement('ul'),B=document.createElement('button');H.textContent=tit;U.className='lk duas';l.forEach(function(x){if(!/^[a-z0-9\/#-]+$/.test(x[0]))return;var i=document.createElement('li'),a=document.createElement('a');a.href=raiz+x[0];a.textContent=x[1];i.appendChild(a);U.appendChild(i)});B.type='button';B.className='liga';B.textContent='Limpar';B.setAttribute('aria-label','Limpar '+tit.toLowerCase());B.onclick=function(){gr(k,[]);H.remove();U.remove();B.remove();if(!meus.childNodes.length)meus.hidden=true};meus.appendChild(H);meus.appendChild(U);meus.appendChild(B)};
 var F=le('fc_fav');lis('Meus favoritos',F,'fc_fav');lis('Vistos há pouco',le('fc_rec').filter(function(x){return!F.some(function(y){return y[0]===x[0]})}).slice(0,meus.hasAttribute('data-curto')?4:8),'fc_rec');meus.hidden=!meus.childNodes.length}
[].forEach.call(document.querySelectorAll('.atalhos a'),function(a){if(a.pathname===location.pathname)a.setAttribute('aria-current','page')})})();
