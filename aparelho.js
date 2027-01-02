/* conta do aparelho pela distância; usa as mesmas regras do projeto (calculo.js) */
(function(){
function conta(t,w,v,d){var c=FC.novo(t==='tom'?'out':t);c.w=w;c.v=v==='220'?'220':'fn';c.dist=d;return FC.circuito(c,{rede:'127',fases:2})}
if(typeof document==='undefined')return;
var $=function(i){return document.getElementById(i)},f=$('fap');if(!f)return;var t=f.getAttribute('data-t'),n=f.getAttribute('data-n'),DT=JSON.parse($('dutos').textContent);
function faz(){var s=$('apw').value,o=!s,w=o?parseFloat($('apx').value.replace(/\./g,'').replace(',','.')):+s,v=$('apv').value,d=+$('apd').value,r=$('apr'),h;$('apo').hidden=!o;$('app').hidden=true;
 if(!(w>=10&&w<=25000)||!(d>=1&&d<=300)){r.textContent=o&&!$('apx').value?'Digite a potência da etiqueta.':'Confira a potência e a distância.';return}
 var x=conta(t,w,v,d),nb=function(q,k){return q.toFixed(k).replace('.',',')};
 if(x.grave.length){r.innerHTML='<p class="alerta"></p>';r.firstChild.textContent='NÃO PASSA. '+x.grave.join(' ');return}
 var l=[['Corrente',nb(x.I,1)+' A'],['Disjuntor',x.dj+' A, '+(x.polos===2?'bipolar (duas fases) ou o indicado para a sua rede':'de um polo')+', curva C'],['Cabo',String(x.bit).replace('.',',')+' mm²'],['Eletroduto só para ele',DT[x.bit]||'calcule pela tabela'],['Queda de tensão',nb(x.queda,1)+'% (limite: 4%)']];
 r.innerHTML='<p><b class="passa">PASSA</b></p><table><tbody>'+l.map(function(a){return'<tr><th scope="row">'+a[0]+'</th><td>'+a[1]+'</td></tr>'}).join('')+'</tbody></table><p class="dica">Corrente = potência ÷ tensão. O cabo tem de aguentar pelo menos o disjuntor.'+(x.avisos.length?' '+x.avisos.join(' '):'')+'</p>';
 $('app').hidden=false;$('app').href='../../projeto/#ap='+[t==='tom'?'out':t,Math.round(w),v,Math.round(d),encodeURIComponent(n)].join(',')}
f.addEventListener('input',faz);f.addEventListener('change',faz);f.addEventListener('submit',function(e){e.preventDefault()});faz()})();
