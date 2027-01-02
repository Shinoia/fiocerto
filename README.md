# Qual Fio?
Orçamento de instalação elétrica: o eletricista descreve o serviço, o site calcula cabos, disjuntores e quadro, e pesquisa o preço médio no Google.
- Conta de bitola, disjuntor e material: `calculo.js`
- Tabelas de entrada das distribuidoras, tiradas das normas: `distribuidoras.js`
- Como ligar cada circuito, com a fonte de cada um: `montagem.js`
- Defeitos, técnicas e ferramentas da caixa de texto: `problemas.js`
- Solar, motorhome e automação: `projetos.js` (contas) e `montagens.js` (tela)
- Projeto inteiro por uma frase e mudança por escrito: `lugares.js`
- Simulador de circuitos: `simulador.js`
- Manual e manutenção de ferramentas: `manual.js`
- Códigos de erro, comprar certo, MEI, preço da hora, quem pode fazer e tabelas: `ferramentas/guias.json` (dados), `ferramentas/paginas_guias.py` e `ferramentas/guias-base.js` (geram `guias.js`)
- Defeitos, aparelhos, Meu negócio e busca: `ferramentas/paginas_org.py`, `ferramentas/aparelhos.json`, `guiado.js`, `aparelho.js`, `busca.js`; favoritos e recentes em `comum.js`
- Demanda e fases, conta de luz e carregador de carro: `ferramentas/paginas_contas.py`, `demanda.js`, `conta-luz.js`, `carro.js`
- Consertos traduzidos do iFixit (CC BY-NC-SA 3.0, só enquanto o site for gratuito): `ferramentas/conserto.json`, `ferramentas/paginas_conserto.py`, fotos em `conserto/fotos/`
- Tela: `app.js` | Contas de usuário: `conta/` | Administração: `admin/`
- Pesquisa de preços, login: `apps-script/Codigo.gs`, ligado pelo endereço em `config.js`
- Montar as páginas: `python3 ferramentas/monta.py` | Logo e cartão: `python3 ferramentas/logo.py` | Testar: `node ferramentas/teste.js`

Versão: site 0054, planilha 0009. O registro de alterações fica na planilha.
