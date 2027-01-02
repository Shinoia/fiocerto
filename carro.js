/* recarga de carro elétrico: tempo, custo, circuito e folga da entrada */
(function(G){var FC=G.FC||(typeof require==='function'?require('./calculo.js').FC:null),REND=.9;
function num(t){t=String(t).trim();if(t.indexOf(',')>=0)t=t.replace(/\./g,'').replace(',','.');var n=parseFloat(t);return isFinite(n)?n:NaN}
function horas(bat,de,ate,kw){return bat*(ate-de)/100/(kw*REND)}
function dia(km,c100,kw){var k=km*c100/100/REND;return{kwh:k,h:k/kw}}
function circ(w,d){var c=FC.novo('carro');c.w=w;c.v='220';c.dist=d;return FC.circuito(c,{rede:'127',fases:2})}
G.FC_CARRO={horas:horas,dia:dia,circ:circ};if(typeof document==='undefined')return;
var $=function(i){return document.getElementById(i)},f=$('fcar');if(!f)return;var nb=function(n,c){return n.toFixed(c).replace('.',',')},v=function(i){return num($(i).value)},DT=JSON.parse($('dutos').textContent);
function hm(h){var m=Math.round(h*60);return(m>=60?Math.floor(m/60)+' h ':'')+(m%60?m%60+' min':'')}
try{var g=JSON.parse(localStorage.getItem('fc_orc')||'null');if(g&&g.o&&g.o.circ&&g.o.circ.length&&!g.ex){var r0=FC.materiais(g.o).geral;$('cg').value=r0.dj;$('cu').value=Math.round(r0.I);$('cpro').hidden=false}}catch(x){}
function faz(){var w=+$('cw').value,kw=w/1000,b=v('cb'),de=v('c1'),at=v('c2'),km=v('ck'),c=v('cc'),p=v('cp'),d=v('cd'),G0=v('cg'),U=v('cu'),h='';
 $('ct').textContent=b>0&&de>=0&&at<=100&&at>de?'De '+nb(de,0)+'% a '+nb(at,0)+'%: cerca de '+hm(horas(b,de,at,kw))+'.':'Confira a bateria e as porcentagens.';
 if(km>=0&&c>0){var x=dia(km,c,kw);$('cm').textContent='Por dia: '+nb(x.kwh,1)+' kWh, '+(hm(x.h)||'0 min')+' de recarga. Por mês: '+nb(x.kwh*30,0)+' kWh'+(p>0?', cerca de R$ '+nb(x.kwh*30*p,2):'')+'.'}else $('cm').textContent='Confira os quilômetros e o consumo.';
 var r=d>=1&&d<=300?circ(w,d):null;
 $('cci').innerHTML=!r?'<p>Confira a distância.</p>':r.grave.length?'<p><b class="npassa">NÃO PASSA</b> Chame um profissional para dividir ou aproximar o circuito.</p>':'<p><b class="passa">PASSA</b></p><table><tbody>'+[['Corrente',nb(r.I,1)+' A'],['Disjuntor',r.dj+' A, bipolar se forem duas fases'],['Cabo',String(r.bit).replace('.',',')+' mm²'],['Eletroduto só para ele',DT[r.bit]||'calcule pela tabela'],['Queda de tensão',nb(r.queda,1)+'% (limite: 4%)']].map(function(a){return'<tr><th scope="row">'+a[0]+'</th><td>'+a[1]+'</td></tr>'}).join('')+'</tbody></table>';
 if(r&&G0>0&&U>=0){var s=U+r.I,ok=s<=G0;h='<p><b class="'+(ok?'passa':'npassa')+'">'+(ok?'PASSA':'NÃO PASSA')+'</b> '+nb(U,0)+' A da casa + '+nb(r.I,0)+' A do carregador = '+nb(s,0)+' A, para um geral de '+nb(G0,0)+' A.'+(ok?'':' Saídas: carregador de potência menor, recarga de madrugada com controle de carga, ou aumento da entrada na distribuidora.')+'</p>'}else h='<p>Preencha o disjuntor geral e a corrente da casa.</p>';$('cen').innerHTML=h;
 $('app').href='../projeto/#ap=carro,'+w+',220,'+(d>=1?Math.round(d):10)+','+encodeURIComponent('Carregador de carro')}
f.addEventListener('input',faz);f.addEventListener('submit',function(e){e.preventDefault()});faz()})(typeof window!=='undefined'?window:module.exports);
