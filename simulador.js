/* Simulador de circuitos: calcula por onde a energia passa e desenha. Desenhos próprios, tudo no aparelho.
   Fio: ['w',nó,nó...]. Peça: [tipo,nóA,nóB,nome,bornes,estado(s)]. Nó: [tela,x,y]. */
(function(G){
function trio(N,p,tela,xs,y){xs.forEach(function(x,i){N[p+i]=[tela,x,y]})}
var FASES=['L1','L2','L3'];
function comandoBase(N,E,x,ys){ /* Q2, térmico e desliga em série, a partir da fase de comando */
 N.CF=[1,x,ys[0]];N.C1=[1,x,ys[1]];N.C2=[1,x,ys[2]];N.C3=[1,x,ys[3]];
 E.push(['nf','CF','C1','Q2','1|2',function(s){return s.disj}],['nf','C1','C2','F1','95|96',function(s){return!s.falha}],['nf','C2','C3','S0','11|12',function(s){return!s.S0}])}
var C={};
C.simples={t:'Interruptor simples',d:'Uma lâmpada, um interruptor.',ve:'ligar interruptor simples',h:[240],ini:{a:0},b:[['a','Interruptor']],
 N:{L:[0,180,20],a:[0,180,50],r:[0,180,110],b:[0,180,150],N:[0,180,220]},F:{L:'L',N:'N'},R:{r:'retorno'},
 E:[['w','L','a'],['na','a','r','S1','',function(s){return s.a}],['w','r','b'],['lamp','b','N','H1','']],
 diz:function(s,r){return r.on.H1?'A fase passou pelo interruptor e voltou pelo retorno até a lâmpada.':'Interruptor aberto: a fase para nele. O neutro vai direto à lâmpada.'}};
var tres=function(N,E,nome,c,p,q,k){E.push(['cv',c,p,nome,'',function(s){return!s[k]}],['cv',c,q,'','',function(s){return s[k]}])};
C.paralelo={t:'Interruptor paralelo',d:'Uma lâmpada, dois interruptores. Escada e corredor.',ve:'ligar interruptor paralelo',h:[330],ini:{a:0,b:1},b:[['a','Interruptor 1'],['b','Interruptor 2']],
 N:{L:[0,180,20],c1:[0,180,45],p1:[0,130,95],q1:[0,230,95],p2:[0,130,155],q2:[0,230,155],c2:[0,180,205],b:[0,180,240],N:[0,180,310]},F:{L:'L',N:'N'},R:{p1:'retorno 1',q1:'retorno 2'},
 E:[['w','L','c1'],['w','p1','p2'],['w','q1','q2'],['w','c2','b'],['lamp','b','N','H1','']],
 diz:function(s,r){return r.on.H1?'Os dois interruptores estão no mesmo retorno: a lâmpada acende.':'Cada interruptor está em um retorno diferente: a fase não chega à lâmpada. Mude qualquer um.'}};
tres(C.paralelo.N,C.paralelo.E,'S1','c1','p1','q1','a');tres(C.paralelo.N,C.paralelo.E,'S2','c2','p2','q2','b');
C.intermediario={t:'Interruptor intermediário',d:'Uma lâmpada, três interruptores.',ve:'interruptor intermediario',h:[430],ini:{a:0,m:0,b:1},b:[['a','Interruptor 1'],['m','Intermediário'],['b','Interruptor 2']],
 N:{L:[0,180,20],c1:[0,180,45],p1:[0,130,95],q1:[0,230,95],i1:[0,130,140],i2:[0,230,140],o1:[0,130,210],o2:[0,230,210],p2:[0,130,255],q2:[0,230,255],c2:[0,180,305],b:[0,180,340],N:[0,180,410]},F:{L:'L',N:'N'},R:{},
 E:[['w','L','c1'],['w','p1','i1'],['w','q1','i2'],['w','o1','p2'],['w','o2','q2'],['w','c2','b'],
  ['cv','i1','o1','S2','',function(s){return!s.m}],['cv','i2','o2','','',function(s){return!s.m}],['cv','i1','o2','','',function(s){return s.m}],['cv','i2','o1','','',function(s){return s.m}],['lamp','b','N','H1','']],
 diz:function(s,r){return(s.m?'O intermediário está cruzando os retornos. ':'O intermediário está passando os retornos direto. ')+(r.on.H1?'A fase achou caminho e a lâmpada acendeu.':'A fase não achou caminho até a lâmpada.')}};
tres(C.intermediario.N,C.intermediario.E,'S1','c1','p1','q1','a');tres(C.intermediario.N,C.intermediario.E,'S3','c2','p2','q2','b');
var BOB='Aqui a bobina trabalha entre fase e neutro. Confira a tensão gravada nela: bobina de 220 V em rede 127/220 V vai entre duas fases.';
var FM={L1:'1',L2:'2',L3:'3',CF:'1',N:'N'},BC=[['S1','Ligar (S1)',1],['S0','Desligar (S0)',1],['falha','Sobrecarga no motor'],['disj','Disjuntores']];
/* ---- partida direta ---- */
(function(){var N={N:[1,150,300]},E=[],x=[110,150,190];FASES.forEach(function(f,i){N[f]=[0,x[i],20]});trio(N,'a',0,x,75);trio(N,'k',0,x,95);trio(N,'b',0,x,150);trio(N,'c',0,x,170);trio(N,'d',0,x,215);N.M0=[0,130,251];N.M1=[0,150,243];N.M2=[0,170,251];
 FASES.forEach(function(f,i){E.push(['dj',f,'a'+i,i?'':'Q1','',function(s){return s.disj}],['w','a'+i,'k'+i],['nap','k'+i,'b'+i,i?'':'K1',['1|2','3|4','5|6'][i],function(s,r){return r.on.K1}],['w','b'+i,'c'+i],['te','c'+i,'d'+i,i?'':'F1','',function(){return 1}],['w','d'+i,'M'+i])});
 comandoBase(N,E,150,[20,62,104,146]);N.C4=[1,150,196];N.v1=[1,230,146];N.v2=[1,230,196];N.C5=[1,150,235];
 E.push(['na','C3','C4','S1','13|14',function(s){return s.S1}],['w','C3','v1'],['na','v1','v2','K1','13|14',function(s,r){return r.on.K1}],['w','v2','C4'],['w','C4','C5'],['bob','C5','N','K1','A1|A2']);
 C.direta={nota:BOB,t:'Partida direta de motor',d:'Botão liga, botão desliga e relé térmico.',ve:'partida direta com contator',h:[320,320],N:N,E:E,F:FM,R:{},ini:{disj:1},b:BC,mot:{x:150,y:275,u:['M0','M1','M2']},
  diz:function(s,r){return s.falha?'O relé térmico F1 abriu o contato 95-96: a bobina caiu e o motor parou. Ache a causa antes de rearmar.':!s.disj?'Disjuntores desligados: não há energia no motor nem no comando.':r.on.K1?'K1 está ligado. O contato 13-14 dele segura a bobina depois que você solta o botão. Isso se chama selo.':'Motor parado. Toque em Ligar.'}}})();
/* ---- reversão ---- */
(function(){var N={N:[1,95,345],N2:[1,245,345]},E=[],x=[60,95,130],z=[220,255,290];FASES.forEach(function(f,i){N[f]=[0,x[i],20]});trio(N,'a',0,x,65);trio(N,'k',0,x,110);trio(N,'b',0,x,165);trio(N,'c',0,x,215);trio(N,'d',0,x,255);N.M0=[0,75,286];N.M1=[0,95,278];N.M2=[0,115,286];
 [0,1,2].forEach(function(i){N['e'+i]=[0,x[i],76+i*10];N['f'+i]=[0,z[i],76+i*10];N['g'+i]=[0,z[i],110];N['h'+i]=[0,z[i],165];N['j'+i]=[0,z[i],178+i*10];N['l'+i]=[0,x[2-i],178+i*10]});
 FASES.forEach(function(f,i){E.push(['dj',f,'a'+i,i?'':'Q1','',function(s){return s.disj}],['w','a'+i,'e'+i,'k'+i],['w','e'+i,'f'+i,'g'+i],['nap','k'+i,'b'+i,i?'':'K1',['1|2','3|4','5|6'][i],function(s,r){return r.on.K1}],['nap','g'+i,'h'+i,i?'':'K2',['1|2','3|4','5|6'][i],function(s,r){return r.on.K2}],['w','h'+i,'j'+i,'l'+i],['w','b'+i,'l'+(2-i),'c'+i],['te','c'+i,'d'+i,i?'':'F1','',function(){return 1}],['w','d'+i,'M'+i])});
 comandoBase(N,E,95,[20,62,104,146]);
 [['1',95,155,'2'],['2',245,305,'1']].forEach(function(q){var k='K'+q[0],o='K'+q[3],p='r'+q[0],X=q[1],Y=q[2],u=q[0]==='1'?'C3':'topo';N.topo=[1,245,146];N[p+'a']=[1,X,192];N[p+'s']=[1,Y,146];N[p+'t']=[1,Y,192];N[p+'c']=[1,X,215];N[p+'d']=[1,X,260];N[p+'e']=[1,X,280];
  E.push(['na',u,p+'a','S'+q[0],'13|14',function(s){return s['S'+q[0]]}],['na',p+'s',p+'t',k,'13|14',function(s,r){return r.on[k]}],['w',p+'t',p+'a',p+'c'],['nf',p+'c',p+'d',o,'21|22',function(s,r){return!r.on[o]}],['w',p+'d',p+'e'],['bob',p+'e',q[0]==='1'?'N':'N2',k,'A1|A2'])});
 E.push(['w','C3','r1s','topo','r2s'],['w','N','N2']);
 C.reversao={nota:BOB,t:'Reversão de motor',d:'O motor gira para os dois lados, com trava entre os contatores.',ve:'reversao de motor',h:[345,370],N:N,E:E,F:FM,R:{},ini:{disj:1},b:[['S1','Girar à direita (S1)',1],['S2','Girar à esquerda (S2)',1],['S0','Desligar (S0)',1],['falha','Sobrecarga no motor'],['disj','Disjuntores']],mot:{x:95,y:310,u:['M0','M1','M2']},
  diz:function(s,r){return s.falha?'O relé térmico F1 abriu o contato 95-96 e desligou tudo. Ache a causa antes de rearmar.':!s.disj?'Disjuntores desligados.':r.on.K1?'K1 ligado: o motor gira para a direita. O contato 21-22 de K1 abriu e trava K2. Para inverter, desligue primeiro.':r.on.K2?'K2 ligado: ele troca L1 com L3 e o motor gira para a esquerda. O contato 21-22 de K2 abriu e trava K1.':'Motor parado. Escolha um lado.'}}})();
/* ---- estrela-triângulo ---- */
(function(){var N={},E=[],x=[50,85,120],z=[190,225,260],T=[['W2',305,365],['U2',322,377],['V2',339,389]];FASES.forEach(function(f,i){N[f]=[0,x[i],20]});trio(N,'a',0,x,65);trio(N,'k',0,x,110);trio(N,'b',0,x,155);trio(N,'c',0,x,215);trio(N,'d',0,x,255);trio(N,'M',0,x,285);
 T.forEach(function(q,i){N['e'+i]=[0,x[i],76+i*10];N['f'+i]=[0,z[i],76+i*10];N['g'+i]=[0,z[i],110];N['h'+i]=[0,z[i],155];N['t'+i]=[0,z[i],170+i*10];N['v'+i]=[0,z[i],205];N['w'+i]=[0,z[i],250];N['p'+i]=[0,q[1],170+i*10];N['q'+i]=[0,q[1],q[2]];N['o'+i]=[0,x[i],q[2]];N[q[0]]=[0,x[i],340];
  E.push(['w','t'+i,'p'+i,'q'+i,'o'+i,q[0]],['nap','v'+i,'w'+i,i?'':'K3',['1|2','3|4','5|6'][i],function(s,r){return r.on.K3}])});E.push(['w','w0','w1','w2']);
 FASES.forEach(function(f,i){E.push(['dj',f,'a'+i,i?'':'Q1','',function(s){return s.disj}],['w','a'+i,'e'+i,'k'+i],['w','e'+i,'f'+i,'g'+i],['nap','k'+i,'b'+i,i?'':'K1',['1|2','3|4','5|6'][i],function(s,r){return r.on.K1}],['w','b'+i,'c'+i],['te','c'+i,'d'+i,i?'':'F1','',function(){return 1}],['w','d'+i,'M'+i],['nap','g'+i,'h'+i,i?'':'K2',['1|2','3|4','5|6'][i],function(s,r){return r.on.K2}],['w','h'+i,'t'+i,'v'+i])});
 comandoBase(N,E,120,[20,60,100,140]);N.D=[1,120,182];N.s1=[1,185,140];N.s2=[1,185,182];
 E.push(['na','C3','D','S1','13|14',function(s){return s.S1}],['w','C3','s1'],['na','s1','s2','K1','13|14',function(s,r){return r.on.K1}]);
 var col=[35,110,190,265,325];col.forEach(function(X,i){N['D'+i]=[1,X,200];N['z'+i]=[1,X,370]});N.D9=[1,120,200];N.D8=[1,185,200];E.push(['w','D0','D1','D9','D8','D2','D3','D4'],['w','D','D9'],['w','s2','D8'],['w','z0','z1','z2','z3']);N.N=[1,35,390];E.push(['w','z0','N']);
 var ct=function(i,a,b,nm){N['m'+i]=[1,col[i],245];N['n'+i]=[1,col[i],250];N['u'+i]=[1,col[i],295];N['y'+i]=[1,col[i],310];E.push(a.slice(0,1).concat(['D'+i,'m'+i],a.slice(1)));if(b){E.push(['w','m'+i,'n'+i],b.slice(0,1).concat(['n'+i,'u'+i],b.slice(1)),['w','u'+i,'y'+i])}else E.push(['w','m'+i,'y'+i]);E.push(['bob','y'+i,'z'+i,nm,'A1|A2'])};
 N.y0=[1,35,310];E.push(['w','D0','y0'],['bob','y0','z0','KT','A1|A2']);
 ct(1,['nf','KT','15|16',function(s){return!s.kt}],['nf','K2','21|22',function(s,r){return!r.on.K2}],'K3');
 ct(2,['na','KT','15|18',function(s){return s.kt}],['nf','K3','21|22',function(s,r){return!r.on.K3}],'K2');
 ct(3,['na','K3','13|14',function(s,r){return r.on.K3}],null,'K1');N.x4=[1,325,245];E.push(['na','D4','x4','K1','23|24',function(s,r){return r.on.K1}],['w','x4','m3']);
 C.estrela={t:'Partida estrela-triângulo',d:'O motor parte em estrela e passa sozinho para triângulo.',ve:'estrela triangulo',h:[405,410],N:N,E:E,F:FM,R:{},ini:{disj:1},b:BC,mot:{x:85,y:312,u:['M0','M1','M2'],v:['U2','V2','W2'],cx:1},
  diz:function(s,r){return s.falha?'O relé térmico F1 abriu o contato 95-96 e desligou tudo. Ache a causa antes de rearmar.':!s.disj?'Disjuntores desligados.':r.motor==='estrela'?'Estrela: K1 e K3 ligados. Cada bobina do motor recebe menos tensão e a corrente de partida cai para cerca de um terço. O relé KT está contando.':r.motor==='triangulo'?'Triângulo: K3 saiu e K2 entrou. Agora cada bobina recebe a tensão cheia. K2 e K3 nunca ligam juntos: um trava o outro.':'Motor parado. Toque em Ligar.'},
  nota:BOB+' O motor precisa ter 6 pontas e a tensão de triângulo igual à da rede. Exemplo: motor 380/660 V em rede de 380 V, ou 220/380 V em rede de 220 V.'}})();
/* acha quais pontos estão ligados entre si e que fase chega em cada um */
function resolve(c,s,antes){var r={on:antes||{}},p,v=0,mudou=true,raiz=function(a){while(p[a]!==a)a=p[a];return a},une=function(a,b){p[raiz(a)]=raiz(b)};
 while(mudou&&v++<20){p={};Object.keys(c.N).forEach(function(n){p[n]=n});r.fe=c.E.map(function(e){var ok=e[0]==='w'?1:/^(lamp|bob)$/.test(e[0])?0:!!e[5](s,r);if(e[0]==='w')for(var i=2;i<e.length;i++)une(e[1],e[i]);else if(ok)une(e[1],e[2]);return ok});
  var ch={};r.curto=false;Object.keys(c.F).forEach(function(n){if(!p[n])return;var q=raiz(n),f=c.F[n];if(ch[q]&&ch[q]!==f)r.curto=true;ch[q]=f});r.pot={};Object.keys(c.N).forEach(function(n){r.pot[n]=ch[raiz(n)]||''});
  var on={};c.E.forEach(function(e){if(/^(lamp|bob)$/.test(e[0])&&r.pot[e[1]]&&r.pot[e[2]]&&r.pot[e[1]]!==r.pot[e[2]])on[e[3]]=true});mudou=JSON.stringify(on)!==JSON.stringify(r.on);if(mudou)r.on=on}
 r.giro=0;r.motor='';if(c.mot){var u=c.mot.u.map(function(n){return r.pot[n]}).join(''),w=c.mot.v&&c.mot.v.map(function(n){return r.pot[n]}),dir={'123':1,'231':1,'312':1,'321':-1,'213':-1,'132':-1}[u]||0;
  if(!w)r.giro=dir;else if(dir){if(w.join('')==='231'){r.motor='triangulo';r.giro=dir}else if(!w.join('')&&raiz('U2')===raiz('V2')&&raiz('V2')===raiz('W2')){r.motor='estrela';r.giro=dir}}}
 return r}
var NC={'1':'l1','2':'l2','3':'l3',N:'nn',L:'l1','':'sem'};
/* desenha uma tela */
function desenha(c,s,r,tela){var o='',ligas={},cv={},cls=function(n){return NC[r.pot[n]]},P=function(n){return c.N[n]},li=function(x1,y1,x2,y2,k){return'<path class="f '+k+'" d="M'+x1+' '+y1+'L'+x2+' '+y2+'"/>'},tx=function(x,y,t,k,a){return'<text x="'+x+'" y="'+y+'" class="'+(k||'')+'"'+(a?' text-anchor="'+a+'"':'')+'>'+t+'</text>'};
 c.E.forEach(function(e){if(e[0]!=='w'||P(e[1])[0]!==tela)return;for(var i=1;i<e.length;i++){ligas[e[i]]=(ligas[e[i]]||0)+(i===1||i===e.length-1?1:2);if(i>1)o+=li(P(e[i-1])[1],P(e[i-1])[2],P(e[i])[1],P(e[i])[2],cls(e[i]))}});
 c.E.forEach(function(e,i){if(e[0]==='w'||P(e[1])[0]!==tela)return;var a=P(e[1]),b=P(e[2]),x=a[1],y1=a[2],y2=b[2],m=(y1+y2)/2,ka=cls(e[1]),kb=cls(e[2]),ok=r.fe[i],bn=e[4]?e[4].split('|'):0,t=e[0],lado=t==='nap'||t==='dj'||t==='te'?x-13:x-15;ligas[e[1]]=(ligas[e[1]]||0)+1;ligas[e[2]]=(ligas[e[2]]||0)+1;
  if(t==='cv'){cv[e[1]]=cv[e[2]]=1;if(ok)o+=li(a[1],a[2],b[1],b[2],ka);o+='<circle class="b" cx="'+a[1]+'" cy="'+a[2]+'" r="4"/><circle class="b" cx="'+b[1]+'" cy="'+b[2]+'" r="4"/>';if(e[3])o+=tx(Math.min(a[1],b[1])-16,(a[2]+b[2])/2+4,e[3],'nome','end');return}
  if(t==='lamp'){var on=r.on[e[3]];o+=li(x,y1,x,m-17,ka)+li(x,m+17,x,y2,kb)+'<circle class="lamp'+(on?' on':'')+'" cx="'+x+'" cy="'+m+'" r="17"/><path class="p" d="M'+(x-12)+' '+(m-12)+'l24 24m0-24l-24 24"/>'+tx(x-26,m+5,e[3],'nome','end')+(on?tx(x+26,m+5,'acesa','nome'):'');return}
  if(t==='bob'){var on2=r.on[e[3]];o+=li(x,y1,x,m-9,ka)+li(x,m+9,x,y2,kb)+'<rect class="bob'+(on2?' on':'')+'" x="'+(x-16)+'" y="'+(m-9)+'" width="32" height="18"/>'+tx(x,m+5,e[3],'nome dentro','middle')+tx(x+4,y1+10,'A1','bn')+tx(x+4,y2-3,'A2','bn');return}
  if(t==='te'){o+=li(x,y1,x,y2,ka)+'<path class="p cheio" d="M'+(x-7)+' '+(m-11)+'h14v22h-14z"/><path class="p" d="M'+x+' '+(m-11)+'v5h5v12h-5v5"/>'+(e[3]?tx(lado,m+5,e[3],'nome','end'):'');return}
  /* contatos: lâmina aberta ou fechada */
  var g=Math.min(11,(y2-y1)/2-5),A=m-g,B=m+g,nf=t==='nf';o+=li(x,y1,x,A,ka)+li(x,B,x,y2,kb)+(nf?'<path class="p" d="M'+x+' '+A+'h7"/>':'')+'<path class="f lam '+(ok?ka:'sem')+'" d="M'+x+' '+B+'L'+(ok?(nf?x+5:x):(nf?x+13:x-10))+' '+(A+(ok?0:2))+'"/>'+(t==='dj'?'<path class="p" d="M'+(x-4)+' '+(A-4)+'l8 8m0-8l-8 8"/>':'');
  if(e[3])o+=tx(lado,m+5,e[3],'nome','end');if(bn)o+=tx(x+(nf?10:4),A,bn[0],'bn')+tx(x+4,B+5,bn[1],'bn')});
 Object.keys(ligas).forEach(function(n){if(ligas[n]>2&&!cv[n])o+='<circle class="no '+cls(n)+'" cx="'+P(n)[1]+'" cy="'+P(n)[2]+'" r="3.2"/>'});
 Object.keys(c.F).forEach(function(n){var q=P(n);if(!q||q[0]!==tela)return;var nt=c.F[n]==='N';o+='<circle class="no '+NC[c.F[n]]+'" cx="'+q[1]+'" cy="'+q[2]+'" r="4"/>'+tx(q[1],nt?q[2]+17:q[2]-8,nt?'N':n==='CF'?'Fase':n==='L'?'Fase':n,'nome','middle')});
 Object.keys(c.R).forEach(function(n){var q=P(n);o+=tx(q[1]+(q[1]<180?-10:10),q[2]+34,c.R[n],'bn',q[1]<180?'end':'')});
 if(c.mot&&!tela){var M=c.mot,q=c.mot.cx,gi=r.giro;o+=(q?'<rect class="p cheio" x="'+(M.x-50)+'" y="285" width="100" height="55" rx="6"/>'+M.u.map(function(n,i){return tx(P(n)[1],297,['U1','V1','W1'][i],'bn','middle')}).join('')+['W2','U2','V2'].map(function(n){return tx(P(n)[1],337,n,'bn','middle')}).join('')+tx(M.x,319,'M 3~','nome','middle'):'<circle class="p cheio" cx="'+M.x+'" cy="'+M.y+'" r="'+(M.u.length?32:30)+'"/>'+tx(M.x,M.y+1,'M','nome','middle')+tx(M.x,M.y+16,'3~','nome','middle'))+
   (gi?'<g class="gira'+(gi<0?' esq':'')+'" style="transform-origin:'+(M.x+(q?74:56))+'px '+(q?312:M.y)+'px"><path class="seta" d="M'+(M.x+(q?74:56)-11)+' '+(q?312:M.y)+'a11 11 0 1 1 11 11"/><path class="ponta" d="M'+(M.x+(q?74:56)+2)+' '+((q?312:M.y)+5)+'l0 12l-9-6z"/></g>':'')}
 return'<svg viewBox="0 0 360 '+c.h[tela]+'" role="img" aria-label="'+(tela?'Circuito de comando':c.h.length>1?'Circuito de força':'Circuito')+': '+c.t+'">'+o+'</svg>'}
G.FC_SIM={C:C,resolve:resolve,desenha:desenha,acha:function(t){t=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');return/estrela.?triangulo/.test(t)?'estrela':/revers|inverter.*(giro|motor|sentido)/.test(t)?'reversao':/partida direta|contator|ligar motor|motor|comando/.test(t)?'direta':/paralelo|three.?way/.test(t)?'paralelo':/intermediario|four.?way/.test(t)?'intermediario':/interruptor/.test(t)?'simples':''}};
if(typeof document==='undefined'||!document.getElementById('sim'))return;
/* ---- tela ---- */
var $=function(i){return document.getElementById(i)},at='',s,r,relogio=null,solta=null,fala='';
function passo(){r=resolve(C[at],s,r&&r.on);if(r.on.KT){if(!relogio&&!s.kt)relogio=setTimeout(function(){relogio=null;s.kt=1;passo()},5000)}else{clearTimeout(relogio);relogio=null;if(s.kt){s.kt=0;r=resolve(C[at],s,r.on)}}pinta()}
function pinta(){var c=C[at];$('stela').innerHTML=c.h.map(function(h,i){return'<figure>'+(c.h.length>1?'<figcaption>'+(i?'Comando':'Força')+'</figcaption>':'')+desenha(c,s,r,i)+'</figure>'}).join('');
 var d=c.diz(s,r);if(d!==fala){fala=d;$('sdiz').textContent=d}
 [].forEach.call($('sbot').children,function(b){var k=b.dataset.k,p=c.b.filter(function(x){return x[0]===k})[0];if(!p[2]){b.setAttribute('aria-pressed',!!s[k])}if(k==='falha')b.textContent=s.falha?'Rearmar o térmico':'Sobrecarga no motor'})}
function abre(k){at=C[k]?k:'simples';clearTimeout(relogio);clearTimeout(solta);relogio=null;r=null;s=JSON.parse(JSON.stringify(C[at].ini));fala='';var c=C[at];$('snome').textContent=c.t;$('snota').textContent=c.nota||'';$('snota').hidden=!c.nota;$('stela').className='stela'+(c.h.length>1?' duas':'');$('sleg').hidden=c.h.length<2;
 $('sbot').innerHTML=c.b.map(function(b){return'<button type="button" class="botao'+(b[2]&&b[0]!=='S0'?'':' claro')+'" data-k="'+b[0]+'">'+b[1]+'</button>'}).join('');$('sesc').value=at;passo()}
$('sesc').innerHTML=Object.keys(C).map(function(k){return'<option value="'+k+'">'+C[k].t+'</option>'}).join('');
$('sesc').addEventListener('change',function(){location.replace('#'+this.value)});
$('sbot').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var k=b.dataset.k,p=C[at].b.filter(function(x){return x[0]===k})[0];
 if(p[2]){s.S0=s.S1=s.S2=0;s[k]=1;passo();clearTimeout(solta);solta=setTimeout(function(){s[k]=0;passo()},450)}else{s[k]=s[k]?0:1;passo()}});
$('smonta').addEventListener('click',function(){try{sessionStorage.setItem('fc_txt',C[at].ve)}catch(x){}location.href='../resposta/'});
window.addEventListener('hashchange',function(){abre(location.hash.slice(1))});abre(location.hash.slice(1));
})(typeof window==='undefined'?module.exports:window);
