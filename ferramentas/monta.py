"""Monta as páginas. Se o domínio ou a versão mudar, troque aqui e rode: python3 ferramentas/monta.py"""
import os,json,re,html
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE='https://qualfio.com.br/';BASE='/';VS,VP='0048','0009';NOME='Qual Fio?'
import subprocess,json
_D=json.loads(subprocess.check_output(['node','-e',"const d=require('./distribuidoras.js');console.log(JSON.stringify([Object.entries(d.FC_DIS).map(([k,v])=>[k,v.n+' ('+v.uf+')']),d.FC_SEM]))"]))
DISOP=''.join(f'<option value="{a}">{b}</option>' for a,b in sorted(_D[0],key=lambda x:x[1]))
SEMOP=''.join(f'<option value="sem:{b}">{b}</option>' for b in _D[1])
TIT='Qual Fio? Orçamento de instalação elétrica'
DES='Descreva a instalação e receba a lista de material, com bitola, disjuntor e preço médio pesquisado no Google. Grátis para eletricistas.'
NAV=[('','Início'),('simulador/','Simulador de circuitos'),('simbolos/','Símbolos da planta'),('manual-ferramentas/','Ferramentas: manual e manutenção'),('epi/','EPI: qual usar e como cuidar'),('curso-epi/','Curso grátis de EPI'),('erros/','Códigos de erro'),('comprar/','Comprar certo'),('tabelas/','Tabelas e calculadoras'),('preco-da-hora/','Preço da sua hora'),('mei/','MEI para eletricista'),('quem-pode-fazer/','Quem pode fazer'),('projeto/','Meu projeto e preços'),('documentos/','Recibo, contrato e relatório'),('montagens/','Solar, motorhome e automação'),('clientes/','Clientes'),('agenda/','Agenda'),('empresa/','Meu logo no orçamento'),('como-funciona/','Como funciona')]
def pag(arq,titulo,desc,corpo,scripts=(),raiz='',indexa=True,base=''):
    og='' if not indexa else f'''<meta property="og:type" content="website"><meta property="og:site_name" content="{NOME}"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{titulo}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{SITE}{raiz and arq.replace('index.html','')}">
<meta property="og:image" content="{SITE}og-qual-fio.png"><meta property="og:image:secure_url" content="{SITE}og-qual-fio.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{TIT}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{SITE}{raiz and arq.replace('index.html','')}">
'''
    v='?v='+VS
    h=f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">{base}{'' if indexa is True else '<meta name="robots" content="noindex">'}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
{'<meta name="claude:search" content="Ferramenta para eletricista: monta os circuitos, desenha o quadro de disjuntores, calcula bitola de cabo e gera a lista de material com preço médio.">' if arq=='index.html' else ''}
<meta name="theme-color" content="#ff7a29">
{og}<link rel="icon" href="{raiz}icones/icone.svg" type="image/svg+xml"><link rel="icon" href="{raiz}icones/icone-192.png" sizes="192x192"><link rel="apple-touch-icon" href="{raiz}icones/icone-180.png"><link rel="manifest" href="{raiz}manifest.webmanifest">
<link rel="stylesheet" href="{raiz}estilo.css{v}">
<script src="{raiz}kit.js{v}"></script>
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><div class="meio"><a class="marca" href="{raiz or './'}"><img src="{raiz}logo.svg" alt="" width="44" height="44">{NOME}</a><nav aria-label="Principal"><details class="mnav"><summary>Menu</summary><ul>{''.join(f'<li><a href="{raiz+a or "./"}">{b}</a></li>' for a,b in NAV)}</ul></details><a href="{raiz}conta/" id="lconta">Entrar</a></nav></div></header>
<main id="conteudo">
{corpo}
</main>
<footer><div class="meio">
<p>O cálculo ajuda a orçar. Projeto e execução são de profissional habilitado.</p>
<nav aria-label="Rodapé"><a href="{raiz or './'}">Início</a><a href="{raiz}simulador/">Simulador</a><a href="{raiz}como-funciona/">Como funciona</a><a href="{raiz}como-funciona/#dados">Seus dados</a><a href="{raiz}como-funciona/#contato">Contato</a><a href="https://estudaevai.com.br/">Mais sites</a></nav>
<span class="versao">Si v{VS[1:]} - Pla v{VP[1:]}</span>
</div></footer>
<script src="{raiz}config.js{v}"></script><script src="{raiz}comum.js{v}"></script>{''.join(f'<script src="{raiz}{s}{v}"></script>' for s in scripts)}
</body>
</html>
'''
    os.makedirs(os.path.dirname(arq) or '.',exist_ok=True);open(arq,'w').write(h)
BOT=[('luz','Iluminação'),('tom','Tomadas'),('coz','Tomadas de cozinha'),('chu','Chuveiro'),('ar','Ar-condicionado'),('forno','Forno'),('cook','Cooktop'),('maq','Máquina de lavar'),('ind','Tomada industrial (Steck)'),('mot','Motor trifásico'),('solda','Máquina de solda'),('tor','Torneira elétrica'),('bomba','Bomba ou motor'),('carro','Carregador de carro'),('out','Outro')]
LOCAIS=['Sala','Cozinha','Banheiro','Quarto','Suíte','Corredor','Lavanderia','Área externa','Garagem','Varanda','Escritório','Loja','Oficina','Casa toda']
op=lambda *l:''.join(f'<option value="{a}">{b}</option>' for a,b in l)
APP=('distribuidoras.js','montagem.js','calculo.js','problemas.js','equipamentos.js','projetos.js','leitor.js','lugares.js','contas.js','simulador.js','manuais.js','manual.js','epi.js','maoobra.js','guias.js','pdf.js','app.js')
PORTA='<div id="porta" hidden{1}><p>Esta parte é para quem tem cadastro. A conta é grátis.</p><div class="acoes"><a class="botao" href="{0}conta/#criar">Criar conta grátis</a><a class="botao claro" href="{0}conta/">Já tenho conta</a></div></div>'
pag('index.html',TIT,DES,f'''<section class="abre"><div class="meio">
<div><h1>Descreva a instalação e saia com o orçamento</h1>
<p>Escreva do seu jeito. O site monta o quadro, escolhe cabo e disjuntor, pesquisa os preços no Google e ensina a ligar.</p>
<p id="aviso" role="status" hidden></p>
<form id="fler"><label for="texto">O que você precisa ou o que está acontecendo</label><textarea id="texto" rows="4" maxlength="1500" required placeholder="Casa com 3 quartos, 2 banheiros, chuveiro de 7500 W e ar-condicionado. Ou: o disjuntor do chuveiro desarma."></textarea>
<div class="acoes"><button class="botao" id="ler">Resolver</button><button type="button" class="botao claro" id="voz" hidden>Falar</button></div>
<p class="msg" id="mler" role="status"></p></form>
<p class="cont" id="cont" hidden></p></div>
<div class="quadro" id="demo" role="img" aria-label="Exemplo de quadro montado pelo site para uma casa pequena, com disjuntor geral, proteção contra raio, DR e um disjuntor por circuito"><header><span id="qtit"></span><span id="qres"></span></header><div class="trilhos" id="trilhos" inert></div><ol class="legenda" id="legenda"></ol><p class="dica" id="qobs" style="margin:10px 0 0"></p></div>
</div></section>
<section class="sec"><div class="meio"><h2>O que você resolve aqui</h2>
<ul class="prontos dois">
<li><a href="projeto/"><b>Projeto e orçamento</b><span>Quadro, circuitos, lista de material com preço e passo a passo. Sai em PDF ou no WhatsApp.</span></a></li>
<li><a href="#texto"><b>Defeito e dúvida</b><span>Escreva o que está acontecendo. Você recebe as causas, como testar, o que fazer e as ferramentas.</span></a></li>
<li><a href="simulador/"><b>Simulador de circuitos</b><span>Aperte os botões e veja por onde a energia passa: interruptor, chuveiro com DR, persiana, irrigação, bomba e motor.</span></a></li>
<li><a href="simbolos/"><b>Símbolos da planta</b><span>O desenho e o significado de tomada, interruptor, fio, quadro e comando.</span></a></li>
<li><a href="manual-ferramentas/"><b>Ferramentas: manual e manutenção</b><span>Ache o manual por marca, modelo e ano. Veja a troca de carvão e como cuidar de cada ferramenta.</span></a></li>
<li><a href="epi/"><b>EPI e proteção</b><span>Qual usar em cada serviço, como escolher, testar e guardar: luva isolante, capacete, roupa contra arco e cinturão.</span></a></li>
<li><a href="curso-epi/"><b>Curso grátis de EPI</b><span>8 aulas com desenho, perguntas, prova e declaração de participação.</span></a></li>
<li><a href="erros/"><b>Códigos de erro</b><span>Ar-condicionado inverter e inversor solar: o que significa, o que conferir e quando chamar a assistência.</span></a></li>
<li><a href="comprar/"><b>Comprar certo</b><span>O que tem de estar gravado em cabo, disjuntor, tomada e mais, e como achar produto falso.</span></a></li>
<li><a href="tabelas/"><b>Tabelas e calculadoras</b><span>Corrente do cabo, queda de tensão, fios por eletroduto, BTU, lux, consumo e motor.</span></a></li>
<li><a href="preco-da-hora/"><b>Preço da sua hora</b><span>Some seus custos e veja quanto cobrar.</span></a></li>
<li><a href="mei/"><b>MEI para eletricista</b><span>Limite, imposto do mês, nota fiscal e empregado em 2027.</span></a></li>
<li><a href="quem-pode-fazer/"><b>Quem pode fazer</b><span>O que morador, eletricista, técnico e engenheiro podem executar e assinar.</span></a></li>
<li><a href="documentos/"><b>Recibo, contrato e relatório</b><span>Ordem de serviço, garantia, recibo, termo de recusa e teste final. Preencha e baixe em PDF.</span></a></li>
<li><a href="montagens/"><b>Solar, motorhome e automação</b><span>Conta, material e montagem do sistema inteiro.</span></a></li>
<li><a href="clientes/"><b>Clientes e agenda</b><span>Guarde seus clientes, marque visitas e ponha seu logo no orçamento. Pede conta, que é grátis.</span></a></li>
<li><a href="como-funciona/"><b>De onde vêm as contas</b><span>Cabo e disjuntor pela NBR 5410, preço pesquisado na hora e manual de fabricante.</span></a></li>
</ul></div></section>''',APP)
# cada etapa do orçamento é uma página
ETAPAS=[('projeto','Projeto'),('circuitos','Circuitos'),('entrada','Entrada'),('ligar','Como ligar'),('material','Material'),('total','Total')]
def etapa(i,h1,desc,corpo,vazio=True):
    pid=ETAPAS[i][0];a=ETAPAS[i-1] if i else None;d=ETAPAS[i+1] if i<5 else None
    nav=''.join(f'<li><a href="../{k}/"{" aria-current=\'page\'" if k==pid else ""}>{n}</a></li>' for k,n in ETAPAS)
    V='<div id="vazio" hidden><form id="fler"><label for="texto">Seu projeto está vazio. Escreva aqui o que você precisa</label><textarea id="texto" rows="5" maxlength="1500" required placeholder="Casa com 3 quartos, 2 banheiros, chuveiro de 7500 W e ar-condicionado"></textarea><div class="acoes"><button class="botao">Montar projeto</button><button type="button" class="botao claro" id="voz" hidden>Falar</button></div></form><p>Prefere tocar em vez de escrever? <a href="../circuitos/">Monte circuito por circuito</a>.</p></div><div id="cheio">' if vazio else '<div>'
    pag(pid+'/index.html',h1+' | '+NOME,desc,f'''<nav class="etapas nimp" aria-label="Etapas do orçamento"><ol class="meio">{nav}</ol></nav>
<div class="meio sec"><h1>{h1}</h1>{PORTA.format('../','')}<div id="so_conta">
{V}
{corpo}
<div class="passo nimp">{f'<a class="botao claro" href="../{a[0]}/">Voltar: {a[1]}</a>' if a else ''}{f'<a class="botao" href="../{d[0]}/">Próximo: {d[1]}</a>' if d else ''}</div>{'<p class="nimp"><button type="button" class="liga" id="cancela">Cancelar este orçamento</button></p>' if vazio else ''}</div></div></div>''',APP,'../')
pag('resposta/index.html','Resposta | '+NOME,'Causa, teste, passo a passo e o que usar no serviço elétrico que você descreveu.','''<div class="meio sec" id="resposta"><h1>Resposta</h1>
<p class="perg" id="perg"></p><p class="msg" id="mler" role="status"></p>
<ol class="circ guia" id="rlista"></ol>
<div class="acoes" id="rbot" hidden><button type="button" class="botao" id="rjunta" data-monta="junta">Juntar ao orçamento aberto</button><button type="button" class="botao claro" data-monta="novo">Montar orçamento</button></div>
<div class="acoes" id="rmais"></div>
<p><a href="../">Perguntar outra coisa</a></p></div>''',APP,'../','og')
etapa(0,'Projeto','O painel completo, o que entra nele e o modo de instalação.',f'''<p class="ptit" id="ptit"></p><p id="psup" class="dica"></p><p class="msg" id="mler" role="status"></p>
<div class="quadro"><header><span id="qtit"></span><span id="qres"></span></header><div class="trilhos" id="trilhos"></div><ol class="legenda" id="legenda" aria-label="Legenda do quadro"></ol><p class="dica" id="qobs" style="margin:10px 0 0"></p></div>
<form id="fmuda"><label for="muda">Mudar o projeto</label><textarea id="muda" rows="2" maxlength="600" placeholder="Exemplo: tira a fritadeira e põe mais 2 ar-condicionado de 12000 BTU"></textarea><div class="acoes"><button class="botao">Mudar</button><button type="button" class="botao claro" id="pvolta" hidden>Desfazer</button></div><p class="msg" id="mmuda" role="status"></p></form>
<h2>O que entra no painel</h2><ol class="circ" id="plist"></ol>
<ul class="pav" id="pav"></ul>
<h2>Modo de instalação</h2><ol class="inst" id="pinst"></ol><p><a href="../ligar/">Ver o que vai em cada borne, circuito por circuito</a></p>''')
etapa(1,'Circuitos','Monte os circuitos da instalação e veja disjuntor e cabo de cada um, pela NBR 5410.',f'''<p class="msg" id="mler" role="status"></p>
<p id="ex">Isto é um exemplo de casa pequena. <button type="button" class="liga" id="limpa">Começar do zero</button></p>
<ol class="circ" id="circ"></ol><datalist id="locais">{''.join(f'<option value="{l}">' for l in LOCAIS)}</datalist>
<details class="mais" id="novo"><summary>Acrescentar circuito</summary><div class="novos">{''.join(f'<button type="button" data-novo="{a}">{b}</button>' for a,b in BOT)}</div></details>''',False)
etapa(2,'Caixa de luz e entrada','Escolha a distribuidora e veja disjuntor geral, cabo e eletroduto da entrada.',f'''<div class="campos">
<div><label for="k_dis">Distribuidora de energia</label><select id="k_dis"><option value="">Não escolhida</option><optgroup label="Norma conferida">{DISOP}</optgroup><optgroup label="Norma ainda não conferida">{SEMOP}</optgroup></select></div>
<div><label for="k_rede">Tensão entre fase e neutro</label><select id="k_rede">{op(('127','127 V'),('220','220 V'))}</select></div>
<div><label for="k_fases">Fases na entrada</label><select id="k_fases">{op((1,'Uma (monofásica)'),(2,'Duas (bifásica)'),(3,'Três (trifásica)'))}</select></div>
<div><label for="k_geral">Disjuntor geral</label><select id="k_geral">{op((0,'Calcular'),*[(a,f'{a} A') for a in (32,40,50,63,80,100,125)])}</select></div>
<div><label for="k_ramal">Metros do padrão ao quadro</label><input id="k_ramal" type="number" inputmode="decimal" min="0" max="500"></div>
<div><label for="k_dr">Interruptor DR</label><select id="k_dr">{op(('ger','Um para a casa toda'),('ind','Um por circuito'))}</select></div>
<div><label for="k_duto">Eletroduto</label><select id="k_duto">{op(('emb','Embutido (corrugado)'),('apa','Aparente (PVC rígido)'))}</select></div>
</div>
<div style="margin-top:12px"><label class="ver"><input type="checkbox" id="k_quadro"> Incluir o quadro de disjuntores</label><label class="ver"><input type="checkbox" id="k_qext"> Quadro de sobrepor, por fora da parede</label><label class="ver"><input type="checkbox" id="k_padrao"> Incluir o padrão de entrada (caixa do medidor e aterramento)</label><label class="ver"><input type="checkbox" id="k_lamp"> Incluir plafon e lâmpada nos pontos de luz</label></div>
<p id="ventr"></p><p class="alerta" id="acx" role="status"></p>
<div class="dist" id="dist" role="status" hidden></div>
<p class="dica" id="dica">O padrão de entrada muda conforme a distribuidora. Escolha a sua acima para ver o que ela pede.</p>''',False)
etapa(3,'Como ligar','O que vai em cada borne, a ordem da montagem e o que nunca fazer em cada circuito.','''<p>Toque no quadro ou num circuito para abrir. Serviço em eletricidade é para profissional qualificado.</p>
<ol class="circ guia" id="guia"></ol>''')
etapa(4,'Material e preço','Lista de material com preço pesquisado no Google: mais barato, médio e mais caro.','''<div class="nimp"><p>Toque num grupo para ver os materiais e mudar quantidade ou preço.</p>
<button type="button" class="botao vai" id="buscar">Pesquisar preços no Google agora</button>
<div class="barra" id="prog" hidden><i id="pbar"></i></div><p class="msg" id="mbusca" role="status" style="margin-top:10px"></p></div>
<div class="tudo nimp" id="tudo" hidden><p class="rot">Preço usado em todos os materiais</p><div class="opc" id="otudo" role="group" aria-label="Preço usado em todos os materiais"></div><p class="dica">Também dá para escolher em cada material. O mais barato pode ser de marca sem selo do Inmetro: confira, principalmente cabo, disjuntor e DR. Em EPI, confira o CA antes de comprar.</p></div>
<div class="lista" id="lista"></div>
<details class="mais nimp"><summary>Acrescentar outro material</summary><form id="fx" class="campos"><div style="grid-column:span 2"><label for="xn">Outro material</label><input id="xn" maxlength="80" placeholder="Luminária de emergência"></div><div><label for="xq">Quantidade</label><input id="xq" type="number" min="1" value="1"></div><button class="botao claro">Pôr na lista</button></form></details><p class="nimp"><a href="../epi/servicos/">Acrescentar EPI pelo serviço</a></p>''')
etapa(5,'Total do orçamento','Some material e mão de obra, mande no WhatsApp ou imprima.','''<div class="campos nimp" style="margin-bottom:22px"><div><label for="cli">Cliente</label><input id="cli" maxlength="60" autocomplete="off" list="ncli"><datalist id="ncli"></datalist></div><div><label for="mao">Mão de obra (R$)</label><input id="mao" inputmode="decimal"></div><div><label for="marg">Acréscimo no material (%)</label><input id="marg" inputmode="decimal"></div></div>
<details class="mais nimp" id="dmao"><summary>Calcular a mão de obra por serviço</summary><p id="mosem" class="dica" hidden></p><div class="rola"><table class="mot"><thead><tr><th scope="col">Serviço</th><th scope="col">Quantidade</th><th scope="col">Seu preço (R$)</th><th scope="col">Total</th></tr></thead><tbody id="molista"></tbody></table></div><div class="campos"><div style="grid-column:span 2"><label for="moadd">Acrescentar serviço</label><select id="moadd"><option value="">Escolha</option></select></div></div><p><b id="mosoma"></b></p><div class="acoes"><button type="button" class="botao" id="mousa">Usar na mão de obra</button></div><p class="dica">As faixas vieram de páginas públicas pesquisadas em 01/01/2027: Engehall, Lar Pontual, UniHands, Workfly, FreelancerOnline, EnfeiteDecora, Prummo, Komeco e Alugue um Marido. Só mão de obra, sem material. O preço sugerido é o meio da faixa em que as fontes concordam. Não existe tabela oficial: no interior costuma ser menos, e urgência à noite ou no fim de semana costuma somar de 30% a 100%. O preço é você quem decide.</p></details>
<div class="imp"><p id="icli"></p><h2>Material</h2><table class="itab"><thead><tr><th>Material</th><th>Quantidade</th><th>Preço</th><th>Total</th></tr></thead><tbody id="ilista"></tbody></table><h3>Legenda do quadro</h3><ol class="legenda" id="ilegenda"></ol></div><dl class="soma"><dt>Material</dt><dd id="smat"></dd><dt id="lmar">Acréscimo no material</dt><dd id="smar"></dd><dt>Mão de obra</dt><dd id="smao"></dd><dt class="g">Total</dt><dd class="g" id="stot"></dd></dl>
<p class="alerta" id="sfal" role="status" style="margin-top:10px"></p>
<p class="dica">Preços anunciados na internet, sem frete. A loja do bairro pode cobrar diferente.</p>
<div class="barra nimp" id="prog" hidden><i id="pbar"></i></div><p class="msg nimp" id="mbusca" role="status"></p>
<details class="mais nimp"><summary>Opções do PDF</summary><div><label for="serv">Descrição do serviço</label><textarea id="serv" rows="3" maxlength="600" placeholder="Vazio: usa o nome dos circuitos"></textarea></div><label class="ver"><input type="checkbox" id="so"> Mostrar só o total do material, sem o preço de cada item</label><p><a href="../empresa/">Pôr meu logo e meus dados</a></p></details>
<div class="acoes nimp"><button type="button" class="botao" id="baixa">Baixar PDF</button><button type="button" class="botao claro" id="manda" hidden>Mandar PDF</button><a class="botao claro" id="zap" href="https://wa.me/" target="_blank" rel="noopener">Texto no WhatsApp</a><button type="button" class="botao claro" id="salva">Guardar</button></div>
<p class="msg nimp" id="msai" role="status"></p><p class="dica nimp" id="livre" hidden>Sem cadastro até 20/02/2027. Com a <a href="../conta/#criar">conta grátis</a> você guarda o orçamento e põe seu logo no PDF.</p>''')
ver=lambda i:f'<label class="ver"><input type="checkbox" data-ver="{i}"> Mostrar senha</label>'
inp=lambda i,l,x='':f'<div><label for="{i}">{l}</label><input id="{i}" {x}></div>'
MENU=[('conta','Orçamentos'),('agenda','Agenda'),('clientes','Clientes'),('empresa','Meu logo'),('conta/dados','Senha')]
def menu(k,rz='../'): return '<nav class="menu" aria-label="Minha conta"><ul>'+''.join(f'<li><a href="{rz}{a}/"{" aria-current=page" if a==k else ""}>{b}</a></li>' for a,b in MENU)+'</ul></nav>'
def area(k,h1,desc,corpo,js,rz='../'): pag(k+'/index.html',h1+' | '+NOME,desc,f'<div class="meio sec"><h1>{h1}</h1>{PORTA.format(rz,' data-conta')}<div id="so_conta">{menu(k,rz)}{corpo}</div></div>',(js,),rz,False)
pag('conta/index.html','Minha conta no Qual Fio','Entre para guardar seus orçamentos de instalação elétrica.',f'''<div class="meio sec"><h1>Minha conta</h1>
<div id="fora"><p>A conta é grátis. Com ela você monta circuitos, faz orçamento com seu logo, baixa em PDF e organiza seus clientes.</p>
<form id="fent" class="form"><h2>Entrar</h2>{inp('u1','Usuário','autocomplete="username" autocapitalize="none" required')}{inp('s1','Senha','type="password" autocomplete="current-password" required')}{ver('s1')}<button class="botao">Entrar</button></form>
<form id="fcri" class="form" hidden><h2>Criar conta</h2>{inp('c1','Nome','autocomplete="name" maxlength="60" required')}{inp('c2','Usuário, sem espaço','autocomplete="username" autocapitalize="none" maxlength="20" required')}{inp('c3','E-mail','type="email" autocomplete="email" required')}{inp('c4','Celular com DDD (se quiser)','type="tel" autocomplete="tel-national"')}{inp('c5','Senha, 6 ou mais','type="password" autocomplete="new-password" minlength="6" required')}{ver('c5')}<label class="ver"><input type="checkbox" id="c6" required><span>Li <a href="../como-funciona/#dados">como usamos os dados</a></span></label><button class="botao">Criar conta</button></form>
<form id="fesq" class="form" hidden><h2>Esqueci a senha</h2><p>Mandamos uma senha nova para o e-mail do cadastro.</p>{inp('e1','Usuário','autocomplete="username" autocapitalize="none" required')}{inp('e2','E-mail do cadastro','type="email" autocomplete="email" required')}<button class="botao">Receber senha nova</button></form>
<p class="msg" id="mfora" role="alert" style="margin-top:14px"></p>
<div class="acoes"><button type="button" class="liga" data-vai="fent">Já tenho conta</button><button type="button" class="liga" data-vai="fcri">Criar conta grátis</button><button type="button" class="liga" data-vai="fesq">Esqueci a senha</button></div></div>
<div id="dentro" hidden>{menu('conta')}<p id="ola"></p><h2>Orçamentos guardados</h2><ul class="circ" id="orcs"></ul><div class="acoes"><a class="botao" href="../">Fazer orçamento</a><a class="botao claro" id="ladm" href="../admin/" hidden>Administração</a><button type="button" class="botao claro" id="sai">Sair</button></div></div></div>''',('conta/conta.js',),'../',False)
area('conta/dados','Senha e conta','Troque a senha ou exclua a conta.',f'''<div id="dentro" hidden><h2>Trocar senha</h2><form id="ftro" class="form">{inp('t1','Senha atual','type="password" autocomplete="current-password" required')}{inp('t2','Senha nova','type="password" autocomplete="new-password" minlength="6" required')}{ver('t1 t2')}<button class="botao">Trocar senha</button><p class="msg" id="mtro" role="status"></p></form>
<div id="bexc" hidden><h2 style="margin-top:36px">Excluir conta</h2><p>Apaga seu cadastro, logo, clientes, agenda, orçamentos e mensagens. <b>Não dá para desfazer.</b></p><form id="fexc" class="form">{inp('x1','Sua senha','type="password" autocomplete="current-password" required')}{ver('x1')}<label class="ver"><input type="checkbox" id="x2" required><span>Quero apagar tudo para sempre</span></label><button class="botao claro">Excluir minha conta</button><p class="msg" id="mexc" role="status"></p></form></div></div>''','conta/conta.js','../../')
area('agenda','Agenda','Visitas marcadas com seus clientes.','''<p class="msg" id="mneg" role="status"></p><p id="semcli" hidden>Cadastre um cliente antes de marcar a visita. <a href="../clientes/">Ir para Clientes</a></p>
<details class="mais" id="bnovo" hidden><summary id="tnovo">Marcar visita</summary><form id="fvis" class="form"><div><label for="g1">Cliente</label><select id="g1" required></select></div><div class="campos"><div><label for="g2">Dia</label><input id="g2" type="date" required></div><div><label for="g3">Hora</label><input id="g3" type="time"></div></div><div><label for="g4">Serviço</label><input id="g4" maxlength="120" placeholder="Trocar chuveiro"></div><div><label for="g5">Quem vai</label><input id="g5" maxlength="60" placeholder="Você ou um funcionário"></div><button class="botao">Guardar visita</button><p class="msg" id="mvis" role="status"></p></form></details>
<div id="vis"></div><details class="mais" id="bfeitas" hidden><summary id="nfeitas"></summary><ol class="circ guia" id="feitas"></ol></details>''','negocio.js')
area('clientes','Clientes','Seus clientes, com telefone, endereço e visitas.','''<p class="msg" id="mneg" role="status"></p>
<details class="mais" id="bnovo"><summary id="tnovo">Cadastrar cliente</summary><form id="fcli" class="form"><div><label for="l1">Nome</label><input id="l1" maxlength="60" required></div><div><label for="l2">Telefone com DDD</label><input id="l2" type="tel" maxlength="20"></div><div><label for="l3">Endereço</label><input id="l3" maxlength="120"></div><div><label for="l4">Anotação</label><textarea id="l4" rows="3" maxlength="300"></textarea></div><button class="botao">Guardar cliente</button><p class="msg" id="mcli" role="status"></p></form></details>
<div id="bcli" hidden style="margin-top:18px"><label for="cbusca">Procurar</label><input id="cbusca" type="search"></div><ol class="circ guia" id="clis" style="margin-top:22px"></ol>''','negocio.js')
area('empresa','Meu logo e meus dados','O que aparece no topo do seu orçamento em PDF.','''<p>Isto aparece no topo do seu orçamento em PDF.</p>
<form id="femp" class="form"><div><label for="m_logo">Logo (PNG ou JPG)</label><img id="vlogo" class="vlogo" alt="Seu logo" hidden><input id="m_logo" type="file" accept="image/*"><button type="button" class="liga" id="xlogo" hidden>Tirar o logo</button></div><div><label for="m_nome">Seu nome ou da empresa</label><input id="m_nome" maxlength="60" required></div><div><label for="m_telefone">Telefone</label><input id="m_telefone" type="tel" maxlength="20"></div>
<details class="mais" style="margin:0"><summary>Mais dados, se quiser</summary><div class="form"><div><label for="m_email">E-mail</label><input id="m_email" type="email" maxlength="80"></div><div><label for="m_endereco">Endereço</label><input id="m_endereco" maxlength="120"></div><div><label for="m_cnpj">CNPJ</label><input id="m_cnpj" maxlength="20" inputmode="numeric"></div><div><label for="m_registro">Registro profissional (CREA ou CFT)</label><input id="m_registro" maxlength="40"></div><div><label for="m_validade">Dias de validade do orçamento</label><input id="m_validade" type="number" min="1" max="365"></div><div><label for="m_condicoes">Condições de pagamento e garantia</label><textarea id="m_condicoes" rows="4" maxlength="500"></textarea></div></div></details>
<button class="botao">Guardar</button><p class="msg" id="memp" role="status"></p></form>''','negocio.js')
pag('admin/index.html','Administração do Qual Fio','Acesso restrito.','<div class="meio sec"><h1>Administração</h1><div id="painel"><p>Abrindo…</p></div></div>',('admin/admin.js',),'../',False)
MONT=[('solar','Energia solar residencial','Ligada na rede, com microinversor ou com bateria.'),('motorhome','Elétrica de motorhome','Do fim de semana ao completo, com solar, motor e tomada externa.'),('automacao','Automação residencial e comercial','Wi-Fi, Zigbee ou cabeada no quadro.')]
pag('montagens/index.html','Montagens prontas | '+NOME,'Solar residencial, motorhome e automação: conta, material com preço e passo a passo.','<div class="meio sec"><h1>Montagens prontas</h1><p>Abra uma ou escreva do seu jeito na <a href="../">página inicial</a>.</p><ul class="prontos">'+''.join(f'<li><a href="{a}/"><b>{b}</b><span>{c}</span></a></li>' for a,b,c in MONT)+'</ul></div>',(),'../')
for a,b,c in MONT: pag(f'montagens/{a}/index.html',b+' | '+NOME,c+' Conta, material com preço e montagem passo a passo.',f'<div class="meio sec"><h1>{b}</h1>{PORTA.format("../../","")}<div id="so_conta"><p class="perg" id="perg"></p><form id="fmuda"><label for="muda">Mudar o projeto</label><textarea id="muda" rows="2" maxlength="600"></textarea><div class="acoes"><button class="botao">Mudar</button></div><p class="msg" id="mmuda" role="status"></p></form><div id="rmon" class="guia" aria-live="polite"></div><details class="mais"><summary>Ajustar os números da conta</summary><form id="fmon" class="campos" data-tipo="{a}"></form></details></div></div>',('distribuidoras.js','montagem.js','calculo.js','problemas.js','projetos.js','leitor.js','lugares.js','montagens.js'),'../../')
leg=lambda k,n:f'<li><svg viewBox="0 0 26 8" aria-hidden="true"><path class="{k}" d="M0 4h26"/></svg>{n}</li>'
pag('simulador/index.html','Simulador de circuitos elétricos | '+NOME,'Simule no celular interruptor paralelo, sensor, minuteria, chuveiro com DR, bomba com boia, reversão e estrela-triângulo. Toque nos botões e veja por onde a energia passa.',f'''<div class="meio sec"><h1>Simulador de circuitos</h1>
<label for="sesc">Circuito</label><select id="sesc"></select>
<div id="sim"><h2 id="snome" style="margin-top:22px"></h2><p id="sdiz" role="status"></p><div class="acoes" id="sbot"></div>
<ul class="simleg" id="sleg">{leg('l1','L1')}{leg('l2','L2')}{leg('l3','L3')}{leg('nn','Neutro')}</ul>
<div id="stela" class="stela"></div><p id="snota" hidden></p></div>
<div class="acoes"><button type="button" class="botao" id="smonta">Ver como montar</button></div>
<p class="dica">Fio colorido está com energia. Fio cinza está sem. O desenho é para estudar: na obra, siga o diagrama do fabricante, desligue, trave e confirme com o multímetro.</p></div>''',('simulador.js',),'../')
# símbolos: desenhos próprios, quadro de 60 x 60; "P" desenha a parede embaixo
P='<path class="pa" d="M4 54h52"/>'
def cir(x,y,d,c=''):return f'<circle class="{c}" cx="{x}" cy="{y}" r="{d}"/>'
def lin(d,c=''):return f'<path class="{c}" d="{d}"/>'
def let(x,y,t,k=15):return f'<text x="{x}" y="{y}" font-size="{k}" text-anchor="middle">{t}</text>'
TRI='M14 54L30 24L46 54z'
SIMB=[('Luz e comando',[
('Ponto de luz no teto',cir(30,30,19)+let(30,35,'a'),'Lâmpada no teto. A letra diz qual interruptor acende.'),
('Arandela',P+lin('M14 54a16 16 0 0 1 32 0'),'Luz na parede. A altura vem na legenda.'),
('Interruptor simples',P+cir(30,43,10)+let(48,36,'a'),'Uma tecla. A letra é a mesma do ponto de luz que ela acende.'),
('Interruptor de duas teclas',P+cir(30,43,10)+lin('M30 33v20')+let(12,36,'a')+let(48,36,'b'),'Duas teclas, duas letras, dois pontos de luz.'),
('Interruptor de três teclas',P+cir(30,43,10)+lin('M30 43v-10M30 43l-9 5M30 43l9 5')+let(10,34,'a')+let(30,26,'b')+let(50,34,'c'),'Três teclas, três letras.'),
('Interruptor paralelo',P+cir(30,43,10,'ch')+let(48,36,'a'),'Acende a mesma luz de dois lugares. Aparece aos pares.'),
('Interruptor intermediário',P+cir(30,43,10)+lin('M20 43a10 10 0 0 0 20 0z','ch')+let(48,36,'a'),'Fica entre dois paralelos, para três lugares ou mais.'),
('Botão de campainha',P+cir(30,43,10)+cir(30,43,2.5,'ch'),'Pulsador. Volta sozinho quando solta.'),
('Campainha',P+lin('M18 30h24v24h-24z')+cir(30,42,2.5,'ch'),'O aparelho que toca.')]),
('Tomadas e pontos de força',[
('Tomada baixa',P+lin(TRI),'Perto do piso, em geral a 30 cm. Triângulo vazio.'),
('Tomada média',P+lin(TRI)+lin('M30 24L46 54H30z','ch'),'Em geral a 1,30 m, como na bancada. Triângulo meio cheio.'),
('Tomada alta',P+lin(TRI,'ch'),'Em geral a 2 m ou mais. Triângulo cheio.'),
('Tomada no piso',lin('M10 10h40v40h-40z')+lin('M17 44L30 18L43 44z'),'Triângulo dentro de um quadrado, no meio do cômodo.'),
('Tomada de 20 A',P+lin('M8 54L22 28L36 54z')+let(46,36,'20 A',12),'A corrente e a tensão ficam escritas ao lado quando fogem do comum.'),
('Saída de fio',P+cir(30,35,19)+lin('M19 44L30 24L41 44z'),'Espera sem tomada, para chuveiro ou aparelho ligado direto.')]),
('Quadro, tubos e caixas',[
('Quadro de distribuição',P+lin('M8 38h44v16h-44z')+lin('M8 54L52 38V54z','ch'),'De onde saem os circuitos. A legenda diz se é embutido ou aparente.'),
('Quadro de medição',P+lin('M8 32h44v22h-44z')+let(30,48,'QM',14),'Onde fica o medidor da distribuidora.'),
('Eletroduto no teto ou na parede',lin('M4 30h52'),'Linha cheia. O tubo passa embutido.'),
('Eletroduto no piso',lin('M4 30h52','tr'),'Linha tracejada.'),
('Diâmetro do eletroduto',lin('M4 38h52')+let(30,28,'ø25'),'Medida do tubo em milímetros.'),
('Caixa de passagem',lin('M4 30h16M40 30h16M20 20h20v20h-20z'),'Para puxar e emendar fios. A medida vem escrita ao lado.'),
('Tubo que sobe',cir(26,36,11)+lin('M34 28L50 12M50 12h-10M50 12v10'),'Vai para o andar de cima.'),
('Tubo que desce',cir(34,24,11)+lin('M26 32L10 48M10 48h10M10 48v-10'),'Vai para o andar de baixo.')]),
('Fios dentro do tubo',[
('Fase',lin('M4 34h52')+lin('M30 20v28'),'Um traço que corta a linha. Dois traços, duas fases.'),
('Neutro',lin('M4 34h52')+lin('M30 48V20h12'),'Traço com a ponta dobrada.'),
('Retorno',lin('M4 34h52')+lin('M30 34V20'),'Meio traço, só de um lado da linha.'),
('Terra',lin('M4 34h52')+lin('M30 48V20M21 20h18'),'Traço em forma de T.'),
('Número do circuito',lin('M4 38h52')+let(30,29,'3'),'Diz qual disjuntor do quadro alimenta aquele trecho.'),
('Bitola do fio',lin('M4 38h52')+let(30,29,'#2,5'),'Seção de cada fio, em mm².')]),
('Motor e aterramento',[
('Motor',cir(30,30,19)+let(30,36,'M',18),'A potência e o circuito vêm ao lado.'),
('Aterramento',lin('M30 8v24M12 32h36M18 40h24M24 48h12'),'Ligação com a terra.')]),
('Diagrama de comando',[
('Contato aberto (NA)',lin('M30 4v16M30 56V40L20 22'),'Fecha quando o botão ou o contator atua. Números terminados em 3 e 4.'),
('Contato fechado (NF)',lin('M30 4v16h9M30 56V40L36 18'),'Abre quando atua. Números terminados em 1 e 2.'),
('Bobina de contator',lin('M30 4v16M30 40v16M12 20h36v20h-36z')+let(30,35,'K1',14),'Recebe energia em A1 e A2 e puxa os contatos.'),
('Disjuntor',lin('M30 4v16M30 56V40L20 22M25 15l10 10M35 15L25 25'),'Contato com um xis na ponta.'),
('Relé térmico',lin('M30 4v10M30 46v10M18 14h24v32h-24zM30 14v8h8v16h-8v8'),'Desarma por sobrecarga. Contatos 95-96 e 97-98.'),
('Lâmpada de sinal',cir(30,30,17)+lin('M30 4v9M30 47v9M18 18l24 24M42 18L18 42'),'Avisa ligado, parado ou defeito.')])]
pag('simbolos/index.html','Símbolos de planta elétrica | '+NOME,'Veja o desenho e o significado dos símbolos de planta elétrica: tomada, interruptor, fase, neutro, terra, quadro e comando.','<div class="meio sec"><h1>Símbolos de planta elétrica</h1><p>Cada projetista pode mudar um desenho ou uma altura. Se a sua planta traz uma legenda, vale a legenda dela.</p>'+''.join(f'<h2>{g}</h2><ul class="simb">'+''.join(f'<li><svg viewBox="0 0 60 60" aria-hidden="true">{d}</svg><div><h3>{t}</h3><p>{x}</p></div></li>' for t,d,x in L)+'</ul>' for g,L in SIMB)+'<div class="acoes"><a class="botao" href="../simulador/">Abrir o simulador</a></div></div>',(),'../')
# ferramentas: uso, manutenção e busca de manual
_L=json.load(open('ferramentas/manuais.json'))
open('manuais.js','w').write('/* lista de modelos, gerada por ferramentas/monta.py a partir de ferramentas/manuais.json */\n(typeof window==="undefined"?module.exports:window).FC_LISTA='+json.dumps([[e['ma'],e['ti'],e['mo'],e['an'],'',e['g']] for e in _L],ensure_ascii=False,separators=(',',':'))+';\n')
_M=json.loads(subprocess.check_output(['node','-e',"const m=require('./manual.js').FC_MAN;console.log(JSON.stringify({T:m.T,F:m.F,D:m.D,X:m.X}))"]))
def _li(l):return ''.join(f'<li>{x}</li>' for x in l)
def _fo(l):return 'Consultado: '+'; '.join(f'<a href="{u}" target="_blank" rel="noopener noreferrer">{n}</a>' if u else n for n,u in l)+'. O que não está aí é técnica geral.' if l else 'Técnica geral. Os limites do manual do seu modelo valem mais.'
def _car(x):return f'<li><details id="{x["i"]}"><summary><b>{x["t"]}</b></summary><div class="corpo"><h4>Como usar</h4><ul>{_li(x["u"])}</ul><h4>Manutenção</h4><ul>{_li(x["m"])}</ul><h4>Nunca faça</h4><ul>{_li(x["n"])}</ul><p class="dica">{_fo(x["f"])}</p></div></details></li>'
_G=[]
for x in _M['T']:
    if x['g'] not in _G:_G.append(x['g'])
_sl=lambda t:re.sub(r'[^a-z0-9]+','-',''.join(c for c in __import__('unicodedata').normalize('NFD',t.lower()) if not __import__('unicodedata').combining(c))).strip('-')
_MAR=sorted({d[0] for d in _M['D']},key=str.lower)
_MARCAS=', '.join(f'<a href="marca-{_sl(x)}/">{x}</a>' for x in _MAR)+'.'
CARV='<svg viewBox="0 0 330 150" role="img" aria-label="Carvão novo, comprido, ao lado de um carvão gasto até a marca limite" style="width:100%;max-width:420px;height:auto"><g fill="none" stroke="var(--tinta)" stroke-width="2.4" stroke-linejoin="round">'+''.join(f'<path fill="var(--trilho)" d="M{x} {y}h44V122h-44z"/><path d="M{x+8} {y}l28 -6l-28 -6l28 -6l-28 -6M{x+6} {y-24}h32"/>' for x,y in((50,46),(206,92)))+'<path stroke="var(--azul)" stroke-dasharray="6 5" d="M36 98h250"/><path d="M36 122h72M192 122h72"/></g><g fill="var(--tinta)" font-family="Atk,sans-serif" font-size="14" font-weight="700" text-anchor="middle"><text x="72" y="142">Novo</text><text x="228" y="142">Troque</text><text x="157" y="92" font-size="12">marca limite</text></g></svg>'
pag('manual-ferramentas/index.html','Manual e manutenção de ferramentas | '+NOME,'Ache o manual da ferramenta por marca, modelo e ano. Troca de carvão, limpeza, óleo e cuidados com furadeira, esmerilhadeira, motosserra, compressor e gerador.',f"""<div class="meio sec" id="topo"><h1>Ferramentas: manual e manutenção</h1>
<h2>Ache o manual</h2>
<div class="filtro"><p><label for="mmarca">1. Marca</label><select id="mmarca"></select></p><p><label for="mmodelo">2. Modelo</label><select id="mmodelo" disabled></select></p><p><label for="mano">3. Ano do manual</label><select id="mano" disabled></select></p></div>
<div id="mres" role="status"></div>
<p>Ou veja a lista da marca: {_MARCAS}</p>
<p>Não achou o seu? Abra o guia do tipo da ferramenta, mais abaixo. Ele serve para qualquer marca.</p>
<h2>Troca de carvão</h2><ol class="circ guia"><li><details id="carvao"><summary><b>Como trocar o carvão da ferramenta</b></summary><div class="corpo"><p>O carvão, ou escova, leva a energia ao motor e gasta com o uso. Ferramenta sem escova, chamada brushless, não tem carvão.</p><figure>{CARV}</figure>
<h4>Sinais de carvão gasto</h4><ul>{_li(['Faísca forte dentro da máquina.','Perda de força.','Motor que falha, liga e desliga sozinho ou não parte.'])}</ul>
<h4>Confira antes se você pode trocar</h4><p>Vários modelos da Makita têm tampa por fora e o manual ensina a troca. Nos manuais consultados da Bosch e da DeWalt, e na esmerilhadeira Makita GA4530, a troca é da assistência técnica. Na garantia, leve sempre à assistência.</p>
<h4>Passo a passo, para máquina com tampa por fora</h4><ol>{_li(['Tire o plugue da tomada, ou a bateria, e espere esfriar.','Ache as duas tampas redondas, uma de cada lado do motor. Solte com chave de fenda do tamanho certo.','Puxe o carvão e a mola. Repare na posição em que ele estava.','Compare com a marca limite gravada nele. Chegou na marca, está trincado ou lascado: troque.','Compre o carvão do seu modelo, pelo código do manual. Troque sempre os dois.','Limpe o pó preto do encaixe com pincel seco. O carvão tem de deslizar livre.','Encaixe os novos na mesma posição e feche as tampas sem apertar demais.','Ligue sem carga por alguns minutos. Faísca pequena no começo é normal.'])}</ol>
<h4>Nunca faça</h4><ul>{_li(['Trocar um lado só.','Lixar um carvão maior para caber.','Continuar usando com faísca forte depois da troca. O problema pode ser o motor: leve à assistência.'])}</ul>
<p class="dica">{_fo([_M['F'][k] for k in('mk1','mk2','mk3','bo1','bo2','dw1')])}</p></div></details></li></ol>
"""+''.join(f'<h2>{g}</h2><ul class="circ guia">{"".join(_car(x) for x in _M["T"] if x["g"]==g)}</ul>' for g in _G)+'</div>',('manuais.js','manual.js'),'../')
exec(open('ferramentas/figuras_epi.py').read());exec(open('ferramentas/paginas_epi.py').read())
# um manual nosso para cada modelo
_TT={x['i']:x for x in _M['T']}
PASSOC=['Tire da tomada, ou tire a bateria, e espere esfriar.','Solte as duas tampas do carvão, uma de cada lado do motor, com chave de fenda.','Puxe os dois carvões e compare com a marca limite gravada neles.','Limpe o encaixe com pincel seco.','Coloque os dois novos, do código deste modelo, na mesma posição.','Feche as tampas sem apertar demais e ligue sem carga por alguns minutos.']
for ma,ti,mo,an,li,gi,sl in _M['D']:
    if not li:continue
    g=_TT[gi];x=_M['X'].get(mo,{});c=x.get('c');nm=f'{ma} {mo}'
    dad=[('Marca',ma),('Modelo',mo),('Tipo',ti)]+([('Ano do manual consultado',an)] if an else [])+[tuple(d) for d in x.get('d',[])]
    car='' if not c else '<h2>Troca de carvão</h2>'+(f'<p>Neste modelo, o manual do fabricante ensina o dono a trocar.</p><figure style="margin:0 0 12px">{CARV}</figure><ol>{_li(PASSOC)}</ol>' if c==1 else '<p>Neste modelo, o fabricante manda fazer a troca na assistência técnica. Faísca forte, perda de força ou motor que falha são os sinais. <a href="../#carvao">Entenda o carvão</a></p>')
    man=g['m'] if gi!='esmerilhadeira' or 'GA4' in mo else [m for m in g['m'] if 'GA4530' not in m]
    if gi=='furadeira' and mo!='DWD502':man=[m for m in man if 'DWD502' not in m]
    if gi=='martelete' and mo!='GBH 6-42 V':man=['A graxa de dentro é trocada na assistência.' if 'GBH 6-42' in m else m for m in man]
    if gi=='gerador' and mo=='TG2000iP':pass
    us=[u.replace('A GA4530 gira a 11.000 por minuto.','Veja a rotação na etiqueta.') if 'GA4' not in mo else u for u in g['u']]
    pag(f'manual-ferramentas/{sl}/index.html',f'Manual {nm}: uso e manutenção | '+NOME,f'{ti} {nm}: como usar, manutenção, troca de carvão e cuidados, em português simples.' if c else f'{ti} {nm}: como usar, manutenção e cuidados, em português simples.',f"""<article class="meio sec texto man"><p class="nimp"><a href="../">Todas as ferramentas</a></p><h1>Manual {nm}</h1><p>{ti}. Manual escrito pelo {NOME}</p>
<h2>Dados</h2><table><tbody>{''.join(f'<tr><th scope="row">{a}</th><td>{b}</td></tr>' for a,b in dad)}</tbody></table>
<h2>Antes de ligar</h2><ul>{_li(['Confira a tensão na etiqueta: 127 V, 220 V ou bateria.','Olhe cabo, plugue e carcaça. Com trinca ou fio à mostra, não use.','Use óculos e protetor de ouvido. Tire anel, corrente e roupa solta.'] if gi not in('multimetro',) else ['Olhe as pontas de prova e a carcaça. Com trinca ou metal à mostra, não use.','Confira a categoria gravada no aparelho: para quadro, CAT III.'])}</ul>
<h2>Como usar</h2><ul>{_li(us)}</ul><h2>Manutenção</h2><ul>{_li(x.get('m',[])+man)}</ul>{car}<h2>Nunca faça</h2><ul>{_li(g['n'])}</ul>
<div class="acoes nimp"><button type="button" class="botao" onclick="print()">Imprimir ou salvar em PDF</button></div>
<p class="dica">Texto e desenhos próprios do site, sem ligação com a {ma}. {'Os dados e avisos do modelo foram tirados do' if x else 'Ainda sem dados próprios do modelo: este é o guia do tipo de ferramenta. Fonte para consulta:'} <a href="{li}" target="_blank" rel="noopener noreferrer">documento do fabricante</a>.{' O restante é guia do tipo de ferramenta.' if x else ''} Em caso de diferença, vale o que está na etiqueta e no documento que veio com ela.</p></article>""",(),'../../',bool(x))
exec(open('ferramentas/paginas_manuais.py').read());exec(open('ferramentas/paginas_guias.py').read())
pag('documentos/index.html','Recibo, contrato e ordem de serviço para eletricista | '+NOME,'Modelos grátis para eletricista: ordem de serviço, contrato, recibo, garantia, relatório de visita, termo de recusa e teste final, em PDF.','''<div class="meio sec texto"><h1>Recibo, contrato e relatório</h1><p>Escolha o documento, preencha e baixe o PDF. O que você deixar vazio sai com uma linha para escrever à mão.</p>
<form id="fdoc" class="form"><div><label for="dtipo">Documento</label><select id="dtipo"></select></div><p class="dica" id="dquando"></p><div id="dcampos"></div><div class="acoes"><button class="botao">Baixar em PDF</button><button type="button" class="botao claro" id="dmanda" hidden>Enviar PDF</button></div><p class="msg" id="dmsg" role="status"></p></form>
<p class="dica">O que você escreve aqui fica no seu aparelho e some ao fechar a página. Os modelos seguem o Código de Defesa do Consumidor e o Código Civil. São um ponto de partida: em serviço grande ou com briga, procure um advogado.</p></div>''',('documentos.js',),'../')
pag('como-funciona/index.html','Como o Qual Fio calcula o orçamento','De onde vêm as bitolas, os disjuntores e os preços, e o que você precisa conferir.','''<div class="meio sec texto"><h1>Como funciona</h1>
<h2>Cabo e disjuntor</h2>
<p>O site soma a carga do circuito, acha a corrente e escolhe o primeiro disjuntor que aguenta. Depois procura o cabo mais fino que atende a três regras:</p>
<ul><li>bitola mínima de 1,5 mm² para luz e 2,5 mm² para tomadas e equipamentos;</li><li>o cabo suporta pelo menos a corrente do disjuntor;</li><li>a queda de tensão no circuito fica em até 4%.</li></ul>
<p>Os valores são da NBR 5410 para cabo de cobre com isolação de PVC, dentro de eletroduto embutido na parede, com ambiente a 30 °C. Circuitos no mesmo eletroduto esquentam mais, e o site já desconta isso. Em forro quente, no sol, no chão ou com outro tipo de cabo, refaça a conta.</p>
<h2>Caixa de luz</h2>
<p>O quadro leva o disjuntor geral, os disjuntores dos circuitos, o DR de 30 mA, o DPS e espaço livre para crescer. O disjuntor geral sai de uma demanda estimada. Escolhendo a distribuidora, o site usa a tabela da norma dela para o disjuntor geral, o cabo e o eletroduto da entrada. São 16 distribuidoras com a norma conferida. Nas outras vale a NBR 5410, e a tabela delas precisa ser consultada antes de pedir a ligação.</p>
<h2>Como ligar</h2>
<p>O passo a passo muda conforme o que você montou: tensão, número de fases, disjuntor e cabo. As informações vêm de manuais de fabricantes e da NR-10, com o link em cada parte. Na tomada industrial, a cor, a posição do terra e a bitola do borne vêm do catálogo da Steck.</p>
<h2>Defeitos e técnicas</h2>
<p>A mesma caixa serve para orçamento, defeito, dúvida e montagem. Escreva, por exemplo, painel para restaurante com 20 mesas, cozinha e 5 banheiros: o site monta o projeto inteiro e marca como sugerido o que ele supôs. Depois é só escrever o que quer tirar, pôr ou trocar. O site procura as palavras no texto, no seu aparelho, e mostra causas, testes, o que fazer e o que usar. Quando não reconhece, oferece a pesquisa no Google. Circuito com risco de choque ou incêndio fica fora da lista até ser corrigido.</p>
<h2>Contas rápidas</h2>
<p>A caixa também faz conta: quanto um aparelho gasta por mês, volts, ampères e watts, AWG para mm², quanto o cabo aguenta, mínimo de tomadas por cômodo e o que quer dizer o grau IP. Exemplo: quanto gasta um chuveiro de 7500 W por 20 minutos.</p>
<h2>Simulador</h2>
<p>O <a href="../simulador/">simulador</a> calcula por onde a energia passa em circuitos de luz, tomada, chuveiro, motor e bomba. Os botões, o selo, a trava e o relé de tempo funcionam como no quadro.</p>
<h2>EPI e curso</h2>
<p>As páginas de <a href="../epi/">EPI</a> e o <a href="../curso-epi/">curso</a> foram escritos pelo site com base nas normas do Ministério do Trabalho, em procedimentos da Universidade Federal de Viçosa e em fichas de fabricante, citados em cada página. O curso é de estudo: não vale como treinamento de NR.</p>
<h2>Códigos de erro, compra e tabelas</h2>
<p>Os <a href="../erros/">códigos de erro</a> vêm do manual de cada fabricante e valem só para os modelos citados. As <a href="../tabelas/">tabelas</a> de cabo seguem a NBR 5410. O <a href="../preco-da-hora/">preço da hora</a> usa os números que você digita. As regras de <a href="../mei/">MEI</a> e de <a href="../quem-pode-fazer/">quem pode fazer</a> citam a lei em cada resposta.</p>
<h2>Solar, motorhome e automação</h2>
<p>As contas usam margem de segurança: placa com perda de 22%, cabo de bateria com queda de até 2%, fusível 25% acima da corrente e cabo que aguenta mais que o fusível. O sol de cada região é uma média do ano. É técnica geral: os limites do inversor, da bateria e do módulo que você comprar valem mais que a conta. Solar ligado na rede só funciona com responsável técnico e aprovação da distribuidora.</p>
<h2>Quantidade</h2>
<p>A conta usa a distância até o primeiro ponto, mais 3 metros entre um ponto e o seguinte, mais 10% de sobra. É uma média. Se você já mediu, troque a quantidade na lista.</p>
<h2>Preços</h2>
<p>Quando você toca em pesquisar, o site procura cada material no Google Shopping, separa os anúncios do produto certo, divide o preço quando o anúncio é de um pacote, tira os preços muito fora da curva e faz a média. Cabo mais barato que o cobre que ele deveria ter fica de fora: costuma ser cabo fora da norma. Cada preço pesquisado vale por alguns dias para todos os usuários, com a data à vista, e depois é pesquisado de novo. Você escolhe usar o mais barato, o médio ou o mais caro, em tudo ou em cada material, e a escolha vai para o orçamento.</p>
<p>Se o Google não responder, aparece o último preço guardado, com a data. Material que você acrescenta também é pesquisado. O PDF e a mensagem só saem quando todos os itens têm preço. O frete não entra.</p>
<h2 id="dados">Seus dados</h2>
<p>A caixa da página inicial funciona sem conta. Montar circuitos e orçamentos é livre até 20/02/2027; depois será preciso ter cadastro, que é grátis. Guardar orçamento, pôr logo, clientes e agenda já pedem conta. Sem conta, o orçamento fica só no seu aparelho. Guardamos seu nome, usuário, e-mail, celular se você informar, os orçamentos que você mandar guardar, os dados e o logo da sua empresa, seus clientes e sua agenda. A senha fica embaralhada. Só você vê seus clientes no site. O administrador do site tem acesso à planilha onde tudo fica guardado. Não vendemos nem repassamos esses dados.</p>
<p>Cadastre só o que precisa para atender o cliente, e avise a ele que você guarda esses dados.</p>
<p>O texto da descrição é lido no seu aparelho. Ele não sai daí e não passa por inteligência artificial. Não escreva nome, endereço nem documento do cliente nele. Para apagar tudo, entre em <a href="../conta/dados/">Minha conta</a> e use Excluir conta. Isso apaga também empresa, clientes, agenda e orçamentos.</p>
<h2 id="contato">Contato</h2>
<form id="fcont" class="form"><div><label for="cnome">Nome</label><input id="cnome" autocomplete="name" maxlength="80" required></div><div><label for="cmail">E-mail</label><input id="cmail" type="email" autocomplete="email" maxlength="80" required></div><div><label for="cmsg">Mensagem</label><textarea id="cmsg" rows="5" maxlength="2000" required></textarea></div><div class="pote" aria-hidden="true"><label for="csite">Não preencha</label><input id="csite" tabindex="-1" autocomplete="off"></div><button class="botao">Enviar</button><p class="msg" id="mcont" role="status"></p></form></div>''',(),'../')
pag('404.html','Página não encontrada no Qual Fio','Página não encontrada','<div class="meio sec"><h1>Esta página não existe</h1><p>O endereço pode ter mudado. Volte ao início e faça seu orçamento.</p><p><a class="botao" href="./">Ir para o início</a></p></div>',(),'',False,f'<base href="{BASE}">')
s=open('404.html').read().replace('href="#conteudo"',f'href="{BASE}404.html#conteudo"');open('404.html','w').write(s)
# a página Quadro virou Projeto: o endereço antigo leva ao novo
os.makedirs('quadro',exist_ok=True);open('quadro/index.html','w').write('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Projeto | Qual Fio?</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../projeto/"><link rel="canonical" href="'+SITE+'projeto/"><p><a href="../projeto/">Ir para o projeto</a></p></html>\n')
exec(open('ferramentas/offline.py').read())
open('robots.txt','w').write(f'User-agent: *\nAllow: /\nDisallow: {BASE}admin/\nSitemap: {SITE}sitemap.xml\n')
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{SITE}{p}</loc></url>' for p in['']+[k+'/' for k,_ in ETAPAS]+['simulador/','simbolos/','manual-ferramentas/','montagens/','documentos/']+[f'montagens/{a}/' for a,_,_ in MONT]+[f'manual-ferramentas/{d[6]}/' for d in _M['D'] if _M['X'].get(d[2]) or d[6] in _IDX]+[f'manual-ferramentas/marca-{_sl(x)}/' for x in _MAR if sum(d[0]==x for d in _M['D'])>1]+EPIURL+GURL+['como-funciona/'])+'</urlset>\n')
open('manifest.webmanifest','w').write(json.dumps({'name':NOME,'short_name':NOME,'description':DES,'lang':'pt-BR','start_url':'./','display':'standalone','background_color':'#ff7a29','theme_color':'#ff7a29','icons':[{'src':f'icones/icone-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':p} for n,p in((192,'any'),(512,'any'),(512,'maskable'))]},ensure_ascii=False))
