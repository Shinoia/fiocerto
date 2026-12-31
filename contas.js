/* Contas rápidas da caixa: consumo em kWh, volts/ampères/watts/ohms, AWG para mm² e grau IP e corrente do cabo. Tudo no aparelho. */
(function(G){
var NU={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,doze:12,quinze:15,vinte:20};
/* tempo e quantidade do jeito que o povo fala: "uma hora e meia", "1h30", "duas lâmpadas" */
function fala(t){return t.replace(/\b(uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|quinze|vinte)\b/g,function(x){return NU[x]}).replace(/(\d+) ?(?:h|hs|horas?) ?e meia\b/g,'$1,5 h').replace(/\bmeia hora\b/g,'30 min').replace(/\b(\d+)h([0-5]\d)(?: ?(?:min|minutos?|m))?\b|\b(\d+) ?(?:h|hs|horas?) ?(?:e )?(\d{1,2}) ?(?:min|minutos?)\b/g,function(x,a,b,c,d){return Number(a||c)*60+Number(b||d)+' min'})}
function sem(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ω/g,'ohm').replace(/\s+/g,' ').trim()}
function num(v){v=String(v);return Number(v.indexOf(',')>=0?v.replace(/\./g,'').replace(',','.'):/^[1-9]\d{0,2}\.\d{3}$/.test(v)?v.replace('.',''):v)}
function nb(n,c){return Number(n).toLocaleString('pt-BR',{maximumFractionDigits:c==null?(n<10?2:n<100?1:0):c})}
var N='(\\d+(?:[.,]\\d+)*)',MM=[.5,.75,1,1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240];
var AW=[24,22,20,18,16,14,12,10,8,6,4,2,1,0,-1,-2,-3]; /* tamanhos AWG comuns no comércio */
function mm(n){return .012668*Math.pow(92,(36-n)/19.5)} /* fórmula da escala AWG */
function nome(n){return n>0?n+' AWG':(1-n)+'/0 AWG'}
function awg(t){if(!/\bawg\b/.test(t)||t.length>90)return null;var m=/\b(\d{1,2})(\/0)? ?awg/.exec(t)||/awg ?(\d{1,2})(\/0)?/.exec(t),q=new RegExp(N+' ?mm').exec(t),n,a,c;
 if(m){n=m[2]?1-Number(m[1]):Number(m[1]);if(n<-3||n>40)return null;a=mm(n);c=MM.filter(function(x){return x>=a*.985})[0];return{t:nome(n)+' em mm²',v:nb(a,a<1?3:2)+' mm²',p:[c?'No Brasil, o cabo vendido que não fica menor é o de '+nb(c)+' mm².':'Acima dos cabos comuns. Confira com o fabricante.'],n:'Trocar AWG por mm² não muda o disjuntor: a corrente que o cabo aguenta depende da isolação e de como ele é instalado.'}}
 if(q){a=num(q[1]);if(!(a>0&&a<=107.3))return null;n=AW.filter(function(x){return mm(x)>=a*.985})[0];c=AW[AW.indexOf(n)-1];return{t:nb(a)+' mm² em AWG',v:nome(n),p:[nome(n)+' tem '+nb(mm(n),2)+' mm². É o tamanho comum que não fica menor.'].concat(c!==undefined&&mm(n)>a*1.03?['O '+nome(c)+' tem '+nb(mm(c),2)+' mm², menor que o pedido.']:[]),n:'Confira a corrente no manual do aparelho antes de trocar um cabo pelo outro.'}}
 return null}
var P1=['sem proteção contra objetos','barra objeto de 50 mm ou mais, como a mão','barra objeto de 12,5 mm ou mais, como o dedo','barra objeto de 2,5 mm ou mais, como ferramenta','barra objeto de 1 mm ou mais, como fio','entra pouca poeira, sem atrapalhar o funcionamento','não entra poeira'],
P2=['sem proteção contra água','gota caindo reto','gota caindo com o aparelho inclinado até 15 graus','borrifo de cima, até 60 graus','respingo de qualquer lado','jato de água','jato forte de água','mergulho rápido, até 1 metro por 30 minutos','mergulho contínuo, no limite que o fabricante disser','jato quente de alta pressão, de perto'];
function ip(t){var L=[],z,R=/\bip ?([0-6x][0-9x])k?\b/g;while(z=R.exec(t))if(L.indexOf(z[1])<0&&z[1]!=='xx')L.push(z[1]);
 if(L.length>1&&t.length<=90)return{t:'Comparar grau IP',v:L.slice(0,4).map(function(c){return'IP'+c.toUpperCase()}).join(' e '),p:L.slice(0,4).map(function(c){return'IP'+c.toUpperCase()+': '+(c[0]==='x'?'contra objeto e poeira, não informado':P1[+c[0]])+'; '+(c[1]==='x'?'contra água, não informado':P2[+c[1]])+'.'}),n:'Resistir a mergulho não garante resistir a jato, a não ser que a etiqueta traga os dois números.'};
 var m=/\bip ?([0-6x])([0-9x])k?\b/.exec(t);if(!m||t.length>90)return null;var a=m[1],b=m[2];if(a==='x'&&b==='x')return null;
 return{t:'O que é IP'+(a+b).toUpperCase(),v:'IP'+(a+b).toUpperCase(),p:['Primeiro número, '+a.toUpperCase()+': '+(a==='x'?'contra objeto e poeira, não informado':P1[+a])+'.','Segundo número, '+b.toUpperCase()+': '+(b==='x'?'contra água, não informado':P2[+b])+'.'],n:'O grau só vale com a tampa fechada e a entrada do cabo vedada. Resistir a mergulho não garante resistir a jato, a não ser que a etiqueta traga os dois números.'}}
/* corrente do cabo: mesma tabela do cálculo dos circuitos */
function cabo(t){if(!/aguenta|suporta|capacidade/.test(t)||!/\b(cabo|fio|bitola)s?\b/.test(t)||t.length>90)return null;var m=new RegExp(N+' ?mm').exec(t)||new RegExp('(?:cabo|fio|bitola)s? (?:de )?'+N+'(?! ?(?:a|v|w|m|amper\\w*|metros?)\\b)').exec(t),a=m?num(m[1]):0,T=G.FC_IZ||(typeof require==='function'?require('./calculo.js').FC_IZ:null),i=T?T.b.indexOf(a):-1;if(i<0)return null;
 return{t:'Quanto aguenta o cabo de '+nb(a)+' mm²',v:nb(T.i2[i],1)+' A',p:['Circuito com 2 fios carregados (fase e neutro ou duas fases): '+nb(T.i2[i],1)+' A.','Circuito trifásico, 3 fios carregados: '+nb(T.i3[i],1)+' A.','Dois circuitos no mesmo eletroduto: conte 80% disso. Três: 70%.'],n:'Vale para cobre com capa de PVC, em eletroduto embutido, a 30 °C (NBR 5410). O disjuntor nunca passa da corrente do cabo. Em distância longa, a queda de tensão pode pedir cabo maior.'}}
var AP=[['chuveiro|ducha',5500,.5,'Chuveiro'],['micro.?ondas',1500,.33,'Micro-ondas'],['air ?fryer',1500,.5,'Air fryer'],['ferro de passar',1200,.3,'Ferro de passar'],['secador de cabelo',2000,.25,'Secador de cabelo'],['ventilador',100,8,'Ventilador'],['televis\\w+|\\btv\\b',100,5,'TV'],['computador|\\bpc\\b',250,6,'Computador'],['notebook',65,8,'Notebook'],['lampadas?',9,5,'Lâmpada de LED'],['torneira eletrica',5500,.5,'Torneira elétrica'],['forno eletrico',2000,.5,'Forno elétrico'],['cooktop|fogao de inducao',2000,1,'Boca do cooktop']];
function gasto(t){t=fala(t);
 if(!/(quanto|qual|calcul\w*).{0,40}(gasta|consome|consumo|gasto)|(gasta|consome) quanto|(consumo|gasto) (de|do|da|em)\b|quanto (vem|da) (de luz|na conta)|quanto custa .*\d ?(h|hs|horas?|min|minutos?)\b/.test(t)||/solar|motor ?home|trailer|material|\b(fio|cabo|mao de obra|instalar|trocar|montar)\b|amper|\bquantos a\b/.test(t))return null;
 var w=0,h=0,s=[],nomeA='Aparelho',m,L=AP.filter(function(x){return new RegExp(x[0]).test(t)}),a=L[0],q=1,rep=1,D,H='(?:h|hs|horas?)\\b';
 var b=new RegExp(N+' ?(mil )?btu').exec(t),ar=b||/\b(ar|ares)(.condicionados?| de)?\b/.test(t);
 if(L.length+(ar?1:0)>1)return{t:'Consumo de mais de um aparelho',v:'Um de cada vez',p:['Escreva um aparelho por vez, com a potência e o tempo. Exemplo: TV de 100 W, 5 horas por dia.','Depois some os kWh.'],n:''};
 var temH=new RegExp(N+' ?'+H).test(t.replace(/(por|em|numa|a cada) (1 )?hora\b/,''))||/\d ?(min|minutos?)\b/.test(t);
 if(/geladeira|freezer|refrigerador|frigobar|lava/.test(t)&&!(temH&&/\d ?(w|watts|kw)\b/.test(t)))return{t:'Consumo de geladeira, freezer ou lavadora',v:'Veja a etiqueta',p:['Esses aparelhos ligam e desligam sozinhos. A etiqueta do Inmetro já traz o consumo em kWh por mês ou por ciclo.','Multiplique esse número pelo preço do kWh da sua conta de luz.'],n:'Sem a etiqueta, use um medidor de consumo de tomada por alguns dias.'};
 if(a){w=a[1];h=a[2];nomeA=a[3]}
 if(ar){var bt=b?num(b[1])*(b[2]?1000:1):12000;if(bt<100)bt*=1000;w=bt/10;h=8;nomeA='Ar-condicionado de '+nb(bt,0)+' BTU'}
 var cv=new RegExp(N+' ?(cv|hp)\\b').exec(t);
 if(m=new RegExp(N+' ?(kw|quilowatts?|w|watts?)\\b(?!h)').exec(t)){w=num(m[1])*(/^(kw|q)/.test(m[2])?1000:1)}else if(cv){w=num(cv[1])*(cv[2]==='hp'?745.7:735.5);nomeA='Motor de '+cv[1]+' '+cv[2]}else if(w)s.push(nb(w,0)+' W, valor comum');
 if(!w||w>1e5)return null;
 if(m=/(\d+) (lampadas?|ventilador(?:es)?|tvs?|televis\w+|computador(?:es)?|notebooks?|chuveiros?|ares|ar|aparelhos?|motor(?:es)?)\b/.exec(t))q=Math.max(1,Math.min(500,Number(m[1])));
 var hora=/(por|em|numa|a cada) (1 )?hora\b/.test(t)&&!/\b(dia|mes|semana)\b/.test(t)&&!temH;
 if(hora)h=1;else if(m=/\bdas (\d{1,2}) ?h?(?:oras)? (?:as|ate as|ate) (\d{1,2})\b/.exec(t))h=(Number(m[2])-Number(m[1])+24)%24;
 else if(m=new RegExp(N+' ?'+H).exec(t))h=num(m[1]);else if(m=new RegExp(N+' ?(min|minutos?)\\b').exec(t))h=num(m[1])/60;else{h=h||1;s.push((h<1?nb(h*60,0)+' minutos':nb(h)+(h===1?' hora':' horas'))+' por dia')}
 var sm=/(\d) ?(?:dias?|x|vez(?:es)?) (?:por|na|a|em cada) (?:1 )?semana/.exec(t);
 if(temH&&(m=/(\d+) ?(banhos?|pessoas|vezes|x)\b(?! (?:por|na|a|em cada) (?:1 )?semana)/.exec(t))&&(!sm||m.index!==sm.index))rep=Math.max(1,Math.min(50,Number(m[1])));
 var tt=h*rep;if(!(tt>0)||tt>24)return null;
 D=/(\d+) dias?\b(?! (?:por|na|a|em cada) (?:1 )?semana)/.exec(t);D=hora?1:sm&&Number(sm[1])<=7?30*Number(sm[1])/7:D?Math.min(31,Math.max(1,Number(D[1]))):30;
 var k=w*q*tt*D/1000,r=/r\$ ?(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?) ?reais|kwh (?:a|por|de|e|custa) ?(\d+[.,]\d+)|(\d+[.,]\d+) (?:o|por|cada) kwh/.exec(t),pr=r?num(r[1]||r[2]||r[3]||r[4]):0,hh=h<1?nb(h*60,0)+' minutos':nb(h)+' h';
 return{t:'Consumo: '+(q>1?q+' x ':'')+nomeA,v:nb(k,k<10?2:1)+' kWh em '+(hora?'1 hora':sm?'1 mês':nb(D,0)+(D===1?' dia':' dias')),p:[nb(w,0)+' W'+(q>1?' x '+q:'')+(rep>1?' x '+rep+' vezes':'')+' x '+hh+(hora?'.':' por dia x '+nb(D,1)+' dias'+(sm?' no mês ('+sm[1]+' por semana)':'')+'.'),pr>0&&pr<5?'A '+G.FCW_RS(pr)+' o kWh, dá '+G.FCW_RS(k*pr)+'.':'Multiplique pelo preço do kWh da sua conta, já com os impostos.'].concat(s.length?['Considerei '+s.join(' e ')+'. Escreva a potência da etiqueta e o tempo de uso para uma conta exata.']:[]),n:cv&&!/\d ?(kw|w|watts?)\b/.test(t)?'O cv é a força no eixo. Da rede o motor puxa um pouco mais: use a potência de entrada da placa, se houver.':ar?'É o gasto máximo, com o compressor ligado o tempo todo. O modelo inverter costuma gastar menos.':''}}
function ohm(t){var x,cv=new RegExp(N+' ?(cv|hp)\\b').exec(t);
 if(cv&&t.length<=60&&!/\d ?(v|volts?)\b|\b(127|220|380|440)\b|disjuntor|cabo|ligar|instalar/.test(t)&&/quant|watts?|\bkw\b|\bem w\b/.test(t)&&!/amper/.test(t)){x=num(cv[1])*(cv[2]==='hp'?745.7:735.5);return{t:cv[1]+' '+cv[2]+' em watts',v:nb(x,0)+' W',p:['1 '+cv[2]+' = '+(cv[2]==='hp'?'745,7':'735,5')+' W.'],n:'É a força no eixo do motor. Da rede ele puxa mais: para cabo e disjuntor, use a corrente da placa.'}}
 if(!/\bohms?\b|quantos? (amper\w*|watts?|volts?|amps?)|potencia (de|com|em|para)|corrente (de|com|em|para)|(em|para) (amper\w*|watts?)\b/.test(t)||t.length>110)return null;
 var g=function(r){var m=new RegExp(N+' ?(?:'+r+')(?![a-z0-9])').exec(t);return m?num(m[1]):0},V=g('v|volts?'),A=g('a|amper\\w*|amps?'),W=g('w|watts?')||g('kw')*1000,O=g('ohms?'),kva=g('kva'),tri=/trifasic/.test(t)?Math.sqrt(3):1,c,p;if(!V&&(x=/\b(110|115|127|220|380|440)\b(?! ?(?:w|watts?|a|amper\w*|ohms?|kva|kw|mm2?|m|metros?)\b)/.exec(t)))V=Number(x[1]);
 if(kva&&V&&!A&&!W&&!O){A=kva*1000/V/tri;return{t:'Conta de kVA para ampères',v:nb(A)+' A',p:['Corrente = '+nb(kva*1000,0)+' VA ÷ '+nb(V)+' V'+(tri>1?' ÷ 1,73':'')+'.'],n:'kVA já conta o fator de potência. É a corrente máxima do aparelho.'}}
 if(!A&&(x=/disjuntor (?:de )?(\d{2,3})\b(?! ?(?:v|w|volts?|watts?)\b)/.exec(t)))A=Number(x[1]);
 c=[V,A,W,O].filter(Boolean).length;
 if(c!==2||tri>1&&O)return null;
 if(V&&A){W=V*A*tri;p='Potência = '+nb(V)+' V x '+nb(A)+' A'+(tri>1?' x 1,73':'')}else if(V&&W){A=W/V/tri;p='Corrente = '+nb(W,0)+' W ÷ '+nb(V)+' V'+(tri>1?' ÷ 1,73':'')}else if(A&&W){V=W/A/tri;p='Tensão = '+nb(W,0)+' W ÷ '+nb(A)+' A'+(tri>1?' ÷ 1,73':'')}else if(V&&O){A=V/O;W=V*A;p='Corrente = '+nb(V)+' V ÷ '+nb(O)+' ohms'}else if(A&&O){V=A*O;W=V*A;p='Tensão = '+nb(A)+' A x '+nb(O)+' ohms'}else{A=Math.sqrt(W/O);V=A*O;p='Corrente = raiz de '+nb(W,0)+' W ÷ '+nb(O)+' ohms'}
 return{t:'Conta de volts, ampères e watts',v:nb(V)+' V, '+nb(A)+' A, '+nb(W,W<10?2:0)+' W',p:[p+'.'].concat(tri>1?[]:['Resistência: '+nb(V/A)+' ohms.']),n:'Vale para carga resistiva, como chuveiro e forno. Motor e ar-condicionado puxam mais: use a corrente da etiqueta.'}}
G.FCW_RS=G.FCW_RS||function(n){return'R$ '+Number(n).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
G.FC_CONTA=function(x){var t=sem(x);return awg(t)||ip(t)||cabo(t)||gasto(t)||ohm(t)};
})(typeof module!=='undefined'?module.exports:window);
