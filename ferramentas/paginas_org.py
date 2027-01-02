# Meu negócio, defeitos, aparelhos e busca. Executado dentro do monta.py, depois de paginas_guias.py.
OURL=[];_IX=[]   # _IX: [título, endereço, tipo, palavras]
def _o(d,tit,desc,corpo,js=(),n=1,idx=True,cls='texto'):
    if idx:OURL.append(d)
    pag(d+'index.html',tit+' | '+NOME,desc,f'<div class="meio sec {cls}">{corpo}</div>',js,'../'*n,idx)
_pr=lambda l:'<ul class="prontos dois">'+''.join(f'<li><a href="{a}"><b>{b}</b><span>{c}</span></a></li>' for a,b,c in l)+'</ul>'
_o('negocio/','Meu negócio','Clientes, agenda, documentos, logo e preço da hora do eletricista em um lugar só.','<h1>Meu negócio</h1>'+_pr([('../clientes/','Clientes','Telefone, endereço e histórico de cada cliente.'),('../agenda/','Agenda','Marque visitas e mande para o Google Agenda.'),('../documentos/','Recibo, contrato e relatório','Preencha e baixe em PDF. Não pede conta.'),('../empresa/','Meu logo e meus dados','O que aparece no topo do orçamento em PDF.'),('../preco-da-hora/','Preço da sua hora','Some os custos e veja quanto cobrar.'),('../mei/','MEI para eletricista','Limite, imposto do mês e nota fiscal.')])+'<p class="dica">Clientes, agenda e logo pedem conta, que é grátis. O orçamento e os documentos funcionam sem conta.</p>',cls='')
# defeitos: uma página por sintoma, com perguntas uma de cada vez
_P=json.loads(subprocess.check_output(['node','-e',"const p=require('./problemas.js');console.log(JSON.stringify({P:p.FC_PROB.map(x=>({id:x.id,t:x.t,c:x.c,s:x.s,u:(x.u||[]).map(k=>p.FC_USO[k].slice(0,2)),n:x.n,urg:x.urg,f:(x.f||[]).map(k=>p.FC_PFONTE(k)).filter(Boolean).map(y=>y[0])}))}))"]))['P']
_GD=[('Chuveiro e aquecimento','chud chufrio chuoutro'),('Disjuntor, DR e quadro','dr dj rearma zumbe etiqueta fiofino fusivel dps'),('Choque, calor e cheiro de queimado','choque quente tomqueima plugue cabof agua'),('Tomada e fio','tomfalha semterra inverte fantasma errada apdes'),('Luz','neutro led lampqueima ledfonte soquete fluor autoluz paralelo'),('Falta de energia e conta','semluz ruaenergia queda conta'),('Motor, bomba e comando','motor giro termico boia contator comuta soldadj'),('Ar e ventilador','ardj arparado ventfraco')]
_pid={p['id']:p for p in _P};_ds={p['id']:_sl(p['t'])[:70].strip('-') for p in _P};_gd=[]
for g,l in _GD:
    ids=[k for k in l.replace('chud ','chudj ').split()];assert all(k in _pid for k in ids),ids;_gd.append((g,ids))
_falta=[p['id'] for p in _P if p.get('c') and not any(p['id'] in i for _,i in _gd)];assert not _falta,_falta
_tec=[p['id'] for p in _P if not p.get('c')]
for p in _P:
    for k_ in('c','s','n','urg'):p.setdefault(k_,None)
    s=_ds[p['id']];T=_h(p['t']);c=p['c']
    u='<h2>O que usar</h2><ul>'+''.join(f'<li><b>{_h(a)}</b>: {_h(b)}</li>' for a,b in p['u'])+'</ul>' if p['u'] else ''
    fim=f'<h2>Nunca faça</h2><ul>{_lh(p["n"] or [])}</ul><p class="dica">'+(f'Fontes usadas: {_h("; ".join(p["f"]))}. O que não está nelas é técnica geral.' if p['f'] else 'Técnica geral de diagnóstico.')+'</p><div class="acoes nimp"><button type="button" class="botao claro" onclick="print()">Imprimir</button></div>'
    top=f'<p class="nimp"><a href="../">Todos os defeitos</a></p><h1>{T}</h1>'+(f'<p class="alerta">{_h(p["urg"])}</p>' if p['urg'] else '')
    if c:
        _o(f'defeito/{s}/',p['t'],f'{_h(p["t"])}: {len(c)} causas, da mais comum para a menos comum, como testar e o que fazer.',top+f'''<p>Desligue o disjuntor, trave e confirme com o multímetro que não há tensão. Só meça com energia se você é profissional.</p>
<div id="guiado" class="guiado nimp" hidden><p class="passo-n" id="gn"></p><h2 id="gt" tabindex="-1"></h2><p id="gs"></p><p id="gf" role="status"></p><div class="acoes" id="gb"></div></div>
<h2>Todas as causas</h2><ol class="causas">{"".join(f'<li><h3>{_h(a)}</h3><p><b>Como saber:</b> <span>{_h(b)}</span></p><p><b>O que fazer:</b> <span>{_h(d)}</span></p></li>' for a,b,d in c)}</ol>{u}{fim}''',('guiado.js',),2)
    else:_o(f'defeito/{s}/',p['t'],f'{_h(p["t"])}: passo a passo, o que usar e o que nunca fazer.',top+f'<p>Desligue o disjuntor, trave e confirme que não há tensão.</p><h2>Passo a passo</h2><ol>{_lh(p["s"] or [])}</ol>{u}{fim}',(),2)
    _IX.append([p['t'],f'defeito/{s}/','Defeito' if c else 'Como fazer',' '.join(a for a,_,_ in c) if c else ''])
_ld=lambda ids:'<ul class="lk">'+''.join(f'<li><a href="{_ds[k]}/">{_h(_pid[k]["t"])}</a></li>' for k in ids)+'</ul>'
_o('defeito/','Defeito elétrico: causa, teste e conserto','Disjuntor desarmando, chuveiro que não esquenta, choque, luz piscando e mais: descubra a causa por perguntas curtas.','<h1>Defeito</h1><form id="fler"><label for="texto">O que está acontecendo?</label><textarea id="texto" rows="3" maxlength="1500" required placeholder="O disjuntor do chuveiro desarma depois de alguns minutos"></textarea><div class="acoes"><button class="botao" id="ler">Resolver</button><button type="button" class="botao claro" id="voz" hidden>Falar</button></div><p class="msg" id="mler" role="status"></p></form><p>Ou escolha o sintoma e responda uma pergunta de cada vez.</p><p>É o aparelho ou a ferramenta que quebrou? Veja o <a href="../conserto/">conserto passo a passo</a>.</p>'+''.join(f'<h2>{g}</h2>{_ld(i)}' for g,i in _gd)+f'<h2>Como fazer</h2>{_ld(_tec)}<p><a href="../erros/">O aparelho mostra um código de erro</a></p>',APP)
# aparelhos prontos
_AP=json.load(open('ferramentas/aparelhos.json'))['ap'];_as=[_sl(a[0]) for a in _AP]
_calc=json.loads(subprocess.check_output(['node','-e','''const {FC}=require('./calculo.js');const A=JSON.parse(require('fs').readFileSync('ferramentas/aparelhos.json')).ap;
console.log(JSON.stringify(A.map(a=>a[3].map(p=>['127','220'].map(v=>{const c=FC.novo(a[1]==='tom'?'out':a[1]);c.w=p[1];c.v=v==='220'?'220':'fn';c.dist=10;const r=FC.circuito(c,{rede:'127',fases:2});return{i:r.I,dj:r.dj,b:r.bit,g:r.grave.length}})))))''']))
_cor=[d for d in _T['duto'] if d[0]=='corrugado leve amarelo']
def _dut(b):
    k={1.5:0,2.5:1,4:2,6:3,10:4}.get(b)
    for d in _cor:
        if k is not None and int(d[4+k])>=3:return d[2].split(' mm')[0]+' mm'
    return 'maior que 32 mm'
def _pon(t,i,w):return 'ligação direta, com conector' if t in('chu','tor','cook','carro','bomba') or i>20 else 'tomada de 20 A' if i>10 else 'tomada de 10 A'
_DUJ=json.dumps({f'{b:g}':_dut(b) for b in(1.5,2.5,4,6,10)})
for a,s,cs in zip(_AP,_as,_calc):
    n,t,v,pw,so,nota,erro,kw=a;N=_h(n);ln=[]
    for (lb,w),par in zip(pw,cs):
        for vv,r in zip(('127','220'),par):
            if so and vv=='127' and not(t=='chu' and w<=5500):continue
            if t in('cook','carro') and vv=='127' and w>3700:continue
            if r['g'] or r['i']>50:continue
            ln.append([_h(lb),vv+' V',_br(f"{r['i']:.1f}")+' A',f"{r['dj']} A",_br(f"{r['b']:g}")+' mm²',_pon(t,r['i'],w)])
    dr='Sim, de 30 mA' if t in('chu','tor','cook','carro','maq','forno','bomba','out','solda','tom') and 'eladeira' not in n else 'Siga o projeto: obrigatório em área molhada' if t=='ar' else 'Obrigatório em área molhada'
    _o(f'aparelhos/{s}/',f'Qual fio e disjuntor para {n[0].lower()+n[1:] if not n.startswith("Ar-") else n[0].lower()+n[1:]}',f'{N}: cabo, disjuntor, DR, tomada e eletroduto, em 127 V e 220 V, com conta pela distância.',f'''<p class="nimp"><a href="../">Todos os aparelhos</a></p><h1>{N}: qual fio e disjuntor</h1>
{_tb([['Potência','Tensão','Corrente','Disjuntor','Cabo','Ligação']]+ln)}<p class="dica">Para até 10 metros do quadro, cabo de cobre em eletroduto, sem outro circuito junto.</p>
<h2>Calcule para a sua distância</h2><form id="fap" class="form" data-t="{t}" data-n="{N}" data-so="{so}"><div><label for="apw">Potência</label><select id="apw">{"".join(f'<option value="{w}">{_h(l)}</option>' for l,w in pw)}<option value="">Outra: vou digitar</option></select></div><div id="apo" hidden><label for="apx">Potência da etiqueta (W)</label><input id="apx" inputmode="decimal"></div><div><label for="apv">Tensão do aparelho</label><select id="apv"><option value="220"{" selected" if v=="220" else ""}>220 V</option><option value="127"{" selected" if v!="220" else ""}>127 V</option></select></div><div><label for="apd">Metros até o quadro</label><input id="apd" type="number" inputmode="decimal" min="1" max="300" value="10"></div></form>
<div id="apr" role="status"></div><script type="application/json" id="dutos">{_DUJ}</script><div class="acoes nimp"><a class="botao" id="app" href="../../projeto/">Pôr no meu projeto</a></div>
<h2>O que mais precisa</h2><ul><li><b>DR:</b> {dr}.</li><li><b>Fio terra:</b> sempre, da mesma bitola da fase até 16 mm².</li><li>{_h(nota)}</li></ul>
<h2>Erro mais comum</h2><p>{_h(erro)}</p><p class="dica">Potências típicas: vale a etiqueta do seu aparelho. Se o manual pedir cabo ou disjuntor diferente, siga o manual. Conta pela NBR 5410.</p>''',('montagem.js','distribuidoras.js','calculo.js','aparelho.js'),2)
    _IX.append([f'{n}: qual fio e disjuntor',f'aparelhos/{s}/','Aparelho',kw])
_o('aparelhos/','Qual fio e disjuntor usar em cada aparelho',f'{len(_AP)} aparelhos com cabo, disjuntor, DR e tomada prontos: chuveiro, ar-condicionado, cooktop, forno, bomba, carregador de carro e mais.','<h1>Qual fio para cada aparelho</h1><p>Escolha o aparelho. A resposta já vem pronta, e você ajusta pela distância.</p><ul class="lk duas">'+''.join(f'<li><a href="{s}/">{_h(a[0])}</a></li>' for a,s in zip(_AP,_as))+'</ul><p>Não achou? Escreva a potência na <a href="../">página inicial</a>.</p>')
exec(open('ferramentas/paginas_contas.py').read());exec(open('ferramentas/paginas_conserto.py').read())
# índice da busca
_X=json.loads(subprocess.check_output(['node','-e','''const S=require('./simulador.js').FC_SIM,E=require('./equipamentos.js').FC_FICHAS,M=require('./manual.js').FC_MAN,P=require('./epi.js').FC_EPI;console.log(JSON.stringify({S:Object.entries(S.C).map(([k,v])=>[v.t,k]),E:E.map(f=>f.t),M:M.D.map(d=>[d[0]+' '+d[2],d[6],d[1],d[5]]),P:P.E.map(e=>[e.n,e.i]),T:M.T.map(t=>[t.t,t.i])}))''']))
for g,l in NAV:
    for a,b in l:
        if a and a!='busca/':_IX.append([b,a,'Página',''])
_IX+=[[t,f'tabelas/{s}/','Tabela',d] for s,t,d in TABS]+[[t,a,'Página',d] for a,t,d in FERR]
_IX+=[[f'{m} {e["c"]}: {e["s"]}',f'erros/{_sl(m)}/#{e["id"]}','Código de erro','erro código '+e['ti']] for m,l in _EM.items() for e in l]
_IX+=[['Comprar: '+c['n'],'comprar/#'+i,'Comprar certo','falso original selo'] for c,i in zip(_Z['C'],_ids)]
_IX+=[[q,'comprar/#q-'+_sl(q)[:50],'Comprar certo',''] for q in _DD]+[[q,'mei/#'+_sl(q)[:50],'MEI','mei'] for q,_,_ in _mq]+[[r[0],'quem-pode-fazer/#'+_sl(r[0].split('(')[0]),'Quem pode fazer','art trt'] for r in _Z['Q']]
_IX+=[[t,'simulador/#'+k,'Simulador','simular circuito'] for t,k in _X['S']]+[[t,f'epi/{i}/','EPI','epi proteção'] for t,i in _X['P']]+[[t,'resposta/#q='+t,'Como ligar','instalar montar ligar'] for t in _X['E']]
_IX+=[[n,'simbolos/','Símbolo','símbolo planta '+d] for _,l in SIMB for n,_,d in l]
_IX+=[[t,'manual-ferramentas/#'+i,'Manutenção','ferramenta manutenção'] for t,i in _X['T']]+[['Manual '+n,f'manual-ferramentas/{s}/','Manual',t] for n,s,t,g in _X['M']]
_IX+=[[b,f'montagens/{a}/','Montagem',c] for a,b,c in MONT]+_IXG
_abs=lambda u:u.split('#')[0]
for x in _IX:assert os.path.exists(_abs(x[1])+'index.html') or _abs(x[1]) in('simulador/','simbolos/','manual-ferramentas/','resposta/'),x
json.dump(_IX,open('busca.json','w'),ensure_ascii=False,separators=(',',':'))
_o('busca/','Buscar no site','Ache defeito, aparelho, código de erro, tabela, manual e circuito.','''<h1>Buscar no site</h1><form id="fbus" role="search"><label for="bq">O que você procura?</label><input id="bq" type="search" autocomplete="off" placeholder="chuveiro, E6, tabela de cabo, manual Bosch"></form><p class="msg" id="bm" role="status"></p><ul id="bl" class="achados"></ul><p id="bp" hidden><button type="button" class="botao claro" id="bper">Perguntar isso na caixa do site</button></p>
<div id="meus" hidden></div><div id="btudo">'''+''.join(f'<h2>{g}</h2><ul class="lk duas">'+''.join(f'<li><a href="../{a}">{b}</a></li>' for a,b in l if a!='busca/')+'</ul>' for g,l in NAV)+'</div>',('busca.js',),idx=False)
print(len(_P),'defeitos,',len(_AP),'aparelhos,',len(_IX),'itens na busca')
