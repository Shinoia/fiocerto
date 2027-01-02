/* Contas da instalação. Tudo aqui roda no aparelho, sem internet.
   Base: ABNT NBR 5410 (cobre, PVC 70 °C, eletroduto embutido, método B1, ambiente a 30 °C). */
(function(G){
var IND=G.FC_IND||(typeof require==='function'?require('./montagem.js').FC_IND:null);
var CAT=G.FC_CAT||(typeof require==='function'?require('./distribuidoras.js').FC_CAT:function(){return null});
var BIT=[1.5,2.5,4,6,10,16,25,35,50],
 IZ2=[17.5,24,32,41,57,76,101,125,151],IZ3=[15.5,21,28,36,50,68,89,110,134], /* 2 e 3 condutores carregados */
 QT=[27.6,16.9,10.6,7.07,4.23,2.68,1.71,1.25,0.94], /* queda em V/(A.km), circuito de 2 condutores */
 FCA=[1,.8,.7,.65,.6,.57],DJ=[10,16,20,25,32,40,50,63,80,100,125],QUADROS=[12,16,24,36,48,72];
/* tipo: min = bitola mínima, dj = menor disjuntor usado */
var TIPOS={
 luz:{n:'Iluminação',min:1.5,dj:10,w:100,v:'fn',ag:2,dr:0,q:6,pts:1},
 tom:{n:'Tomadas comuns',min:2.5,dj:16,w:100,v:'fn',ag:2,dr:1,q:6,pts:1},
 coz:{n:'Tomadas de cozinha e serviço',min:2.5,dj:16,w:600,v:'fn',ag:2,dr:1,q:3,pts:1},
 chu:{n:'Chuveiro',min:2.5,dj:16,w:5500,v:'220',ag:1,dr:1,q:1,fixo:1},
 ar:{n:'Ar-condicionado',min:2.5,dj:16,w:1400,v:'220',ag:1,dr:0,q:1},
 forno:{n:'Forno elétrico',min:2.5,dj:16,w:3000,v:'220',ag:1,dr:1,q:1},
 cook:{n:'Cooktop de indução',min:2.5,dj:16,w:7000,v:'220',ag:1,dr:1,q:1,fixo:1},
 maq:{n:'Máquina de lavar',min:2.5,dj:16,w:1500,v:'fn',ag:1,dr:1,q:1},
 bomba:{n:'Bomba ou motor',min:2.5,dj:16,w:1100,v:'220',ag:1,dr:1,q:1,fixo:1},
 carro:{n:'Carregador de carro',min:2.5,dj:16,w:7400,v:'220',ag:1,dr:1,q:1,fixo:1},
 tor:{n:'Torneira elétrica',min:2.5,dj:16,w:5500,v:'220',ag:1,dr:1,q:1,fixo:1},
 solda:{n:'Máquina de solda',min:4,dj:16,w:5000,v:'220',ag:1,dr:1,q:1},
 mot:{n:'Motor trifásico',min:2.5,dj:10,w:2208,v:'220',ag:1,dr:0,q:1,fixo:1,tri:1},
 trf:{n:'Equipamento trifásico',min:2.5,dj:16,w:9000,v:'220',ag:1,dr:0,q:1,fixo:1,tri:1},
 ind:{n:'Tomada industrial',min:2.5,dj:16,w:0,v:'220',ag:1,dr:1,q:1,fixo:1},
 out:{n:'Outro equipamento',min:2.5,dj:16,w:2000,v:'220',ag:1,dr:1,q:1}
};
var LOCAIS=['Sala','Cozinha','Banheiro','Quarto','Suíte','Corredor','Lavanderia','Área externa','Garagem','Varanda','Escritório','Loja','Oficina','Casa toda'],
 CURTO={luz:'Luz',tom:'Tomadas',coz:'Cozinha',chu:'Chuveiro',ar:'Ar',forno:'Forno',cook:'Cooktop',maq:'Máquina',bomba:'Bomba',carro:'Carro',tor:'Torneira',solda:'Solda',mot:'Motor',trf:'Trifásico',ind:'Industrial',out:'Outro'},PADRAO={coz:'Cozinha',chu:'Banheiro',forno:'Cozinha',cook:'Cozinha',maq:'Lavanderia',tor:'Cozinha',carro:'Garagem'};
/* o que vai escrito no disjuntor: o cômodo; sem ele, o que o circuito alimenta */
function etiqueta(c){if(c.local)return c.local;var n=String(c.nome||'').toLowerCase(),a=LOCAIS.filter(function(l){return n.indexOf(l.toLowerCase())>=0})[0];return a||(/^(out|trf|mot|bomba)$/.test(c.tipo)&&c.nome&&c.nome!==TIPOS[c.tipo].n?String(c.nome).slice(0,16):'')||PADRAO[c.tipo]||CURTO[c.tipo]}
function novo(tipo){var t=TIPOS[tipo],c={tipo:tipo,nome:t.n,local:PADRAO[tipo]||'',qtd:t.q,w:t.w,v:t.v,dist:tipo==='luz'||tipo==='tom'?12:10,ag:t.ag,dr:!!t.dr,bit:0,dj:0,inter:tipo==='luz'?4:0};if(tipo==='ind'){c.pinos=5;c.amp=32}return c}
function tri(c){return !!TIPOS[c.tipo].tri||(c.tipo==='ind'&&+c.pinos>=4)}
function vfn(o){return o.rede==='220'?220:127}
function tensao(c,o){if(tri(c))return o.rede==='220'?380:220;return c.v==='220'?220:vfn(o)}
function polos(c,o){return tri(c)?3: c.v==='220'&&o.rede!=='220'?2:1} /* 220 V entre duas fases pede disjuntor bipolar */
function carga(c,V){if(c.tipo==='ind')return c.w||Math.round(c.amp*V*(tri(c)?1.732:1));if(c.tipo==='mot')return Math.round(c.qtd*c.w*1.5); /* rendimento e fator de potência */if(c.tipo==='trf')return Math.round(c.qtd*c.w/.92);if(c.tipo==='coz')return Math.min(c.qtd,3)*c.w+Math.max(0,c.qtd-3)*100;return c.qtd*c.w}
function caminho(c){return c.dist+Math.max(0,c.qtd-1)*3} /* 3 m entre um ponto e o seguinte */
function circuito(c,o){
 var t=TIPOS[c.tipo],V=tensao(c,o),S=carga(c,V),T3=tri(c),I=S/V/(T3?1.732:1),IZ=T3?IZ3:IZ2,f=FCA[Math.min(6,Math.max(1,c.ag))-1],av=[],gv=[],i,folga={mot:1.25,trf:1.25,carro:1.15,chu:1.1,tor:1.1,cook:1.1}[c.tipo]||1,
  grave=function(t){av.push(t);gv.push(t)}, /* grave: o circuito não entra na lista nem ganha passo a passo até corrigir */
  /* a carga vai sendo deixada pelo caminho: só o trecho até o 1º ponto leva a corrente toda */
  Lq=c.dist+(c.qtd>1?caminho(c)-c.dist:0)/2,
  dj=c.tipo==='ind'?+c.amp:c.dj||DJ.filter(function(d){return d>=I*folga&&d>=(c.tipo==='ar'&&c.w>=1700?20:t.dj)})[0]||0,
  minimo=c.tipo==='ind'?({16:2.5,32:4,63:10,125:35})[c.amp]:t.min,
  queda=function(k){return QT[k]*(T3?.866:1)*I*Lq/1000/V*100},serve=function(k){return IZ[k]*f>=dj&&queda(k)<=4},k=-1;
 if(c.bit)k=BIT.indexOf(+c.bit);else if(dj)for(i=0;i<BIT.length;i++)if(BIT[i]>=minimo&&serve(i)){k=i;break}
 if(!dj||k<0){grave('Carga grande demais para um circuito só. Divida em mais circuitos.');k=k<0?BIT.length-1:k;dj=dj||125}
 else{
  if(BIT[k]<minimo)grave('A bitola mínima para este uso é '+nb(minimo)+' mm².');
  if(dj<I-.5)grave('O disjuntor de '+dj+' A desarma: a carga puxa '+I.toFixed(1).replace('.',',')+' A.');
  if(IZ[k]*f<dj)grave('O cabo de '+nb(BIT[k])+' mm² aguenta '+Math.floor(IZ[k]*f)+' A nessa condição e o disjuntor é de '+dj+' A. O cabo pode esquentar antes de desarmar.');
  if(queda(k)>4)av.push('A queda de tensão chega a '+queda(k).toFixed(1).replace('.',',')+'%. O limite no circuito é 4%.')}
 if(c.falta)grave(c.falta);
 if(T3&&+o.fases!==3)grave((c.tipo==='ind'?'Tomada de '+c.pinos+' pontas é trifásica':T_nome(c))+': mude a entrada para três fases.');
 if(c.tipo==='ind'){var B=IND(+c.pinos,+c.amp,V).borne[1];if(BIT[k]>B)grave('O borne da tomada de '+c.amp+' A aceita cabo até '+nb(B)+' mm². Encurte a distância ou refaça a conta com um profissional.');if(BIT[k]>=25)av.push('Com este cabo o eletroduto de 32 mm da lista fica pequeno. Calcule um maior.')}
 if((c.tipo==='cook'||c.tipo==='carro')&&V<200&&c.w/c.qtd>3700)grave('Aparelho de '+c.w+' W não é feito para 127 V. Confira a etiqueta e use 220 V.');
 if((c.tipo==='tom'||c.tipo==='coz')&&dj>20)grave('Tomada aguenta até 20 A. Divida em mais circuitos.');
 if(!T3&&c.v==='220'&&o.rede!=='220'&&o.fases==1)grave('Com uma fase só de 127 V não existe 220 V. Mude a entrada para duas ou três fases.');
 return{V:V,S:S,I:I,dj:dj,bit:BIT[k],polos:polos(c,o),queda:queda(k),metros:caminho(c),avisos:av,grave:gv}}
function T_nome(c){return c.tipo==='mot'?'Motor trifásico':'Equipamento trifásico'}
function nb(b){return String(b).replace('.',',')}
function dem(p){p/=1000;var T=[.86,.75,.66,.59,.52,.45,.4,.35,.31,.27];return p<=0?0:T[Math.min(9,Math.ceil(p)-1)]*(p>10?.24/.27:1)}
var FE=[1,1,.84,.76,.7,.65,.6,.57,.54,.52];
/* a: luz e tomadas; b: aparelhos; comércio liga quase tudo junto */
function demanda(o,cs){var a=0,b=0,n=0;o.circ.forEach(function(c,i){if(/^(luz|tom|coz)$/.test(c.tipo))a+=cs[i].S;else{b+=cs[i].S;n+=c.qtd}});var com=o.uso==='com',x=n?FE[Math.min(10,n)-1]:1;return{a:a,b:b,n:n,com:com,fa:com?1:dem(a),fb:com?Math.max(.7,x):x}}
function geral(o,cs){
 var d=demanda(o,cs),a=d.a,b=d.b,n=d.n,com=d.com,S=a*d.fa+b*d.fb,
  f=+o.fases,V=o.rede==='220'?[220,380,658][f-1]:[127,220,381][f-1],I=S/V,
  maior=Math.max.apply(null,[0].concat(cs.map(function(c){return c.dj}))),nor=CAT(o.dis,o.rede,f,(a+b)/1000,S/1000,I,maior),nc=nor&&nor.c&&nor.c.dj<=125?nor.c:null,dj=+o.geral||(nc?nc.dj:0)||DJ.filter(function(d){return d>=I&&d>=maior&&d>=32})[0]||(com?[150,175,200,225,250].filter(function(d){return d>=I})[0]:0)||(com?250:125),k=0,BG=BIT.concat([70,95,120]),tab=f===3?IZ3.concat([171,207,239]):IZ2.concat([192,232,269]);
 while(k<BG.length-1&&(tab[k]<dj||BG[k]<6))k++;
 var bit=BG[k];if(nc&&dj===nc.dj&&nc.bit>bit)bit=nc.bit; /* nunca abaixo do que a norma da distribuidora pede */
 return{S:S,total:a+b,I:I,dj:dj,bit:bit,nor:nor,fraco:dj<I||(bit===BG[k]&&tab[k]<dj)}}
function terra(b){return b<=16?b:b<=35?16:b<=50?25:b<=70?35:b<=95?50:70}
/* ---------- material: nome, unidade, o que procurar no Google, palavras obrigatórias, proibidas e quanto vem na embalagem ---------- */
var UNI=['kit','pacote','unidades','unid','pecas','pcs','usado','conjunto com','atacado'];
function mm(b){var s=String(b);return s+'mm|'+s+' mm|'+s+'mm2'}
function cabo(b){return{id:'cabo'+b,g:'Cabos',n:'Cabo flexível '+nb(b)+' mm² 750 V',u:'m',q:b<10?'cabo flexível '+nb(b)+'mm 750v rolo 100 metros':'cabo flexível '+b+'mm² 750v 100m sil prysmian corfio cobrecom',tem:['cabo|fio',mm(b),'100m|100 m|100 metros|100mt'],nao:['paralelo','polarizado',' pp ','aluminio','duplex','automotivo','usado','cca'],emb:100,loja:'rolo de 100 m'}}
function disj(p,a){if(a>125)return{id:'djm'+a,g:'Caixa de luz',n:'Disjuntor caixa moldada tripolar '+a+' A',u:'un',q:'disjuntor caixa moldada tripolar '+a+'a',tem:['disjuntor','moldad',a+'a|'+a+' a'],nao:UNI,emb:1};var t=['mono','bi','tri'][p-1];return{id:'dj'+p+'_'+a,g:'Caixa de luz',n:'Disjuntor DIN '+t+'polar '+a+' A curva C',u:'un',q:'disjuntor din '+t+'polar '+a+'a curva c',tem:['disjuntor',t+'|'+p+'p',a+'a|'+a+' a'],nao:UNI.concat(['nema','caixa moldada','motor','dr ']),emb:1}}
function un(id,g,n,q,tem,nao,emb,loja,u){return{id:id,g:g,n:n,u:u||'un',q:q,tem:tem,nao:nao||UNI,emb:emb||1,loja:loja||''}}
function materiais(o){
 var cs=o.circ.map(function(c){return circuito(c,o)}),ge=geral(o,cs),L={},cor={},f=+o.fases,
  add=function(m,q,nota){if(!(q>0))return;if(!L[m.id]){L[m.id]=m;m.qtd=0}L[m.id].qtd+=q;if(nota)L[m.id].nota=nota},
  fio=function(b,q,c){q*=1.1;add(cabo(b),q);cor[b]=cor[b]||{};cor[b][c]=(cor[b][c]||0)+q}, /* 10% de sobra */
  duto=function(m,grande){m*=1.1;if(o.duto==='apa')add(grande?un('rig32','Eletrodutos e caixas','Eletroduto rígido PVC 1" (barra de 3 m)','eletroduto pvc rígido 1 polegada barra 3 metros',['eletroduto','3m|3 m|3 metros|3mt'],UNI):un('rig25','Eletrodutos e caixas','Eletroduto rígido PVC 3/4" (barra de 3 m)','eletroduto pvc rígido 3/4 barra 3 metros',['eletroduto','3/4|25mm|25 mm','3m|3 m|3 metros|3mt'],UNI),m/3);
   else add(grande?un('cor32','Eletrodutos e caixas','Eletroduto corrugado 32 mm','eletroduto corrugado 32mm rolo 25 metros',['corrugad','32mm|32 mm','25m|25 m|25 metros|25mt'],['50m','50 m','usado'],25,'rolo de 25 m','m'):un('cor25','Eletrodutos e caixas','Eletroduto corrugado 25 mm','eletroduto corrugado 25mm rolo 50 metros',['corrugad','25mm|25 mm','50m|50 m|50 metros|50mt'],['usado'],50,'rolo de 50 m','m'),m)};
 var steck=function(p,A,V,q){var i=IND(p,A,V),v=i.tensao,s=p===3?'2p+t':p===4?'3p+t':'3p+n+t',nome=p+' pontas ('+s.toUpperCase()+') '+A+' A '+i.cor,ref=i.ref.toLowerCase(),rp=i.plugue.toLowerCase(),lim=function(x){return x+'|'+x.replace('-','')+'|'+s+(p===5?'|3p+t+n|5p |5 p':p===4?'|4p |4 p':'|3p |3 p')},nao=UNI.concat(p===4?['3p+n','3p+t+n','5p','5 p']:p===3?['3p+t','3p+n','4p','5p']:[]);
  add(un('ti'+p+'_'+A+'_'+v,'Tomadas e interruptores','Tomada industrial de sobrepor '+nome,'tomada industrial sobrepor '+s+' '+A+'a '+(v===110?127:v)+'v '+i.cor+' steck '+i.ref,['tomada','sobrepor|parede',A+'a|'+A+' a',lim(ref)],nao.concat(['plugue','acoplamento'])),q);
  add(un('pi'+p+'_'+A+'_'+v,'Tomadas e interruptores','Plugue industrial '+nome,'plugue industrial '+s+' '+A+'a '+(v===110?127:v)+'v '+i.cor+' steck '+i.plugue,['plug',A+'a|'+A+' a',lim(rp)],nao.concat(['tomada'])),q)};
 var mods=0,drs=0,pontos=0,DRC=[];
 o.circ.forEach(function(c,i){var r=cs[i],t=TIPOS[c.tipo],m=r.metros;if(r.grave.length)return;
  if(r.polos===3){fio(r.bit,m*3,'fase');if(+c.pinos===5)fio(r.bit,m,'neutro')}else if(r.polos===2)fio(r.bit,m*2,'fase');else{fio(r.bit,m,'fase');fio(r.bit,m,'neutro')}fio(terra(r.bit),m,'terra');
  duto(m/Math.max(1,c.ag),r.bit>=10);add(disj(r.polos,r.dj),1);mods+=r.polos;if(c.dr){drs++;DRC.push([r.polos===3?4:r.polos===1&&r.dj<=20&&o.uso==='com'&&f===3?1:2,r.dj<=40?40:r.dj<=63?63:r.dj<=80?80:100])}
  if(c.tipo==='luz'){fio(r.bit,c.inter*6,'retorno');duto(c.inter*3,false);
   add(un('octo','Eletrodutos e caixas','Caixa de luz octogonal 4x4 para teto','caixa de luz octogonal 4x4 pvc eletroduto',['caixa','octogonal|4x4'],UNI),c.qtd);
   add(un('cx42','Eletrodutos e caixas','Caixa de embutir 4x2','caixa de luz 4x2 embutir pvc',['caixa','4x2'],UNI.concat(['placa','tampa','tomada'])),c.inter);
   add(un('inter','Tomadas e interruptores','Interruptor simples com placa 4x2','interruptor simples 10a com placa 4x2',['interruptor','4x2|placa|completo|conjunto'],['kit','unidades','interruptores','duplo','triplo','paralelo','tomada','inteligente','wifi','touch','usado']),c.inter);
   if(o.lamp){add(un('plafon','Luminárias','Plafon com soquete E27','plafon simples soquete e27 branco',['plafon'],UNI.concat(['led'])),c.qtd);add(un('lamp','Luminárias','Lâmpada LED 9 W E27','lâmpada led bulbo 9w e27',['lampada','9w|9 w'],UNI.concat(['inteligente','wifi'])),c.qtd)}
  }else if(c.tipo==='ind')steck(+c.pinos,+c.amp,r.V,c.qtd);
  else if(c.tipo==='mot'){var cv=String(Math.round(c.w/73.6)/10);add(un('part'+cv+'_'+r.V,'Tomadas e interruptores','Chave de partida direta trifásica '+nb(cv)+' cv '+r.V+' V','chave de partida direta trifásica '+nb(cv)+'cv '+r.V+'v',['partida',cv+'cv|'+cv+' cv',r.V+'v|'+r.V+' v|'+r.V+'/'],UNI),c.qtd)}
  else if(c.tipo==='trf'){var As=[25,40,63,100,125].filter(function(z){return z>=r.dj})[0]||125;add(un('secc'+As,'Tomadas e interruptores','Chave seccionadora tripolar '+As+' A em caixa','chave seccionadora tripolar '+As+'a',['seccionadora',As+'a|'+As+' a'],UNI),c.qtd)}
  else if(!t.pts&&r.dj>20&&r.dj<=32)steck(3,32,r.V,c.qtd);
  else if(t.fixo||r.dj>20&&!t.pts){add(un('conp','Tomadas e interruptores','Conector de porcelana 3 polos','conector porcelana 3 polos chuveiro 10mm',['conector','porcelana|ceramic'],UNI),c.qtd);add(un('cx42','Eletrodutos e caixas','Caixa de embutir 4x2','caixa de luz 4x2 embutir pvc',['caixa','4x2'],UNI.concat(['placa','tampa','tomada'])),c.qtd);add(un('cego','Tomadas e interruptores','Placa 4x2 com furo para saída de fio','placa 4x2 saída de fio',['placa','4x2','saida|furo'],UNI),c.qtd)}
  else{var a20=c.tipo==='coz'||!t.pts||r.bit>=4;add(un('cx42','Eletrodutos e caixas','Caixa de embutir 4x2','caixa de luz 4x2 embutir pvc',['caixa','4x2'],UNI.concat(['placa','tampa','tomada'])),c.qtd);
   add(a20?un('tom20','Tomadas e interruptores','Tomada 2P+T 20 A com placa 4x2','tomada 2p+t 20a com placa 4x2',['tomada','20a|20 a'],['kit','unidades','dupla','interruptor','tomadas','usb','inteligente','wifi','usado','industrial']):un('tom10','Tomadas e interruptores','Tomada 2P+T 10 A com placa 4x2','tomada 2p+t 10a com placa 4x2',['tomada','10a|10 a'],['kit','unidades','dupla','interruptor','tomadas','usb','inteligente','wifi','usado','20a']),c.qtd)}
  pontos+=c.qtd});
 var q=null;
 if(o.quadro){
  var pd=f===1||(f===2&&o.rede==='220'&&0)?2:4,ind=o.dr==='ind'||ge.dj>80,nd=drs?(ind?drs:1):0,ad=ge.dj<=40?40:ge.dj<=63?63:80,dps=f+1,res,x;
  add(disj(f,ge.dj),1);
  /* comércio: até 6 circuitos pequenos por DR tetrapolar de 63 A, dois em cada fase (no máximo 40 A por fase) */
  var peq=DRC.filter(function(z){return z[0]===1}).length,DRL=ind?DRC.filter(function(z){return z[0]>1}):nd?[[pd,ad]]:[];if(ind)for(x=0;x<Math.ceil(peq/6);x++)DRL.unshift([4,63]);DRL.forEach(function(z){var p=z[0],A=z[1];add(un('dr'+p+'_'+A,'Caixa de luz','Interruptor DR '+p+' polos '+A+' A 30 mA','interruptor dr '+p+' polos '+A+'a 30ma',['dr|idr|diferencial|residual',A+'a|'+A+' a','30ma|30 ma',(p===2?'2p|2 p|bipolar':'4p|4 p|tetrapolar')],UNI),1);mods+=p});
  add(un('dps','Caixa de luz','DPS classe II 275 V 20 kA','dps 275v 20ka classe ii din',['dps','20ka|20 ka'],UNI.concat(['45ka'])),dps);mods+=f+dps;
  x=o.circ.length;res=x<=6?2:x<=12?3:x<=30?4:Math.ceil(x*.15);
  var nec=mods+res,tam=QUADROS.filter(function(z){return z>=nec})[0]||72;
  add(un('quadro'+tam,'Caixa de luz','Quadro de distribuição de '+(o.qext?'sobrepor':'embutir')+' para '+tam+' módulos DIN','quadro de distribuição '+tam+' disjuntores din '+(o.qext?'sobrepor':'embutir'),['quadro',String(tam)].concat(o.qext?['sobrepor']:[]),['usado','nema','montado'].concat(o.qext?[]:['sobrepor'])),Math.max(1,Math.ceil(nec/72)));
  add(un('barn','Caixa de luz','Barramento de neutro e terra','barramento neutro terra quadro distribuição 12 furos',['barramento'],UNI.concat(['pente'])),2);
  add(un('pente'+f,'Caixa de luz','Barramento pente '+['mono','bi','tri'][f-1]+'fásico 12 polos','barramento pente '+['mono','bi','tri'][f-1]+'fasico din 12 polos',['pente',['mono','bi','tri'][f-1]+'fas'],UNI),Math.ceil(mods/12));
  q={mods:mods,reserva:res,tam:tam,dr:nd,drl:DRL,drA:DRL.length?DRL[0][1]:0,drs:ind,grp:ind&&peq>0,nq:Math.max(1,Math.ceil(nec/72)),dps:dps,cheio:nec>72}}
 if(o.ramal>0){fio(ge.bit,o.ramal*f,'fase');fio(ge.bit,o.ramal,'neutro');fio(terra(ge.bit),o.ramal,'terra');if(ge.bit>=25){var pl=ge.bit>=95?'3':'2';add(un('rigg'+pl,'Eletrodutos e caixas','Eletroduto rígido PVC '+pl+'" (barra de 3 m)','eletroduto pvc rígido '+pl+' polegadas barra 3 metros',['eletroduto','3m|3 m|3 metros|3mt'],UNI),o.ramal*1.1/3)}else duto(o.ramal,true)}
 if(o.padrao){
  add(un('med'+(f>1),'Padrão de entrada','Caixa de medição '+(f>1?'polifásica':'monofásica'),'caixa de medição padrão entrada '+(f>1?'polifásica trifásica':'monofásica'),['caixa','medic|medidor|padrao'],UNI),1);
  add(disj(f,ge.dj),1);
  if(ge.nor&&ge.nor.d.dps){var c175=o.rede!=='220'&&/CPFL|RGE/.test(ge.nor.d.n);add(c175?un('dps175','Padrão de entrada','DPS classe II 175 V 20 kA para o padrão','dps 175v 20ka classe ii din',['dps','175','20ka|20 ka'],UNI.concat(['45ka'])):un('dpsp','Padrão de entrada','DPS classe II 275 V 20 kA para o padrão','dps 275v 20ka classe ii din',['dps','20ka|20 ka'],UNI.concat(['45ka'])),f)}
  add(un('haste','Padrão de entrada','Haste de aterramento 2,40 m cobreada','haste de aterramento 5/8 2,40m cobreada',['haste','2.4'],UNI),1);
  add(un('grampo','Padrão de entrada','Conector para haste de aterramento','conector grampo haste aterramento 5/8',['conector|grampo','haste'],UNI),1);
  add(un('cxat','Padrão de entrada','Caixa de inspeção de aterramento','caixa inspeção aterramento pvc com tampa',['caixa','inspecao|aterramento'],UNI),1)}
 add(un('wago','Miudezas','Conector de emenda rápida 3 vias','conector emenda rápida 3 vias alavanca',['conector','3 vias|3 fios|3 polos'],['usado']),pontos*2);
 if(pontos){add(un('fita','Miudezas','Fita isolante 20 m antichama','fita isolante 19mm x 20m antichama',['fita','isolante','20m|20 m|20 metros'],UNI.concat(['autofusao'])),Math.ceil(o.circ.length/3))}
 (o.extra||[]).forEach(function(e,i){if(e.n&&e.qtd>0)add({id:'x'+e.n,g:'Outros materiais',n:e.n,u:e.u||'un',q:e.q||e.n,f:e.tem?1:0,tem:e.tem||[String(e.q||e.n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z]+/).filter(function(w){return w.length>3})[0]].filter(Boolean),nao:['usado'],emb:1,x:i},e.qtd)});
 var ordem=['Caixa de luz','Cabos','Eletrodutos e caixas','Tomadas e interruptores','Luminárias','Padrão de entrada','Miudezas','Outros materiais'],lista=[];
 ordem.forEach(function(g){Object.keys(L).forEach(function(k){var m=L[k];if(m.g!==g)return;m.qtd=Math.ceil(m.qtd-1e-9);
  if(g==='Cabos'){var c=cor[parseFloat(k.slice(4))];m.nota=['fase','neutro','terra','retorno'].filter(function(z){return c[z]}).map(function(z){return z+' '+Math.ceil(c[z])+' m'}).join(', ')}lista.push(m)});});
 lista.sort(function(a,b){return ordem.indexOf(a.g)-ordem.indexOf(b.g)||(a.g==='Cabos'?parseFloat(a.id.slice(4))-parseFloat(b.id.slice(4)):0)});
 return{circ:cs,geral:ge,quadro:q,lista:lista}}
function exemplo(){var o={rede:'127',fases:2,geral:0,quadro:true,qext:false,dr:'ger',ramal:10,padrao:false,duto:'emb',lamp:false,extra:[],circ:[]},p=function(t,x){var c=novo(t);for(var k in x)c[k]=x[k];o.circ.push(c)};
 p('luz',{qtd:8,inter:6,local:'Casa toda'});p('tom',{nome:'Tomadas da sala e quartos',local:'Sala e quartos',qtd:10,dist:14});p('coz',{qtd:4,dist:9});p('chu',{dist:12});p('ar',{nome:'Ar-condicionado',local:'Quarto',dist:15});return o}
G.FC={demanda:demanda,BIT:BIT,DJ:DJ,TIPOS:TIPOS,novo:novo,circuito:circuito,materiais:materiais,exemplo:exemplo,nb:nb,LOCAIS:LOCAIS,tri:tri,CURTO:CURTO,etiqueta:etiqueta};G.FC_IZ={b:BIT,i2:IZ2,i3:IZ3};
})(typeof window==='undefined'?module.exports:window);
