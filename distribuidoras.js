/* Entrada de energia por distribuidora. Números copiados das tabelas das normas e conferidos página a página em 30/12/2026.
   Linha: [categoria, até quanto, disjuntor geral (A), cabo de entrada (mm², cobre), eletroduto].
   Limite em kW de carga instalada; em "k" da tabela trifásica, kVA de demanda. Cabo 0 = quem põe é a distribuidora. */
(function(G){
var ENEL={norma:'Especificação Técnica 0017, versão 2, de 06/03/2025',link:'https://www.eneldistribuicao.com.br/ce/documentos/CNC-OMBR-MAT-24-1569-EDBR%20%28GRI-EDBR-CNC-GRI-0017%29%20%E2%80%93%20Conex%C3%A3o%20Individual%20BT.pdf'},
 NEO={norma:'DIS-NOR-030, revisão 7, de 17/04/2026',link:'https://www.neoenergia.com/documents/d/bahia/dis-nor-030-rev07',obs:'Nas categorias menores, o cabo até o medidor é da distribuidora. O cabo mostrado é o do medidor para dentro.'},
 CPFL={norma:'GED-13, versão 46, de 19/03/2026',link:'https://sites.cpfl.com.br/documentos-tecnicos/GED-13.pdf',dps:1},
 P1='1 1/4"',P2='2"',P25='2 1/2"',
 C127={1:[['A1',6,32,6,'32 mm'],['A2',12,63,16,'32 mm']],2:[['B1',18,63,16,'32 mm'],['B2',25,80,25,'40 mm']],
  3:[['C1',23,63,16,'40 mm'],['C2',30,80,25,'40 mm'],['C3',38,100,35,'40 mm'],['C4',47,125,50,'50 mm'],['C5',57,150,70,'60 mm'],['C6',76,200,95,'60 mm']],k:1},
 C220={1:[['A3',10,32,6,'32 mm'],['A4',15,63,16,'32 mm']],2:[['B3',25,63,16,'32 mm']],3:[['C7',26,40,10,'40 mm'],['C8',40,63,16,'40 mm'],['C9',52,80,25,'40 mm'],['C10',66,100,35,'40 mm'],['C11',82,125,50,'50 mm']],k:1},
 NT127=[['T0',19,50,16,P1],['T1',24,63,25,P1],['T2',38,100,35,P2],['T3',47,125,70,P2],['T4',57,150,70,P2],['T5',75,200,95,P25]],
 NT220=[['T6',21,32,6,P1],['T7',26,40,10,P1],['T8',33,50,16,P1],['T9',40,63,16,P1],['T10',52,80,25,P2],['T11',66,100,35,P2],['T12',75,125,70,P2]],
 M220=[['M2',10,40,10,P1],['M3',15,63,16,P1]],N220={1:M220,3:NT220,k:1};
function d(n,uf,base,r,pag){var o={n:n,uf:uf,r:r,pag:pag};for(var k in base)o[k]=base[k];return o}
var DIS={
 cemig:d('Cemig','MG',{norma:'ND-5.1, de março de 2026',link:'https://www.cemig.com.br/wp-content/uploads/2025/10/nd5_1_000001p.pdf',obs:'Ligação nova usa disjuntor IEC curva C ou D, de modelo aceito pela Cemig.'},{'127':{1:[['A1',8,63,16,'32 mm']],2:[['B1',16,63,16,'32 mm']],3:[['C1',24,63,16,'32 mm'],['C2',30.5,80,25,'40 mm'],['C3',38.1,100,35,'40 mm'],['C4',47.6,125,50,'50 mm'],['C5',57.1,150,70,'60 mm'],['C6',75,200,95,'75 mm']],k:1}},'61 e 62'),
 celesc:d('Celesc','SC',{norma:'N-321.0001, de dezembro de 2025',link:'https://pncp.gov.br/pncp-api/v1/orgaos/82911249000113/compras/2026/62/arquivos/2',dps:1,obs:'A norma dá o cabo com isolação EPR, HEPR ou XLPE, 90 °C. Com cabo PVC comum a bitola pode ser maior.'},{'220':{1:[['A1',11,50,10,'1"'],['A2',13,63,10,P1]],2:[['B1',20,50,10,P1],['B2',25,63,10,P1]],3:[['C1',30,50,10,'1 1/2"'],['C2',40,63,16,'1 1/2"'],['C3',45,80,16,'1 1/2"'],['C4',60,100,25,P2],['C5',75,125,50,P2]],k:1}},'54'),
 cpflp:d('CPFL Paulista','SP',CPFL,{'127':C127,'220':C220},'74 e 75'),cpflt:d('CPFL Piratininga','SP',CPFL,{'127':C127,'220':C220},'74 e 75'),cpfls:d('CPFL Santa Cruz','SP, MG e PR',CPFL,{'127':C127,'220':C220},'74 e 75'),rge:d('RGE','RS',CPFL,{'220':C220,'127':C127},'74 e 75'),
 edpes:d('EDP Espírito Santo','ES',{norma:'PT.DT.PDN.00061, versão 13, de 14/04/2026',link:'https://www.edp.com.br/Ginp/Download/PT.DT.PDN.00061_V13.pdf',obs:'Até 25 mm², o cabo até o medidor é da EDP. O mostrado é o do medidor para dentro.'},{'127':{1:[['U',9,63,16,'32 mm']],2:[['D',15,63,16,'40 mm']],3:[['T1',26,63,16,'50 mm'],['T2',34,80,25,'50 mm'],['T3',41,100,35,'60 mm'],['T4',57,150,70,'75 mm'],['T5',75,200,95,'85 mm']]}},'26 a 28'),
 edpsp:d('EDP São Paulo','SP',{norma:'PT.DT.PDN.00068, versão 8',link:'https://www.edp.com.br/Ginp/Download/PT.DT.PDN.00068_V8.pdf'},{'127':{1:[['U2',12,70,0,'32 mm']],2:[['D2',25,63,0,'32 mm'],['D4',25,100,35,'40 mm'],['D6',25,150,70,'60 mm'],['D7',25,200,95,'75 mm']],3:[['T2',75,63,0,'32 mm'],['T4',75,100,35,'40 mm'],['T6',75,150,70,'60 mm'],['T7',75,200,95,'75 mm']]}},'31 e 32'),
 enelce:d('Enel Ceará','CE',ENEL,{'220':{1:[['A1',5,20,0,'50 mm'],['A2',8,32,0,'50 mm'],['A3',10,40,0,'50 mm']],2:[['B1',20,50,0,'50 mm']],3:[['C1',19,25,0,'60 mm'],['C2',21,32,0,'60 mm'],['C3',27,40,0,'60 mm'],['C4',37,50,16,'60 mm'],['C5',47,63,16,'60 mm'],['C6',60,80,25,'60 mm'],['C7',75,100,35,'60 mm']]}},'80'),
 enelrj:d('Enel Rio','RJ',ENEL,{'127':{1:[['A1',5,40,10,'50 mm'],['A2',8,63,16,'50 mm']],2:[['B1',11,50,10,'50 mm'],['B2',14,63,16,'60 mm']],3:[['C1',15,40,10,'50 mm'],['C2',19.1,50,10,'50 mm'],['C3',24,63,25,'60 mm'],['C4',30,80,25,'40 mm'],['C5',38,100,35,'40 mm'],['C6',48,125,50,'50 mm'],['C7',57.1,150,70,'75 mm'],['C8',67,175,95,'75 mm'],['C9',75,200,95,'75 mm']]}},'72'),
 enelsp:d('Enel São Paulo','SP',ENEL,{'127':{1:[['A1',12,50,10,'32 mm'],['A2',12,63,16,'32 mm']],2:[['B3',20,50,10,'32 mm'],['B4',20,63,16,'32 mm'],['B5',20,80,25,'32 mm'],['B6',20,100,35,'40 mm'],['B7',20,125,50,'60 mm'],['B8',20,160,70,'60 mm'],['B9',20,200,95,'60 mm'],['B10',20,225,120,'85 mm']],3:[['C3',75,50,10,'32 mm'],['C4',75,63,16,'32 mm'],['C5',75,80,25,'32 mm'],['C6',75,100,35,'40 mm'],['C7',75,125,50,'60 mm'],['C8',75,160,70,'60 mm'],['C9',75,200,95,'60 mm'],['C10',75,225,120,'85 mm']]}},'22 e 75'),
 neoba:d('Neoenergia Coelba','BA',NEO,{'127':{1:[['M0',5,40,10,P1],['M1',10,63,16,P1]],2:[['B0',11,50,16,P1],['B2',15,70,25,P2]],3:NT127,k:1},'220':N220},'61'),
 neodf:d('Neoenergia Brasília','DF',NEO,{'220':N220},'62'),neorn:d('Neoenergia Cosern','RN',NEO,{'220':N220},'62'),neope:d('Neoenergia Pernambuco','PE',NEO,{'220':N220},'62'),
 neosp:d('Neoenergia Elektro','SP e MS',NEO,{'127':{1:[['M1',10,63,16,P1]],2:[['B0',11,50,16,P1],['B1',13,63,16,P1]],3:NT127,k:1},'220':{1:[['M3',15,63,16,P1]],3:NT220,k:1}},'63')};
/* ainda sem a norma em mãos: o site avisa e não mostra número da distribuidora */
var SEM=['Âmbar Energia (AM)','CEEE Equatorial (RS)','Copel (PR)','Energisa (todas)','Equatorial (AL, AP, GO, MA, PA e PI)','Light (RJ)','Outra'];
G.FC_DIS=DIS;G.FC_SEM=SEM;
/* acha a categoria: a primeira que cobre a carga, a corrente e o maior disjuntor de circuito */
G.FC_CAT=function(id,rede,f,kw,kva,I,maior){var D=DIS[id];if(!D)return null;
 var t=D.r[rede],l=t&&t[f],o={d:D,rede:!!t,fases:!!l,k:!!(t&&t.k&&+f===3)};if(!l)return o;
 var x=o.k?kva:kw,c=l.filter(function(z){return z[1]>=x-1e-9&&z[2]>=I&&z[2]>=maior})[0];
 o.max=l[l.length-1];if(c)o.c={cat:c[0],ate:c[1],dj:c[2],bit:c[3],duto:c[4]};return o};
})(typeof window==='undefined'?module.exports:window);
