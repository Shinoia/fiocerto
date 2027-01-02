# Códigos de erro, comprar certo, MEI, preço da hora, quem pode fazer e tabelas. Dados conferidos em ferramentas/guias.json. Executado dentro do monta.py.
_Z=json.load(open('ferramentas/guias.json'));_h=lambda t:html.escape(str(t),quote=False);_br=lambda t:str(t).replace('.',',')
_lh=lambda l:_li([_h(x) for x in l]);_cod=lambda c:_sl(c)
GURL=[];_DATA='Conferido em 01/01/2027.'
def _g(d,tit,desc,corpo,js=(),n=1):
    GURL.append(d);pag(d+'index.html',tit+' | '+NOME,desc,f'<div class="meio sec texto">{corpo}</div>',js,'../'*n)
_abre='<script>(function(){function a(){var d=document.getElementById(location.hash.slice(1));if(d&&d.tagName==="DETAILS"){d.open=true;d.scrollIntoView()}}a();addEventListener("hashchange",a)})()</script>'
# códigos de erro: uma página por marca; dentro dela, um bloco por aparelho e modelo
_EM={}
for e in _Z['E']:_EM.setdefault(e['ma'],[]).append(e)
for m,l in _EM.items():
    us=set()
    for e in l:
        i=_cod(e['c'])[:48].strip('-')
        if i in us:i=_sl(e['ti'].split('(')[0])[:24].strip('-')+'-'+i
        k=2
        while i in us:i=re.sub(r'-v\d+$','',i)+f'-v{k}';k+=1
        us.add(i);e['id']=i
def _er(e,i):
    fim=('Pode continuar usando'+(', '+e['ux'][0].lower()+e['ux'][1:] if e['ux'] else ', mas resolva logo.')) if e['u'] else ('Não continue usando'+((' ' if e['ux'].startswith('Até') else ': ')+e['ux'][0].lower()+e['ux'][1:] if e['ux'] else ' com este código.'))
    return f'<li><details id="{i}"><summary><b>{_h(e["c"])}: </b><span class="conta">{_h(e["s"])}</span></summary><div class="corpo"><h4>Causas mais comuns</h4><ol>{_lh(e["k"])}</ol><h4>Confira sem abrir o aparelho</h4><ol>{_lh(e["v"])}</ol><h4>O que o eletricista mede</h4><p>{_h(e["e"])}</p><h4>Quando chamar a assistência</h4><p>{_h(e["q"])}</p><p><b>{_h(fim)}</b></p></div></details></li>'
_TG=[('Ar-condicionado',r'^Ar-'),('Inversor solar e microinversor',r'[Ii]nversor solar|Microinv'),('Inversor de frequência e soft-starter',r'frequência|Soft'),('Nobreak',r'^Nobreak'),('Carregador de carro elétrico',r'^Carregador'),('Lavadora, lava-louças e geladeira',r'^(Lava|Geladeira)'),('Cooktop, forno e chuveiro',r'^(Cooktop|Forno|Chuveiro)'),('Aquecedor de água a gás',r'^Aquecedor'),('Portão eletrônico',r'^Portão'),('Pressurizador',r'^Pressuriz')]
_tg=lambda t:[g for g,r in _TG if re.search(r,t)][0]
_grp={g:{} for g,_ in _TG}
for m,l in _EM.items():
    for e in l:_grp[_tg(e['ti'])].setdefault(m,[]).append(e)
_av={'solar':'As placas de sol geram energia mesmo com a rede desligada. Não toque em cabo nem conector.','gas':'Cheiro de gás: feche o registro, abra portas e janelas, não acenda nada e saia. Nunca anule sensor nem termostato.','com':'Painel com inversor ou soft-starter guarda tensão depois de desligado. Só profissional abre.','nob':'O nobreak tem tensão perigosa por dentro mesmo fora da tomada. Não abra.','ger':'Desligue no disjuntor ou na tomada antes de olhar. Não abra a tampa: a placa guarda tensão mesmo desligada.'}
def _avi(t):return _av['solar' if 'solar' in t else 'gas' if 'gás' in t else 'com' if re.search('frequência|Soft',t) else 'nob' if 'obreak' in t else 'ger']
_nt=len({e['ti'] for e in _Z['E']})
_g('erros/','Código de erro: ar-condicionado, nobreak, lavadora e mais',f'{len(_Z["E"])} códigos de erro de {len(_EM)} marcas: ar-condicionado, inversor, nobreak, lavadora, lava-louças, cooktop, portão, aquecedor a gás e carregador de carro.',f"""<h1>Códigos de erro</h1><p>{len(_Z["E"])} códigos de {len(_EM)} marcas. Escreva a marca e o código que aparece no aparelho.</p>
<div class="form"><div><label for="ebusca">Marca e código</label><input id="ebusca" type="search" autocomplete="off" placeholder="Gree E6"></div></div><p class="msg" id="emsg" role="status"></p><ul id="elista"></ul>
"""+''.join(f'<h2>{g}</h2><ul class="lk duas">'+''.join(f'<li><a href="{_sl(m)}/#{g2}">{_h(m)}</a></li>' for m,g2 in sorted((m,'a-'+_sl(l[0]['ti'].split('(')[0])) for m,l in ms.items()))+'</ul>' for g,ms in _grp.items() if ms)+f'<p class="dica">O mesmo código muda de sentido entre marcas e até entre modelos. Veja na página da marca os modelos em que ele vale. {_DATA}</p>',('guias.js',))
for m,l in _EM.items():
    M=_h(m);bl={}
    for e in l:bl.setdefault((e['ti'],e['mo']),[]).append(e)
    tis=list(dict.fromkeys(t.split('(')[0].strip() for t,_ in bl));tj=', '.join(tis).lower();vt=set();cp=''
    for (t,mo),es in bl.items():
        md=mo if mo.startswith(m) or m in('Springer Midea',) else m+' '+mo;h='a-'+_sl(t.split('(')[0]);hid='' if h in vt else f' id="{h}"';vt.add(h)
        cp+=f'<h2{hid}>{_h(t)}</h2><p>Vale para: <b>{_h(md)}</b>.</p><p class="alerta">{_avi(t)}</p><ol class="circ guia">{"".join(_er(e,e["id"]) for e in es)}</ol>'
    _g(f'erros/{_sl(m)}/',f'Código de erro {M}: {_h(", ".join(e["c"][:24] for e in l[:4]))}',f'Erros de {tj} {M}: significado, causas, o que conferir sem abrir e quando chamar a assistência.',f"""<p class="nimp"><a href="../">Todas as marcas</a></p><h1>Código de erro {M}</h1><p>Em outro modelo o código pode ter outro sentido: confira a etiqueta e o manual.</p>{cp}
<p class="dica">Texto próprio do site, sem ligação com a {M}. Significado do código tirado de manual ou página do fabricante. {_DATA} Em caso de diferença, vale o manual que veio com o aparelho.</p>{_abre}""",(),2)
# comprar certo
_ids=[_sl(c['n'].split('(')[0]) for c in _Z['C']]
def _co(c,i):
    return f'<li><details id="{i}"><summary><b>{_h(c["n"])}</b></summary><div class="corpo"><h4>Onde se usa</h4><p>{_h(c["onde"])}</p><h4>O que tem de estar gravado</h4><p>{_h(c["grav"])}</p><h4>Selo do Inmetro</h4><p>{_h(c["selo"])}</p><h4>Tipo certo para cada uso</h4><p>{_h(c["tipo"])}</p><h4>Sinais de produto falso ou fora da norma</h4><p>{_h(c["falso"])}</p><h4>Como testar</h4><ol>{_lh(c["teste"])}</ol><h4>Erro comum na compra</h4><p>{_h(c["erro"])}</p><h4>O que acontece se errar</h4><p>{_h(c["se"])}</p><h4>Procure por</h4><p>{_h(c["busca"])}</p><h4>Desconfie do anúncio que diz</h4><p>{_h(c["foge"])}</p></div></details></li>'
_DD={}
for q,s,c,p in _Z['D']:_DD.setdefault(q,[]).append((s,c,p))
_g('comprar/','Como comprar material elétrico sem errar',f'{len(_Z["C"])} materiais: o que tem de estar gravado, selo do Inmetro, sinais de produto falso e erro comum. Mais {len(_DD)} dúvidas de compra respondidas.',f'''<h1>Comprar certo</h1><p>O que conferir em cada material antes de pagar, e qual escolher em cada caso.</p>
<h2>Confira o material</h2><ol class="circ guia">{"".join(_co(c,i) for c,i in zip(_Z["C"],_ids))}</ol>
<h2 id="qual">Qual comprar?</h2><ol class="circ guia">{"".join(f'<li><details id="q-{_sl(q)[:50]}"><summary><b>{_h(q)}</b></summary><div class="corpo">'+"".join(f'<h4>Quando</h4><p>{_h(s)}</p><h4>Compre ou faça</h4><p><b>{_h(c)}</b></p><h4>Por quê</h4><p>{_h(p)}</p>' for s,c,p in l)+'</div></details></li>' for q,l in _DD.items())}</ol>
<p class="dica">{_DATA} Regra e portaria mudam: na dúvida, confira o certificado do modelo. Serviço no quadro é para profissional qualificado.</p>{_abre}''')
# MEI
_das=[('Só serviços','R$ 92,15','R$ 93,15'),('Só comércio ou indústria','R$ 88,15','R$ 89,15'),('Comércio e serviços','R$ 93,15','R$ 94,15')]
_mq=[m for m in _Z['M'] if not m[0].startswith('DAS ')]
_g('mei/','MEI para eletricista em 2027: limite, DAS e nota','Eletricista pode ser MEI? Limite de faturamento, valor do DAS, nota fiscal, empregado e o que acontece ao passar do limite em 2027.',f'''<h1>MEI para eletricista em 2027</h1>
<h2>Quanto se paga por mês (DAS)</h2>{_tb([['Atividade','Mês de janeiro ou fevereiro','Mês de março a dezembro']]+[list(x) for x in _das])}<p>O DAS de um mês vence no dia 20 do mês seguinte: o de janeiro se paga até 20 de fevereiro. Em janeiro você paga o de dezembro de 2026.</p><p>O valor junta 5% do salário mínimo de INSS, R$ 5,00 de ISS no serviço e R$ 1,00 de ICMS no comércio. De março em diante entra mais R$ 1,00 de CBS e IBS.</p>
<h2>Perguntas</h2><ol class="circ guia">{"".join(f'<li><details id="{_sl(q)[:50]}"><summary><b>{_h(q)}</b></summary><div class="corpo"><p>{_h(r)}</p><p class="dica">{_h(l)}</p></div></details></li>' for q,r,l in _mq)}</ol>
<p><a href="../preco-da-hora/">Calcular o preço da minha hora</a></p>
<p class="dica">{_DATA} Informação geral, não é conselho de contador. Valor e prazo mudam: confirme no Portal do Empreendedor ou com um contador antes de decidir.</p>{_abre}''')
# preço da hora
_hq=[h for h in _Z['H'] if h[0]!='Hora sem serviço']
_g('preco-da-hora/','Calcular preço da hora do eletricista','Some salário, carro, ferramenta, imposto e garantia e descubra quanto cobrar por hora sem trabalhar no prejuízo.',f'''<h1>Preço da sua hora</h1><p>Os números abaixo são exemplo, não preço de mercado. Troque pelos seus.</p>
<form id="fhora" class="form"><h2>Custos do mês (R$)</h2>{"".join(f'<div><label for="h{i}">{_h(a)}</label><input id="h{i}" data-custo inputmode="decimal" value="{_br(v)}"><p class="dica">{_h(c)}</p></div>' for i,(a,c,v,er) in enumerate(_hq))}
<h2>Horas e margem</h2><div><label for="hdia">Dias de trabalho no mês</label><input id="hdia" type="number" min="1" max="31" value="22"></div><div><label for="hh">Horas por dia</label><input id="hh" type="number" min="1" max="16" value="8"></div><div><label for="hven">Horas que você consegue cobrar no mês</label><input id="hven" type="number" min="1" max="496" value="120"><p class="dica">Orçamento, compra e deslocamento comem cerca de 30% do tempo.</p></div><div><label for="hmar">Margem (%)</label><input id="hmar" type="number" min="0" max="90" value="20"></div></form>
<dl class="soma" role="status"><dt>Custo do mês</dt><dd id="r1"></dd><dt>Custo da hora</dt><dd id="r2"></dd><dt class="g">Cobre por hora</dt><dd class="g" id="r3"></dd></dl><p class="msg" id="hmsg" role="status"></p>
<h2>Erros comuns</h2><ul>{_lh([h[3] for h in _hq])}</ul>
<h2>Como usar no orçamento</h2><ol>{_li(['Estime as horas do serviço e multiplique pelo preço da hora.','Some o material e o deslocamento.','Compare com a <a href="../total/">faixa de mão de obra por serviço</a>, no total do orçamento.'])}</ol>
<p class="dica">A margem é sobre o preço: custo dividido por 1 menos a margem. Os valores ficam só no seu aparelho e somem ao fechar a página.</p>''',('guias.js',))
# quem pode fazer
_cq=['Morador','Eletricista com curso','Técnico com registro no CFT','Engenheiro com registro no CREA','Documento que sai']
_g('quem-pode-fazer/','Quem pode fazer cada serviço elétrico','Morador, eletricista, técnico ou engenheiro: quem pode executar, quem pode assinar projeto e laudo, e quando sai ART ou TRT.',f'''<h1>Quem pode fazer cada serviço</h1><p>O eletricista com curso executa. Projeto e laudo são assinados por técnico, com TRT, ou por engenheiro, com ART.</p>
<p class="alerta">O limite de 800 kVA para o técnico está em disputa: o conselho dos técnicos (CFT) permite, e o dos engenheiros (Confea) contesta na Justiça. Em serviço grande, confirme com o conselho e com a distribuidora.</p>
<ol class="circ guia">{"".join(f'<li><details id="{_sl(r[0].split("(")[0])}"><summary><b>{_h(r[0])}</b></summary><div class="corpo">'+"".join(f'<h4>{a}</h4><p>{_h(b)}</p>' for a,b in zip(_cq,r[1:6]))+f'<p class="dica">{_h(r[6])}</p></div></details></li>' for r in _Z["Q"])}</ol>
<h2>O que esta lista considera</h2><ul>{_li(['Morador: casa própria, sem curso. A NR-10 vale para trabalho, não para o morador em casa.','Eletricista: curso reconhecido e NR-10 em dia, sem registro em conselho.','Técnico: eletrotécnica, com registro ativo no CFT.','Engenheiro: eletricista ou modalidade compatível, com registro ativo no CREA.','O documento acompanha quem assina, não quem só executa.','A NR-10 nova começa a valer em junho de 2027.'])}</ul>
<p class="dica">{_DATA} Informação geral, não é parecer jurídico.</p>{_abre}''')
# tabelas
_T=_Z['T'];_MET={'A1':'A1: fio em eletroduto, dentro de parede isolante','A2':'A2: cabo multipolar em eletroduto, dentro de parede isolante','B1':'B1: fio em eletroduto, embutido ou aparente','B2':'B2: cabo multipolar em eletroduto','C':'C: cabo fixado na parede, no teto ou em bandeja sem furo','D':'D: cabo enterrado','E':'E: cabo multipolar ao ar livre','F':'F: cabos unipolares ao ar livre'}
_ARR={'2 cabos unipolares justapostos no mesmo plano':'2 cabos encostados','3 cabos unipolares justapostos no mesmo plano':'3 cabos lado a lado','3 cabos unipolares em trifolio':'3 cabos em trifólio'}
_BI=['1.5','2.5','4','6','10','16','25','35','50','70','95','120']
TABS=[]
def _tab(s,tit,desc,corpo,js=(),h1=''):
    TABS.append((s,h1 or tit,desc));_g(f'tabelas/{s}/',tit,desc,f'<p class="nimp"><a href="../">Todas as tabelas</a></p><h1>{h1 or tit}</h1>{corpo}<div class="acoes nimp"><button type="button" class="botao claro" onclick="print()">Imprimir</button></div>',js,2)
_c=''
for iso,ni in(('PVC 70 C','Cabo comum, isolação de PVC (70 °C)'),('EPR/XLPE 90 C','Cabo EPR ou XLPE (90 °C)')):
    _c+=f'<h2>{ni}</h2>'
    for m,nm in _MET.items():
        col=[(k.split('|'),v) for k,v in _T['cabo'].items() if k.startswith(iso+'|'+m+'|')]
        hd=['Cabo']+[(_ARR[k[2]] if m=='F' else ('2 fios carregados' if k[3]=='2' else '3 fios carregados')) for k,v in col]
        _c+=f'<h3>{nm}</h3>'+_tb([hd]+[[_br(b)+' mm²']+[_br(v[b])+' A' for k,v in col] for b in _BI])
_tab('corrente-do-cabo','Tabela de corrente do cabo por bitola (ampères)','Quantos ampères cada bitola aguenta, de 1,5 a 120 mm², em eletroduto, na parede, enterrado e ao ar livre, com PVC e EPR.',f'<p>Cobre, a 30 °C no ar e 20 °C no solo, um circuito sozinho. Dois fios carregados: fase e neutro, ou duas fases. Três fios: trifásico.</p><p>Mais calor ou mais circuitos juntos baixam o valor: veja <a href="../temperatura-e-agrupamento/">temperatura e agrupamento</a>. O disjuntor nunca passa da corrente do cabo.</p>{_c}<p class="dica">Valores da NBR 5410, conferidos em catálogo de fabricante de cabo. {_DATA}</p>',h1='Quanto cada cabo aguenta')
_FN={'ar, linha nao subterranea':'No ar','solo, linha subterranea':'No solo'}
_tp=lambda iso,a:dict(_T['fator'][f'TEMPERATURA|{a}|{iso}'])
def _ft2(a):
    p,q=_tp('PVC 70 C',a),_tp('EPR/XLPE 90 C',a);return _tb([['Temperatura','PVC','EPR ou XLPE']]+[[t+' °C',_br(p.get(t,'não usar')),_br(q[t])] for t in q])
_AN=[('ref. 1 - em feixe, embutido ou conduto fechado (metodos A a F)','Juntos no mesmo eletroduto ou em feixe'),('ref. 2 - camada unica sobre parede, piso, bandeja nao perfurada ou prateleira (metodo C)','Uma camada na parede, no piso ou em bandeja sem furo'),('ref. 3 - camada unica no teto (metodo C)','Uma camada no teto'),('ref. 4 - camada unica em bandeja perfurada (metodos E e F)','Uma camada em bandeja perfurada'),('ref. 5 - camada unica sobre leito ou suporte (metodos E e F)','Uma camada em leito ou suporte')]
_ag=''.join(f'<h3>{n}</h3>'+_tb([['Circuitos','Fator']]+[[a,_br(b)] for a,b in _T['fator'][f'AGRUPAMENTO|{k}|PVC e EPR/XLPE']]) for k,n in _AN)
def _mat(pre,tit,lab,fc=lambda x:x):
    ks=[k for k in _T['fator'] if k.startswith('AGRUPAMENTO|'+pre)];cs=[a for a,_ in _T['fator'][ks[0]]]
    return f'<h3>{tit}</h3>'+_tb([[lab]+[fc(c) for c in cs]]+[[k.split('|')[1].split('; ')[-1]]+[_br(dict(_T['fator'][k])[c]) for c in cs] for k in ks])
_fx=lambda c:{'nula':'Encostados','nulo':'Encostados','1 diametro de cabo':'1 diâmetro de cabo'}.get(c,(_br(c)+' m'))
_ag+=_mat('mais de uma camada','Mais de uma camada, com vários circuitos em cada','Camadas',lambda c:c+' por camada')+_mat('cabos diretamente enterrados','Cabos direto na terra','Circuitos',_fx)+_mat('cabos multipolares em eletrodutos enterrados','Cabo multipolar em duto enterrado, um por duto','Circuitos',_fx)+_mat('condutores isolados ou cabos unipolares em eletrodutos enterrados','Cabo unipolar em duto enterrado, um por duto','Circuitos',_fx)
_tab('temperatura-e-agrupamento','Fator de temperatura e agrupamento de cabos','Quanto descontar da corrente do cabo por calor e por circuitos juntos no mesmo eletroduto, bandeja ou vala.',f'<p>Multiplique a corrente da <a href="../corrente-do-cabo/">tabela do cabo</a> pelo fator de temperatura e pelo de agrupamento.</p><p>Exemplo: cabo de 6 mm² em eletroduto, 41 A. Com 40 °C (0,87) e 3 circuitos juntos (0,70): 41 × 0,87 × 0,70 = 25 A.</p><h2>Temperatura</h2><h3>No ar</h3>{_ft2("ar, linha nao subterranea")}<h3>No solo</h3>{_ft2("solo, linha subterranea")}<h2>Circuitos juntos</h2>{_ag}<p class="dica">Valores da NBR 5410, conferidos em catálogo de fabricante de cabo. {_DATA}</p>')
_qk=['2|monofasico|eletroduto nao magnetico|0.95','2|monofasico|eletroduto nao magnetico|0.8','3|trifasico|eletroduto nao magnetico|0.95','3|trifasico|eletroduto nao magnetico|0.8','2|monofasico|eletroduto magnetico|0.95','2|monofasico|eletroduto magnetico|0.8']
_qt=lambda ks,hd:_tb([['Cabo']+hd]+[[_br(b)+' mm²']+[_br(_T['queda'][k][b]) for k in ks] for b in _BI])
_tab('queda-de-tensao','Queda de tensão: calculadora e tabela por bitola','Calcule a queda de tensão pela bitola, corrente e distância, e veja a tabela em V/A.km de 1,5 a 120 mm².',f'''<form id="fqueda" class="form"><div><label for="qcirc">Circuito</label><select id="qcirc"><option value="2">Fase e neutro, ou duas fases</option><option value="3">Trifásico</option></select></div><div><label for="qv">Tensão (V)</label><select id="qv"><option>127</option><option selected>220</option><option>380</option></select></div><div><label for="qi">Corrente (A)</label><input id="qi" inputmode="decimal" value="20"></div><div><label for="qd">Distância do quadro ao aparelho (m)</label><input id="qd" inputmode="decimal" value="30"></div><div><label for="qb">Cabo</label><select id="qb">{"".join(f'<option value="{b}"{" selected" if b=="4" else ""}>{_br(b)} mm²</option>' for b in _BI)}</select></div></form><p class="msg" id="qres" role="status"></p>
<h2>Tabela, em V/A.km</h2><p>Queda em volts = valor da tabela × corrente × distância em km. Use 0,95 para chuveiro, luz e tomada, e 0,80 para motor. A calculadora usa 0,95, que dá a maior queda.</p><h3>Eletroduto de PVC</h3>{_qt(_qk[:4],['Monofásico, 0,95','Monofásico, 0,80','Trifásico, 0,95','Trifásico, 0,80'])}<h3>Eletroduto de aço</h3><p>No aço, o catálogo traz o mesmo valor para monofásico e trifásico.</p>{_qt(_qk[4:],['0,95','0,80'])}<p class="dica">Cabo de PVC a 70 °C. Quando dois catálogos deram valores quase iguais, ficou o maior. Limite da NBR 5410 no circuito: 4%. {_DATA}</p>''',('guias.js',),'Queda de tensão')
_DN={'corrugado leve amarelo':'Corrugado amarelo, para parede','corrugado reforcado laranja':'Corrugado laranja, para laje e piso','PVC rigido roscavel':'PVC rígido roscável','metalico galvanizado medio':'Aço galvanizado médio','metalico galvanizado pesado NBR 5624':'Aço galvanizado pesado'}
_du=''
for k,n in _DN.items():
    l=[d for d in _T['duto'] if d[0]==k and not d[1].startswith('Tigre')];assert l
    _du+=f'<h2>{n}</h2>'+_tb([['Medida','1,5 mm²','2,5 mm²','4 mm²','6 mm²','10 mm²']]+[[_h(d[2]).replace('DN','DN ')]+d[4:] for d in l])
_tab('cabos-por-eletroduto','Quantos cabos cabem no eletroduto','Quantidade máxima de fios de 1,5 a 10 mm² em eletroduto corrugado, PVC rígido e aço, de 20 a 60 mm.',f'<p>Número máximo de fios, todos da mesma bitola. Conte fase, neutro, retorno e terra.</p>{_du}<h2>Bitolas misturadas</h2><p>Some a área de cada fio, com a capa. Com 3 fios ou mais, a soma não passa de 40% da área de dentro do tubo. Com 2 fios, 31%. Com 1 fio, 53%.</p>{_tb([["Fio","Diâmetro com a capa","Área"],["1,5 mm²","2,9 mm","6,6 mm²"],["2,5 mm²","3,4 mm","9,1 mm²"],["4 mm²","4,0 mm","12,6 mm²"],["6 mm²","4,5 mm","15,9 mm²"],["10 mm²","5,9 mm","27,3 mm²"]])}<p class="dica">Conta feita com o menor diâmetro interno que a norma aceita e um fio flexível de 750 V de catálogo. Outra marca pode mudar um pouco. Caber no tubo não resolve o calor: circuitos juntos pedem <a href="../temperatura-e-agrupamento/">desconto na corrente</a>. {_DATA}</p>')
_LN={'sala de estar residencial, nivel intermediario':'Sala de estar','quarto/dormitorio residencial, nivel intermediario':'Quarto','banheiro residencial, nivel intermediario':'Banheiro de casa','cozinha profissional restaurante/hotel':'Cozinha de restaurante ou hotel','banheiro/vestiario de trabalho':'Banheiro e vestiário de trabalho','escritorio escrever, teclar, ler, processar dados':'Escritório: ler, escrever e digitar','sala de aula':'Sala de aula','sala de aula noturna/educacao de adultos':'Sala de aula à noite ou de adultos','loja, area de vendas pequena':'Loja pequena','loja, area de vendas grande e caixa':'Loja grande e caixa','oficina, montagem media em metal':'Oficina: montagem média','oficina, montagem fina em metal':'Oficina: montagem fina','corredor/area de circulacao':'Corredor','escada':'Escada'}
_casa=[l for l in _T['luz'] if '15575' in l[2]];_trab=[l for l in _T['luz'] if '15575' not in l[2]]
_lz=lambda ls:_tb([['Lugar','Luz média']]+[[_LN[a],b+' lux'] for a,b,_ in ls])
_tab('iluminacao','Quantos lux precisa cada ambiente','Luz recomendada, em lux, para sala, quarto, banheiro, cozinha de restaurante, escritório, loja, oficina, corredor e escada.',f'<p>Lux é a luz que chega na mesa ou no chão. Meça com o luxímetro, com as lâmpadas acesas há alguns minutos.</p><h2>Em casa</h2><p>Nível intermediário da norma de desempenho de casas.</p>{_lz(_casa)}<h2>No trabalho</h2>{_lz(_trab)}<p class="dica">Casa: NBR 15575-1. Trabalho: NHO 11 da Fundacentro. {_DATA}</p>')
_tab('ar-condicionado','Quantos BTU precisa o ar-condicionado','Calcule os BTU pelo tamanho do cômodo, número de pessoas, aparelhos ligados e sol.','''<form id="far" class="form"><div><label for="am">Tamanho do cômodo (m²)</label><input id="am" inputmode="decimal" value="12"></div><div><label for="ap">Pessoas que ficam no cômodo</label><input id="ap" type="number" min="1" max="200" value="2"></div><div><label for="ae">Aparelhos que ficam ligados (TV, computador)</label><input id="ae" type="number" min="0" max="100" value="1"></div><label class="ver"><input type="checkbox" id="as"> Bate sol no cômodo</label></form><p class="msg" id="ares" role="status"></p>
<h2>Como é a conta</h2>'''+_tb([['O que conta','BTU por hora'],['Cada m², sem sol direto','600'],['Cada m², com sol','800'],['Cada pessoa depois da primeira','600'],['Cada aparelho que fica ligado','600']])+f'<p>As marcas não combinam no sol: a Springer Midea usa 800 por m², a LG soma de 800 a 1.000 no total e a Daikin vai até 900 por m². A calculadora usa 800 por m².</p><p class="dica">Estimativa para cômodo fechado, com teto de altura comum. Cozinha, vidro grande, último andar e loja pedem conta de técnico de refrigeração. {_DATA}</p>',('guias.js',))
_up=lambda t:t[:1].upper()+t[1:]
_cons=[]
for a,w,h,k in _T['consumo']:
    mi=1440 if a.startswith('roteador') else round(float(h)*60);q=float(w)*mi/60*30/1000
    assert a.startswith('roteador') or abs(q-float(k))<=max(.15,.04*q),(a,q,k)
    _cons.append((q,[_h(_up(a)),_br(w)+' W',f'{mi//60} h' if mi%60==0 else f'{mi} min',_br(f'{q:.1f}')+' kWh']))
_cons=[x for _,x in sorted(_cons,key=lambda x:-x[0])]
_tab('consumo','Quanto gasta cada aparelho por mês (kWh)','Consumo mensal de chuveiro, TV, ventilador, computador e mais aparelhos, com calculadora de gasto na conta de luz.',f'''<form id="fcons" class="form"><div><label for="cw">Potência (W)</label><input id="cw" inputmode="decimal" value="5500"></div><div><label for="ch">Horas por dia</label><input id="ch" inputmode="decimal" value="0,5"></div><div><label for="cd">Dias no mês</label><input id="cd" type="number" min="1" max="31" value="30"></div><div><label for="ct">Preço do kWh na sua conta (R$)</label><input id="ct" inputmode="decimal" placeholder="Olhe na conta de luz"></div></form><p class="msg" id="cres" role="status"></p>
<h2>Consumo médio</h2>{_tb([['Aparelho','Potência','Uso por dia','Por mês']]+_cons)}
<h2>Geladeira e freezer</h2><p>Eles ligam e desligam sozinhos, então vale o consumo da etiqueta. Exemplos da tabela do Inmetro:</p>{_tb([["Aparelho","Por mês"],["Geladeira duplex frost free, 447 litros","46,5 kWh"],["Freezer vertical frost free, 276 litros","35,7 kWh"],["Frigobar, 57 litros","17,0 kWh"]])}<p class="dica">Potência e tempo de uso médios, conta de 30 dias, de tabelas de distribuidoras e fabricantes. O seu aparelho pode ser diferente: vale a etiqueta. No ar-condicionado, use também o consumo em kWh da etiqueta. {_DATA}</p>''',('guias.js',))
def _mo(t,vs):
    o=[]
    for cv,d in _T['motor'][t].items():
        r=[_br(cv)+' cv'];ok=True
        for v in vs:
            l=[a for a,_ in d.get(v,[])]
            if len({b for _,b in d.get(v,[])})<2:ok=False;break
            f=lambda x:_br(f'{x:g}');a,b=min(l),max(l);r.append((f(a) if a==b else f'{f(a)} a {f(b)}')+' A')
        if ok:o.append(r)
    return o
_tab('motor','Corrente de motor elétrico por cv','Corrente de motor trifásico de 0,25 a 50 cv em 220 V e 380 V, e de motor monofásico de 0,25 a 2 cv em 220 V.',f'<p>Motor de 4 polos. A faixa vai da menor à maior corrente entre duas marcas. Para regular o relé térmico, use a corrente da placa do seu motor.</p><h2>Trifásico</h2>{_tb([["Potência","220 V","380 V"]]+_mo("trifásico 4 polos",["220","380"]))}<h2>Monofásico</h2>{_tb([["Potência","220 V"]]+_mo("monofásico 4 polos",["220"]))}<p class="dica">Catálogos de WEG, Hercules e Siemens. Na partida, a corrente sobe várias vezes por alguns segundos. {_DATA}</p>')
_g('tabelas/','Tabelas para eletricista','Corrente do cabo, queda de tensão, cabos por eletroduto, BTU, lux, consumo e corrente de motor, com calculadora.','<h1>Tabelas para eletricista</h1><ul class="prontos">'+''.join(f'<li><a href="{s}/"><b>{t}</b><span>{d}</span></a></li>' for s,t,d in TABS)+'</ul>')
print(len(_Z['E']),'códigos,',len(_Z['C']),'materiais,',len(_DD),'perguntas de compra,',len(TABS),'tabelas')
open('guias.js','w').write('/* gerado por ferramentas/paginas_guias.py: busca de código, calculadoras e palavras da caixa */\n(function(G){\nvar ER='+json.dumps([[m,_sl(m),[[e['c'],e['id'],e['s'],e['ti'].split('(')[0].strip()] for e in l]] for m,l in _EM.items()],ensure_ascii=False,separators=(',',':'))+',\nCO='+json.dumps(_ids)+',\nQD='+json.dumps({k[0]:_T['queda'][k] for k in(_qk[0],_qk[2])},separators=(',',':'))+';\n'+open('ferramentas/guias-base.js').read()+"})(typeof window!=='undefined'?window:module.exports);\n")
