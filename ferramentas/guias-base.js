var sem=function(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()},lim=function(t){return sem(t).replace(/[^a-z0-9]/g,'')};
var num=function(t){t=String(t).trim().replace(/\s|R\$/g,'');if(t.indexOf(',')>=0)t=t.replace(/\./g,'').replace(',','.');var n=parseFloat(t);return isFinite(n)?n:NaN},nb=function(n,c){return n.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c})},rs=function(n){return'R$ '+nb(n,2)};
/* marca e código: "gree e6", "erro 203 growatt" */
var APE={'Springer Midea':/\b(springer|midea)\b/};
function marcas(t){return ER.filter(function(m){return(APE[m[0]]||new RegExp('\\b'+sem(m[0])+'\\b')).test(t)})}
function codigo(m,t){var p=t.split(/[^a-z0-9]+/).filter(Boolean),pares=p.concat(p.slice(1).map(function(x,i){return p[i]+x}));
 return m[2].filter(function(c){var n=sem(c[0]),a=[lim(n),lim(n.replace(/\(.*?\)/g,''))].concat(n.split('/').map(lim)),d=/(?:error|warning) ?(\w+)/.exec(n),q=/\((\w+)\)/.exec(n);if(d)a.push(d[1]);if(q)a.push(q[1]);return a.some(function(x){return x&&(pares.indexOf(x)>=0||x.length>5&&lim(t).indexOf(x)>=0)})})[0]}
function buscaErro(t){t=sem(t);var M=marcas(t),r=[];(M.length?M:ER).forEach(function(m){var c=codigo(m,t);if(c)r.push([m,c])});return{marcas:M,achou:r}}
var W=[[/\bmei\b|\bdas\b.*(eletricista|imposto)|dasn/,'mei/'],[/(preco|valor|calcular|quanto (cobrar|cobro|custa)).{0,20}\b(minha |da |a |por )?hora\b/,'preco-da-hora/'],[/quem pode (fazer|assinar|executar|projetar|instalar)|\b(trt|art)\b.{0,20}(assina|emit|precis|eletric)|(precis\w*|emit\w*|assina\w*).{0,20}\b(trt|art)\b/,'quem-pode-fazer/'],
 [/tabela.*(queda)|calcul\w* queda de tensao/,'tabelas/queda-de-tensao/'],[/tabela.*(eletroduto|conduite)|quantos (cabos|fios).*(eletroduto|conduite)/,'tabelas/cabos-por-eletroduto/'],[/tabela.*(temperatura|agrupamento)|fator de (agrupamento|temperatura|correcao)/,'tabelas/temperatura-e-agrupamento/'],[/tabela.*(lux|iluminacao)|quantos lux/,'tabelas/iluminacao/'],[/quantos btu|tabela.*btu|calcul\w* btu/,'tabelas/ar-condicionado/'],[/tabela.*(consumo|kwh)/,'tabelas/consumo/'],[/tabela.*motor|corrente (de|do) motor.*\bcv\b/,'tabelas/motor/'],[/tabela.*(cabo|fio|bitola|corrente|ampere)/,'tabelas/corrente-do-cabo/'],[/^tabelas?( (do|para|de) eletricista)?$/,'tabelas/']];
var CP=[[/\bdps\b/,'dps'],[/\b(dr|disjuntor dr)\b/,'dr'],[/cabos? solar/,'cabo-solar'],[/quadro/,'quadro-de-distribuicao'],[/fonte|driver|fita (de )?led/,'fonte-ou-driver-led-e-fita-led-12-24-v'],[/bateria/,'bateria'],[/chuveiro/,'chuveiro-eletrico'],[/multimetro/,'multimetro-digital'],[/\bcabos? pp\b/,'cabo-pp'],[/\bcabos?.*(1 ?kv)/,'cabo-0-6-1-kv'],[/caixa moldada/,'disjuntor-caixa-moldada'],[/\bdisjuntor/,'disjuntor-din'],[/\bidr\b/,'idr'],[/\btomadas?\b/,'tomada-10-a-e-20-a'],[/plugue|benjamim|adaptador/,'plugue-e-adaptador'],[/extensao|regua|filtro de linha/,'extensao-e-regua-filtro-de-linha'],[/eletroduto|conduite/,'eletroduto'],[/conector/,'conector-de-emenda'],[/terminal|ilhos/,'terminal-eletrico'],[/fita/,'fita-isolante-pvc-e-fita-autofusao-epr'],[/haste/,'haste-de-terra-e-conector-de-aterramento'],[/lampada/,'lampada-led'],[/sensor|fotocelula/,'sensor-de-presenca-e-fotocelula'],[/interruptor.*wi/,'interruptor-wi-fi'],[/contator/,'contator'],[/rele termico/,'rele-termico-de-sobrecarga'],[/capacitor/,'capacitor-de-motor-monofasico'],[/\b(cabo|fio)/,'cabo-flexivel-750-v']];
function caminho(t){t=sem(t).trim();if(t.length>110)return'';
 var e=/\b(erro|error|codigo|falha|alarme)s?\b/.test(t),M=marcas(t);
 if(M.length){var c=codigo(M[0],t);if(c&&(e||t.length<40&&/\d/.test(c[0])&&!/\b(btu|manual|instalar|ligar)\b/.test(t)))return'erros/'+M[0][1]+'/#'+c[1];if(e&&/codigo|erro/.test(t))return'erros/'+M[0][1]+'/'}
 else if(/codigos? de (erro|falha)/.test(t))return'erros/';
 if(/(como|onde) (comprar|escolher)|comprar certo|(cabo|fio|disjuntor|tomada|dr|dps).*(falso|falsificad|desbitolad)|como saber se .*(falso|original|cobre)/.test(t)){var k=CP.filter(function(x){return x[0].test(t)})[0];return'comprar/'+(k?'#'+k[1]:'')}
 var h=W.filter(function(w){return w[0].test(t)})[0];return h?h[1]:''}
/* contas */
function hora(cs,h,mg){var s=cs.reduce(function(a,b){return a+b},0);return{mes:s,custo:s/h,preco:s/h/(1-mg/100)}}
function queda(n,v,i,m,b){var q=QD[n][b]*i*m/1000;return{v:q,p:q/v*100}}
function btu(m2,p,e,sol){return m2*(sol?800:600)+Math.max(0,p-1)*600+e*600}
var kwh=function(w,h,d){return w*h*d/1000};
G.FC_GUIA={ER:ER,CO:CO,CP:CP,W:W,caminho:caminho,buscaErro:buscaErro,hora:hora,queda:queda,btu:btu,kwh:kwh,num:num};
if(typeof document==='undefined')return;
var $=function(i){return document.getElementById(i)},val=function(i){return num($(i).value)},liga=function(f,c){if(!$(f))return;$(f).addEventListener('input',c);$(f).addEventListener('change',c);$(f).addEventListener('submit',function(e){e.preventDefault()});c()};
if($('ebusca'))$('ebusca').oninput=function(){var t=this.value,l=$('elista'),m=$('emsg');l.textContent='';m.textContent='';if(t.trim().length<2)return;var r=buscaErro(t);
 r.achou.slice(0,20).forEach(function(x){var li=document.createElement('li'),a=document.createElement('a');a.href=x[0][1]+'/#'+x[1][1];a.textContent=x[0][0]+' '+x[1][0];li.appendChild(a);li.appendChild(document.createTextNode(': '+x[1][2]));l.appendChild(li)});
 if(!r.achou.length)r.marcas.forEach(function(x){var li=document.createElement('li'),a=document.createElement('a');a.href=x[1]+'/';a.textContent='Ver todos os códigos '+x[0];li.appendChild(a);l.appendChild(li)});
 if(!r.achou.length)m.textContent=r.marcas.length?'Ainda não temos esse código desta marca.':'Não achei. Confira a marca e o código.'};
liga('fhora',function(){var cs=[].map.call(document.querySelectorAll('[data-custo]'),function(x){return x.value.trim()?num(x.value):0}),h=val('hven'),mg=val('hmar'),mx=val('hdia')*val('hh'),ruim=cs.some(function(x){return!(x>=0)})||!(h>0)||!(mg>=0&&mg<=90),m=$('hmsg');
 if(ruim){$('r1').textContent=$('r2').textContent=$('r3').textContent='';m.textContent='Confira os números. A margem vai de 0 a 90%.';return}
 var r=hora(cs,h,mg);$('r1').textContent=rs(r.mes);$('r2').textContent=rs(r.custo);$('r3').textContent=rs(r.preco);m.textContent=h>mx?'Você não consegue cobrar mais horas do que trabalha: '+nb(mx,0)+' no mês.':''});
liga('fqueda',function(){var i=val('qi'),d=val('qd'),n=$('qcirc').value,v=+$('qv').value,m=$('qres');if(!(i>0&&d>0)){m.textContent='Preencha a corrente e a distância.';return}
 var r=queda(n,v,i,d,$('qb').value),ok=Object.keys(QD[n]).map(Number).sort(function(a,b){return a-b}).filter(function(b){return queda(n,v,i,d,String(b)).p<=4})[0];
 m.textContent='Queda de '+nb(r.v,1)+' V, ou '+nb(r.p,1)+'%. '+(r.p<=4?'Dentro do limite de 4%.':'Passa do limite de 4%. '+(ok?'Pela queda, o menor cabo é o de '+String(ok).replace('.',',')+' mm².':'Nem o cabo de 120 mm² resolve: divida o circuito ou aproxime o quadro.'))+' Confira também se o cabo aguenta a corrente.'});
liga('far',function(){var a=val('am'),p=val('ap'),e=$('ae').value.trim()?val('ae'):0,m=$('ares');if(!(a>0&&p>=1&&e>=0)){m.textContent='Preencha o tamanho e as pessoas.';return}
 var b=btu(a,p,e,$('as').checked),t=[9000,12000,18000,22000,24000,30000,36000,48000,60000].filter(function(x){return x>=b})[0];m.textContent=nb(b,0)+' BTU por hora. '+(t?'Procure um aparelho de '+nb(t,0)+' BTU ou a medida logo acima.':'É grande para um aparelho só: peça projeto.')});
liga('fcons',function(){var w=val('cw'),h=val('ch'),d=val('cd'),c=val('ct'),m=$('cres');if(!(w>0&&h>=0&&h<=24&&d>0&&d<=31)){m.textContent='Confira potência, horas (até 24) e dias.';return}
 var k=kwh(w,h,d);m.textContent=nb(k,1)+' kWh por mês'+(c>0?', cerca de '+rs(k*c)+'.':'. Ponha o preço do kWh para ver em reais.')});
