# EPI e curso. Executado dentro do monta.py, usa pag(), _li() e NOME.
_E=json.loads(subprocess.check_output(['node','-e',"const m=require('./epi.js').FC_EPI,c=require('./curso.js').FC_CURSO;console.log(JSON.stringify({F:m.F,E:m.E,S:m.S,A:c.A}))"]))
_P={e['i']:e for e in _E['E']}
def _sv(e,t=''):return f'<svg class="dep" viewBox="0 0 120 120" {"role=img aria-label="+chr(34)+t+chr(34) if t else "aria-hidden=true"}>{e["d"]}</svg>'
def _tb(l):return '<div class="rola" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>'+''.join(f'<th scope="col">{x}</th>' for x in l[0])+'</tr></thead><tbody>'+''.join('<tr><th scope="row">'+r[0]+'</th>'+''.join(f'<td>{x}</td>' for x in r[1:])+'</tr>' for r in l[1:])+'</tbody></table></div>'
def _ft(l):return 'Consultado em 01/01/2027: '+'; '.join(_E['F'][k] for k in l)+'. O que não está nessas fontes é técnica geral. O manual do seu produto vale mais.'
AV='<p class="dica">Texto de estudo. Ainda não foi revisado por profissional de segurança do trabalho e não substitui o treinamento da empresa.</p>'
def _gr(l):return '<ul class="simb epis">'+''.join(f'<li>{_sv(e)}<div><h3><a href="{e["i"]}/">{e["n"]}</a></h3><p>{e["a"]}</p></div></li>' for e in l)+'</ul>'
pag('epi/index.html','EPI para eletricista: qual usar e como cuidar | '+NOME,'Capacete, luva isolante, calçado, roupa contra arco, cinturão e mais: para que serve, como escolher, testar, vestir, guardar e quando trocar.',f'''<div class="meio sec"><h1>EPI para eletricista</h1><p>Escolha o equipamento, ou veja a lista pronta do serviço que você vai fazer. Antes de qualquer EPI: desligue, bloqueie e teste.</p>
<div class="acoes"><a class="botao" href="servicos/">Lista por serviço</a><a class="botao claro" href="../curso-epi/">Curso grátis de EPI</a></div>
<h2>Proteção individual</h2>{_gr([e for e in _E['E'] if e['g1']])}
<h2>Proteção coletiva e teste</h2><p>Não são EPI, mas vêm antes dele.</p>{_gr([e for e in _E['E'] if not e['g1']])}
<h2 id="ca">Como conferir o CA</h2><div class="texto"><p>CA é o Certificado de Aprovação do Ministério do Trabalho. Sem ele, o equipamento não pode ser vendido nem usado como EPI.</p><ol>{_li(['Ache o número gravado no produto, junto do fabricante e do lote.','Consulte no endereço oficial: caepi.mte.gov.br.','Confira se está válido e se o produto e o fabricante são os mesmos.','Leia contra que risco ele foi aprovado. CA para corte não vale para choque.'])}</ol>
<p>Na compra, o CA tem de estar válido. Depois, vale o prazo de validade dado pelo fabricante e o estado do equipamento.</p></div>
<h2>Até onde cada proteção vai</h2>{_tb([['Equipamento','Protege de choque','Protege de arco'],['Luva isolante com a de cobertura','Sim, até a tensão da classe','Não conte com ela sozinha'],['Calçado isolante','Sim, até 500 V e só no seco','Não'],['Capacete classe B ou E','Sim, na cabeça','Não sozinho'],['Roupa contra arco','Não','Sim, até o valor em cal/cm²'],['Protetor facial para arco','Não','Sim, até o valor em cal/cm²'],['Óculos e luva de couro','Não','Não']])}
<p class="dica">{_ft(['nr6','ca','nr10','cap','luva','bota','arco'])}</p>{AV}</div>''',(),'../')
pag('epi/servicos/index.html','EPI por serviço: lista para eletricista | '+NOME,'O que vestir para trocar chuveiro, mexer no quadro, passar cabo no forro, subir no telhado e mais 11 serviços. Com o que fazer antes de tocar.',f'''<div class="meio sec"><p class="nimp"><a href="../">Todos os EPI</a></p><h1>EPI por serviço</h1><p>Abra o serviço, confira a lista e imprima se quiser. Junte as listas quando o trabalho tiver mais de um serviço.</p>
<ul class="circ guia">'''+''.join(f'''<li><details id="{s['s']}"><summary><b>{s['n']}</b></summary><div class="corpo"><h4>Antes de tocar</h4><ol>{_li(s['a'])}</ol><h4>Vista</h4><ul class="marq">{''.join(f'<li><a href="../{k}/">{_P[k]["n"]}</a></li>' for k in s['e'])}</ul><h4>Tenha por perto</h4><ul class="marq">{''.join(f'<li><a href="../{k}/">{_P[k]["n"]}</a></li>' for k in s['p'])}</ul><p><b>Atenção:</b> {s['o']}</p><div class="acoes nimp"><a class="botao" href="../../material/#epi={','.join(s['e'])}">Pôr no orçamento</a><button type="button" class="botao claro" onclick="print()">Imprimir</button></div></div></details></li>''' for s in _E['S'])+f'''</ul>
<p class="dica">Listas montadas pelo site como ponto de partida. A avaliação de risco do local manda: pode pedir mais.</p>{AV}</div><script>(function(){{var d=document.getElementById(location.hash.slice(1));if(d)d.open=true}})()</script>''',(),'../../')
for n,e in enumerate(_E['E']):
    sv=[s for s in _E['S'] if e['i'] in s['e']+s['p']];nx=_E['E'][(n+1)%len(_E['E'])]
    sec=lambda t,k,o=0:f'<h2>{t}</h2><{"ol" if o else "ul"}>{_li(e[k])}</{"ol" if o else "ul"}>'
    pag(f'epi/{e["i"]}/index.html',f'{e["n"]}: como escolher, usar e cuidar | '+NOME,f'{e["a"]} Veja quando usar, como escolher, conferir, guardar e quando trocar.',f'''<article class="meio sec texto man"><p class="nimp"><a href="../">Todos os EPI</a></p><h1>{e["n"]}</h1><p>{e["a"]}</p><figure class="fep">{_sv(e,"Desenho: "+e["n"])}</figure>
{sec('Protege de quê','r')}{sec('Quando usar','u')}{sec('Como escolher','t')}{_tb(e['tb']) if e.get('tb') else ''}{'<figure class="fep larga">'+FIG["luva"]+'</figure>' if e['i']=='luva-isolante' else ''}{sec('Como vestir' if e['g1'] else 'Como usar','v',1)}{sec('Confira antes de cada uso','k')}{sec('Limpar e guardar','g')}{sec('Quando trocar','x')}{sec('Nunca faça','z')}
{'<h2>Serviços que usam</h2><p>'+', '.join(f'<a href="../servicos/#{s["s"]}">{s["n"][0].lower()+s["n"][1:]}</a>' for s in sv)+'.</p>' if sv else ''}
<div class="acoes nimp"><a class="botao" href="../../material/#epi={e["i"]}">Pôr no orçamento</a><button type="button" class="botao claro" onclick="print()">Imprimir</button></div><p class="nimp"><a href="../{nx["i"]}/">Próximo: {nx["n"]}</a></p>
<p class="dica">{_ft(e['f'])}</p>{AV}</article>''',(),'../../')
# curso
ORD={'Testar com ar, todo dia','Vestir','Como vestir a PFF2','Alguém está tomando choque'}
def _bl(t,l):
    so=all(isinstance(x,str) for x in l);lista=so and len(l)>=3 and sum(map(len,l))/len(l)<135
    if lista:g='ol' if t in ORD else 'ul';return f'<h2>{t}</h2><{g}>{_li(l)}</{g}>'
    return f'<h2>{t}</h2>'+''.join(f'<p>{x}</p>' if isinstance(x,str) else f'<ol>{_li(x)}</ol>' for x in l)
_N=len(_E['A']);_T=sum(a['m'] for a in _E['A'])
pag('curso-epi/index.html','Curso grátis: EPI para eletricista | '+NOME,f'{_N} aulas curtas com desenho, perguntas e prova. Capacete, luva isolante, roupa contra arco, altura e primeiros socorros.',f'''<div class="meio sec"><h1>Curso: EPI para eletricista</h1><p>{_N} aulas para ler no celular, cerca de {_T} minutos ao todo. Cada uma tem {len(_E['A'][0]['q'])} perguntas com explicação. No fim há uma prova e uma declaração de participação em PDF.</p>
<p><b>É um curso de estudo.</b> Não vale como treinamento de NR-6, NR-10 ou NR-35, não habilita e não autoriza ninguém a trabalhar com eletricidade. Esse treinamento é dado pela empresa, com responsável técnico.</p>
<p id="anda" role="status"></p><ol class="circ guia aulas" id="aulas">'''+''.join(f'<li><a href="aula-{i+1}/"><b>{i+1}. {a["t"]}</b><span>{a["a"]}</span><small>{a["m"]} min. <i data-n="{i+1}"></i></small></a></li>' for i,a in enumerate(_E['A']))+f'''</ol>
<div class="acoes"><a class="botao" href="aula-1/">Começar</a><a class="botao claro" href="prova/">Prova e declaração</a></div>
<p class="dica">O andamento fica guardado só neste aparelho. Não pedimos cadastro. <button type="button" class="liga" id="zera">Apagar meu andamento</button></p>
<p class="dica">{_ft(['nr6','nr10','nr10n','nr35','ca','arco','cap','luva','bota'])} Ruído: NR-15, anexo 1. Socorro: Hospital Universitário da UFS, suporte básico de vida 2024.</p>{AV}</div>''',('curso.js',),'../')
for i,a in enumerate(_E['A']):
    pag(f'curso-epi/aula-{i+1}/index.html',f'Aula {i+1}: {a["t"]} | Curso de EPI | '+NOME,a['a']+' Aula grátis com desenho e perguntas.',f'''<article class="meio sec texto man"><p class="nimp"><a href="../">Curso de EPI</a></p><h1>Aula {i+1}. {a["t"]}</h1><p>{a["a"]}</p><figure class="fep larga">{FIG[a["fig"]]}</figure>{''.join(_bl(t,l) for t,l in a['s'])}
<h2 id="perguntas">Perguntas</h2><p>Acerte 4 de {len(a['q'])} para concluir a aula. Dá para refazer quantas vezes quiser.</p><form id="perg-aula" data-aula="{i+1}"></form><div id="res-aula" role="status" tabindex="-1"></div>
<div class="passo nimp">{f'<a class="botao claro" href="../aula-{i}/">Aula anterior</a>' if i else ''}<a class="botao" href="{f'../aula-{i+2}/' if i+1<_N else '../prova/'}">{'Próxima aula' if i+1<_N else 'Ir para a prova'}</a></div>{AV}</article>''',('curso.js',),'../../')
pag('curso-epi/prova/index.html','Prova e declaração | Curso de EPI | '+NOME,'Prova com 20 perguntas sorteadas e declaração de participação em PDF.',f'''<div class="meio sec texto"><p><a href="../">Curso de EPI</a></p><h1>Prova e declaração</h1><p>São 20 perguntas sorteadas das {_N} aulas. Acerte 16 para passar.</p>
<p class="alerta" id="falta" hidden>Conclua as aulas antes da prova. Faltam <b></b>. <a href="../">Ver as aulas</a></p>
<form id="perg-prova"></form><div id="res-prova" role="status" tabindex="-1"></div>
<div id="decl" hidden><h2>Declaração de participação</h2><p>Ela mostra que você estudou aqui. Não é certificado de NR e não serve para provar treinamento na empresa. O nome não sai do seu aparelho.</p><form id="fdecl" class="form"><div><label for="dnome">Seu nome completo</label><input id="dnome" autocomplete="name" maxlength="80" required></div><button class="botao">Baixar em PDF</button><p class="msg" id="mdecl" role="status"></p></form></div></div>''',('curso.js',),'../../',False)
EPIURL=['epi/','epi/servicos/']+[f'epi/{e["i"]}/' for e in _E['E']]+['curso-epi/']+[f'curso-epi/aula-{i+1}/' for i in range(_N)]
