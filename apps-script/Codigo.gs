/**
 * QUAL FIO?: orçamento de instalação elétrica.
 * Em EXECUTAR só aparece a função "executar". doGet e doPost são exigidas pelo Google: não rode.
 * Propriedades do script (Configurações do projeto):
 *   SERPER_KEY  pesquisa de preços no Google Shopping (serper.dev)
 *   RESEND_KEY  envio de e-mail (sem ela, sai pela conta Google dona da planilha)
 */
const VERSAO_PLANILHA = '0009';
const LIVRE_ATE = '2027-02-20'; // até este dia, orçamento e pesquisa de preço funcionam sem cadastro; depois, só com conta
const NOME = 'Qual Fio?';
const SITE = 'https://qualfio.com.br/';
const ORIGEM = 'Google Shopping 3'; // mude o número quando a conta da média mudar: os preços antigos deixam de valer
const REMETENTE = 'Qual Fio <qualfio@estudaevai.com.br>';
const CONTATO_EMAIL = 'contato@estudaevai.com.br';
const LINHA_USUARIOS = 21; // contas criadas no site ficam abaixo da linha 20
const CAB = {
  KEY: ['Usuário', 'Senha', 'Perfil', 'Celular', 'E-mail', 'Nome', 'Criado em', 'Último acesso', 'Situação'],
  AJUSTES: ['Ajuste', 'Valor', 'O que faz'],
  PRECOS: ['Pesquisa', 'Preço médio', 'Menor', 'Maior', 'Ofertas', 'Data', 'Origem', 'Lojas'],
  ORCAMENTOS: ['Código', 'Usuário', 'Nome', 'Data', 'Total', 'Dados'],
  EMPRESAS: ['Usuário', 'Nome da empresa', 'CNPJ', 'Telefone', 'E-mail', 'Endereço', 'Registro (CREA ou CFT)', 'Validade em dias', 'Condições', 'Logo', 'Atualizado em'],
  CLIENTES: ['Código', 'Usuário', 'Nome', 'Telefone', 'Endereço', 'Anotação', 'Atualizado em'],
  AGENDA: ['Código', 'Usuário', 'Cliente', 'Dia', 'Hora', 'Serviço', 'Quem vai', 'Situação', 'Atualizado em'],
  CONTATO: ['Data/hora', 'Nome', 'E-mail', 'Usuário', 'Mensagem'],
  LOG: ['Data/hora', 'Versão', 'Tipo', 'Descrição']
};
const AJUSTES = [
  ['Pesquisa ligada', 'SIM', 'SIM pesquisa preços no Google. NÃO usa só os preços guardados.'],
  ['Validade do preço', '7', 'Por quantos dias um preço pesquisado vale para todos, sem gastar crédito.'],
  ['Cobre por kg', '65', 'Cabo anunciado por menos que o cobre que ele teria não entra na média.'],
  ['Itens sem conta', '100', 'Quantos materiais cada aparelho sem cadastro pesquisa por dia, até 20/02/2027.'],
  ['Itens com conta', '150', 'Quantos materiais cada usuário pode pesquisar por dia.'],
  ['Teto por dia', '300', 'Total de pesquisas do site por dia. Protege os créditos.'],
  ['Aviso', '', 'Texto curto que aparece no topo do site. Vazio não mostra nada.']
];

function executar() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL); // pede as permissões que faltarem
  const ss = SpreadsheetApp.getActive(), key = aba_(ss, 'KEY'), aj = aba_(ss, 'AJUSTES');
  [['TÉCNICA', 'SUPREME'], ['Shino', 'ADMIN']].forEach(function (a, i) {
    if (!acha_(ss, a[0])) escreve_(key, 2 + i, [a[0], '', a[1], '', '', '', '', '', 'ATIVO']); // a senha você digita na planilha
  });
  const tem = linhas_(aj, 1).map(function (l) { return String(l[0]); });
  AJUSTES.forEach(function (a) { if (tem.indexOf(a[0]) < 0) escreve_(aj, aj.getLastRow() + 1, a); });
  ['PRECOS', 'ORCAMENTOS', 'EMPRESAS', 'CLIENTES', 'AGENDA', 'CONTATO', 'LOG'].forEach(function (n) { aba_(ss, n); });
  if (!ss.getSheetByName('PRECOS').getRange(1, 8).getValues()[0][0]) escreve_(ss.getSheetByName('PRECOS'), 1, CAB.PRECOS);
  comTrava_(function () { fechaKey_(key); });
  CacheService.getScriptCache().remove('ajustes');
  const falta = ['SERPER_KEY', 'RESEND_KEY'].filter(function (k) { return !props_().getProperty(k); });
  const senhas = linhas_(key, 2).filter(function (l) { return l[0] && !l[1]; }).map(function (l) { return l[0]; });
  const t = (falta.length ? 'Falta a chave: ' + falta.join(', ') + '. ' : 'Chaves encontradas. ') + (senhas.length ? 'Falta digitar a senha de: ' + senhas.join(' e ') + '.' : 'Senhas prontas.');
  ss.toast(t, NOME, 15);
  Logger.log(t);
}

function doGet() { return resposta_({ ok: true, versaoPlanilha: VERSAO_PLANILHA }); }

function doPost(e) {
  let r;
  try {
    const d = JSON.parse(e.postData.contents), ss = SpreadsheetApp.getActive();
    const livres = { aviso: aviso_, precos: precos_ };
    const comTrava = { criar: criar_, entrar: entrar_, esqueci: esqueci_, senha: senha_, excluir: excluir_, salvar: salvar_, lista: lista_, abrir: abrir_, apagar: apagar_, contato: contato_, empresa: empresa_, agenda: agenda_, guardar: guardar_, tirar: tirar_, painel: painel_, usuario: usuario_, ajustar: ajustar_ };
    const tem = function (o) { return Object.prototype.hasOwnProperty.call(o, d.acao); };
    if (tem(livres)) r = livres[d.acao](ss, d);
    else if (tem(comTrava)) r = comTrava_(function () { return comTrava[d.acao](ss, d); });
    else throw new Error('pedido desconhecido');
  } catch (err) {
    r = { ok: false, erro: 'Não deu certo agora. Tente de novo em alguns minutos.' };
    console.error(err);
  }
  r.versaoPlanilha = VERSAO_PLANILHA;
  return resposta_(r);
}

// ---------- preços ----------
function aviso_(ss) { const a = ajustes_(ss); return { ok: true, aviso: a.aviso, pesquisa: a.ligada && !!props_().getProperty('SERPER_KEY') }; }

/** Recebe até 8 materiais por vez e devolve o preço médio de cada um, com as lojas. */
function precos_(ss, d) {
  const u = sessao_(ss, d), livre = Date.now() < Date.parse(LIVRE_ATE + 'T23:59:59-03:00'); if (!u && !livre) return sair_(); // depois da data, só quem tem cadastro pesquisa
  const aj = ajustes_(ss), cache = CacheService.getScriptCache(), chave = props_().getProperty('SERPER_KEY');
  const itens = (Array.isArray(d.itens) ? d.itens : []).slice(0, 8).map(function (i) {
    const t = function (v) { return (Array.isArray(v) ? v : []).slice(0, 14).map(function (x) { return norma_(String(x).slice(0, 60)); }).filter(String); };
    const o = { id: String(i.id || '').slice(0, 90), q: limpa_(i.q, 90), tem: t(i.tem), nao: t(i.nao), cobre: 0 };
    const c = /^cabo flexivel ([\d.]+) ?mm2?\b/.exec(norma_(o.q)); if (c) o.cobre = Number(c[1]) * 100 * 0.0089 * aj.cobre; // rolo de 100 m: quanto vale só o cobre
    o.k = 'P3_' + base64_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify([o.q.toLowerCase(), o.tem, o.nao]), Utilities.Charset.UTF_8));
    return o;
  }).filter(function (o) { return o.q.length > 2; });
  if (!itens.length) return erro_('Nenhum material para pesquisar.');
  const saida = {}, novos = [];
  // preço ainda válido na planilha serve para todo mundo e não gasta crédito
  let guardados = null;
  const daPlanilha = function (o) {
    if (!guardados) { guardados = {}; linhas_(aba_(ss, 'PRECOS'), 8).forEach(function (l) { guardados[sem_(l[0]).trim()] = l; }); }
    const l = guardados[sem_(o.q).trim()], v = l ? valor_(l[1]) : 0; if (!v) return null;
    let lojas = []; try { lojas = JSON.parse(l[7] || '[]'); } catch (e) { /* sem lojas */ }
    return { medio: v, menor: valor_(l[2]) || v, maior: valor_(l[3]) || v, n: Number(l[4]) || 1, data: String(l[5]), lojas: lojas, velho: String(l[6]) !== ORIGEM };
  };
  itens.forEach(function (o) {
    const g = cache.get(o.k); if (g) { saida[o.id] = JSON.parse(g); return; }
    const p = daPlanilha(o); if (p && !p.velho && dias_(p.data) < aj.validade) { saida[o.id] = p; return; }
    novos.push(o);
  });
  let erro = '';
  if (novos.length && chave && aj.ligada) {
    const vez = comTrava_(function () { return u ? conta_('BUSCAS', 'u_' + sem_(u.nick), novos.length, aj.comConta, aj.teto)
      : conta_('BUSCAS', 'a_' + sem_(String(d.aparelho || '')).replace(/[^a-z0-9]/g, '').slice(0, 12), novos.length, aj.semConta, Math.floor(aj.teto * 0.7)); }); // visitante não gasta tudo: sobra para quem tem conta
    if (vez) erro = vez === 'teto' ? 'O site chegou ao limite de pesquisas de hoje.' : 'Você chegou ao limite de pesquisas de hoje.' + (u ? '' : ' Com a conta grátis o limite é maior.');
    else {
      const rs = UrlFetchApp.fetchAll(novos.map(function (o) {
        return { url: 'https://google.serper.dev/shopping', method: 'post', contentType: 'application/json', headers: { 'X-API-KEY': chave }, muteHttpExceptions: true, payload: JSON.stringify({ q: o.q, gl: 'br', hl: 'pt-br' }) };
      }));
      const guardar = [];
      rs.forEach(function (x, i) {
        const o = novos[i];
        if (x.getResponseCode() !== 200) { console.warn('pesquisa: ' + x.getResponseCode() + ' ' + x.getContentText().slice(0, 200)); erro = 'A pesquisa no Google não respondeu agora.'; return; }
        let r = null; try { r = resume_(JSON.parse(x.getContentText()).shopping || [], o); } catch (e) { console.warn(e.message); }
        if (!r) { r = { semPreco: true }; cache.put(o.k, JSON.stringify(r), 1800); saida[o.id] = r; return; }
        r.data = agora_(); cache.put(o.k, JSON.stringify(r), 21600); // vale 6 horas
        saida[o.id] = r; guardar.push([o.q, r]);
      });
      if (guardar.length) try { comTrava_(function () { guardaPrecos_(ss, guardar); }); } catch (e) { console.warn('precos: ' + e.message); }
    }
  } else if (novos.length) erro = 'A pesquisa no Google está desligada no momento.';
  // reserva: último preço guardado na planilha, sempre com a data
  const faltam = novos.filter(function (o) { return !saida[o.id] || saida[o.id].semPreco; });
  faltam.forEach(function (o) { const p = daPlanilha(o); if (p) { p.guardado = true; saida[o.id] = p; } });
  return { ok: true, precos: saida, aviso: erro };
}

/** Separa só as ofertas do produto certo, tira os preços fora da curva e faz a média. */
function resume_(ofertas, o) {
  const bate = function (t, alt) { return alt.split('|').some(function (a) {
    a = a.trim(); if (!a) return false; let p = t.indexOf(a);
    while (p >= 0) { // "2.5mm" não pode ser parte de "12.5mm", nem "10a" de "110a"
      const antes = t.charAt(p - 1), depois = t.charAt(p + a.length);
      if (!(/^\d/.test(a) && /[\d.]/.test(antes)) && !(/\d$/.test(a) && /\d/.test(depois)) && !(/^\d+ ?[a-z]$/.test(a) && /[a-z]/.test(depois))) return true;
      p = t.indexOf(a, p + 1);
    }
    return false; }); };
  const v = [];
  ofertas.slice(0, 60).forEach(function (f) {
    const t = ' ' + norma_(f.title) + ' ', qt = pacote_(t), p = Math.round(valor_(f.price) / qt * 100) / 100;
    if (!p || (qt === 1 && /\bkit\b/.test(t)) || p < o.cobre || !o.tem.every(function (a) { return bate(t, a); }) || o.nao.some(function (a) { return t.indexOf(a) >= 0; })) return;
    v.push({ loja: limpa_(f.source, 40), nome: limpa_(f.title, 110), preco: p, url: link_(f) });
  });
  if (!v.length) return null;
  v.sort(function (a, b) { return a.preco - b.preco; });
  const m = Math.floor(v.length / 2), med = v.length % 2 ? v[m].preco : (v[m - 1].preco + v[m].preco) / 2;
  const b = v.filter(function (x) { return x.preco >= med * 0.5 && x.preco <= med * 2; }), usa = b.length ? b : v;
  const media = usa.reduce(function (s, x) { return s + x.preco; }, 0) / usa.length;
  const perto = usa.slice().sort(function (a, c) { return Math.abs(a.preco - media) - Math.abs(c.preco - media); }).slice(0, 3);
  if (perto.indexOf(usa[0]) < 0) perto[perto.length < 3 ? perto.length : 2] = usa[0]; // mostra sempre a mais barata
  const caro = usa[usa.length - 1]; if (perto.indexOf(caro) < 0) perto.push(caro); // e a mais cara
  return { medio: Math.round(media * 100) / 100, menor: usa[0].preco, maior: usa[usa.length - 1].preco, n: usa.length, lojas: perto.sort(function (a, c) { return a.preco - c.preco; }) };
}
/** Dias passados desde uma data dd/MM/aaaa HH:mm. */
function dias_(t) { const m = /(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?/.exec(String(t)); return m ? (Date.now() - Date.UTC(+m[3], m[2] - 1, +m[1], Number(m[4] || 0) + 3, Number(m[5] || 0))) / 86400000 : 9999; }
function valor_(p) {
  if (typeof p === 'number') return p;
  const m = /(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?!\d)/.exec(String(p || '').replace(/\s/g, ''));
  return m ? Number(m[1].replace(/\./g, '') + '.' + (m[2] || '0')) : 0;
}
/** Quantas peças o anúncio vende: "kit 10 conectores", "10x conector", "conector c/ 10 unidades". */
function pacote_(t) {
  const m = /^\s*(?:(?:kit|pacote|combo|cartela|caixa)\s+)?(?:c\/\s*|com\s+)?(\d{1,3})\s*(?:x|unidades?|unid|un|pcs|pecas?|pc)?\s+(?!metros|polos|vias|modulos|disjuntores|amperes)(?=[a-z]{3})/.exec(t)
    || /\b(\d{1,3})\s*(?:unidades|unid|pecas|pcs)\b/.exec(t) || /\b(?:kit|pacote|cartela)\s+(?:c\/\s*|com\s+)?(\d{1,3})\s+(?=[a-z]{4})/.exec(t);
  const n = m ? Number(m[1]) : 1;
  return n > 1 && n <= 500 ? n : 1;
}
function link_(f) { const u = [f.link, f.productLink, f.product_link].filter(function (x) { return /^https?:\/\//.test(String(x)); })[0]; return u ? String(u).replace(/^http:/, 'https:').slice(0, 500) : ''; }
function norma_(t) { return sem_(t).replace(/²/g, '2').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, ' '); }
function guardaPrecos_(ss, l) {
  const sh = aba_(ss, 'PRECOS'), nomes = linhas_(sh, 1).map(function (x) { return String(x[0]).toLowerCase(); });
  const dinheiro = function (n) { return n.toFixed(2).replace('.', ','); };
  l.forEach(function (x) {
    let i = nomes.indexOf(x[0].toLowerCase()); if (i < 0) { i = nomes.length; nomes.push(x[0].toLowerCase()); }
    if (i < 1500) escreve_(sh, i + 2, [x[0], dinheiro(x[1].medio), dinheiro(x[1].menor), dinheiro(x[1].maior), String(x[1].n), x[1].data, ORIGEM, JSON.stringify(x[1].lojas)]);
  });
}

/** Conta o uso do dia por pessoa e no site. Devolve '' quando pode, 'pessoa' ou 'teto' quando passou. */
function conta_(nome, id, n, max, teto) {
  const hoje = agora_().slice(0, 10); let u = {};
  try { u = JSON.parse(props_().getProperty(nome) || '{}'); } catch (e) { /* recomeça */ }
  if (u.d !== hoje) u = { d: hoje, t: 0, a: {} };
  const ja = Number(Object.prototype.hasOwnProperty.call(u.a, id) ? u.a[id] : 0);
  if (ja + n > max) return 'pessoa';
  if (u.t + n > teto) return 'teto';
  if (Object.keys(u.a).length < 250) u.a[id] = ja + n; // a propriedade tem tamanho máximo
  u.t += n; props_().setProperty(nome, JSON.stringify(u));
  return '';
}

// ---------- contas ----------
function criar_(ss, d) {
  const nick = String(d.nick || '').trim(), senha = String(d.senha || '').trim(), nome = limpa_(d.nome, 60), email = String(d.email || '').trim().toLowerCase().slice(0, 80), cel = String(d.celular || '').replace(/\D/g, '');
  if (!/^[A-Za-z0-9_]{3,20}$/.test(nick)) return erro_('Usuário: de 3 a 20 letras, números ou _, sem espaço.');
  if (nome.length < 3) return erro_('Escreva seu nome.');
  if (!emailOk_(email)) return erro_('Confira o e-mail.');
  if (cel && !/^\d{10,11}$/.test(cel)) return erro_('Celular com DDD: 10 ou 11 números.');
  const ruim = senhaRuim_(senha); if (ruim) return erro_(ruim);
  if (!d.aceite) return erro_('Marque que você leu como usamos seus dados.');
  const c = CacheService.getScriptCache(), n = Number(c.get('novas') || 0);
  if (n >= 40) return erro_('Muitas contas novas agora. Tente em uma hora.');
  if (acha_(ss, nick)) return erro_('Este usuário já existe. Escolha outro.');
  const sh = aba_(ss, 'KEY');
  if (linhas_(sh, 5).some(function (l) { return String(l[4]).trim().toLowerCase() === email; })) return erro_('Já existe uma conta com este e-mail. Use Esqueci a senha.');
  c.put('novas', String(n + 1), 3600);
  if (sh.getMaxRows() < LINHA_USUARIOS) sh.insertRowsAfter(sh.getMaxRows(), LINHA_USUARIOS - sh.getMaxRows());
  escreve_(sh, Math.max(LINHA_USUARIOS, sh.getLastRow() + 1), [nick, fecha_(senha), 'USER', cel, email, nome, agora_(), agora_(), 'ATIVO']);
  return logado_(acha_(ss, nick));
}
function entrar_(ss, d) {
  fechaKey_(aba_(ss, 'KEY'));
  const u = confere_(ss, d.nick, d.senha);
  if (u.erro) return u;
  u.sh.getRange(u.linha, 8).setNumberFormat('@').setValue(agora_());
  return logado_(u);
}
function logado_(u) { return { ok: true, nick: u.nick, nome: u.nome, perfil: u.perfil, token: token_(u, Date.now() + (u.perfil === 'USER' ? 30 * 24 : 12) * 3600000) }; }
function senha_(ss, d) {
  const nova = String(d.nova || '').trim(), ruim = senhaRuim_(nova);
  if (ruim) return erro_(ruim);
  if (!sessao_(ss, d)) return sair_();
  const u = confere_(ss, d.nick, d.senha);
  if (u.erro) return erro_('A senha atual não confere.');
  u.senha = fecha_(nova);
  u.sh.getRange(u.linha, 2).setNumberFormat('@').setValue(u.senha);
  return logado_(u);
}
/** A própria pessoa exclui a conta. Pede a senha e apaga cadastro, empresa, clientes, agenda, orçamentos e mensagens. */
function excluir_(ss, d) {
  if (!sessao_(ss, d)) return sair_();
  const u = confere_(ss, d.nick, d.senha);
  if (u.erro) return erro_(/Muitas/.test(u.erro) ? u.erro : 'Senha errada. A conta não foi excluída.');
  if (u.perfil !== 'USER') return erro_('Conta de administrador não pode ser excluída pelo site.');
  apagaConta_(ss, u);
  log_(ss, 'Planilha', 'Uma pessoa excluiu a própria conta pelo site');
  return { ok: true, excluida: true };
}
function apagaConta_(ss, u) {
  const eu = sem_(u.nick);
  tiraLinhas_(ss.getSheetByName('ORCAMENTOS'), function (l) { return sem_(l[1]) === eu; });
  tiraLinhas_(ss.getSheetByName('EMPRESAS'), function (l) { return sem_(l[0]) === eu; });
  ['CLIENTES', 'AGENDA'].forEach(function (n) { tiraLinhas_(ss.getSheetByName(n), function (l) { return sem_(l[1]) === eu; }); });
  tiraLinhas_(ss.getSheetByName('CONTATO'), function (l) { return (!!l[3] && sem_(l[3]) === eu) || (!!u.email && l[2].toLowerCase() === u.email); });
  if (u.linha < LINHA_USUARIOS) u.sh.getRange(u.linha, 1, 1, 9).clearContent(); // não desloca as linhas de cima
  else u.sh.deleteRow(u.linha);
  tiraDoLog_(ss, u.nick);
}

/** Apaga as linhas de uma aba em que o teste dá certo, de baixo para cima. */
function tiraLinhas_(sh, teste) {
  const n = sh ? sh.getLastRow() : 0;
  if (n < 2) return 0;
  const v = sh.getRange(2, 1, n - 1, sh.getLastColumn()).getDisplayValues();
  let q = 0;
  for (let i = v.length - 1; i >= 0; i--) {
    if (!teste(v[i].map(function (x) { return String(x).trim(); }))) continue;
    try { sh.deleteRow(i + 2); } catch (e) { sh.getRange(i + 2, 1, 1, sh.getLastColumn()).clearContent(); } // a última linha solta não pode ser apagada
    q++;
  }
  return q;
}
/** Tira o nome da conta das linhas antigas do LOG. */
function tiraDoLog_(ss, nick) {
  const sh = ss.getSheetByName('LOG'), n = sh ? sh.getLastRow() : 0;
  if (n < 2) return;
  const quem = nick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(^|[Uu]suário |[Pp]rofessor |para |mudou |LIBERADO de |perfil de |senha de |conta |excluiu |excluirConta |entrarComo |liberar |liberou |bloqueou |tornou ADMIN |tornou USER )' + quem + '(?= |$)', 'g');
  sh.getRange(2, 4, n - 1, 1).getDisplayValues().forEach(function (l, i) {
    const novo = l[0].replace(re, '$1(conta excluída)');
    if (novo !== l[0]) sh.getRange(i + 2, 4).setValue(novo);
  });
}
function senhaRuim_(s) { return s.length < 6 || s.length > 60 ? 'A senha precisa ter de 6 a 60 letras ou números.' : /^[=+@-]/.test(s) || /^##/.test(s) ? 'A senha não pode começar com =, +, -, @ ou ##.' : ''; }
function emailOk_(e) { return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(e); }

/** Manda uma senha nova. A resposta é sempre a mesma, para ninguém descobrir quais contas existem. */
function esqueci_(ss, d) {
  const nick = String(d.nick || '').trim(), email = String(d.email || '').trim().toLowerCase();
  if (!nick || !emailOk_(email)) return erro_('Escreva o usuário e o e-mail do cadastro.');
  const c = CacheService.getScriptCache(), k = 'esq_' + sem_(nick).slice(0, 40), n = Number(c.get(k) || 0), g = Number(c.get('esq_geral') || 0);
  if (n >= 3) return erro_('Muitos pedidos para esta conta. Tente em 6 horas.');
  if (g >= 30) return erro_('Muitos pedidos agora. Tente em uma hora.');
  c.put(k, String(n + 1), 21600); c.put('esq_geral', String(g + 1), 3600);
  const u = acha_(ss, nick);
  if (u && u.perfil === 'USER' && !u.bloqueado && u.email === email) {
    const nova = senhaSorteada_();
    mandaEmail_(email, NOME + ' sua senha nova', 'Olá, ' + u.nome + '!\n\nVocê pediu uma senha nova no ' + NOME + '.\n\nUsuário: ' + u.nick + '\nSenha nova: ' + nova + '\n\nEntre em ' + SITE + 'conta/ com ela e depois troque por uma sua.\n\nNão foi você? A senha nova só chegou neste e-mail.');
    u.sh.getRange(u.linha, 2).setNumberFormat('@').setValue(fecha_(nova));
  }
  return { ok: true };
}

// ---------- orçamentos guardados ----------
function salvar_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  const dados = JSON.stringify(d.dados || null), nome = limpa_(d.nome, 60) || 'Orçamento', sh = aba_(ss, 'ORCAMENTOS');
  if (dados.length < 10 || dados.length > 45000) return erro_('Este orçamento é grande demais para guardar.');
  const ls = linhas_(sh, 2), i = d.id ? ls.findIndex(function (l) { return String(l[0]) === String(d.id) && sem_(l[1]) === sem_(u.nick); }) : -1;
  if (i < 0 && ls.filter(function (l) { return sem_(l[1]) === sem_(u.nick); }).length >= 40) return erro_('Você já tem 40 orçamentos. Apague um para guardar outro.');
  const id = i < 0 ? Utilities.getUuid().slice(0, 8) : String(d.id);
  escreve_(sh, i < 0 ? sh.getLastRow() + 1 : i + 2, [id, u.nick, nome, agora_(), limpa_(d.total, 20), dados]);
  return { ok: true, id: id };
}
function lista_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  return { ok: true, nome: u.nome, perfil: u.perfil, lista: linhas_(aba_(ss, 'ORCAMENTOS'), 5).filter(function (l) { return sem_(l[1]) === sem_(u.nick); }).map(function (l) { return { id: String(l[0]), nome: String(l[2]), data: String(l[3]), total: String(l[4]) }; }).reverse() };
}
function meu_(ss, u, id) { const sh = aba_(ss, 'ORCAMENTOS'), i = linhas_(sh, 2).findIndex(function (l) { return String(l[0]) === String(id) && sem_(l[1]) === sem_(u.nick); }); return i < 0 ? null : { sh: sh, linha: i + 2 }; }
function abrir_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  const o = meu_(ss, u, d.id); if (!o) return erro_('Orçamento não encontrado.');
  const l = o.sh.getRange(o.linha, 1, 1, 6).getValues()[0];
  return { ok: true, id: String(l[0]), nome: String(l[2]), dados: JSON.parse(l[5]) };
}
function apagar_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  const o = meu_(ss, u, d.id); if (!o) return erro_('Orçamento não encontrado.');
  o.sh.deleteRow(o.linha);
  return { ok: true };
}

// ---------- empresa, clientes e agenda: cada um só vê o que é seu ----------
/** Sem dados: devolve a empresa. Com dados: guarda. O logo já chega reduzido pelo site. */
function empresa_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  const sh = aba_(ss, 'EMPRESAS'), ls = linhas_(sh, 10), i = ls.findIndex(function (l) { return sem_(l[0]) === sem_(u.nick); }), x = d.dados;
  if (!x) { const l = ls[i]; return { ok: true, empresa: l ? { nome: String(l[1]), cnpj: String(l[2]), telefone: String(l[3]), email: String(l[4]), endereco: String(l[5]), registro: String(l[6]), validade: String(l[7]), condicoes: String(l[8]), logo: String(l[9]) } : null }; }
  const nome = limpa_(x.nome, 60), logo = String(x.logo || ''), val = parseInt(x.validade, 10);
  if (nome.length < 2) return erro_('Escreva o nome que sai no orçamento.');
  if (logo && (logo.length > 45000 || !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(logo))) return erro_('O logo não foi aceito. Use uma imagem PNG ou JPG.');
  escreve_(sh, i < 0 ? sh.getLastRow() + 1 : i + 2, [u.nick, nome, limpa_(x.cnpj, 20), limpa_(x.telefone, 20), limpa_(x.email, 80), limpa_(x.endereco, 120), limpa_(x.registro, 40), val > 0 && val < 366 ? String(val) : '', limpa_(x.condicoes, 500), logo, agora_()]);
  return { ok: true };
}
const FICHAS = {
  cliente: { aba: 'CLIENTES', max: 300, campos: { nome: 60, telefone: 20, endereco: 120, nota: 300 } },
  visita: { aba: 'AGENDA', max: 600, campos: { cliente: 8, dia: 10, hora: 5, servico: 120, quem: 60, situacao: 10 } }
};
function fichas_(ss, u, tipo) {
  const f = FICHAS[tipo], cs = Object.keys(f.campos);
  return linhas_(aba_(ss, f.aba), cs.length + 2).map(function (l, i) { const o = { id: String(l[0]), linha: i + 2, dono: sem_(l[1]) }; cs.forEach(function (c, j) { o[c] = String(l[j + 2]); }); return o; }).filter(function (o) { return o.id && o.dono === sem_(u.nick); });
}
function agenda_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  const so = function (t) { return fichas_(ss, u, t).map(function (o) { delete o.linha; delete o.dono; return o; }); };
  return { ok: true, clientes: so('cliente'), visitas: so('visita') };
}
function guardar_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  if (!Object.prototype.hasOwnProperty.call(FICHAS, d.tipo)) return erro_('Pedido desconhecido.');
  const f = FICHAS[d.tipo], x = d.dados || {}, v = Object.keys(f.campos).map(function (c) { return limpa_(x[c], f.campos[c]); }), ls = fichas_(ss, u, d.tipo);
  if (d.tipo === 'cliente' && v[0].length < 2) return erro_('Escreva o nome do cliente.');
  if (d.tipo === 'visita') {
    if (!fichas_(ss, u, 'cliente').some(function (c) { return c.id === v[0]; })) return erro_('Escolha um cliente.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v[1])) return erro_('Escolha o dia.');
    if (v[2] && !/^\d{2}:\d{2}$/.test(v[2])) return erro_('Confira a hora.');
    if (['MARCADA', 'FEITA'].indexOf(v[5]) < 0) v[5] = 'MARCADA';
  }
  const velha = d.id ? ls.filter(function (o) { return o.id === String(d.id); })[0] : null;
  if (d.id && !velha) return erro_('Não encontrado. Abra a página de novo.');
  if (!velha && ls.length >= f.max) return erro_('Você chegou ao limite de ' + f.max + '. Apague os antigos.');
  const sh = aba_(ss, f.aba), id = velha ? velha.id : Utilities.getUuid().slice(0, 8);
  escreve_(sh, velha ? velha.linha : sh.getLastRow() + 1, [id, u.nick].concat(v, [agora_()]));
  return { ok: true, id: id };
}
/** Apagar um cliente apaga também as visitas dele. */
function tirar_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  if (!Object.prototype.hasOwnProperty.call(FICHAS, d.tipo)) return erro_('Pedido desconhecido.');
  const o = fichas_(ss, u, d.tipo).filter(function (x) { return x.id === String(d.id); })[0];
  if (!o) return erro_('Não encontrado. Abra a página de novo.');
  aba_(ss, FICHAS[d.tipo].aba).deleteRow(o.linha);
  if (d.tipo === 'cliente') fichas_(ss, u, 'visita').filter(function (v) { return v.cliente === o.id; }).reverse().forEach(function (v) { aba_(ss, 'AGENDA').deleteRow(v.linha); });
  return { ok: true };
}

// ---------- contato ----------
function contato_(ss, d) {
  if (d.site) return { ok: true }; // campo escondido preenchido = robô
  const nome = limpa_(d.nome, 80), email = String(d.email || '').trim().slice(0, 80), msg = limpa_(d.mensagem, 2000), nick = limpa_(d.nick, 20);
  if (nome.length < 3) return erro_('Escreva seu nome.');
  if (!emailOk_(email)) return erro_('Confira o e-mail.');
  if (msg.length < 5) return erro_('Escreva sua mensagem.');
  const c = CacheService.getScriptCache(), n = Number(c.get('contatos') || 0);
  if (n >= 20) return erro_('Recebemos muitas mensagens agora. Tente em uma hora.');
  c.put('contatos', String(n + 1), 3600);
  const sh = aba_(ss, 'CONTATO'); sh.insertRowBefore(2);
  escreve_(sh, 2, [agora_(), nome, email, nick, msg]);
  try { mandaEmail_(CONTATO_EMAIL, NOME + ' mensagem de ' + nome, 'Nome: ' + nome + '\nE-mail: ' + email + '\nUsuário: ' + (nick || 'sem conta') + '\n\n' + msg, email); } catch (e) { console.warn('aviso: ' + e.message); }
  return { ok: true };
}
/** Sai pelo Resend. Sem a chave, sai pela conta Google dona da planilha. */
function mandaEmail_(para, assunto, corpo, responder) {
  const chave = String(props_().getProperty('RESEND_KEY') || '').trim();
  if (!chave) { MailApp.sendEmail({ to: para, subject: assunto, body: corpo, name: NOME, replyTo: responder || CONTATO_EMAIL }); return; }
  const r = UrlFetchApp.fetch('https://api.resend.com/emails', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + chave }, muteHttpExceptions: true,
    payload: JSON.stringify({ from: REMETENTE, to: [para], reply_to: responder || CONTATO_EMAIL, subject: assunto, text: corpo }) });
  if (r.getResponseCode() >= 300) throw new Error('Resend ' + r.getResponseCode());
}

// ---------- administração ----------
function painel_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  if (u.perfil === 'USER') return erro_('Área só para administradores.');
  const dia = function (n) { let x = {}; try { x = JSON.parse(props_().getProperty(n) || '{}'); } catch (e) { /* vazio */ } return x.d === agora_().slice(0, 10) ? x.t : 0; }, orc = {};
  linhas_(aba_(ss, 'ORCAMENTOS'), 2).forEach(function (l) { const k = sem_(l[1]); orc[k] = (orc[k] || 0) + 1; });
  return { ok: true, nick: u.nick, perfil: u.perfil, buscas: dia('BUSCAS'), ajustes: ajustes_(ss),
    chaves: { preco: !!props_().getProperty('SERPER_KEY'), email: !!props_().getProperty('RESEND_KEY') },
    usuarios: linhas_(aba_(ss, 'KEY'), 9).filter(function (l) { return String(l[0]).trim(); }).map(function (l) { return { nick: String(l[0]), perfil: String(l[2]), celular: String(l[3]), email: String(l[4]), nome: String(l[5]), criado: String(l[6]), ultimo: String(l[7]), bloqueado: String(l[8]) === 'BLOQUEADO', orcamentos: orc[sem_(l[0])] || 0 }; }) };
}
/** ADMIN bloqueia, libera e zera senha de contas comuns. SUPREME também muda perfil e exclui. */
function usuario_(ss, d) {
  const eu = sessao_(ss, d); if (!eu) return sair_();
  if (eu.perfil === 'USER') return erro_('Área só para administradores.');
  const u = acha_(ss, d.alvo), sup = eu.perfil === 'SUPREME'; let extra = {};
  if (!u) return erro_('Usuário não encontrado.');
  if (u.nick === eu.nick || u.perfil === 'SUPREME' || (!sup && u.perfil !== 'USER')) return erro_('Você não pode mudar esta conta.');
  const nomes = { bloquear: 'bloqueou', liberar: 'liberou', zerar: 'zerou senha de', admin: 'tornou ADMIN', comum: 'tornou USER', excluir: 'excluiu' };
  if (!Object.prototype.hasOwnProperty.call(nomes, d.op)) return erro_('Pedido desconhecido.');
  if (['admin', 'comum', 'excluir'].indexOf(d.op) >= 0 && !sup) return erro_('Só a conta TÉCNICA pode fazer isso.');
  if (d.op === 'bloquear' || d.op === 'liberar') u.sh.getRange(u.linha, 9).setValue(d.op === 'liberar' ? 'ATIVO' : 'BLOQUEADO');
  if (d.op === 'zerar') { extra.senha = senhaSorteada_(); u.sh.getRange(u.linha, 2).setNumberFormat('@').setValue(fecha_(extra.senha)); }
  if (d.op === 'admin' || d.op === 'comum') u.sh.getRange(u.linha, 3).setValue(d.op === 'admin' ? 'ADMIN' : 'USER');
  if (d.op === 'excluir') {
    if (u.linha < LINHA_USUARIOS) return erro_('Contas do topo só pela planilha.');
    apagaConta_(ss, u);
  }
  log_(ss, 'Planilha', eu.nick + ' ' + nomes[d.op] + ' ' + (d.op === 'excluir' ? 'uma conta' : u.nick));
  extra.ok = true; return extra;
}
/** Só o SUPREME muda os ajustes. */
function ajustar_(ss, d) {
  const u = sessao_(ss, d); if (!u) return sair_();
  if (u.perfil !== 'SUPREME') return erro_('Só a conta TÉCNICA pode mudar os ajustes.');
  const novo = { 'Pesquisa ligada': d.ligada ? 'SIM' : 'NÃO', 'Aviso': limpa_(d.aviso, 200) }, nums = { 'Validade do preço': d.validade, 'Cobre por kg': d.cobre, 'Itens com conta': d.comConta, 'Teto por dia': d.teto };
  for (const k in nums) { const n = parseInt(nums[k], 10); if (!(n >= 0 && n <= 5000)) return erro_(k + ': de 0 a 5000.'); novo[k] = String(n); }
  const sh = aba_(ss, 'AJUSTES');
  linhas_(sh, 1).forEach(function (l, i) { const k = String(l[0]).trim(); if (Object.prototype.hasOwnProperty.call(novo, k)) sh.getRange(i + 2, 2).setNumberFormat('@').setValue(novo[k]); });
  CacheService.getScriptCache().remove('ajustes');
  log_(ss, 'Planilha', 'Ajustes do site alterados por ' + u.nick);
  return { ok: true };
}
function ajustes_(ss) {
  const cache = CacheService.getScriptCache(), g = cache.get('ajustes');
  if (g) return JSON.parse(g);
  const m = {}, sh = ss.getSheetByName('AJUSTES');
  (sh ? linhas_(sh, 2) : []).forEach(function (l) { m[String(l[0]).trim()] = String(l[1]).trim(); });
  const num = function (k, p) { const n = parseInt(m[k], 10); return n >= 0 ? Math.min(n, 5000) : p; };
  const a = { ligada: !/^n/i.test(m['Pesquisa ligada'] || 'SIM'), validade: num('Validade do preço', 7), cobre: num('Cobre por kg', 65), comConta: num('Itens com conta', 150), semConta: num('Itens sem conta', 100), teto: num('Teto por dia', 300), aviso: limpa_(m['Aviso'], 200) };
  cache.put('ajustes', JSON.stringify(a), 300);
  return a;
}

// ---------- entrada ----------
function acha_(ss, nick) {
  const sh = ss.getSheetByName('KEY'), alvo = sem_(nick).trim(); // "tecnica" sem acento também entra
  if (!sh || !alvo) return null;
  const ls = linhas_(sh, 9);
  for (let i = 0; i < ls.length; i++) if (sem_(ls[i][0]).trim() === alvo) return { sh: sh, linha: i + 2, nick: String(ls[i][0]).trim(), senha: String(ls[i][1]), perfil: String(ls[i][2]).trim().toUpperCase() || 'USER', email: String(ls[i][4]).trim().toLowerCase(), nome: String(ls[i][5]) || String(ls[i][0]), bloqueado: String(ls[i][8]).trim().toUpperCase() === 'BLOQUEADO' };
  return null;
}
/** Confere a senha. Depois de 6 erros seguidos, espera 10 minutos. */
function confere_(ss, nick, senha) {
  const cache = CacheService.getScriptCache(), k = 'erro_' + sem_(nick).trim().slice(0, 40), n = Number(cache.get(k) || 0);
  if (n >= 6) return erro_('Muitas tentativas. Espere 10 minutos e tente de novo.');
  const u = acha_(ss, nick);
  if (!u || u.bloqueado || !senhaCerta_(u.senha, String(senha || '').trim())) { cache.put(k, String(n + 1), 600); return erro_('Usuário ou senha não confere.'); }
  cache.remove(k);
  return u;
}
/** Comprovante de entrada: vence sozinho e muda quando a senha muda. */
function token_(u, vence) { return vence + '.' + base64_(Utilities.computeHmacSha256Signature(sem_(u.nick) + '|' + u.senha + '|' + vence, segredoSenha_(), Utilities.Charset.UTF_8)); }
function sessao_(ss, d) {
  const v = Number(String(d.token || '').split('.')[0]), u = acha_(ss, d.nick);
  return u && !u.bloqueado && fechada_(u.senha) && v > Date.now() && token_(u, v) === d.token ? u : null;
}

// ================= SENHAS EMBARALHADAS =================
/* Na planilha a senha fica assim: ##sal.código##. Ninguém consegue ler, nem quem abre a planilha.
   Digitou uma senha nova na KEY? Ela é embaralhada no próximo login ou ao rodar o menu Executar.
   A propriedade SEGREDO_SENHA faz parte do código: se for apagada, todas as senhas param de valer. */
function segredoSenha_() {
  const p = props_(); let s = p.getProperty('SEGREDO_SENHA');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SEGREDO_SENHA', s); }
  return s;
}
function fechada_(v) { return /^##[0-9a-f]{12}\.[\w-]{43}##$/.test(String(v)); }
function codigoSenha_(sal, senha) { return base64_(Utilities.computeHmacSha256Signature(sal + '|' + senha, segredoSenha_(), Utilities.Charset.UTF_8)); }
function fecha_(senha) { const sal = Utilities.getUuid().replace(/-/g, '').slice(0, 12); return '##' + sal + '.' + codigoSenha_(sal, String(senha)) + '##'; }
function senhaCerta_(guardada, digitada) {
  if (!digitada || !fechada_(guardada)) return false;
  const p = guardada.slice(2, -2).split('.');
  return codigoSenha_(p[0], digitada) === p[1];
}
function fechaKey_(key) {
  linhas_(key, 2).forEach(function (l, i) {
    const s = String(l[1]).trim();
    if (String(l[0]).trim() && s && !fechada_(s)) key.getRange(i + 2, 2).setNumberFormat('@').setValue(fecha_(s));
  });
}

/** Senha nova sorteada, sem letras que confundem (l, i, o, 0, 1). */
function senhaSorteada_() {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789', b = Utilities.computeHmacSha256Signature(Utilities.getUuid(), segredoSenha_(), Utilities.Charset.UTF_8);
  let s = '';
  for (let i = 0; i < 8; i++) s += c[(b[i] & 255) % c.length];
  return s;
}

// ---------- apoio ----------
function resposta_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function comTrava_(fn) { const t = LockService.getScriptLock(); t.waitLock(20000); try { return fn(); } finally { t.releaseLock(); } }
function props_() { return PropertiesService.getScriptProperties(); }
function agora_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm'); }
function base64_(b) { return Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); }
function sem_(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function erro_(t) { return { ok: false, erro: t }; }
function sair_() { return { ok: false, sair: true, erro: 'Entre de novo.' }; }
function limpa_(t, max) { return String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/^[\s=+\-@]+/, '').trim().slice(0, max); }
function linhas_(sh, cols) { const n = sh.getLastRow(); return n < 2 ? [] : sh.getRange(2, 1, n - 1, cols).getValues(); }
function log_(ss, tipo, texto) { const sh = aba_(ss, 'LOG'); sh.insertRowBefore(2); escreve_(sh, 2, [agora_(), 'P-' + VERSAO_PLANILHA, tipo, texto]); }
function aba_(ss, nome) {
  let sh = ss.getSheetByName(nome);
  if (sh) return sh;
  sh = ss.insertSheet(nome);
  escreve_(sh, 1, CAB[nome]);
  sh.getRange(1, 1, 1, CAB[nome].length).setFontSize(13).setFontWeight('bold');
  sh.setFrozenRows(1);
  CAB[nome].forEach(function (c, i) { sh.setColumnWidth(i + 1, /^(Descrição|O que faz|Mensagem|Senha|Dados|Pesquisa)/.test(c) ? 460 : 180); });
  return sh;
}
function escreve_(sh, linha, valores) {
  if (sh.getMaxRows() < linha) sh.insertRowsAfter(sh.getMaxRows(), linha - sh.getMaxRows());
  sh.getRange(linha, 1, 1, valores.length).setNumberFormat('@').setValues([valores]).setFontSize(10).setFontWeight('normal').setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
}
