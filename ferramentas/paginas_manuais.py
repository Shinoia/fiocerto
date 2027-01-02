# páginas de modelo a partir de ferramentas/manuais.json (dados conferidos, texto nosso)
_slug={(d[0],d[2]):d[6] for d in _M['D']};_ob=set();_ri=0;_IDX=set()
_SG={'furadeira':'DWD502','martelete':'GBH 6-42','esmerilhadeira':'GA4530','gerador':'','motor':'TE25S'}
_COMB=['Só ao ar livre: a fumaça tem monóxido de carbono, que mata sem cheiro.','Confira óleo, combustível e filtro de ar com o motor frio.','Use óculos, protetor de ouvido, luva e calçado fechado.']
_ELET=['Confira se a tensão da tomada é a mesma da etiqueta da máquina.','Olhe cabo, plugue e carcaça. Com trinca ou fio à mostra, não use.','Use óculos e protetor de ouvido. Tire anel, corrente e roupa solta.']
_BAT=['Use só a bateria e o carregador indicados para o modelo.','Bateria inchada, trincada ou molhada: não use.','Use óculos e protetor de ouvido. Tire anel, corrente e roupa solta.']
_ESP={
'cultivo':dict(t='Motocultivador',g='',u=['Tire pedra, raiz, arame e linha de irrigação do terreno antes.','Comece raso e aprofunde em mais de uma passada.','Segure firme com as duas mãos: em terra dura ele puxa para a frente.','Em barranco, trabalhe de lado e com apoio firme nos pés.'],m=['Desligue o motor e espere as facas pararem antes de mexer. No modelo a gasolina, solte também o cabo da vela.','Confira o óleo do motor e o da caixa de transmissão antes de usar.','Tire mato e arame enrolados no eixo das facas.','Limpe o filtro de ar: terra seca entope rápido.','Reaperte os parafusos das facas e troque a faca torta ou gasta.'],n=['Pôr a mão ou o pé perto das facas com o motor ligado.','Usar em lugar fechado: a fumaça mata sem cheiro.','Abastecer com o motor quente.']),
'poco':dict(t='Compressor para poço',g='',u=['Veja o óleo entre o mínimo e o máximo antes de ligar, se o modelo usa óleo.','Use circuito próprio. Cabo fino faz o motor roncar e não partir.','O ar vai direto para o poço: instale a boia ou o comando que o manual pede.','Deixe o compressor em lugar seco, com ar limpo em volta.'],m=['Desligue no disjuntor antes de qualquer manutenção.','Confira o nível do óleo e se há ruído diferente.','Abra e veja o filtro de ar com frequência. Sujo, limpe ou troque.','Confira a correia, se houver, e o aperto das conexões de ar.'],n=['Deixar correia e polia sem a proteção.','Fechar a saída de ar com o compressor ligado.','Mexer na instalação elétrica sem desligar o disjuntor.']),
'plasma':dict(t='Corte a plasma',g='',u=['Confira tensão, disjuntor e cabo pela etiqueta. A máquina pede circuito próprio.','Ligue o terra da máquina e prenda o grampo na peça, em metal limpo.','Use ar comprimido seco e sem óleo, na pressão do manual.','Escolha os consumíveis da tocha pela corrente de corte.','Respeite o ciclo de trabalho: 60% é cortar 6 minutos e descansar 4.'],m=['Desligue da rede e feche o ar antes de abrir a tocha.','Veja bico e eletrodo da tocha todo dia. Gastos, troque os dois.','Tire a água do filtro de ar.','Olhe a tocha e o cabo: com rachadura ou fio à mostra, não use.'],n=['Cortar sem máscara, luva e manga comprida.','Cortar tanque ou tambor que teve combustível.','Encostar no bico com a máquina ligada.','Cortar no molhado.'])}
def _espec(e):
    t=e['ti'].lower()
    if 'cultivador' in t:return 'cultivo'
    if e['g']=='compressor' and re.search('artesian|poço',t) and not any(re.match('Vaso|Reservat',x[0]) and re.search(r'[1-9]',x[1]) for x in e['d']):return 'poco'
    if e['g']=='solda' and 'plasma' in t:return 'plasma'
for e in _L:
    ma,ti,mo,an,gi=e['ma'],e['ti'],e['mo'],e['an'],e['g'];g=_TT[gi];nm=f'{ma} {mo}';sl=_slug[(ma,mo)];esp=_espec(e)
    if esp:g={**g,**_ESP[esp]}
    assert sl not in _ob,sl
    _ob.add(sl);H=lambda t:html.escape(t,quote=False)
    fora=_SG.get(gi) or '\0'
    so_a=gi=='amperimetro' and mo in('ET-3120','ET-3122')
    man=[re.sub(r' ?No GBH 6-42 V,.*','',x) for x in g['m'] if gi=='martelete' or fora not in x]
    if gi=='motosserra' and not e['comb']:man=[x for x in man if 'motor a' not in x.lower() and 'vela' not in x]
    if not e['comb']:man=[x for x in man if not x.startswith('Modelo a gasolina')]
    if e['c']==3 or e['comb']:man=[x for x in man if 'carv' not in x.lower()]
    if gi in('soprador-folhas','parafusadeira') or e['c']==3:man=[x for x in man if 'brushless' not in x]
    if gi=='compressor' and e['bat']:man=[x for x in man if 'óleo' not in x]
    us=[x.replace(' A GA4530 gira a 11.000 por minuto.',' Veja a rotação na etiqueta.') for x in g['u']]
    if gi in('nivel-laser',):ant=['Confira as pilhas ou a bateria.','Avise quem está perto: o laser não pode atingir os olhos.','Se o aparelho caiu, teste a precisão antes de usar.']
    elif _TT[gi]['g']=='Instrumentos de medida':ant=['Confira a categoria CAT e a tensão máxima escritas no aparelho.','Olhe cabos e pontas. Com rachadura ou metal à mostra, não use.','Teste em um ponto conhecido antes e depois de medir.'] if gi not in('trena-laser','termovisor','medidores','fonte-bancada') else ['Confira pilha, bateria ou tensão da tomada.','Olhe a caixa e os cabos. Com trinca, não use.','Leia o limite de medida antes de começar.']
    elif e.get('pn'):ant=['Use ar seco e na pressão escrita na ferramenta.','Confira engates e mangueira. Mangueira solta chicoteia.','Use óculos e protetor de ouvido.']
    elif gi in('lavadora','lavadora-piso','limpador-vapor','robo-aspirador','aspirador'):ant=(['Use só a bateria e o carregador indicados para o modelo.'] if e['bat'] else ['Confira se a tensão da tomada é a mesma da etiqueta do aparelho.'])+['Olhe cabo, plugue, mangueira e carcaça. Com trinca ou fio à mostra, não use.','Mão molhada não toca em plugue nem em tomada.'] if not e['comb'] else _COMB
    elif esp=='plasma':ant=['Confira se a tensão e as fases da rede são as da etiqueta da máquina.','Olhe cabos, tocha e mangueira de ar. Com trinca, não use.','Use máscara de solda, luva, avental e protetor de ouvido.']
    else:ant=_COMB if e['comb'] else _BAT if e['bat'] else _ELET
    if so_a:ant=['Este alicate mede só corrente alternada, pela garra. Não mede tensão.','Confira a categoria CAT e a tensão máxima escritas no aparelho.','Olhe a garra e a caixa. Com trinca, não use.']
    seco=gi=='aspirador' and not re.search('líquid|água',json.dumps(e,ensure_ascii=False),re.I)
    if seco:us=['Só para pó e sujeira seca: o manual não indica uso com água.']+[x for x in us if 'água' not in x];man=[x for x in man if 'água' not in x]
    nun=[x for x in g['n'] if not(seco and 'água' in x) and not(e['comb'] and ('elétrico' in x or 'cabo emendado' in x))]
    if e['comb']:us=[x.replace('Trabalhe com o cabo sempre atrás de você, longe da lâmina.','Mantenha crianças e animais longe.') for x in us];man=[x.replace('Desligue da tomada, tire a bateria ou solte o cabo da vela','Desligue o motor e solte o cabo da vela') for x in man]
    dad=[('Marca',ma),('Modelo',mo),('Tipo',ti)]+([('Ano do manual consultado',an)] if an else [])+[tuple(x) for x in e['d']]
    car={0:'',1:f'<h2>Troca de carvão</h2><p>Neste modelo, o manual do fabricante ensina o dono a trocar.</p><figure style="margin:0 0 12px">{CARV}</figure><ol>{_li(PASSOC)}</ol>',2:'<h2>Troca de carvão</h2><p>Se o motor deste modelo usa carvão, a troca é na assistência técnica. Faísca forte, perda de força ou motor que falha são os sinais. <a href="../#carvao">Entenda o carvão</a></p>',3:'<h2>Troca de carvão</h2><p>Este modelo tem motor sem escova. Não há carvão para trocar.</p>'}[e['c']]
    con='<h2>Óleo, filtro e vela deste modelo</h2><table><tbody>'+''.join(f'<tr><th scope="row">{H(a)}</th><td>{H(b)}</td></tr>' for a,b in e['co'])+'</tbody></table>' if e['co'] else ''
    mm='<h3>Deste modelo</h3><ul>'+_li(map(H,e['m']))+f'</ul><h3>Guia geral: {g["t"].lower()}</h3>' if e['m'] else ''
    N=html.escape(nm);bom=len(e['d'])+len(e['m'])+len(e['co'])>=4;_ri+=bom;bom and _IDX.add(sl)
    pag(f'manual-ferramentas/{sl}/index.html',f'Manual {N}: uso e manutenção | '+NOME,f'{html.escape(ti)} {N}: dados, como usar, manutenção e cuidados, em português simples.',f"""<article class="meio sec texto man"><p class="nimp"><a href="../">Todas as ferramentas</a> · <a href="../marca-{_sl(ma)}/">{H(ma)}</a></p><h1>Manual {H(nm)}</h1><p>{H(ti)}. Manual escrito pelo {NOME}</p>
<h2>Dados</h2>{'<p>O manual consultado é de versão vendida fora do Brasil. Tensão e números podem mudar: vale a etiqueta da sua máquina.</p>' if e['eu'] else ''}<table><tbody>{''.join(f'<tr><th scope="row">{H(a)}</th><td>{H(b)}</td></tr>' for a,b in dad)}</tbody></table>
<h2>Antes de ligar</h2><ul>{_li(ant)}</ul>
<h2>Como usar</h2><ul>{_li(us)}</ul><h2>Manutenção</h2>{mm}<ul>{_li(man)}</ul>{con}{car}<h2>Nunca faça</h2><ul>{_li(nun)}</ul>
<div class="acoes nimp"><button type="button" class="botao" onclick="print()">Imprimir ou salvar em PDF</button></div>
<p class="dica">Texto próprio do site, sem ligação com a {H(ma)}. Os dados do modelo vieram do manual do fabricante{' de '+an if an else ''}, lido em janeiro de 2027. O restante é guia do tipo de ferramenta. Em caso de diferença, vale o que está na etiqueta e no manual que veio com ela.</p></article>""",(),'../../',bom)
for x in _MAR:
    it={}
    for d in _M['D']:
        if d[0]==x:it.setdefault(_TT[d[5]]['t'],[]).append(d)
    n=sum(map(len,it.values()))
    pag(f'manual-ferramentas/marca-{_sl(x)}/index.html',f'Manuais de ferramentas {html.escape(x)} | '+NOME,f'{n} {"manual" if n==1 else "manuais"} de ferramentas {html.escape(x)}: dados, uso e manutenção de cada modelo.',f'<div class="meio sec texto"><p><a href="../">Todas as ferramentas</a></p><h1>Ferramentas {html.escape(x)}</h1><p>{n} {"modelo" if n==1 else "modelos"} com manual no site.</p>'+''.join(f'<h2>{t}</h2><ul>'+''.join(f'<li><a href="../{d[6]}/">{html.escape(d[2])}</a>, {html.escape(d[1][:1].lower()+d[1][1:])}</li>' for d in sorted(l,key=lambda d:d[2]))+'</ul>' for t,l in sorted(it.items()))+'</div>',(),'../../',n>1)
print(len(_L),'manuais da lista,',_ri,'no Google,',len(_MAR),'marcas')
