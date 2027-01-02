# Uso interno: limpa os textos da planilha da Luna e grava ferramentas/guias.json. As abas ficam em /home/claude/luna/*.json. Rodar na raiz do repositório.
import json,re,unicodedata
L=lambda n:json.load(open('/home/claude/luna/'+n+'.json'))
W='a-zà-ú'
def li(t):
    t=' '.join(t.split())
    for a,b in[(r'\bp/ ?','para '),(r'\bc/ ?','com '),(r'\bCHAME PROFISSIONAL/instalador','chame o instalador'),(r'\bNÃO CONSTA compulsório','não achamos selo obrigatório'),
      (r'NÃO CONSTA portaria( Inmetro)? compulsória( específica)? localizada','Não achamos portaria que obrigue o selo'),(r'NÃO CONSTA selo compulsório específico localizado','Não achamos selo obrigatório'),(r'NÃO CONSTA cabo solar na lista oficial fotovoltaica \(Portaria 140/2022\) nem no objeto da 131/2022','Não achamos selo obrigatório para cabo solar'),(r'NÃO CONSTA portaria geral localizada','não achamos selo obrigatório'),(r'NÃO CONSTA selo compulsório localizado','Não achamos selo obrigatório'),(r'\bNÃO pela Portaria','Não precisa, pela Portaria'),(r'NÃO CONSTA selo de certificação','Não precisa de selo de certificação'),(r'NÃO CONSTA selo Inmetro','Sem selo do Inmetro'),
      (r'\bPARCIAL:','Em parte:'),(r'\bCA/CC\b','CA e CC'),(r'sensor aberto/curto','sensor aberto ou em curto'),(r'(Sensor|T1) aberto/curto',r'\1 aberto ou em curto'),(r'aparelho para para','o aparelho para, para'),(r'IPM/placa','IPM ou placa'),(r'string/MPPT','string ou MPPT'),(r'\bSIM\b(?=[. ])','Sim'),(r'Corrente ≤ capacidade do cabo e ≥ carga','Corrente igual ou menor que a do cabo e igual ou maior que a da carga'),(r'In ≥ disjuntor','In igual ou maior que o do disjuntor'),(r'\s*≥\s*',' igual ou maior que '),(r'\s*≤\s*',' até '),(r'(?<=[0-9a-zç])\s*=\s*(?=[0-9a-z])',' = '),(r'até até','até'),(r'\bØ ?','diâmetro '),(r' \(UI e UE\)',''),(r'\bUI\b','interna'),(r'\bUE\b','externa'),
      (rf'(?<![{W}0-9.,-])([{W}]{{3,}})/([{W}]{{3,}})(?:/([{W}]{{3,}}))?',lambda m:f'{m[1]}, {m[2]} ou {m[3]}' if m[3] else f'{m[1]} ou {m[2]}'),
      (r'\+(?=[a-z]{4})',' + '),(r' {2,}',' ')]: t=re.sub(a,b,t)
    return t.strip()
def sent(t):
    t=li(t);t=re.sub(r'\bCHAME PROFISSIONAL\b','chame um profissional',t);t=re.sub(r'\bCHAME ASSISTÊNCIA\b','chame a assistência',t).replace('assistência/eletricista','assistência ou eletricista')
    return (t[:1].upper()+t[1:]).rstrip(' .;')+'.' if t else ''
def lista(t):
    p=re.split(r'(?:^|[;.]?\s*)\b[1-9]\) ',t);p=[x for x in p if x.strip(' ;.')]
    return [sent(x) for x in p]
def sl(t):return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',t).encode('ascii','ignore').decode().lower()).strip('-')
import sys
N=int(sys.argv[1]) if len(sys.argv)>1 else None
E=[]
def mede(t):
    t=re.sub(r'CHAME PROFISSIONAL habilitado para ([^;]+?);',r'§P\1.',t);t=re.sub(r'CHAME PROFISSIONAL para ([^;]+?);',r'§A\1.',t)
    t=re.sub(r'; (interno|placas?|comunicação|comunicação interna|comunicação/placas|sinal/placas|sinal entre placas|cabo interno|fuga|microinversor no telhado): CHAME PROFISSIONAL(, não energizar placa)?\.?$',lambda m:f'. {li(m[1]).capitalize()}: só assistência técnica.'+(' Não energize a placa.' if m[2] else ''),t)
    t=re.sub(r'§P([^.]+)\.',lambda m:f'Só profissional habilitado mexe em {li(m[1])}.',t);t=re.sub(r'§A([^.]+)\.',lambda m:f'Só a assistência técnica mexe em {li(m[1])}.',t)
    t=re.sub(r'\. eletricista só mede alimentação no quadro','. O eletricista só mede a alimentação no quadro',t);t=re.sub(r'\. eletricista só mede rede no quadro','. O eletricista só mede a rede no quadro',t)
    t=re.sub(r'^Eletricista(/hidráulico)?( qualificado)? ',lambda m:'O eletricista'+(' ou o encanador' if m[1] else '')+(m[2] or '')+' ',t)
    t=re.sub(r'; interno: CHAME (ASSISTÊNCIA|PROFISSIONAL)','. Na parte interna, só a assistência técnica',t)
    t=re.sub(r'^Eletricista mede','O eletricista mede',t);t=re.sub(r'^Eletricista confere','O eletricista confere',t)
    t=t.replace('mede alimentação','mede a alimentação').replace('mede tensão','mede a tensão').replace('avisar concessionária/instalador','avise a distribuidora ou o instalador').replace('aguardar concessionária','aguarde a distribuidora')
    t=re.sub(r'mexe em interno\b','mexe na parte interna',t);t=re.sub(r'(?<=[a-zA-Z)]\. )[a-z]',lambda m:m[0].upper(),t)
    t=re.sub(r'(O eletricista só mede a alimentação no quadro) conforme etiqueta, em V\b',r'\1 e compara com a tensão da etiqueta',t)
    t=re.sub(r',? em V(?=[,;. ])','',t)
    return sent(t)
VAZA={'LED vermelho pisca 1 vez e pausa':['Conte as piscadas.','Pare a recarga.','Olhe se o cabo ou o conector está danificado ou molhado, sem tocar.','Reinicie a estação uma vez, como manda o manual.','Voltou a piscar: desligue o disjuntor do carregador e chame a assistência. Fuga de corrente dá choque.']}
for r in L('ERROS')[1:N]:
    assert r[-1]=='PRONTO'
    m=re.sub(r'\s*(,? ?do manual.*|,? ?do guia.*|,? ?da (página|tabela|lista|folha).*|; ?confira.*|; código.*|\(manual .*|\(IOM.*|; outro modelo.*|, controle ARC.*|, não vale .*|, só ne.*)$','',r[3]);m=re.sub(r'\s*(,? ?do manual.*|,? ?do boletim.*|; ?confira.*|,? ?confira.*)$','',m).replace('***','').replace('**','')
    f=lambda t:lista(t.replace('placa gera CC mesmo sem rede: CHAME PROFISSIONAL','a placa de sol gera energia mesmo sem rede: chame um profissional').replace('painéis geram CC mesmo sem rede','as placas de sol geram energia mesmo sem rede').replace('se seguro','se der para fazer com segurança').replace('disjuntores CA/CC externos','os disjuntores externos, CA e CC,').replace('CA/CC externos','os disjuntores externos'))
    v=f(r[7]) if re.match(r'\s*1\)',r[7]) else [sent(x) for x in re.split(r';\s+|(?<=[a-zç])\. (?=[A-Z])',r[7]) if x.strip()]
    if r[2]=='Intelbras' and r[4] in VAZA:v=VAZA[r[4]]
    u=re.sub(r'^(SIM|NÃO)[,;: ]*','',r[10]).strip()
    k=[re.sub(r'[;,:]? ?[^.;:]*NÃO CONSTA[^.]*','',x) for x in f(r[6])];k=[x for x in k if len(x)>4] or ['O manual não informa a causa.']
    m={'Lava-louças LG dos modelos':'LG: lava-louças do guia oficial de códigos','Lava-louças Bosch com autodiagnóstico':'Bosch: lava-louças com autodiagnóstico','LG geladeira painel digital':'LG: geladeiras com painel digital','LG lavadora carga superior':'LG: lavadoras de carga superior'}.get(m,m)
    E.append(dict(ma='Schneider' if r[2].startswith('Schneider') else r[2],ti=r[1].replace('Ar-condicionado split inverter','Ar-condicionado split inverter').replace(' on-grid',''),mo=m,c=r[4].replace(' (código armazenado)',''),s=sent(r[5].replace(', segundo manual','')),k=k,v=v,e=mede(r[8]),q=sent(r[9]),u=r[10].startswith('SIM'),ux=sent(u) if u else ''))
C=[]
for r in L('COMPRAR')[1:]:
    if r[-1]!='PRONTO':continue
    C.append(dict(n=li(r[0]),onde=sent(r[1]),grav=sent(r[2]),selo=sent(r[3]),tipo=sent(r[4]),falso=sent(r[5]),teste=lista(r[6]) if '1)' in r[6] else [sent(r[6])],erro=sent(r[7]),se=sent(r[8]),busca=li(r[9]),foge=li(r[10])))
D=[]
for r in L('DECIDIR')[1:]:
    if r[-1]!='PRONTO':continue
    D.append([li(r[0]),sent(re.sub(r'^SE ','',r[1])),sent(re.sub(r'^ENTÃO ','',r[2])),sent(r[3])])
FM={'serviço se emite pela NFS-e de padrão nacional':'o serviço sai em nota NFS-e, padrão nacional','= 11% da folha':'= 11% da folha, mais férias e 13º'}
def fm(t):
    for a,b in FM.items():t=t.replace(a,b)
    return t
M=[[li(r[0]),sent(fm(r[1])),r[5]] for r in L('MEI')[1:] if r[-1]=='PRONTO']
Q=[r for r in L('QUEM_PODE')[1:]] if __import__('os').path.exists('/home/claude/luna/QUEM_PODE.json') else []
se=lambda x:x.replace('se eletricista ou modalidade compatível','se for engenheiro eletricista ou de modalidade compatível').replace('se eletricista,','se for engenheiro eletricista,').replace('se modalidade compatível','se a modalidade for compatível')
Q=[[li(r[0])]+[sent(re.sub(r'^(PODE|NÃO PODE|COM LIMITE): ',lambda m:{'PODE':'Pode','NÃO PODE':'Não pode','COM LIMITE':'Com limite'}[m[1]]+': ',se(x))) for x in r[1:5]]+[sent(r[5]),r[6]] for r in Q if not r[0].startswith('LEIA')]
H=[[li(r[0]),sent(r[1].replace(' (aba LUNA MEI)','')),r[2],sent(r[3])] for r in L('HORA')[2:15]]
cab={}
for r in L('TAB_CABO')[1:]+L('TAB_CABO_B'):
    assert r[-1]=='PRONTO';cab.setdefault('|'.join(r[1:5]),{})[r[0]]=r[5]
fat={}
for r in L('TAB_FATOR')[1:]:
    if r[-1]=='PRONTO':fat.setdefault('|'.join(r[:3]),[]).append([r[3],r[5]])
que={}
for r in L('TAB_QUEDA')[1:]:
    if r[1].startswith('PVC'):que.setdefault('|'.join(r[2:6]),{})[r[0]]=r[6]
mot={}
for r in L('TAB_MOTOR')[1:]:
    if r[3]!='NÃO CONSTA':mot.setdefault(r[0],{}).setdefault(r[1],{}).setdefault(r[2],[]).append([float(r[3]),r[4]])
T=dict(cabo=cab,fator=fat,queda=que,motor=mot,duto=[[r[0],r[1],r[2],r[5]]+r[13:18] for r in L('TAB_DUTO')[1:]],luz=[[r[0],r[1],r[3]] for r in L('TAB_LUZ')[1:] if r[-1]=='PRONTO'],consumo=[[r[0],r[2],r[5],r[7]] for r in L('TAB_CONSUMO')[1:] if r[10]=='PRONTO'])
json.dump(dict(E=E,C=C,D=D,M=M,Q=Q,H=H,T=T),open('ferramentas/guias.json','w'),ensure_ascii=False,indent=0)
print(len(E),len(C),len(D),len(M),len(Q),len(H),{k:len(v) for k,v in cab.items()},list(mot),len(T['luz']),len(T['consumo']))
