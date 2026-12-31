/* Lê a descrição do eletricista no próprio aparelho, sem inteligência artificial e sem limite. */
(function(G){
var NUM={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,quinze:15,vinte:20};
var IND=/\b(e?steck|steque|estec|stec|ste[ck]k?|estek|istec?k)\b|(tomada|plugue|plug) (industrial|blindada|trifasica)|3p ?\+|2p ?\+ ?t\b.*industrial|(\d|tres|quatro|cinco) (pontas|pinos|polos)/;
var TIPO=[['ind',IND],['solda',/solda/],['tor',/torneira/],['mot',/motor.*trifasic|trifasic.*motor/],['chu',/chuveiro|ducha/],['ar',/\bar\b(?! livre)|ar.?condicionado|split|\bbtus?\b/],['cook',/cooktop|inducao/],['forno',/forno/],['carro',/carregador|carro|wall ?box|eletroposto/],['maq',/maquina|lavadora|secadora|lava e seca/],['bomba',/bomba|motor|portao/],['coz',/tomadas? (d[ae]|na|para) (a )?(cozinha|area de servico|lavanderia|copa)|tomadas?.*(cozinha|lavanderia|area de servico)/],['out',/aquecedor|estufa|micro.?ondas|geladeira|freezer|lava.?loucas|air ?fryer|churrasqueira|sauna|banheira|hidro|boiler|esteira|betoneira|masseira|fritadeira/],['tom',/tomadas?|\btug\b/],['luz',/(pontos? de )?luz(es)?\b|iluminacao|lampadas?|luminarias?|plafon|spots?/]];
var NOME={out:'Outro equipamento',ind:'Tomada industrial',solda:'Máquina de solda',tor:'Torneira elétrica',mot:'Motor trifásico',chu:'Chuveiro',ar:'Ar-condicionado',cook:'Cooktop',forno:'Forno elétrico',carro:'Carregador de carro',maq:'Máquina de lavar',bomba:'Bomba ou motor',coz:'Tomadas de cozinha e serviço',tom:'Tomadas comuns',luz:'Iluminação'};
var LUGAR={suite:'Suíte',escritorio:'Escritório','area de servico':'Lavanderia',oficina:'Oficina',galpao:'Oficina','area externa':'Área externa',quintal:'Área externa'};
function sem(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/²/g,'2')}
function n(re,t){var m=re.exec(t);return m?parseFloat(m[1]):0}
function ler(texto){
 var L={circuitos:[],fases:0,rede:'',geral:0,ramal:0,padrao:false,extra:[],duvida:'',sobra:[]},ult=null;
 var t=sem(texto).replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d+) mil\b/g,function(a,b){return b+'000'}).replace(/(caixa|quadro) de luz/g,'quadro');
 t.split(/[;\n]|,|\.(?!\d)|\be\b|\bmais\b|\bcom\b(?= (?:\d|um|dois|duas|tres|quatro|cinco|seis|oito|dez))/).forEach(function(p){
  p=' '+p.trim()+' ';if(p.trim().length<2)return;
  var tipo='',usou=false,i,w=n(/(\d+(?:\.\d+)?) ?(?:w|watts?)\b/,p)||n(/(\d+(?:\.\d+)?) ?kw\b/,p)*1000,btu=n(/(\d{4,5}) ?btus?\b/,p),a=n(/(\d+)(?:a| ?amperes?)\b/,p)||n(/(\d+) a\b(?! \d)/,p),mm=n(/(\d+(?:\.\d+)?) ?mm2?\b/,p)||n(/(?:cabo|fio|bitola)s? (?:de |d[oa] )?(\d+(?:\.\d+)?)\b(?! ?(?:m\b|metros?))/,p),cv=/(\d) ?\/ ?(\d) ?(?:cv|hp)\b/.exec(p),v=/\b220 ?v?(olts?)?\b/.test(p)?'220':/\b1(10|27) ?v?(olts?)?\b/.test(p)?'127':'';
  if(/monofasic|uma fase/.test(p)){L.fases=1;usou=true}if(/bifasic|duas fases/.test(p)){L.fases=2;usou=true}if(/trifasic|tres fases/.test(p)){L.fases=3;usou=true}
  if(/padrao|medidor|relogio/.test(p)){usou=true;var r=n(/(\d+(?:\.\d+)?) ?(?:m|metros?)\b/,p);if(r)L.ramal=r;if(/montar|novo|nova|fazer|instalar|colocar|trocar|incluir/.test(p))L.padrao=true}
  cv=cv?cv[1]/cv[2]:n(/(\d+(?:\.\d+)?) ?(?:cv|hp)\b/,p);if(!w&&cv)w=Math.round(cv*736);
  var ind=IND.test(p)&&!(/disjuntor|quadro/.test(p)&&!/pontas|pinos/.test(p)),pinos=0;if(ind){var pm=/(\d|tres|quatro|cinco) (?:pontas|pinos|polos|furos)/.exec(p);pinos=pm?(+pm[1]||NUM[pm[1]]):/3p ?\+ ?(n|t ?\+ ?n)/.test(p)?5:/3p ?\+ ?t/.test(p)?4:/2p ?\+ ?t/.test(p)?3:0;p=p.replace(/(\d|tres|quatro|cinco) (pontas|pinos|polos|furos)|[23]p ?\+[nt+ ]*/g,' ')}
  if(/geral/.test(p)){L.geral=n(/geral[^\d]*(\d+)/,p)||a;return}
  if(usou&&!ind&&!/chuveiro|ducha|tomada|luz|motor|bomba|solda|wall|carregador|\bar\b|split|forno|cooktop|torneira|compressor|maquina/.test(p)){if(a)L.geral=a;return}
  if(ind)tipo='ind';for(i=0;i<TIPO.length&&!tipo;i++)if(TIPO[i][0]!=='ind'&&TIPO[i][1].test(p))tipo=TIPO[i][0];
  if(tipo==='bomba'&&L.fases===3&&/trifasic/.test(p))tipo='mot';
  if(/\b380 ?v?(olts?)?\b/.test(p)||(ind&&/vermelh/.test(p)))L.rede='220';
  if(/interruptor/.test(p)&&!/tomada/.test(p)){var q0=qt(p)||1,lz=L.circuitos.filter(function(c){return c.tipo==='luz'}).pop();if(lz){lz.inter+=q0;return}}
  if(!tipo&&ult){ /* sem equipamento: é detalhe do anterior */
   var d=dist(p),ok=false;ok=!!(w||btu||mm||a||v||d);ult.forEach(function(u){if(w)u.w=w;if(btu)u.w=btu/10;if(mm)u.bit=mm;if(a){if(u.tipo==='ind')u.amp=a;else u.dj=a}if(v)u.v=v;if(d)u.dist=d});if(!ok&&!usou&&/[a-z]{4}/.test(p))L.sobra.push(p.trim());return}
  if(!tipo){if(!usou&&/[a-z]{4}/.test(p)&&!/^ *(casa|apartamento|loja|sala|quero|preciso|instalacao|sobrado|galpao)\b/.test(p))L.sobra.push(p.trim());return}
  if(!w&&(tipo==='chu'||tipo==='cook'||tipo==='forno'))w=n(/\b(\d{4,5})\b(?! ?btu)/,p);if(!btu&&tipo==='ar')btu=n(/\b(\d{4,5})\b(?! ?w)/,p);if(btu&&tipo==='ar')w=btu/10;
  var q=qt(p)||1,sep=/chu|ar|forno|cook|carro|bomba|maq|ind|solda|tor|mot/.test(tipo),c,k,g=[],lugar=/\b(?:d[aoe]s?|na|no|nas|nos|para [ao]|pra) (suite|salas?|quartos?|banheiros?|cozinha|garagem|varanda|quintal|loja|escritorio|lavanderia|area de servico|area externa|corredor|oficina|galpao)\b/.exec(p),loc=lugar?LUGAR[lugar[1]]||lugar[1].charAt(0).toUpperCase()+lugar[1].slice(1):'';
  for(k=0;k<(sep?Math.min(q,10):1);k++){c={tipo:tipo,nome:NOME[tipo]+(sep&&q>1?' '+(k+1):''),local:loc,qtd:sep?1:q,inter:0,w:w,v:v,dist:dist(p),bit:mm,dj:ind?0:a};if(ind){c.pinos=pinos;c.amp=a;if(/amarel/.test(p))c.v='127'}L.circuitos.push(c);g.push(c)}
  ult=g;var falta='',s2=/\b220/.test(p),s1=/\b1(10|27)\b/.test(p);
  if(s1&&s2&&tipo!=='tom'&&tipo!=='coz')falta='Você citou 127 V e 220 V. Confira na etiqueta qual é a tensão do aparelho antes de montar.';
  if(ind&&/amarel/.test(p)&&s2)falta='Tomada amarela é de 110 a 130 V e não combina com 220 V. Para 220 V a cor é azul.';
  if(ind&&pinos===4&&/neutro/.test(p)&&!/sem neutro/.test(p))falta='A tomada de 4 pontas não tem neutro. Se a máquina precisa de neutro, use a de 5 pontas.';
  if(tipo==='carro'&&/trifasic|\b(11|22) ?kw/.test(p))falta='Carregador trifásico ainda não é calculado aqui. Siga o manual dele com um profissional.';
  if(tipo==='solda'&&!w)L.duvida='Máquina de solda: usei 5000 W. Troque pela potência de entrada da placa, não pela corrente de solda.';
  if(tipo==='tor'&&!w)w=(v==='127')?4800:5400;
  g.forEach(function(u){if(falta)u.falta=falta;if(tipo==='tor')u.w=u.w||w;if(tipo==='bomba'&&/portao/.test(p))u.nome='Motor de portão';if(tipo==='out'){var on=/aquecedor|estufa|micro.?ondas|geladeira|freezer|lava.?loucas|air ?fryer|churrasqueira|sauna|banheira|hidro\w*|boiler|esteira|betoneira|masseira|fritadeira/.exec(p);if(on)u.nome=on[0].charAt(0).toUpperCase()+on[0].slice(1);if(!w)L.duvida='Troque a potência de '+u.nome.toLowerCase()+' pela da etiqueta: usei 2000 W.';if(!v)u.v=/geladeira|freezer|micro|air/.test(p)?'127':u.v}})});
 if(/sem (nenhum |fio |ter )?(aterramento|terra)\b/.test(t))L.circuitos.forEach(function(c){c.falta='Sem aterramento não ligue. Faça primeiro a haste, o barramento de terra e o fio terra até o ponto.'});
 function dist(p){return n(/\b(?:a|uns|distancia de|distante) (\d+(?:\.\d+)?) ?(?:m|metros?)\b/,p)||n(/(\d+(?:\.\d+)?) ?(?:m|metros?) d[aoe]/,p)||n(/(\d+(?:\.\d+)?) metros?\b/,p)}
 function qt(p){var m=/^\D*?\b(\d{1,2})\b(?! ?(?:w|watts?|kw|a|amperes?|mm2?|m|metros?|v|volts?|btus?|x|cv|hp)\b| ?\/)(?!\.\d)/.exec(p);if(m)return+m[1];m=/\b(uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte)\b/.exec(p);return m?NUM[m[1]]:0}
 L.circuitos.forEach(function(c){if(c.tipo!=='ind')return;var q=[];if([3,4,5].indexOf(c.pinos)<0){c.pinos=/trifas/.test(t)||L.fases===3?5:3;q.push('quantas pontas ela tem (3, 4 ou 5)')}if([16,32,63,125].indexOf(c.amp)<0){q.push('os ampères gravados nela (16, 32, 63 ou 125)'+(c.amp?', porque '+c.amp+' A não existe nessa linha':''));c.amp=32}
  if(q.length)c.falta=c.falta||'Confira na tomada '+q.join(' e ')+'. Escolha abaixo ou confirme.'});
 if(!L.fases&&L.circuitos.some(function(c){return c.tipo==='mot'||(c.tipo==='ind'&&c.pinos>=4)}))L.fases=3;
 return L}
G.lerTexto=ler;
})(typeof window==='undefined'?module.exports:window.FC);
