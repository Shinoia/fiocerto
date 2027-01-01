# páginas de modelo a partir de ferramentas/manuais.json (dados conferidos, texto nosso)
_slug={(d[0],d[2]):d[6] for d in _M['D']};_ob=set();_ri=0;_IDX=set()
_SG={'furadeira':'DWD502','martelete':'GBH 6-42','esmerilhadeira':'GA4530','gerador':'','motor':'TE25S'}
_COMB=['Só ao ar livre: a fumaça tem monóxido de carbono, que mata sem cheiro.','Confira óleo, combustível e filtro de ar com o motor frio.','Use óculos, protetor de ouvido, luva e calçado fechado.']
_ELET=['Confira a tensão na etiqueta: 127 V ou 220 V.','Olhe cabo, plugue e carcaça. Com trinca ou fio à mostra, não use.','Use óculos e protetor de ouvido. Tire anel, corrente e roupa solta.']
_BAT=['Use só a bateria e o carregador indicados para o modelo.','Bateria inchada, trincada ou molhada: não use.','Use óculos e protetor de ouvido. Tire anel, corrente e roupa solta.']
for e in _L:
    ma,ti,mo,an,gi=e['ma'],e['ti'],e['mo'],e['an'],e['g'];g=_TT[gi];nm=f'{ma} {mo}';sl=_slug[(ma,mo)]
    assert sl not in _ob,sl
    _ob.add(sl);H=lambda t:html.escape(t,quote=False)
    fora=_SG.get(gi) or '\0'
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
    elif gi in('lavadora','lavadora-piso','limpador-vapor','robo-aspirador','aspirador'):ant=(['Use só a bateria e o carregador indicados para o modelo.'] if e['bat'] else ['Confira a tensão na etiqueta: 127 V ou 220 V.'])+['Olhe cabo, plugue, mangueira e carcaça. Com trinca ou fio à mostra, não use.','Mão molhada não toca em plugue nem em tomada.'] if not e['comb'] else _COMB
    else:ant=_COMB if e['comb'] else _BAT if e['bat'] else _ELET
    dad=[('Marca',ma),('Modelo',mo),('Tipo',ti)]+([('Ano do manual consultado',an)] if an else [])+[tuple(x) for x in e['d']]
    car={0:'',1:f'<h2>Troca de carvão</h2><p>Neste modelo, o manual do fabricante ensina o dono a trocar.</p><figure style="margin:0 0 12px">{CARV}</figure><ol>{_li(PASSOC)}</ol>',2:'<h2>Troca de carvão</h2><p>Se o motor deste modelo usa carvão, a troca é na assistência técnica. Faísca forte, perda de força ou motor que falha são os sinais. <a href="../#carvao">Entenda o carvão</a></p>',3:'<h2>Troca de carvão</h2><p>Este modelo tem motor sem escova. Não há carvão para trocar.</p>'}[e['c']]
    con='<h2>Óleo, filtro e vela deste modelo</h2><table><tbody>'+''.join(f'<tr><th scope="row">{H(a)}</th><td>{H(b)}</td></tr>' for a,b in e['co'])+'</tbody></table>' if e['co'] else ''
    mm='<h3>Deste modelo</h3><ul>'+_li(map(H,e['m']))+f'</ul><h3>Guia geral: {g["t"].lower()}</h3>' if e['m'] else ''
    N=html.escape(nm);bom=len(e['d'])+len(e['m'])+len(e['co'])>=4;_ri+=bom;bom and _IDX.add(sl)
    pag(f'manual-ferramentas/{sl}/index.html',f'Manual {N}: uso e manutenção | '+NOME,f'{html.escape(ti)} {N}: dados, como usar, manutenção e cuidados, em português simples.',f"""<article class="meio sec texto man"><p class="nimp"><a href="../">Todas as ferramentas</a> · <a href="../marca-{_sl(ma)}/">{H(ma)}</a></p><h1>Manual {H(nm)}</h1><p>{H(ti)}. Manual escrito pelo {NOME}</p>
<h2>Dados</h2>{'<p>O manual consultado é de versão vendida fora do Brasil. Tensão e números podem mudar: vale a etiqueta da sua máquina.</p>' if e['eu'] else ''}<table><tbody>{''.join(f'<tr><th scope="row">{H(a)}</th><td>{H(b)}</td></tr>' for a,b in dad)}</tbody></table>
<h2>Antes de ligar</h2><ul>{_li(ant)}</ul>
<h2>Como usar</h2><ul>{_li(us)}</ul><h2>Manutenção</h2>{mm}<ul>{_li(man)}</ul>{con}{car}<h2>Nunca faça</h2><ul>{_li(g['n'])}</ul>
<div class="acoes nimp"><button type="button" class="botao" onclick="print()">Imprimir ou salvar em PDF</button></div>
<p class="dica">Texto próprio do site, sem ligação com a {H(ma)}. Os dados do modelo vieram do manual do fabricante{' de '+an if an else ''}, lido em janeiro de 2027. O restante é guia do tipo de ferramenta. Em caso de diferença, vale o que está na etiqueta e no manual que veio com ela.</p></article>""",(),'../../',bom)
for x in _MAR:
    it={}
    for d in _M['D']:
        if d[0]==x:it.setdefault(_TT[d[5]]['t'],[]).append(d)
    n=sum(map(len,it.values()))
    pag(f'manual-ferramentas/marca-{_sl(x)}/index.html',f'Manuais de ferramentas {html.escape(x)} | '+NOME,f'{n} {"manual" if n==1 else "manuais"} de ferramentas {html.escape(x)}: dados, uso e manutenção de cada modelo.',f'<div class="meio sec texto"><p><a href="../">Todas as ferramentas</a></p><h1>Ferramentas {html.escape(x)}</h1><p>{n} {"modelo" if n==1 else "modelos"} com manual no site.</p>'+''.join(f'<h2>{t}</h2><ul>'+''.join(f'<li><a href="../{d[6]}/">{html.escape(d[2])}</a>, {html.escape(d[1][:1].lower()+d[1][1:])}</li>' for d in sorted(l,key=lambda d:d[2]))+'</ul>' for t,l in sorted(it.items()))+'</div>',(),'../../',n>1)
print(len(_L),'manuais da lista,',_ri,'no Google,',len(_MAR),'marcas')
