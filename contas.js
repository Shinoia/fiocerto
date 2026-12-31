/* Contas rápidas da caixa: consumo em kWh, volts/ampères/watts/ohms, AWG para mm² e grau IP. Tudo no aparelho. */
(function(G){
function sem(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ω/g,'ohm').replace(/\s+/g,' ').trim()}
function num(v){v=String(v);return Number(v.indexOf(',')>=0?v.replace(/\./g,'').replace(',','.'):/^\d{1,3}\.\d{3}$/.test(v)?v.replace('.',''):v)}
function nb(n,c){return Number(n).toLocaleString('pt-BR',{maximumFractionDigits:c==null?(n<10?2:n<100?1:0):c})}
var N='(\\d+(?:[.,]\\d+)*)',MM=[.5,.75,1,1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240];
function mm(n){return .012668*Math.pow(92,(36-n)/19.5)} /* fórmula da escala AWG */
function nome(n){return n>0?n+' AWG':(1-n)+'/0 AWG'}
function awg(t){if(!/\bawg\b/.test(t)||t.length>90)return null;var m=/\b(\d{1,2})(\/0)? ?awg/.exec(t)||/awg ?(\d{1,2})(\/0)?/.exec(t),q=new RegExp(N+' ?mm').exec(t),n,a,c;
 if(m){n=m[2]?1-Number(m[1]):Number(m[1]);if(n<-3||n>40)return null;a=mm(n);c=MM.filter(function(x){return x>=a*.985})[0];return{t:nome(n)+' em mm²',v:nb(a,a<1?3:2)+' mm²',p:[c?'No Brasil, o cabo vendido que não fica menor é o de '+nb(c)+' mm².':'Acima dos cabos comuns. Confira com o fabricante.'],n:'Trocar AWG por mm² não muda o disjuntor: a corrente que o cabo aguenta depende da isolação e de como ele é instalado.'}}
 if(q){a=num(q[1]);if(!(a>0&&a<=107.3))return null;for(n=40;n>=-3&&mm(n)<a*.985;n--);return{t:nb(a)+' mm² em AWG',v:nome(n),p:[nome(n)+' tem '+nb(mm(n),2)+' mm². É o tamanho AWG que não fica menor.'],n:'Confira a corrente no manual do aparelho antes de trocar um cabo pelo outro.'}}
 return null}
var P1=['sem proteção contra objetos','barra objeto de 50 mm ou mais, como a mão','barra objeto de 12,5 mm ou mais, como o dedo','barra objeto de 2,5 mm ou mais, como ferramenta','barra objeto de 1 mm ou mais, como fio','entra pouca poeira, sem atrapalhar o funcionamento','não entra poeira'],
P2=['sem proteção contra água','gota caindo reto','gota caindo com o aparelho inclinado até 15 graus','borrifo de cima, até 60 graus','respingo de qualquer lado','jato de água','jato forte de água','mergulho rápido, até 1 metro por 30 minutos','mergulho contínuo, no limite que o fabricante disser','jato quente de alta pressão, de perto'];
function ip(t){var m=/\bip ?([0-6x])([0-9x])k?\b/.exec(t);if(!m||t.length>90)return null;var a=m[1],b=m[2];if(a==='x'&&b==='x')return null;
 return{t:'O que é IP'+(a+b).toUpperCase(),v:'IP'+(a+b).toUpperCase(),p:['Primeiro número, '+a.toUpperCase()+': '+(a==='x'?'contra objeto e poeira, não informado':P1[+a])+'.','Segundo número, '+b.toUpperCase()+': '+(b==='x'?'contra água, não informado':P2[+b])+'.'],n:'O grau só vale com a tampa fechada e a entrada do cabo vedada. Resistir a mergulho não garante resistir a jato, a não ser que a etiqueta traga os dois números.'}}
var AP=[['chuveiro|ducha',5500,.5,'Chuveiro'],['micro.?ondas',1500,.33,'Micro-ondas'],['air ?fryer',1500,.5,'Air fryer'],['ferro de passar',1200,.3,'Ferro de passar'],['secador de cabelo',2000,.25,'Secador de cabelo'],['ventilador',100,8,'Ventilador'],['televis\\w+|\\btv\\b',100,5,'TV'],['computador|\\bpc\\b',250,6,'Computador'],['notebook',65,8,'Notebook'],['lampadas?',9,5,'Lâmpada de LED'],['torneira eletrica',5500,.5,'Torneira elétrica'],['forno eletrico',2000,.5,'Forno elétrico'],['cooktop|fogao de inducao',2000,1,'Boca do cooktop']];
function gasto(t){if(!/(quanto|qual|calcul\w*).{0,40}(gasta|consome|consumo|gasto)|(gasta|consome) quanto|consumo (de|do|da|em)\b/.test(t)||/solar|motor ?home|trailer/.test(t))return null;
 if(/geladeira|freezer|refrigerador|lava/.test(t)&&!/\d ?(w|watts|kw)\b/.test(t))return{t:'Consumo de geladeira, freezer ou lavadora',v:'Veja a etiqueta',p:['Esses aparelhos ligam e desligam sozinhos. A etiqueta do Inmetro já traz o consumo em kWh por mês ou por ciclo.','Multiplique esse número pelo preço do kWh da sua conta de luz.'],n:'Sem a etiqueta, use um medidor de consumo de tomada por alguns dias.'};
 var w=0,h=0,s=[],nomeA='Aparelho',m,a=AP.filter(function(x){return new RegExp(x[0]).test(t)})[0],q=1;
 if(a){w=a[1];h=a[2];nomeA=a[3]}
 var b=new RegExp(N+' ?(mil )?btu').exec(t),ar=b||/\bar(.condicionado| de)\b/.test(t);if(ar){var bt=b?num(b[1])*(b[2]?1000:1):12000;if(bt<100)bt*=1000;w=bt/10;h=8;nomeA='Ar-condicionado de '+nb(bt,0)+' BTU';a=1}
 if(m=new RegExp(N+' ?(kw|quilowatts?|w|watts?)\\b(?!h)').exec(t)){w=num(m[1])*(/^(kw|q)/.test(m[2])?1000:1)}else if(w)s.push(nb(w,0)+' W, valor comum');
 if(!w||w>1e5)return null;
 if(m=/(\d+) (lampadas?|ventiladores|tvs?|computadores|chuveiros|ares)\b/.exec(t))q=Math.min(500,Number(m[1]));
 if(m=new RegExp(N+' ?(h|hs|horas?)\\b').exec(t))h=num(m[1]);else if(m=new RegExp(N+' ?(min|minutos?)\\b').exec(t))h=num(m[1])/60;else{h=h||1;s.push((h<1?nb(h*60,0)+' minutos':nb(h)+(h===1?' hora':' horas'))+' por dia')}
 if(h>24)return null;var d=/(\d+) dias/.exec(t);d=d?Math.min(31,Number(d[1])):30;var k=w*q*h*d/1000,r=/(?:r\$ ?)(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?) ?reais/.exec(t),pr=r?num(r[1]||r[2]):0;
 return{t:'Consumo: '+(q>1?q+' x ':'')+nomeA,v:nb(k,k<10?2:1)+' kWh em '+d+' dias',p:[nb(w,0)+' W'+(q>1?' x '+q:'')+' x '+(h<1?nb(h*60,0)+' minutos':nb(h)+' h')+' por dia x '+d+' dias.',pr>0&&pr<5?'A '+G.FCW_RS(pr)+' o kWh, dá '+G.FCW_RS(k*pr)+'.':'Multiplique pelo preço do kWh da sua conta, já com os impostos.'].concat(s.length?['Considerei '+s.join(' e ')+'. Escreva a potência da etiqueta e o tempo de uso para uma conta exata.']:[]),n:ar?'É o gasto máximo, com o compressor ligado o tempo todo. O modelo inverter costuma gastar menos.':''}}
function ohm(t){if(!/\bohms?\b|quantos? (amper\w*|watts?|volts?|amps?)|potencia (de|com|em|para)|corrente (de|com|em|para)|(em|para) (amper\w*|watts?)\b/.test(t)||t.length>110)return null;
 var g=function(r){var m=new RegExp(N+' ?(?:'+r+')(?![a-z0-9])').exec(t);return m?num(m[1]):0},V=g('v|volts?'),A=g('a|amper\\w*|amps?'),W=g('w|watts?')||g('kw')*1000,O=g('ohms?'),tri=/trifasic/.test(t)?Math.sqrt(3):1,c=[V,A,W,O].filter(Boolean).length,p;
 if(c!==2||tri>1&&O)return null;
 if(V&&A){W=V*A*tri;p='Potência = '+nb(V)+' V x '+nb(A)+' A'+(tri>1?' x 1,73':'')}else if(V&&W){A=W/V/tri;p='Corrente = '+nb(W,0)+' W ÷ '+nb(V)+' V'+(tri>1?' ÷ 1,73':'')}else if(A&&W){V=W/A/tri;p='Tensão = '+nb(W,0)+' W ÷ '+nb(A)+' A'+(tri>1?' ÷ 1,73':'')}else if(V&&O){A=V/O;W=V*A;p='Corrente = '+nb(V)+' V ÷ '+nb(O)+' ohms'}else if(A&&O){V=A*O;W=V*A;p='Tensão = '+nb(A)+' A x '+nb(O)+' ohms'}else{A=Math.sqrt(W/O);V=A*O;p='Corrente = raiz de '+nb(W,0)+' W ÷ '+nb(O)+' ohms'}
 return{t:'Conta de volts, ampères e watts',v:nb(V)+' V, '+nb(A)+' A, '+nb(W,W<10?2:0)+' W',p:[p+'.'].concat(tri>1?[]:['Resistência: '+nb(V/A)+' ohms.']),n:'Vale para carga resistiva, como chuveiro e forno. Motor e ar-condicionado puxam mais: use a corrente da etiqueta.'}}
G.FCW_RS=G.FCW_RS||function(n){return'R$ '+Number(n).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
G.FC_CONTA=function(x){var t=sem(x);return awg(t)||ip(t)||gasto(t)||ohm(t)};
})(typeof module!=='undefined'?module.exports:window);
