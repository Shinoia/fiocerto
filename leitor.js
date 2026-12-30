/* Lê a descrição do eletricista no próprio aparelho, sem inteligência artificial e sem limite. */
(function(G){
var NUM={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,quinze:15,vinte:20};
var TIPO=[['chu',/chuveiro|ducha|torneira eletrica/],['ar',/\bar\b(?! livre)|ar.?condicionado|split|\bbtus?\b/],['cook',/cooktop|inducao/],['forno',/forno/],['carro',/carregador|carro|wallbox/],['maq',/maquina|lavadora|secadora|lava e seca/],['bomba',/bomba|motor|portao/],['coz',/tomadas? (d[ae]|na|para) (a )?(cozinha|area de servico|lavanderia|copa)|tomadas?.*(cozinha|lavanderia|area de servico)/],['tom',/tomadas?|\btug\b/],['luz',/(pontos? de )?luz(es)?\b|iluminacao|lampadas?|luminarias?|plafon|spots?/]];
var NOME={chu:'Chuveiro',ar:'Ar-condicionado',cook:'Cooktop',forno:'Forno elétrico',carro:'Carregador de carro',maq:'Máquina de lavar',bomba:'Bomba ou motor',coz:'Tomadas de cozinha e serviço',tom:'Tomadas comuns',luz:'Iluminação'};
var LUGAR={suite:'Suíte',escritorio:'Escritório','area de servico':'Lavanderia','area externa':'Área externa',quintal:'Área externa'};
function sem(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/²/g,'2')}
function n(re,t){var m=re.exec(t);return m?parseFloat(m[1]):0}
function ler(texto){
 var L={circuitos:[],fases:0,rede:'',geral:0,ramal:0,padrao:false,extra:[],duvida:'',sobra:[]},ult=null;
 var t=sem(texto).replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d+) mil\b/g,function(a,b){return b+'000'}).replace(/(caixa|quadro) de luz/g,'quadro');
 t.split(/[;\n]|,|\.(?!\d)|\be\b|\bmais\b|\bcom\b(?= (?:\d|um|dois|duas|tres|quatro|cinco|seis|oito|dez))/).forEach(function(p){
  p=' '+p.trim()+' ';if(p.trim().length<2)return;
  var tipo='',usou=false,i,w=n(/(\d+(?:\.\d+)?) ?(?:w|watts?)\b/,p)||n(/(\d+(?:\.\d+)?) ?kw\b/,p)*1000,btu=n(/(\d{4,5}) ?btus?\b/,p),a=n(/(\d+) ?(?:a|amperes?)\b(?! \d)/,p),mm=n(/(\d+(?:\.\d+)?) ?mm2?\b/,p)||n(/(?:cabo|fio|bitola)s? (?:de |d[oa] )?(\d+(?:\.\d+)?)\b(?! ?(?:m\b|metros?))/,p),v=/\b220\b/.test(p)?'220':/\b1(10|27)\b/.test(p)?'127':'';
  if(/monofasic|uma fase/.test(p)){L.fases=1;usou=true}if(/bifasic|duas fases/.test(p)){L.fases=2;usou=true}if(/trifasic|tres fases/.test(p)){L.fases=3;usou=true}
  if(/padrao|medidor|relogio/.test(p)){usou=true;var r=n(/(\d+(?:\.\d+)?) ?(?:m|metros?)\b/,p);if(r)L.ramal=r;if(/montar|novo|nova|fazer|instalar|colocar|trocar|incluir/.test(p))L.padrao=true}
  if(/geral/.test(p)){L.geral=n(/geral[^\d]*(\d+)/,p)||a;return}
  if(usou&&!/chuveiro|tomada|luz/.test(p)){if(a)L.geral=a;return}
  for(i=0;i<TIPO.length&&!tipo;i++)if(TIPO[i][1].test(p))tipo=TIPO[i][0];
  if(/interruptor/.test(p)&&!/tomada/.test(p)){var q0=qt(p)||1,lz=L.circuitos.filter(function(c){return c.tipo==='luz'}).pop();if(lz){lz.inter+=q0;return}}
  if(!tipo&&ult){ /* sem equipamento: é detalhe do anterior */
   var d=dist(p),ok=false;ok=!!(w||btu||mm||a||v||d);ult.forEach(function(u){if(w)u.w=w;if(btu)u.w=btu/10;if(mm)u.bit=mm;if(a)u.dj=a;if(v)u.v=v;if(d)u.dist=d});if(!ok&&!usou&&/[a-z]{4}/.test(p))L.sobra.push(p.trim());return}
  if(!tipo){if(!usou&&/[a-z]{4}/.test(p)&&!/^ *(casa|apartamento|loja|sala|quero|preciso|instalacao|sobrado|galpao)\b/.test(p))L.sobra.push(p.trim());return}
  if(!w&&(tipo==='chu'||tipo==='cook'||tipo==='forno'))w=n(/\b(\d{4,5})\b(?! ?btu)/,p);if(!btu&&tipo==='ar')btu=n(/\b(\d{4,5})\b(?! ?w)/,p);if(btu&&tipo==='ar')w=btu/10;
  var q=qt(p)||1,sep=/chu|ar|forno|cook|carro|bomba|maq/.test(tipo),c,k,g=[],lugar=/\b(?:d[aoe]s?|na|no|nas|nos|para [ao]|pra) (suite|salas?|quartos?|banheiros?|cozinha|garagem|varanda|quintal|loja|escritorio|lavanderia|area de servico|area externa|corredor)\b/.exec(p),loc=lugar?LUGAR[lugar[1]]||lugar[1].charAt(0).toUpperCase()+lugar[1].slice(1):'';
  for(k=0;k<(sep?Math.min(q,10):1);k++){c={tipo:tipo,nome:NOME[tipo]+(sep&&q>1?' '+(k+1):''),local:loc,qtd:sep?1:q,inter:0,w:w,v:v,dist:dist(p),bit:mm,dj:a};L.circuitos.push(c);g.push(c)}
  ult=g});
 function dist(p){return n(/\b(?:a|uns|distancia de|distante) (\d+(?:\.\d+)?) ?(?:m|metros?)\b/,p)||n(/(\d+(?:\.\d+)?) ?(?:m|metros?) d[aoe]/,p)||n(/(\d+(?:\.\d+)?) metros?\b/,p)}
 function qt(p){var m=/^\D*?\b(\d{1,2})\b(?! ?(?:w|watts?|kw|a|amperes?|mm2?|m|metros?|v|volts?|btus?|x)\b)(?!\.\d)/.exec(p);if(m)return+m[1];m=/\b(uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte)\b/.exec(p);return m?NUM[m[1]]:0}
 return L}
G.lerTexto=ler;
})(typeof window==='undefined'?module.exports:window.FC);
