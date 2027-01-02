/* demanda, divisão de fases, neutro e teste de tudo ligado, a partir do projeto guardado no aparelho */
(function(G){var FC=G.FC||(typeof require==='function'?require('./calculo.js').FC:null);
/* fases de cada circuito. ordem: como o barramento pente distribui; melhor: as maiores primeiro, sempre na fase mais folgada */
function soma(l,f){var F=[0,0,0].slice(0,f),N=[0,0,0];l.forEach(function(x){x.f.forEach(function(k){F[k]+=x.I;if(x.n)N[k]+=x.I})});
 var n=f===1?N[0]:f===2?Math.sqrt(Math.max(0,N[0]*N[0]+N[1]*N[1]-N[0]*N[1])):Math.sqrt(Math.max(0,N[0]*N[0]+N[1]*N[1]+N[2]*N[2]-N[0]*N[1]-N[1]*N[2]-N[0]*N[2])),mx=Math.max.apply(null,F),me=F.reduce(function(a,b){return a+b},0)/f;return{F:F,N:n,mx:mx,des:me?(mx-me)/me*100:0}}
function opcoes(p,f){if(p>=3||p>=f)return[[0,1,2].slice(0,Math.min(f,Math.max(p,1)))];if(p===1)return[[0],[1],[2]].slice(0,f);return f===2?[[0,1]]:[[0,1],[1,2],[0,2]]}
function fases(o,cs){var f=+o.fases,k=0,L=o.circ.map(function(c,i){var r=cs[i],p=Math.min(r.polos,f),a=[];for(var z=0;z<p;z++)a.push((k+z)%f);k+=r.polos;return{i:i,I:r.I,n:r.polos===1,p:r.polos,f:a}});
 var M=L.map(function(x){return{i:x.i,I:x.I,n:x.n,p:x.p,f:[]}}),car=[0,0,0];
 M.slice().sort(function(a,b){return b.p-a.p||b.I-a.I}).forEach(function(x){var b=null,bv=1e9;opcoes(x.p,f).forEach(function(q){var v=Math.max.apply(null,[0,1,2].map(function(z){return car[z]+(q.indexOf(z)>=0?x.I:0)}))*1e3+q.reduce(function(s,z){return s+car[z]},0);if(v<bv-1e-9){bv=v;b=q}});x.f=b;b.forEach(function(z){car[z]+=x.I})});
 var A=soma(L,f),B=soma(M,f);return A.mx<=B.mx+.05?{antes:A,depois:A,la:L,lb:L}:{antes:A,depois:B,la:L,lb:M}}
function dem(o,cs,fa,fb){var d=FC.demanda(o,cs);if(fa!=null)d.fa=fa;if(fb!=null)d.fb=fb;d.S=d.a*d.fa+d.b*d.fb;var f=+o.fases,V=o.rede==='220'?[220,380,658][f-1]:[127,220,381][f-1];d.I=d.S/V;return d}
G.FC_DEM={soma:soma,fases:fases,dem:dem};if(typeof document==='undefined')return;
var $=function(i){return document.getElementById(i)};if(!$('dsai'))return;var nb=function(n,c){return n.toFixed(c).replace('.',',')},e=function(t){return String(t).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})},X='ABC',o=null,ex=false,lig={};
try{var g=JSON.parse(localStorage.getItem('fc_orc')||'null');if(g&&g.o&&g.o.circ&&g.o.circ.length&&!g.ex)o=g.o}catch(x){}
function selo(ok,t){return'<p><b class="'+(ok?'passa':'npassa')+'">'+(ok?'PASSA':'NÃO PASSA')+'</b> '+e(t)+'</p>'}
function tab(h,l){return'<div class="rola" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>'+h.map(function(x){return'<th scope="col">'+x+'</th>'}).join('')+'</tr></thead><tbody>'+l.map(function(r){return'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(function(x){return'<td>'+x+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
var R,cs,P;
function monta(){$('dvazio').hidden=!!o;$('dsai').hidden=!o;if(!o)return;R=FC.materiais(o);cs=R.circ;P=fases(o,cs);$('dex').hidden=!ex;var d=dem(o,cs);$('fa').value=Math.round(d.fa*100);$('fb').value=Math.round(d.fb*100);
 o.circ.forEach(function(c,i){if(!(i in lig))lig[i]=/^(chu|ar|forno|cook|tor|luz|maq)$/.test(c.tipo)});
 var f=+o.fases,A=P.antes,B=P.depois,igual=A===B;
 $('dfases').innerHTML=f===1?'<p>Seu projeto tem uma fase só. Não há o que dividir.</p>':(igual?'<p>A ordem de hoje já é a mais equilibrada que achamos.</p>':'<p>Mudando alguns circuitos de fase, a mais carregada cai de '+nb(A.mx,0)+' A para '+nb(B.mx,0)+' A.</p>')+
  tab(['']
   .concat(igual?['Na ordem do quadro']:['Na ordem do quadro','Divisão sugerida']),A.F.map(function(v,k){return['Fase '+X[k],nb(v,1)+' A'].concat(igual?[]:[nb(B.F[k],1)+' A'])}).concat([['Neutro',nb(A.N,1)+' A'].concat(igual?[]:[nb(B.N,1)+' A']),['Desequilíbrio',nb(A.des,0)+'%'].concat(igual?[]:[nb(B.des,0)+'%'])]))+
  '<h3>Em que fase ligar cada circuito</h3>'+tab(['Circuito','Corrente','Hoje','Sugerido'],P.lb.slice().sort(function(a,b){return a.i-b.i}).map(function(x){var h=P.la[x.i].f.slice().sort().map(function(k){return X[k]}).join(' e '),s=x.f.slice().sort().map(function(k){return X[k]}).join(' e ');return[(x.i+1)+'. '+e(o.circ[x.i].nome),nb(x.I,1)+' A',h,h===s?s:'<b>'+s+'</b>']}));
 $('dlig').innerHTML=o.circ.map(function(c,i){return'<label class="ver"><input type="checkbox" data-l="'+i+'"'+(lig[i]?' checked':'')+'> '+e(c.nome)+(c.local?', '+e(c.local):'')+' ('+nb(cs[i].I,0)+' A)</label>'}).join('');conta();junto()}
function conta(){var fa=+$('fa').value,fb=+$('fb').value,G=R.geral,h='';if(!(fa>=10&&fa<=100&&fb>=10&&fb<=100)){$('ddem').innerHTML='<p>Use fatores de 10% a 100%.</p>';return}
 var d=dem(o,cs,fa/100,fb/100),n=G.nor;
 h=tab(['','Instalado','Fator','Demanda'],[['Luz e tomadas',nb(d.a/1000,1)+' kW',fa+'%',nb(d.a*fa/1e5,1)+' kW'],['Aparelhos com circuito próprio',nb(d.b/1000,1)+' kW',fb+'%',nb(d.b*fb/1e5,1)+' kW'],['Total',nb((d.a+d.b)/1000,1)+' kW','',nb(d.S/1000,1)+' kVA, '+nb(d.I,0)+' A']]);
 h+=selo(G.dj>=d.I&&!G.fraco,'Disjuntor geral de '+G.dj+' A e cabo de '+String(G.bit).replace('.',',')+' mm² para '+nb(d.I,0)+' A de demanda.');
 if(!o.dis)h+='<p>Escolha a distribuidora em <a href="../entrada/">Entrada</a> para conferir o padrão dela.</p>';
 else if(!n)h+='<p>Ainda não temos a norma desta distribuidora conferida. Vale a conta acima, e a norma dela precisa ser consultada.</p>';
 else if(!n.fases)h+=selo(false,n.d.n+' não tem entrada com este número de fases nesta tensão.');
 else if(!n.c)h+=selo(false,'A carga não cabe numa entrada com '+['','uma fase','duas fases','três fases'][+o.fases]+' em '+n.d.n+'.'+(+o.fases<3?' Aumente as fases.':''));
 else h+=selo(G.dj<=n.c.dj||G.dj===n.c.dj,n.d.n+', categoria '+n.c.cat+': disjuntor geral de '+n.c.dj+' A na tabela dela.');
 $('ddem').innerHTML=h}
function junto(){var f=+o.fases,l=P.lb.filter(function(x){return lig[x.i]}),s=soma(l,f),dj=R.geral.dj,ok=s.mx<=dj,k=s.F.indexOf(s.mx);
 $('djunto').innerHTML=l.length?selo(ok,(f>1?s.F.map(function(v,i){return'Fase '+X[i]+': '+nb(v,0)+' A'}).join('. ')+'. ':'Corrente: '+nb(s.mx,0)+' A. ')+'Disjuntor geral: '+dj+' A. '+(ok?'O geral segura.':'O geral desarma pela fase '+X[k]+' se ficar tudo ligado por alguns minutos.')):'<p>Marque os aparelhos que ficam ligados juntos.</p>'}
$('dexe').onclick=function(){o=FC.exemplo();ex=true;lig={};monta()};['fa','fb'].forEach(function(i){$(i).addEventListener('input',conta)});
$('dlig').addEventListener('change',function(v){lig[v.target.getAttribute('data-l')]=v.target.checked;junto()});monta();
})(typeof window!=='undefined'?window:module.exports);
