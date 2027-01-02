/* defeito por perguntas: uma causa de cada vez, tirada da lista da própria página */
(function(){var $=function(i){return document.getElementById(i)},L=[].map.call(document.querySelectorAll('.causas>li'),function(l){var s=l.querySelectorAll('span');return{t:l.querySelector('h3').textContent,s:s[0].textContent,f:s[1].textContent}}),i=0;
if(!L.length||!$('guiado'))return;
function bt(t,c,f){var b=document.createElement('button');b.type='button';b.className='botao'+(c?'':' claro');b.textContent=t;b.onclick=f;$('gb').appendChild(b)}
function mostra(foco){$('gb').textContent='';$('gf').textContent='';
 if(i>=L.length){$('gn').textContent='Fim das perguntas';$('gt').textContent='Não é nenhuma das causas comuns';$('gs').textContent='Deixe desligado e chame um eletricista. Conte a ele o que você já conferiu.';bt('Começar de novo',0,function(){i=0;mostra(1)})}
 else{var c=L[i];$('gn').textContent='Causa '+(i+1)+' de '+L.length;$('gt').textContent=c.t;$('gs').textContent=c.s;
  bt('É isso',1,function(){$('gf').textContent='O que fazer: '+c.f;$('gb').textContent='';bt('Não resolveu, ver a próxima',0,function(){i++;mostra(1)});$('gb').firstChild.focus()});
  bt('Não é isso',0,function(){i++;mostra(1)});if(i)bt('Voltar',0,function(){i--;mostra(1)})}
 if(foco)$('gt').focus({preventScroll:true})}
$('guiado').hidden=false;mostra()})();
