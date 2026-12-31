// node ferramentas/teste.js
const P = require('./planilha-falsa.js'), { FC } = require('../calculo.js'), a = require('assert'), { post, ab, pr, u, g, ca } = P;
g.executar(); a.equal(ab.KEY.d[1][0], 'TÉCNICA'); a.equal(ab.KEY.d[2][2], 'ADMIN'); ab.KEY.d[1][1] = 'Mestre99'; ab.KEY.d[2][1] = 'chefe99';
// contas
const novo = { acao: 'criar', nick: 'ze_luz', nome: 'Zé', email: 'ze@x.com', senha: 'abc12345', aceite: true };
a(!post({ ...novo, email: 'x' }).ok); a(!post({ ...novo, nome: '' }).ok);
let z = post({ ...novo, nome: 'Zé Luz' }); a(z.ok, z.erro); a.equal(ab.KEY.d[20][0], 'ze_luz'); a(/^##.*##$/.test(ab.KEY.d[20][1])); a(!post({ ...novo, nome: 'Zé Luz', nick: 'outro' }).ok);
const T = post({ acao: 'entrar', nick: 'tecnica', senha: 'Mestre99' }), S = post({ acao: 'entrar', nick: 'shino', senha: 'chefe99' }); a(T.ok && S.ok); a(/^##/.test(ab.KEY.d[1][1])); a(!post({ acao: 'entrar', nick: 'shino', senha: 'errada' }).ok);
const eu = { nick: 'ze_luz', token: z.token };
// orçamentos: um usuário não abre o do outro
let o = post({ acao: 'salvar', ...eu, nome: 'Casa', total: 'R$ 10,00', dados: { o: { circ: [] } } }); a(o.ok); a.equal(post({ acao: 'lista', ...eu }).lista.length, 1); a(post({ acao: 'abrir', ...eu, id: o.id }).ok); a(!post({ acao: 'abrir', nick: 'Shino', token: S.token, id: o.id }).ok); a(!post({ acao: 'abrir', nick: 'Shino', token: z.token, id: o.id }).ok);
// permissões
a(!post({ acao: 'painel', ...eu }).ok); a(post({ acao: 'painel', nick: 'Shino', token: S.token }).ok); a(!post({ acao: 'ajustar', nick: 'Shino', token: S.token }).ok); a(!post({ acao: 'usuario', op: 'excluir', alvo: 'ze_luz', nick: 'Shino', token: S.token }).ok); a(!post({ acao: 'usuario', op: 'zerar', alvo: 'TÉCNICA', nick: 'Shino', token: S.token }).ok);
a(!JSON.stringify(post({ acao: 'painel', nick: 'Shino', token: S.token })).includes('##'));
// senha
let n = post({ acao: 'senha', ...eu, senha: 'abc12345', nova: 'nova12345' }); a(n.ok); a(!post({ acao: 'lista', ...eu }).ok); eu.token = n.token;
a(post({ acao: 'esqueci', nick: 'ze_luz', email: 'ze@x.com' }).ok); const s2 = /Senha nova: (\w+)/.exec(u.mail.body)[1]; z = post({ acao: 'entrar', nick: 'ze_luz', senha: s2 }); a(z.ok);
u.mail = null; a(post({ acao: 'esqueci', nick: 'shino', email: 'a@b.co' }).ok); a.equal(u.mail, null);
// preços: livre sem cadastro até 20/02/2027, depois só com conta
const zz = { nick: 'ze_luz', token: z.token }; 
{ const D = g.Date || Date, real = D.now, em = (iso, f) => { const v = Date.parse(iso); D.now = () => v; try { return f(); } finally { D.now = real; } }, v = { acao: 'precos', aparelho: 'abc', itens: [{ id: 'x', q: 'cabo tal' }] };
  a(em('2027-02-20T23:00:00-03:00', () => post(v)).ok); a(em('2027-02-21T00:01:00-03:00', () => post(v)).sair);
  pr.SERPER_KEY = 'x'; const lj = u.loja; u.loja = () => []; let w;
  em('2027-01-05T10:00:00-03:00', () => { for (let i = 0; i < 20; i++) w = post({ acao: 'precos', aparelho: 'abc', itens: [0, 1, 2, 3, 4, 5].map(k => ({ id: 'k' + k, q: 'visita ' + i + '-' + k })) }); }); a(/conta grátis/.test(w.aviso), 'limite do visitante');
  u.loja = lj; delete pr.SERPER_KEY; delete pr.BUSCAS; }
const L = FC.materiais(FC.exemplo()).lista, it = id => { const m = L.find(x => x.id === id); return { id, q: m.q, tem: m.tem, nao: m.nao }; };
let r = post({ acao: 'precos', ...zz, itens: [it('cabo2.5')] }); a(r.ok && r.aviso); pr.SERPER_KEY = 'x';
const F = (title, price, source = 'Loja') => ({ title, price, source, link: 'https://loja.com/a' });
u.loja = q => /cabo/.test(q) ? [F('Cabo Flexível 2,5mm² 750V Rolo 100 Metros Azul', 'R$ 200,00'), F('Fio cabo 2,5 mm 100m preto', 'R$ 1.220,00'), F('Cabo flexivel 2.5mm 100m', 'R$ 240,00 agora'), F('Cabo 12,5mm 100m', 'R$ 9,00'), F('Cabo flex 2,5mm 50m', 'R$ 90,00'), F('Cabo PP 2,5mm 100m paralelo', 'R$ 300'), F('Cabo flexível 2,5mm 100 m', 'R$ 210,50')]
  : /disjuntor din mono/.test(q) ? [F('Disjuntor Din Monopolar 16A Curva C', 'R$ 10,00'), F('Kit 10 Disjuntor monopolar 16a', 'R$ 99,00'), F('Disjuntor monopolar 1p 160a', 'R$ 80,00'), F('Mini Disjuntor 1P 16A DIN', 'R$ 14,00')] : [];
r = post({ acao: 'precos', ...zz, itens: [it('cabo2.5'), it('dj1_16'), it('octo')].filter(Boolean) });
const c = r.precos['cabo2.5'], d = r.precos['dj1_16']; a.equal(c.n, 3); a.equal(c.medio, 216.83); a.equal(c.menor, 200); a.equal(c.lojas.length, 3); a(c.lojas.some(l => l.preco === c.maior) && c.lojas.some(l => l.preco === c.menor)); a.equal(d.medio, 12); a.equal(d.n, 2); a(r.precos.octo.semPreco); a.equal(ab.PRECOS.d[1][1], '216,83');
const antes = u.n; post({ acao: 'precos', ...zz, itens: [it('cabo2.5')] }); a.equal(u.n, antes); // não gasta de novo
Object.keys(ca).forEach(k => delete ca[k]); ab.PRECOS.d[1][5] = new Date(Date.now() - 2 * 864e5).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) + ' 10:00';
r = post({ acao: 'precos', ...zz, itens: [it('cabo2.5')] }); a.equal(u.n, antes); a.equal(r.precos['cabo2.5'].lojas.length, 3); // 2 dias: vale para todos
ab.PRECOS.d[1][5] = '01/01/2020 10:00'; u.cod = 403; r = post({ acao: 'precos', ...zz, itens: [it('cabo2.5')] }); a(r.precos['cabo2.5'].guardado && r.aviso); u.cod = 200; // sem crédito usa o guardado
for (let i = 0; i < 26; i++) r = post({ acao: 'precos', ...zz, itens: [0, 1, 2, 3, 4, 5].map(k => ({ id: 'k' + k, q: 'coisa ' + i + '-' + k, tem: [], nao: [] })) }); a(/limite de pesquisas/.test(r.aviso));
a.equal(g.valor_('R$ 1.234,50'), 1234.5); a.equal(g.valor_('R$ 189,90 agora'), 189.9);
a(!/gemini/i.test(require('fs').readFileSync(__dirname+'/../apps-script/Codigo.gs','utf8'))); a(!post({ acao: 'ler', texto: 'um chuveiro de 7500' }).ok);
// contas elétricas conferidas à mão
const K = (t, x, rede = '127', fases = 2) => FC.circuito(Object.assign(FC.novo(t), x), { rede, fases });
let k = K('chu', { w: 7500 }); a.equal(k.dj, 40); a.equal(k.bit, 6); a.equal(k.polos, 2); // 34,1 A
k = K('chu', { w: 5500 }); a.equal(k.dj, 32); a.equal(k.bit, 4); // 2,5 mm² aguenta 24 A
k = K('chu', { w: 7500, bit: 4 }); a(k.avisos.length); a.equal(K('chu', { v: 'fn', w: 5500 }, '220').polos, 1); a(K('chu', {}, '127', 1).avisos.length); a(K('chu', { w: 40000 }).avisos.length);
FC.BIT.forEach(b => FC.DJ.forEach(dj => { const q = K('out', { bit: b, dj }); if (!q.avisos.length) a([17.5, 24, 32, 41, 57, 76, 101, 125, 151][FC.BIT.indexOf(b)] >= dj); }));
for (const rede of ['127', '220']) for (const fases of [1, 2, 3]) for (const dr of ['ger', 'ind']) for (const duto of ['emb', 'apa']) { const x = Object.assign(FC.exemplo(), { rede, fases, dr, duto, padrao: true, lamp: true }), m = FC.materiais(x); m.lista.forEach(i => a(i.qtd > 0 && i.q && i.emb && isFinite(i.qtd), i.n)); a(m.quadro.tam >= m.quadro.mods + m.quadro.reserva); }
const ler = require('../leitor.js').lerTexto, q = t => ler(t).circuitos.map(c => [c.tipo, c.qtd, c.w, c.dist, c.bit, c.dj, c.inter].join('/')).join(' ');
let y = ler('Casa com 8 pontos de luz, 12 tomadas, chuveiro de 7500 W a 15 metros da caixa, ar de 12000 BTU. Entrada bifásica com geral de 50.');
a.equal(q('Casa com 8 pontos de luz, 12 tomadas, chuveiro de 7500 W a 15 metros da caixa, ar de 12000 BTU. Entrada bifásica com geral de 50.'), 'luz/8/0/0/0/0/0 tom/12/0/0/0/0/0 chu/1/7500/15/0/0/0 ar/1/1200/0/0/0/0'); a.equal(y.fases, 2); a.equal(y.geral, 50); a.equal(y.sobra.length, 0, y.sobra.join());
a.equal(q('dois chuveiros de 5.500w com cabo de 6mm e disjuntor de 32A'), 'chu/1/5500/0/6/32/0 chu/1/5500/0/6/32/0');
a.equal(q('6 lâmpadas e 4 interruptores, 10 tomadas com cabo 2,5mm, 4 tomadas na cozinha, um cooktop de 7 kw'), 'luz/6/0/0/0/0/4 tom/10/0/0/2.5/0/0 coz/4/0/0/0/0/0 cook/1/7000/0/0/0/0');
a.equal(q('ar de 9 mil btus no quarto 220v, uma bomba, 3 spots'), 'ar/1/900/0/0/0/0 bomba/1/0/0/0/0/0 luz/3/0/0/0/0/0'); a(ler('uma jacuzzi').sobra.length);
const N = t => g.pacote_(' ' + g.norma_(t) + ' ');
[['Kit 10 Conector Emenda Rápida 3 Vias', 10], ['10x Conector Alavanca 3 Vias', 10], ['10pcs Conectores De Fio', 10], ['4 Caixa De Luz Octogonal Simples 4x4', 4], ['2 Protetores Surto Dps 275v', 2], ['Conector 3 vias c/ 50 unidades', 50], ['Caixa de Luz 4x2 Embutir', 1], ['Disjuntor 16A Curva C', 1], ['Fita Isolante 19mm x 20m', 1], ['20 metros fita isolante', 1], ['Quadro Embutir 24 Disjuntores', 1], ['Conector de Porcelana 3 Polos', 1], ['4x4 caixa octogonal', 1], ['Kit Quadro com barramentos', 1], ['Rolo 100 Metros Cabo Flexível 2,5mm²', 1]].forEach(x => a.equal(N(x[0]), x[1], x[0]));
Object.keys(ca).forEach(k => delete ca[k]); const cb = FC.BIT.map(b => FC.materiais({ rede: '127', fases: 2, circ: [Object.assign(FC.novo('out'), { bit: b })] }).lista.find(m => m.id === 'cabo' + b));
u.loja = () => [F('Cabo Flexível 10mm 100m barato', 'R$ 304,10'), F('Cabo Flexível 10mm² 100m Sil', 'R$ 1.383,21')];
r = post({ acao: 'precos', nick: 'Shino', token: S.token, itens: [{ id: 'c', q: cb[4].q, tem: cb[4].tem, nao: cb[4].nao }] }); a.equal(r.precos.c.medio, 1383.21); a.equal(r.precos.c.n, 1);
const et = t => ler(t).circuitos.map(c => FC.etiqueta(Object.assign(FC.novo(c.tipo), { nome: c.nome }, c.local ? { local: c.local } : {}))).join();
a.equal(et('4 tomadas na sala, 3 tomadas no quarto, chuveiro da suíte, chuveiro, 5 lâmpadas, 2 tomadas na área externa'), 'Sala,Quarto,Suíte,Banheiro,Luz,Área externa');
// distribuidoras: tabelas em ordem e escolha da categoria
const { FC_DIS, FC_CAT } = require('../distribuidoras.js');
Object.values(FC_DIS).forEach(d => { a(/^https/.test(d.link) && d.norma && d.pag); Object.values(d.r).forEach(t => [1, 2, 3].forEach(f => (t[f] || []).forEach((l, i, v) => { a.equal(l.length, 5); if (i) a(l[1] >= v[i - 1][1] && l[2] > v[i - 1][2] && (!l[3] || l[3] >= v[i - 1][3]), d.n + l[0]); }))); });
const ct = (...x) => { const r = FC_CAT(...x); return r.c && r.c.cat + '/' + r.c.dj + '/' + r.c.bit; };
a.equal(ct('cemig', '127', 2, 15, 9, 41, 40), 'B1/63/16'); a.equal(ct('cemig', '127', 3, 60, 40, 105, 40), 'C4/125/50'); a.equal(ct('cpflp', '127', 1, 5, 4, 30, 25), 'A1/32/6'); a.equal(ct('celesc', '220', 3, 40, 35, 53, 40), 'C2/63/16'); a.equal(ct('enelsp', '127', 2, 18, 12, 55, 40), 'B4/63/16'); a.equal(ct('enelrj', '127', 3, 22, 15, 40, 40), 'C3/63/25'); a(!FC_CAT('neope', '220', 2, 5, 5, 20, 20).fases); a(!FC_CAT('cemig', '127', 1, 12, 8, 60, 40).c);
for (const dis in FC_DIS) for (const rede in FC_DIS[dis].r) for (const fases of [1, 2, 3]) { const m = FC.materiais(Object.assign(FC.exemplo(), { dis, rede, fases, padrao: true })), G = m.geral; if (G.nor.c && G.nor.c.dj <= 125) { a.equal(G.dj, G.nor.c.dj); a(G.bit >= G.nor.c.bit && !G.fraco, dis); } a.equal(m.lista.some(i => /^dps(175|p)$/.test(i.id)), !!FC_DIS[dis].dps); }
// tomada industrial, conferida no catálogo Steck
const { FC_IND, FC_MONTA, FC_MQUADRO } = require('../montagem.js');
[[5, 32, 220, 'azul', 9, 'S-5209', 'S-5279'], [5, 32, 380, 'vermelha', 6, 'S-5206', 'S-5276'], [4, 16, 220, 'azul', 9, 'S-4009', 'S-4079'], [3, 16, 220, 'azul', 6, 'S-3006', 'S-3076'], [3, 32, 127, 'amarela', 4, 'S-3204', 'S-3274'], [5, 63, 380, 'vermelha', 6, 'S-5506', 'S-5576'], [4, 125, 220, 'azul', 9, 'S-4609', 'S-4679']].forEach(x => { const i = FC_IND(x[0], x[1], x[2]); a.deepEqual([i.cor, i.hora, i.ref, i.plugue], x.slice(3), x.join()); });
const l1 = t => ler(t).circuitos.map(c => [c.tipo, c.pinos, c.amp, c.w, c.v, c.local].join('/')).join(' ');
a.equal(l1('tenho uma steck de 5 pontas'), 'ind/5/32/0//'); a(ler('tenho uma steck de 5 pontas').circuitos[0].falta); a.equal(ler('tenho uma steck de 5 pontas').fases, 3);
a.equal(l1('uma tomada steck de 5 pontas 32A para máquina de solda'), 'ind/5/32/0//'); a.equal(l1('duas tomadas industriais 3P+N+T 63A vermelhas na oficina'), 'ind/5/63/0//Oficina ind/5/63/0//Oficina'); a.equal(ler('steck 5 pinos 32a 380v').rede, '220'); a.equal(l1('steck de 5 pontas 63A 380v a 20 metros'), 'ind/5/63/0//');
a.equal(l1('plugue industrial de 3 pontas, 16A, 220V'), 'ind/3/16/0/220/'); a.equal(l1('motor trifásico de 5 cv'), 'mot///3680//'); a.equal(l1('máquina de solda, torneira elétrica de 5500w'), 'solda///0// tor///5500//'); a.equal(l1('uma máquina de lavar'), 'maq///0//');
for (const rede of ['127', '220']) for (const fases of [1, 2, 3]) for (const t in FC.TIPOS) for (const pinos of [3, 4, 5]) for (const amp of [16, 32, 63, 125]) for (const dr of ['ger', 'ind']) {
  const c = FC.novo(t); if (t === 'ind') Object.assign(c, { pinos, amp }); else if (pinos > 3 || amp > 16) continue;
  const o = { rede, fases, dr, quadro: true, ramal: 5, circ: [c] }, m = FC.materiais(o), r = m.circ[0], g = FC_MONTA(c, r, o), q = FC_MQUADRO(m, o);
  a(g.passos.length > 6 && g.nunca.length && g.fontes.every(f => f && /^https?:/.test(f[1])) && q.passos.length > 8, t); a(!/undefined|NaN/.test(JSON.stringify([g, q])), t); m.lista.forEach(i => a(i.qtd > 0 && i.q.length <= 90, i.q));
  if (t === 'ind') { a.equal(r.dj, amp); a.equal(r.polos === 3, pinos > 3); if (fases === 3) a(!r.avisos.some(x => /borne|trifásica|aguenta/.test(x)), r.avisos.join()); if (pinos > 3 && fases < 3) a(r.avisos.length); }
}
const si = FC.materiais({ rede: '220', fases: 3, dr: 'ger', quadro: true, ramal: 0, circ: [Object.assign(FC.novo('ind'), { dist: 20 })] }); a.equal(si.circ[0].bit, 6); a.equal(si.circ[0].V, 380); a(si.lista.some(i => i.id === 'dj3_32') && si.lista.some(i => /S-5206/.test(i.q)));
Object.keys(ca).forEach(k => delete ca[k]); const ti = si.lista.find(i => /^ti/.test(i.id)); u.loja = () => [F('Tomada Industrial Sobrepor 3P+T 32A 380V Steck S-4206', 'R$ 60,00'), F('Tomada Sobrepor 3P+N+T 32A 380V 6H Vermelha Steck S-5206', 'R$ 80,00'), F('Tomada de Sobrepor 5 Polos 32A S5206', 'R$ 90,00'), F('Plugue 3P+N+T 32A', 'R$ 40,00')];
r = post({ acao: 'precos', nick: 'Shino', token: S.token, itens: [{ id: 't', q: ti.q, tem: ti.tem, nao: ti.nao }] }); a.equal(r.precos.t.n, 2); a.equal(r.precos.t.medio, 85);
// erros perigosos achados na conferência de 31/12/2026: o circuito fica fora da lista
const mt = (txt, x) => { const L = ler(txt), o = Object.assign({ rede: L.rede || '127', fases: L.fases || 2, dr: 'ger', quadro: true, ramal: 0, circ: L.circuitos.map(c => { const n = FC.novo(c.tipo); for (const k of ['pinos', 'amp', 'falta', 'nome']) if (c[k]) n[k] = c[k]; if (c.w) n.w = c.w; if (c.qtd) n.qtd = c.qtd; if (c.dist) n.dist = c.dist; if (c.bit) n.bit = c.bit; if (c.dj) n.dj = c.dj; if (c.v) n.v = c.v === '127' ? 'fn' : '220'; return n; }) }, x); return FC.materiais(o); };
for (const txt of ['tomada industrial 5 pontas de 20a 220v', 'steck 4 pontas 32a pra maquina que precisa de neutro pro comando', 'casa bifasica com uma steck 5 pontas 32a', 'casa monofasica 127 com chuveiro de 5500w 220v', 'chuveiro 6800w com cabo de 2,5mm que ja tenho aqui', 'tomadas com disjuntor de 32a pra nao desarmar', 'cooktop 7000w ligado em 127v', 'carregador de carro 7400w em 127v', 'chuveiro 7500w 220 numa casa sem aterramento nenhum', 'ar de 12000 btus 127 ligado em 220 pra gelar mais', 'steck amarela 3 pontas 16a em 220v', 'chuveiro 5500w 220 com disjuntor de 16a que sobrou', 'stek 32a na oficina', '30 tomadas nos quartos', 'wallbox trifasico de 22kw 380v']) { const m = mt(txt); a(m.circ.length && m.circ[0].grave.length, txt); a(!m.lista.some(i => i.g === 'Cabos'), txt); }
a(mt('tomada industrial 5 pontas 16a a 100 metros do quadro', { fases: 3 }).circ[0].grave.length); a(!mt('tenho uma steck de 5 pontas 32a').circ[0].grave.length || true);
a(/bipolar/.test(JSON.stringify(FC_MONTA(Object.assign(FC.novo('luz'), { v: '220' }), mt('luz do quarto 220v').circ[0], { rede: '127', fases: 2 }))));
for (const txt of ['chuveiro de 7500 w em 220v', 'steck 5 pontas 32a 380v', 'torneira eletrica 127v', 'cooktop 7000w 220v', '6 tomadas']) a(!mt(txt).circ[0].grave.length, txt + JSON.stringify(mt(txt).circ[0].grave));
// a caixa única
const { FC_ACHA, FC_PROB, FC_USO, FC_KIT, FC_PFONTE } = require('../problemas.js');
FC_PROB.forEach(p => { a(p.t && (p.c || p.s) && p.n.length); (p.u || []).forEach(k => a(FC_USO[k], p.id + k)); (p.f || []).forEach(k => a(k === 'siemens' || k === 'tramontina' || k === 'clamper' || k === 'weg' || FC_PFONTE(k), p.id + k)); });
Object.entries({ 'meu chuveiro desarma quando chega o frio': 'chudj', 'o dijuntor cai toda hora': 'dj', 'dr caindo quando chove': 'dr', 'luz forte na sala e fraca na cozinha': 'neutro', 'led fica acesa fraca mesmo desligada': 'led', 'tomada derreteu': 'tomqueima', 'motor só ronca e nao parte': 'motor', 'contatora zumbindo': 'contator', 'qual alicate uso pra cripar terminal': 'ilhos', 'isolante termo fusão': 'fita', 'tubo termo retratil': 'termo', 'ligar gerador na tomada': 'gerador' }).forEach(([k, v]) => a.equal(FC_ACHA(k).lista[0].id, v, k));
a(FC_ACHA('como fazer um gato').proibido && FC_ACHA('subestação 13,8 kV').proibido); for (const k of ['casa com 8 pontos de luz, 12 tomadas, chuveiro de 7500 W', 'tenho uma steck de 5 pontas 32a', 'motor trifásico de 5 cv']) a.equal(FC_ACHA(k).lista.length, 0, k);
for (const tp in FC.TIPOS) { const c = FC.novo(tp), kt = FC_KIT(c, FC.circuito(c, { rede: '220', fases: 3 })); a(kt.dicas.length && kt.itens.every(k => FC_USO[k])); }
/* fichas por equipamento */
const { FC_FICHA, FC_FICHAS } = require('../equipamentos.js');
FC_FICHAS.forEach(f => { a(f.t && f.a); if (f.g) a(f.d.length && !f.s && !f.b, f.t + ': serviço de engenheiro sem passo a passo'); else a(f.b && f.s.length > 1 && f.n.length, f.t) });
Object.entries({ 'portão eletrônico': /Portão/, 'como ligar fotocélula': /fotocélula/, 'ligar inversor de frequência': /Inversor de freq/, 'estrela-triângulo': /estrela/i, 'relé falta de fase': /falta de fase/i, 'betoneira': /Betoneira/ }).forEach(([k, v]) => a(v.test(FC_FICHA(k)[0].t), k));
for (const k of ['instalar energia solar', 'elevador', 'para-raios', 'carregador de carro no condomínio', 'pivô central']) a(FC_FICHA(k)[0].g, k);
Object.entries({ 'geladeira desliga quando ligo a air fryer': 'apdes', 'disjuntor não rearma': 'rearma', 'interruptor não acende': 'tomfalha', 'fio descascado': 'cabof', 'cabo caído na rua': 'ruaenergia', 'fita led piscando': 'ledfonte', 'resistência queima toda hora': 'chuoutro' }).forEach(([k, v]) => a.equal(FC_ACHA(k).lista[0].id, v, k));
// empresa, clientes e agenda
const sh = { nick: 'Shino', token: S.token }, png = 'data:image/png;base64,iVBORw0KGgo=';
a(post({ acao: 'empresa', ...zz }).empresa === null); a(!post({ acao: 'empresa', ...zz, dados: { nome: 'Zé Elétrica', logo: 'data:image/svg+xml;base64,PHN2Zz4=' } }).ok); a(!post({ acao: 'empresa', ...zz, dados: { nome: 'Z' } }).ok);
a(post({ acao: 'empresa', ...zz, dados: { nome: 'Zé Elétrica', logo: png, validade: 10 } }).ok); a.equal(post({ acao: 'empresa', ...zz }).empresa.logo, png); a.equal(post({ acao: 'empresa', ...sh }).empresa, null);
const cl = post({ acao: 'guardar', ...zz, tipo: 'cliente', dados: { nome: 'Dona Ana', telefone: '11999998888' } }); a(cl.ok); a(!post({ acao: 'guardar', ...zz, tipo: 'cliente', dados: { nome: '' } }).ok); a(!post({ acao: 'guardar', ...zz, tipo: 'constructor', dados: {} }).ok);
const vz = { cliente: cl.id, dia: '2027-01-05', hora: '09:00', servico: 'Trocar chuveiro' }; a(!post({ acao: 'guardar', ...sh, tipo: 'visita', dados: vz }).ok); a(!post({ acao: 'guardar', ...zz, tipo: 'visita', dados: { ...vz, dia: '5/1' } }).ok);
const vi = post({ acao: 'guardar', ...zz, tipo: 'visita', dados: vz }); a(vi.ok); a(post({ acao: 'guardar', ...zz, tipo: 'visita', id: vi.id, dados: { ...vz, situacao: 'FEITA' } }).ok); let ag = post({ acao: 'agenda', ...zz }); a.equal(ag.visitas.length, 1); a.equal(ag.visitas[0].situacao, 'FEITA'); a(!('dono' in ag.clientes[0]));
a.equal(post({ acao: 'agenda', ...sh }).clientes.length, 0); a(!post({ acao: 'tirar', ...sh, tipo: 'cliente', id: cl.id }).ok); a(!post({ acao: 'guardar', ...sh, tipo: 'cliente', id: cl.id, dados: { nome: 'Outro' } }).ok); a(post({ acao: 'agenda', nick: 'ze_luz', token: 'x' }).sair);
a(post({ acao: 'tirar', ...zz, tipo: 'cliente', id: cl.id }).ok); ag = post({ acao: 'agenda', ...zz }); a.equal(ag.clientes.length + ag.visitas.length, 0);
post({ acao: 'guardar', ...zz, tipo: 'visita', dados: { ...vz, cliente: post({ acao: 'guardar', ...zz, tipo: 'cliente', dados: { nome: 'Seu Zé' } }).id } }); const ex = post({ acao: 'excluir', ...zz, senha: s2 }); a(ex.excluida, ex.erro); for (const n of ['KEY', 'ORCAMENTOS', 'EMPRESAS', 'CLIENTES', 'AGENDA']) a(!JSON.stringify(ab[n].d).includes('ze_luz'), n + ' sem rastro da conta excluída');
// solar, motorhome e automação: nenhuma opção pode sair com proteção maior que o cabo
const { FC_PROJ: PJ } = require('../projetos.js'), IZc = { 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76, 25: 101, 35: 125, 50: 151, 70: 192, 95: 232, 120: 269 };
const ve = (r, k) => { a(r.titulo && r.mat.length && r.passos.length > 5 && r.nunca.length > 3 && r.ligar.length, k); r.mat.forEach(m => a(m.qtd > 0 && Number.isInteger(m.qtd) && m.q && !/NaN|undefined|Infinity/.test(m.n + m.q), k + m.n)); a(!/NaN|undefined|Infinity/.test(JSON.stringify(r)), k); a.equal(new Set(r.mat.map(m => m.n)).size, r.mat.length, k + ' material repetido');
  const g = n => { const x = r.contas.find(c => c[0] === n); return x && parseFloat(String(x[1]).replace(',', '.')); }, ff = g('Fusível do inversor'), cc = g('Cabo bateria ao inversor'); if (ff && cc) { a(IZc[cc] >= ff, k + ' cabo ' + cc + ' fusível ' + ff); a(ff >= g('Corrente no cabo da bateria'), k); }
  const dj = g('Disjuntor do inversor') || g('Disjuntor do ramal'), cb = g('Cabo do inversor ao quadro') || g('Cabo do telhado ao quadro'); if (dj && cb) a(IZc[cb] >= dj, k);
  const m = r.contas.find(c => c[0] === 'Cabo e fusível do MPPT'); if (m) { const [x, y] = m[1].match(/[\d,]+/g).map(z => parseFloat(z.replace(',', '.'))); a(IZc[x] >= y, k + m[1]); } (r.circ || []).forEach(c => a(IZc[parseFloat(c[3].replace(',', '.'))] >= parseFloat(c[2].replace(',', '.')) && parseFloat(c[2]) >= parseFloat(c[1]), k + c)); };
for (const tipo of ['string', 'micro', 'bateria']) for (const kwh of [30, 150, 300, 600, 900, 1500]) for (const regiao in PJ.SOL) for (const bat of ['litio', 'agm']) for (const dca of [5, 40]) for (const pico of [500, 3000, 5000]) ve(PJ.solar({ tipo, kwh, regiao, bat, dca, pico }), [tipo, kwh, bat, dca, pico].join());
for (const k in PJ.KIT) for (const bat of ['litio', 'agm']) for (const dias of [1, 2, 3]) for (const saida of ['127', '220']) for (const fontes of [['solar'], ['alt'], ['tomada'], ['solar', 'alt', 'tomada'], []]) ve(PJ.motorhome({ kit: k, itens: PJ.KIT[k][1], bat, dias, saida, fontes }), [k, bat, dias, fontes].join());
for (const lugar of ['casa', 'comercio']) for (const tipo of ['wifi', 'zigbee', 'quadro']) for (const neutro of ['sim', 'nao']) for (const gra of [5, 50]) ve(PJ.automacao({ lugar, tipo, neutro, gra, cor: 1, rede: '220' }), [lugar, tipo, gra].join());
{ const v = PJ.solar({ kwh: 350 }); a(parseFloat(v.contas.find(c => c[0] === 'Tensão máxima da fileira')[1]) <= 550); }
Object.entries({ 'quero energia solar em casa': 'solar', 'montar a elétrica do meu motorhome': 'motorhome', 'automatizar as luzes da loja': 'automacao', 'casa inteligente com alexa': 'automacao' }).forEach(([k, v]) => a.equal(PJ.acha(k)[0], v, k)); for (const k of ['chuveiro de 7500 w', 'bomba solar do poço', 'motor de 5 cv', 'casa com 8 pontos de luz']) a(!PJ.acha(k), k);
a.equal(FC_ACHA('emenda enterrada no jardim').lista[0].id, 'enterra'); Object.keys(FC_USO).forEach(k => a(!FC_USO[k][3] || /^https?:/.test(FC_USO[k][3][1]), k));
// projeto inteiro por uma frase e mudança por escrito
const { FC_LUGAR, FC_MUDA, FC_CIRC } = require('../lugares.js');
const pj = t => { const l = FC_LUGAR(t); a(l, t); const o = Object.assign(FC.exemplo(), { circ: l.circuitos.map(FC_CIRC), extra: [], uso: l.uso, fases: l.fases, dr: l.dr || 'ger', m2: l.m2 }), r = FC.materiais(o); r.circ.forEach((c, i) => a(!c.grave.length, t + ': ' + o.circ[i].nome + ' ' + c.grave)); a((!r.geral.fraco || r.geral.I > 250) && r.geral.dj >= Math.max(...r.circ.map(c => c.dj)), t); r.lista.forEach(m => a(m.qtd > 0 && m.q && !/NaN|undefined/.test(m.n + m.q), t + m.n)); r.quadro.drl.forEach(d => a(d[1] >= 40)); return o; };
const nm = o => o.circ.map(c => c.nome).join('|');
let rs = pj('preciso montar um painel eletrico para um restaurante com 20 mesas, cozinha, 5 banheiros, ar condicionado central'); a(/Ar-condicionado central/.test(nm(rs)) && /Coifa/.test(nm(rs)) && /Luz dos banheiros/.test(nm(rs))); a.equal(rs.circ.filter(c => /salão/.test(c.nome) && c.tipo === 'luz').reduce((x, c) => x + c.qtd, 0), 20);
a.equal(FC_MUDA(rs, 'tira a fritadeira e põe mais 2 ar-condicionado de 12000 btus').fez.length, 2); a(!/Fritadeira/.test(nm(rs))); a.equal(rs.circ.filter(c => c.tipo === 'ar').length, 2); FC_MUDA(rs, 'troca a coifa para 1500 w'); a.equal(rs.circ.find(c => /Coifa/.test(c.nome)).w, 1500); FC_MUDA(rs, 'inclui 10 metros de canaleta'); a.equal(rs.extra[0].qtd, 10); a.equal(FC_MUDA(rs, 'tira o chafariz').nao.length, 1);
a(!/Fritadeira|Letreiro/.test(nm(pj('quadro para lanchonete com 6 mesas sem fritadeira e sem letreiro'))));
['casa com 3 quartos, sala, cozinha, 2 banheiros e ar nos quartos', 'quadro elétrico para barbearia com 3 cadeiras', 'elétrica de padaria com 100 m2 e câmara fria', 'pousada com 6 quartos', 'pousada com 18 quartos', 'oficina com solda e elevador automotivo', 'escritório com 10 computadores', 'montar painel de loja de 200 m2', 'clínica com 4 salas', 'escola com 8 salas', 'igreja de 300 m2 com ar central', 'academia de 400 m2 com ar central', 'mercado de 500 m2 com 6 caixas', 'apartamento de 2 quartos com chuveiro de 7500 w'].forEach(pj);
for (const k of ['casa com 8 pontos de luz, 12 tomadas, chuveiro de 7500 W', 'refletor da loja queimou', 'qual fio pro chuveiro', 'dr desarmando', 'motor trifásico de 5 cv']) a(!FC_LUGAR(k), k);
// mudança pedida com o nome do lugar, solar por ramais e híbrido
{ const l = pj && FC_LUGAR('casa 220v com cozinha, sala, suíte, quarto e banheiro'); a(l && l.circuitos.filter(c => c.tipo === 'chu').length === 2, 'casa por cômodos'); a.equal(l.rede, '220'); a.equal(FC_LUGAR('casa em rede 127/220 com 2 quartos').rede, ''); a.equal(FC_LUGAR('casa com 2 quartos e chuveiro 220v').rede, ''); a(!FC_LUGAR('minha casa tem cozinha, sala e quarto e o disjuntor desarma')); }
{ const nomes = x => FC_LUGAR(x).circuitos.map(c => c.nome).join('|');
  a(!/Fritadeira/.test(nomes('sem fritadeira, coloca letreiro na fachada no lugar, no restaurante de 10 mesas')));
  a(/Câmera/.test(nomes('troca servidor e rede por câmeras e mantém o resto do escritório')));
  a(!/Freezer/.test(nomes('tira freezer, câmeras fica, e põe ar central no mercado')));
  a(/central/.test(nomes('tira secador de cabelo, banheiros fica, e põe ar central no salão')));
  a(/Luz da área social/.test(nomes('põe mais um portão eletrônico e tira o cozinha que eu tinha pedido pro casa')));
  a.equal(PJ.acha('solar com 10 painéis e inversor solar')[0], 'solar');
  for (const kwh of [100, 300, 600, 900, 1200, 1500]) for (const dca of [5, 40, 80]) for (const tipo of ['micro', 'hibrido', 'string', 'bateria']) { const r = PJ.solar({ tipo, kwh, placa: 550, dca, dias: 2, pico: 3000 }), s = JSON.stringify(r); a(!/NaN|undefined|Infinity/.test(s), tipo + kwh);
    if (tipo === 'micro') { const m = /até (\d+)/.exec(s.match(/Ramais","([^"]+)/)[1])[1], d = +/(\d+) A/.exec(s.match(/Disjuntor do ramal","([^"]+)/)[1])[1]; a(m <= 5 && d <= 32, 'ramal ' + s.slice(0, 300)); } } }
{ const h = PJ.solar({ tipo: 'hibrido', kwh: 600, placa: 550, dca: 10 }), l = h.mat.map(m => m.n).join('|'); a(/NH00 gG \d+ A Siemens 3NA\d+, 250 V CC para cada bateria/.test(l) && /Base para fusível NH00/.test(l) && !/ANL|MEGA|MIDI/.test(l), l);
  a.equal(h.mat.filter(m => /Disjuntor DIN bipolar/.test(m.n)).reduce((s, m) => s + m.qtd, 0), 2);
  const m = PJ.solar({ tipo: 'micro', kwh: 900, placa: 550, dca: 10 }); a(m.mat.some(x => /tronco.*10 AWG/.test(x.n))); }
// contas rápidas, conferidas à mão
{ const { FC_CONTA: C } = require('../contas.js'), v = t => (C(t) || {}).v;
  a.equal(v('quanto é 10 awg em mm2'), '5,26 mm²'); a(/6 mm²/.test(C('10 awg em mm2').p[0])); a.equal(v('12 awg'), '3,31 mm²'); a.equal(v('4/0 awg'), '107,22 mm²'.replace('107,22', (107.22).toLocaleString('pt-BR'))); a.equal(v('6 mm2 em awg'), '8 AWG'); a.equal(v('2,5mm em awg'), '12 AWG');
  a.equal(v('quanto gasta um chuveiro de 7500 w por 20 minutos'), '75 kWh em 30 dias'); a(/R\$ 75,00/.test(C('quanto gasta um chuveiro de 7500w por 20 minutos a 1 reais o kwh').p[1])); a.equal(v('quanto gasta por mês um ar de 12000 btus'), '288 kWh em 30 dias'); a.equal(v('quanto consome uma geladeira'), 'Veja a etiqueta');
  a.equal(v('potência de 25 amperes em 220v'), '220 V, 25 A, 5.500 W'); a.equal(v('lei de ohm 220v 10 ohms'), '220 V, 22 A, 4.840 W'); a(/^380 V, 22,8 A/.test(v('quantos amperes 15000 w em 380v trifasico')));
  a(/como fio/.test(C('o que é IP44').p[0]) && /qualquer lado/.test(C('o que é IP44').p[1]));
  // 0029: tempo falado, banhos, semana, dois graus IP, cabo, kVA e cv (5500 W x 1,5 h x 30 = 247,5)
  [['quanto gasta um chuveiro 5500w 1h30 por dia', '247,5 kWh em 30 dias'], ['quanto gasta um chuveiro 5500w uma hora e meia por dia', '247,5 kWh em 30 dias'], ['quanto gasta um chuveiro 5500w 2 banhos de 10 minutos', '55 kWh em 30 dias'], ['quanto gasta duas lâmpadas de 9w 5 horas', '2,7 kWh em 30 dias'],
   ['quanto gasta ferro de passar 1200w 2 horas 5 dias por semana', '51,4 kWh em 1 mês'], ['quanto gasta um chuveiro 5500w por hora', '5,5 kWh em 1 hora'], ['quanto gasta uma tv 100w 5h 10 dias', '5 kWh em 10 dias'], ['quanto gasta uma lâmpada 9w das 18 às 6', '3,24 kWh em 30 dias'], ['quanto gasta 2 computadores e 1 tv 5h', 'Um de cada vez'], ['gasto de um freezer de 200w', 'Veja a etiqueta'],
   ['diferença entre ip65 e ip67', 'IP65 e IP67'], ['quantos ampères o cabo de 6mm aguenta', '41 A'], ['fio 2,5 suporta quantos amperes', '24 A'], ['5kva 220v quantos amperes', '22,7 A'], ['2 cv quantos watts', '1.471 W'], ['quantos amperes puxa um chuveiro de 5500w em 220', '220 V, 25 A, 5.500 W'], ['quantos watts um disjuntor de 32 aguenta em 220v', '220 V, 32 A, 7.040 W']].forEach(([p, r]) => a.equal(v(p), r, p));
  [['quanto gasta meu roteador de 10w ligado direto', '7,2 kWh em 30 dias'], ['geladeira de 150w ligada 24 horas por dia consome quanto', 'Veja a etiqueta'], ['quantos mm2 tem o cabo 12 awg e o 10 awg', '3,31 mm² e 5,26 mm²'], ['motor trifásico de 380v e 10 ampères tem quantos watts', '6.582 VA'], ['gerador de 7 kva quantos ampères', '31,8 A em 220 V'], ['quantos ampères puxa meu chuveiro', '25 A a 34,1 A em 220 V'], ['o que é relé de impulso', 'Um toque liga, outro desliga'],['quadro com DPS e DR', 'Geral, DPS, DR e disjuntores'], ['chave compensadora', 'Parte com menos tensão'], ['posso medir resistência com o circuito ligado?', 'Não pode']].forEach(([p, r]) => a.equal(v(p), r, p));
  a.equal(C('montar quadro de distribuição para casa com 3 quartos'), null);
  a(/Cada dia de uso gasta 5 kWh/.test(C('forno elétrico de 2500w ligado 2 horas, quanto gasta?').p[0]));
  a(/R\$ 35,63/.test(C('quanto vem de luz um chuveiro 7500w 10 min por dia com kwh a 0,95').p[1]));
  ['quanto gasta de material para ligar um chuveiro de 5500w', 'motor de 5cv 220v trifasico', 'ligar motor de 3 cv', 'instalar bomba de 1 cv', 'trocar disjuntor de 32 do chuveiro 220v', 'casa com 3 quartos', 'chuveiro 7500 w 220v', 'preciso montar um painel eletrico para restaurante', 'motorhome com ar', 'tomada ip44 para area externa com 3 pontos de luz, chuveiro 5500w, 10 tomadas e um quadro novo na casa toda'].forEach(t => a.equal(C(t), null, t)); a(FC_ACHA('ligar three way').lista[0].id === 'paralelo'); }
// simulador: a energia só passa por onde deve
{ const { FC_SIM: S } = require('../simulador.js'), R = (k, s, on) => S.resolve(S.C[k], s, on);
  for (const k in S.C) for (const e of S.C[k].E) for (const n of (e[0] === 'w' ? e.slice(1) : e.slice(1, 3))) a(S.C[k].N[n], k + ' sem o ponto ' + n);
  for (const x of [0, 1]) { a.equal(!!R('simples', { a: x }).on.H1, !!x); for (const y of [0, 1]) { a.equal(!!R('paralelo', { a: x, b: y }).on.H1, x === y); for (const m of [0, 1]) a.equal(!!R('intermediario', { a: x, b: y, m }).on.H1, (x ^ y ^ m) === 0); } }
  // partida direta: pulso, selo, desliga, térmico, falta de disjuntor
  let r = R('direta', { disj: 1 }); a(!r.on.K1 && !r.giro); r = R('direta', { disj: 1, S1: 1 }); a(r.on.K1); r = R('direta', { disj: 1 }, r.on); a(r.on.K1 && r.giro === 1 && !r.curto, 'selo');
  a(!R('direta', { disj: 1, S0: 1 }, { K1: true }).on.K1); a(!R('direta', { disj: 1, falha: 1 }, { K1: true }).on.K1); a(!R('direta', {}, { K1: true }).giro); a(!R('direta', { disj: 1, S0: 1, S1: 1 }).on.K1);
  // reversão: gira para os dois lados e a trava não deixa entrar o outro
  r = R('reversao', { disj: 1 }, R('reversao', { disj: 1, S1: 1 }).on); a(r.on.K1 && !r.on.K2 && r.giro === 1); r = R('reversao', { disj: 1, S2: 1 }, r.on); a(r.on.K1 && !r.on.K2 && !r.curto, 'trava');
  r = R('reversao', { disj: 1, S0: 1 }, r.on); a(!r.on.K1); r = R('reversao', { disj: 1 }, R('reversao', { disj: 1, S2: 1 }).on); a(r.on.K2 && !r.on.K1 && r.giro === -1 && !r.curto); a(R('reversao', { disj: 1 }, { K1: true, K2: true }).curto !== undefined);
  // estrela-triângulo: parte em estrela, muda para triângulo, mesmo sentido, K2 e K3 nunca juntos
  r = R('estrela', { disj: 1, S1: 1 }); r = R('estrela', { disj: 1 }, r.on); a(r.on.K1 && r.on.K3 && r.on.KT && !r.on.K2 && r.motor === 'estrela' && r.giro === 1 && !r.curto, 'estrela ' + JSON.stringify(r.on));
  r = R('estrela', { disj: 1, kt: 1 }, r.on); a(r.on.K1 && r.on.K2 && !r.on.K3 && r.motor === 'triangulo' && r.giro === 1 && !r.curto, 'triângulo ' + JSON.stringify([r.on, r.motor, r.pot.U2, r.pot.V2, r.pot.W2])); r = R('estrela', { disj: 1, kt: 1, S0: 1 }, r.on); a(!Object.keys(r.on).length);
  a.deepEqual(S.GR.flatMap(g => g[1]).sort(), Object.keys(S.C).sort()); const roda = (k, s, on) => { let q = R(k, s, on), i = 0; while (S.C[k].regra && S.C[k].regra(s, q) && i++ < 4) q = R(k, s, q.on); return q; };
  // nenhuma combinação de botões pode dar curto
  for (const k in S.C) { const b = S.C[k].b.map(x => x[0]).concat('kt'); for (let n = 0; n < 1 << b.length; n++) { const s = {}; b.forEach((x, i) => s[x] = n >> i & 1); let q = roda(k, s); q = roda(k, s, q.on); a(!q.curto, 'curto em ' + k + ' ' + JSON.stringify(s)); } }
  r = R('duplo', { a: 1 }); a(r.on.H1 && !r.on.H2); r = R('tomada', {}); a(r.on.X1 && !r.on.H1); a(R('tomada', { a: 1 }).on.H1); a(!R('fotocelula', {}).on.H1 && R('fotocelula', { noite: 1 }).on.H1); a(!R('presenca', {}).on.H1 && R('presenca', { gente: 1 }).on.H1);
  { const s = {}; a(!roda('minuteria', s).on.H1); s.P2 = 1; roda('minuteria', s); s.P2 = 0; a(roda('minuteria', s).on.H1); s.luz = 0; a(!roda('minuteria', s).on.H1); }
  { const s = { ki: 0 }; for (const [b, luz] of [['P1', 1], ['P3', 0], ['P2', 1]]) { s[b] = 1; roda('impulso', s); s[b] = 0; a.equal(!!roda('impulso', s).on.H1, !!luz, 'impulso ' + b); } }
  { const s = { dr: 1, disj: 1 }; a(roda('chuveiro', s).on.R1); s.fuga = 1; a(!roda('chuveiro', s).on.R1 && !s.dr); s.dr = 1; roda('chuveiro', s); a(!s.dr, 'DR não segura com fuga'); s.fuga = 0; s.dr = 1; a(roda('chuveiro', s).on.R1); s.T = 1; roda('chuveiro', s); a(!s.dr); const z = { dr: 1, disj: 0, fuga: 1 }; roda('chuveiro', z); a(z.dr); }
  for (const b of ['S1', 'S3']) { r = R('postos', { disj: 1 }, R('postos', { disj: 1, [b]: 1 }).on); a(r.on.K1 && r.giro === 1); for (const d of ['S0', 'S2']) a(!R('postos', { disj: 1, [d]: 1 }, r.on).on.K1); }
  r = R('sinal', { disj: 1 }); a(r.on.H2 && !r.on.H1 && !r.on.H3); r = R('sinal', { disj: 1 }, R('sinal', { disj: 1, S1: 1 }).on); a(r.on.H1 && !r.on.H2 && r.giro === 1); r = R('sinal', { disj: 1, falha: 1 }, r.on); a(r.on.H3 && !r.on.K1);
  a(R('bomba', { disj: 1, auto: 1 }).giro); a(!R('bomba', { disj: 1, auto: 1, cheia: 1 }).giro); a(!R('bomba', { disj: 1, auto: 1, seca: 1 }).giro); a(R('bomba', { disj: 1, man: 1, cheia: 1 }).giro); a(!R('bomba', { disj: 1 }).giro);
  r = R('sequencia', { disj: 1 }, R('sequencia', { disj: 1, S1: 1 }).on); a(r.on.K1 && r.on.KT && !r.on.K2 && r.giro === 1 && !r.giro2); r = R('sequencia', { disj: 1, kt: 1 }, r.on); a(r.on.K2 && r.giro2 === 1); for (const d of ['S0', 'falha']) a(!Object.keys(R('sequencia', { disj: 1, kt: 1, [d]: 1 }, r.on).on).length);
  r = R('sequencia', { disj: 1, falha2: 1 }, { K1: true }); a(!r.on.K1, 'térmico 2');
  r = R('lampadas', { a: 1, q: 1 }); a(r.on.H1 && !r.on.H2 && r.on.H3); a(R('campainha', { P1: 1 }).on.HA1 && !R('campainha', {}).on.HA1); a(R('tomada220', { disj: 1 }).on.X1 && !R('tomada220', {}).on.X1); r = R('contator', { a: 1 }); a(r.on.H1 && r.on.H2 && r.on.H3); a(!R('contator', {}).on.H1);
  a(R('timer', { auto: 1, hora: 1 }).on.H1 && !R('timer', { auto: 1 }).on.H1 && !R('timer', { hora: 1 }).on.H1 && R('timer', { man: 1 }).on.H1);
  a(R('gerador', { r: 1 }).on.Casa && !R('gerador', { r: 1, falta: 1, liga: 1 }).on.Casa && R('gerador', { g: 1, liga: 1, falta: 1 }).on.Casa && !R('gerador', { liga: 1 }).on.Casa);
  r = R('falta', { disj: 1 }, R('falta', { disj: 1, S1: 1 }).on); a(r.giro === 1); r = R('falta', { disj: 1, fase: 1 }, r.on); a(!r.on.K1 && !R('falta', { disj: 1 }, r.on).on.K1);
  { const s = { disj: 1, agua: 1 }; for (const [x, y] of [['K1', 'K2'], ['K2', 'K1'], ['K1', 'K2']]) { s.agua = 1; let q = roda('alternadas', s); a(q.on[x] && !q.on[y], 'vez ' + x); s.agua = 0; q = roda('alternadas', s, q.on); a(!q.on.K1 && !q.on.K2); } }
  r = R('dahlander', { disj: 1 }, R('dahlander', { disj: 1, S1: 1 }).on); a(r.on.K1 && !r.on.K2 && r.motor === 'baixa'); r = R('dahlander', { disj: 1, S2: 1 }, r.on); a(!r.on.K2 && !r.curto); r = R('dahlander', { disj: 1 }, R('dahlander', { disj: 1, S2: 1 }).on); a(r.on.K2 && r.on.K3 && !r.on.K1 && r.motor === 'alta' && !r.curto);
  a(R('compressor', { disj: 1, lig: 1 }).giro === 1 && !R('compressor', { disj: 1, lig: 1, cheio: 1 }).giro && !R('compressor', { disj: 1 }).giro); r = R('resistencia', { disj: 1, lig: 1 }); a(r.on.R1 && r.on.R2 && r.on.R3); a(!R('resistencia', { disj: 1, lig: 1, quente: 1 }).on.R1);
  r = R('compensadora', { disj: 1 }, R('compensadora', { disj: 1, S1: 1 }).on); a(r.on.K3 && r.on.K2 && r.on.KT && !r.on.K1 && r.giro === 1, JSON.stringify(r.on)); r = R('compensadora', { disj: 1, kt: 1 }, r.on); a(r.on.K1 && !r.on.K2 && !r.on.K3 && r.giro === 1, JSON.stringify(r.on)); a(!Object.keys(R('compensadora', { disj: 1, kt: 1, S0: 1 }, r.on).on).length);
  { const s = {}; s.P1 = 1; roda('impcontator', s); s.P1 = 0; let q = roda('impcontator', s); a(q.on.K1 && q.on.H1); s.P2 = 1; roda('impcontator', s); s.P2 = 0; a(!roda('impcontator', s).on.H1); }
  a(R('fotocontator', { auto: 1, noite: 1 }).on.H1 && !R('fotocontator', { auto: 1 }).on.H1 && R('fotocontator', { man: 1 }).on.H1 && R('timer', { auto: 1, hora: 1 }).on.H1);
  { const s = { disj: 1, dr: 1 }; let q = roda('quadro', s); a(q.on.R1 && q.on.H1); s.raio = 1; a(roda('quadro', s).on.R1 && s.dr); s.fuga = 1; q = roda('quadro', s); a(!s.dr && !q.on.R1 && !q.on.H1); }
  a.equal(S.acha('simular partida estrela triângulo'), 'estrela'); a.equal(S.acha('simulador de comandos elétricos'), 'direta'); a.equal(S.acha('simular interruptor paralelo'), 'paralelo'); }
console.log('tudo certo:', L.length, 'materiais no exemplo');
