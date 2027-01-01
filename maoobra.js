/* Mão de obra: faixa publicada por serviço e sugestão pelos circuitos do projeto.
   [id, serviço, unidade, menor, maior, quantas origens]. Só mão de obra, lido em 01/01/2027. */
(function(G){
var L=[['ponto','Ponto novo de tomada','ponto',50,190,2],['tomada','Trocar tomada ou interruptor','unidade',45,150,3],['inter','Instalar interruptor','unidade',50,150,2],['lumi','Instalar luminária','unidade',50,150,2],['venti','Instalar ventilador de teto','unidade',100,250,3],['sensor','Instalar sensor de presença ou fotocélula','unidade',70,140,2],['chuv','Instalar chuveiro','unidade',100,300,3],['ar','Circuito do ar-condicionado','circuito',400,1200,1],['carro','Ponto para carregador de carro','ponto',500,1800,2],['disj','Trocar disjuntor','unidade',55,180,2],['dr','Instalar DR','unidade',80,250,2],['quadro','Trocar ou montar o quadro','quadro',600,2000,2],['terra','Aterramento da casa','casa',300,1000,2],['portao','Ligar portão, interfone ou câmera','equipamento',150,500,1],['visita','Visita com diagnóstico','visita',80,200,2],['hora','Hora de trabalho','hora',50,150,2],['dia','Diária','dia',250,500,2]];
var P={};L=L.map(function(x){var o={i:x[0],n:x[1],u:x[2],a:x[3],b:x[4],f:x[5],m:Math.round((x[3]+x[4])/10)*5};P[o.i]=o;return o});
/* conta os serviços de um projeto; o que não tem faixa com fonte volta em "sem" */
function sugere(o){var q={},sem=[],poe=function(k,n){if(n>0)q[k]=(q[k]||0)+n};
 o.circ.forEach(function(c){var t=c.tipo;if(t==='luz'){poe('lumi',+c.qtd);poe('inter',+c.inter||0)}else if(t==='tom'||t==='coz')poe('ponto',+c.qtd);else if(t==='maq'||t==='out')poe('ponto',1);else if(t==='chu')poe('chuv',1);else if(t==='ar')poe('ar',1);else if(t==='carro')poe('carro',1);else sem.push(c.nome)});
 if(o.quadro&&o.circ.length)poe('quadro',1);return{q:q,sem:sem}}
G.FC_MAO={L:L,P:P,sugere:sugere};
if(typeof module!=='undefined')module.exports=G;
})(typeof window!=='undefined'?window:{});
