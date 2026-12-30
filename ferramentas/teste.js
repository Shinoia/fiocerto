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
// preços
const L = FC.materiais(FC.exemplo()).lista, it = id => { const m = L.find(x => x.id === id); return { id, q: m.q, tem: m.tem, nao: m.nao }; };
let r = post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5')] }); a(r.ok && r.aviso); pr.SERPER_KEY = 'x';
const F = (title, price, source = 'Loja') => ({ title, price, source, link: 'https://loja.com/a' });
u.loja = q => /cabo/.test(q) ? [F('Cabo Flexível 2,5mm² 750V Rolo 100 Metros Azul', 'R$ 200,00'), F('Fio cabo 2,5 mm 100m preto', 'R$ 1.220,00'), F('Cabo flexivel 2.5mm 100m', 'R$ 240,00 agora'), F('Cabo 12,5mm 100m', 'R$ 9,00'), F('Cabo flex 2,5mm 50m', 'R$ 90,00'), F('Cabo PP 2,5mm 100m paralelo', 'R$ 300'), F('Cabo flexível 2,5mm 100 m', 'R$ 210,50')]
  : /disjuntor din mono/.test(q) ? [F('Disjuntor Din Monopolar 16A Curva C', 'R$ 10,00'), F('Kit 10 Disjuntor monopolar 16a', 'R$ 99,00'), F('Disjuntor monopolar 1p 160a', 'R$ 80,00'), F('Mini Disjuntor 1P 16A DIN', 'R$ 14,00')] : [];
r = post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5'), it('dj1_16'), it('octo')].filter(Boolean) });
const c = r.precos['cabo2.5'], d = r.precos['dj1_16']; a.equal(c.n, 3); a.equal(c.medio, 216.83); a.equal(c.menor, 200); a.equal(c.lojas.length, 3); a(c.lojas.some(l => l.preco === c.maior) && c.lojas.some(l => l.preco === c.menor)); a.equal(d.medio, 12); a.equal(d.n, 2); a(r.precos.octo.semPreco); a.equal(ab.PRECOS.d[1][1], '216,83');
const antes = u.n; post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5')] }); a.equal(u.n, antes); // não gasta de novo
Object.keys(ca).forEach(k => delete ca[k]); ab.PRECOS.d[1][5] = new Date(Date.now() - 2 * 864e5).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) + ' 10:00';
r = post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5')] }); a.equal(u.n, antes); a.equal(r.precos['cabo2.5'].lojas.length, 3); // 2 dias: vale para todos
ab.PRECOS.d[1][5] = '01/01/2020 10:00'; u.cod = 403; r = post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5')] }); a(r.precos['cabo2.5'].guardado && r.aviso); u.cod = 200; // sem crédito usa o guardado
for (let i = 0; i < 12; i++) r = post({ acao: 'precos', aparelho: 'zzz', itens: [0, 1, 2, 3, 4, 5].map(k => ({ id: 'k' + k, q: 'coisa ' + i + '-' + k, tem: [], nao: [] })) }); a(/sem conta/.test(r.aviso));
a.equal(g.valor_('R$ 1.234,50'), 1234.5); a.equal(g.valor_('R$ 189,90 agora'), 189.9);
// leitura
pr.GEMINI_KEY = 'x'; u.lido = { circuitos: [{ tipo: 'chu' }] }; a(post({ acao: 'ler', texto: 'um chuveiro de 7500' }).lido.circuitos.length === 1);
// contas elétricas conferidas à mão
const K = (t, x, rede = '127', fases = 2) => FC.circuito(Object.assign(FC.novo(t), x), { rede, fases });
let k = K('chu', { w: 7500 }); a.equal(k.dj, 40); a.equal(k.bit, 6); a.equal(k.polos, 2); // 34,1 A
k = K('chu', { w: 5500 }); a.equal(k.dj, 25); a.equal(k.bit, 4); // 2,5 mm² aguenta 24 A
k = K('chu', { w: 7500, bit: 4 }); a(k.avisos.length); a.equal(K('chu', { v: 'fn', w: 5500 }, '220').polos, 1); a(K('chu', {}, '127', 1).avisos.length); a(K('chu', { w: 40000 }).avisos.length);
FC.BIT.forEach(b => FC.DJ.forEach(dj => { const q = K('out', { bit: b, dj }); if (!q.avisos.length) a([17.5, 24, 32, 41, 57, 76, 101, 125, 151][FC.BIT.indexOf(b)] >= dj); }));
for (const rede of ['127', '220']) for (const fases of [1, 2, 3]) for (const dr of ['ger', 'ind']) for (const duto of ['emb', 'apa']) { const x = Object.assign(FC.exemplo(), { rede, fases, dr, duto, padrao: true, lamp: true }), m = FC.materiais(x); m.lista.forEach(i => a(i.qtd > 0 && i.q && i.emb && isFinite(i.qtd), i.n)); a(m.quadro.tam >= m.quadro.mods + m.quadro.reserva); }
const ler = require('../leitor.js').lerTexto, q = t => ler(t).circuitos.map(c => [c.tipo, c.qtd, c.w, c.dist, c.bit, c.dj, c.inter].join('/')).join(' ');
let y = ler('Casa com 8 pontos de luz, 12 tomadas, chuveiro de 7500 W a 15 metros da caixa, ar de 12000 BTU. Entrada bifásica com geral de 50.');
a.equal(q('Casa com 8 pontos de luz, 12 tomadas, chuveiro de 7500 W a 15 metros da caixa, ar de 12000 BTU. Entrada bifásica com geral de 50.'), 'luz/8/0/0/0/0/0 tom/12/0/0/0/0/0 chu/1/7500/15/0/0/0 ar/1/1200/0/0/0/0'); a.equal(y.fases, 2); a.equal(y.geral, 50); a.equal(y.sobra.length, 0, y.sobra.join());
a.equal(q('dois chuveiros de 5.500w com cabo de 6mm e disjuntor de 32A'), 'chu/1/5500/0/6/32/0 chu/1/5500/0/6/32/0');
a.equal(q('6 lâmpadas e 4 interruptores, 10 tomadas com cabo 2,5mm, 4 tomadas na cozinha, um cooktop de 7 kw'), 'luz/6/0/0/0/0/4 tom/10/0/0/2.5/0/0 coz/4/0/0/0/0/0 cook/1/7000/0/0/0/0');
a.equal(q('ar de 9 mil btus no quarto 220v, uma bomba, 3 spots'), 'ar/1/900/0/0/0/0 bomba/1/0/0/0/0/0 luz/3/0/0/0/0/0'); a(ler('uma jacuzzi com hidromassagem').sobra.length);
const N = t => g.pacote_(' ' + g.norma_(t) + ' ');
[['Kit 10 Conector Emenda Rápida 3 Vias', 10], ['10x Conector Alavanca 3 Vias', 10], ['10pcs Conectores De Fio', 10], ['4 Caixa De Luz Octogonal Simples 4x4', 4], ['2 Protetores Surto Dps 275v', 2], ['Conector 3 vias c/ 50 unidades', 50], ['Caixa de Luz 4x2 Embutir', 1], ['Disjuntor 16A Curva C', 1], ['Fita Isolante 19mm x 20m', 1], ['20 metros fita isolante', 1], ['Quadro Embutir 24 Disjuntores', 1], ['Conector de Porcelana 3 Polos', 1], ['4x4 caixa octogonal', 1], ['Kit Quadro com barramentos', 1], ['Rolo 100 Metros Cabo Flexível 2,5mm²', 1]].forEach(x => a.equal(N(x[0]), x[1], x[0]));
Object.keys(ca).forEach(k => delete ca[k]); const cb = FC.BIT.map(b => FC.materiais({ rede: '127', fases: 2, circ: [Object.assign(FC.novo('out'), { bit: b })] }).lista.find(m => m.id === 'cabo' + b));
u.loja = () => [F('Cabo Flexível 10mm 100m barato', 'R$ 304,10'), F('Cabo Flexível 10mm² 100m Sil', 'R$ 1.383,21')];
r = post({ acao: 'precos', aparelho: 'novo1', itens: [{ id: 'c', q: cb[4].q, tem: cb[4].tem, nao: cb[4].nao }] }); a.equal(r.precos.c.medio, 1383.21); a.equal(r.precos.c.n, 1);
const et = t => ler(t).circuitos.map(c => FC.etiqueta(Object.assign(FC.novo(c.tipo), { nome: c.nome }, c.local ? { local: c.local } : {}))).join();
a.equal(et('4 tomadas na sala, 3 tomadas no quarto, chuveiro da suíte, chuveiro, 5 lâmpadas, 2 tomadas na área externa'), 'Sala,Quarto,Suíte,Banheiro,Luz,Área externa');
// distribuidoras: tabelas em ordem e escolha da categoria
const { FC_DIS, FC_CAT } = require('../distribuidoras.js');
Object.values(FC_DIS).forEach(d => { a(/^https/.test(d.link) && d.norma && d.pag); Object.values(d.r).forEach(t => [1, 2, 3].forEach(f => (t[f] || []).forEach((l, i, v) => { a.equal(l.length, 5); if (i) a(l[1] >= v[i - 1][1] && l[2] > v[i - 1][2] && (!l[3] || l[3] >= v[i - 1][3]), d.n + l[0]); }))); });
const ct = (...x) => { const r = FC_CAT(...x); return r.c && r.c.cat + '/' + r.c.dj + '/' + r.c.bit; };
a.equal(ct('cemig', '127', 2, 15, 9, 41, 40), 'B1/63/16'); a.equal(ct('cemig', '127', 3, 60, 40, 105, 40), 'C4/125/50'); a.equal(ct('cpflp', '127', 1, 5, 4, 30, 25), 'A1/32/6'); a.equal(ct('celesc', '220', 3, 40, 35, 53, 40), 'C2/63/16'); a.equal(ct('enelsp', '127', 2, 18, 12, 55, 40), 'B4/63/16'); a.equal(ct('enelrj', '127', 3, 22, 15, 40, 40), 'C3/63/25'); a(!FC_CAT('neope', '220', 2, 5, 5, 20, 20).fases); a(!FC_CAT('cemig', '127', 1, 12, 8, 60, 40).c);
for (const dis in FC_DIS) for (const rede in FC_DIS[dis].r) for (const fases of [1, 2, 3]) { const m = FC.materiais(Object.assign(FC.exemplo(), { dis, rede, fases, padrao: true })), G = m.geral; if (G.nor.c && G.nor.c.dj <= 125) { a.equal(G.dj, G.nor.c.dj); a(G.bit >= G.nor.c.bit && !G.fraco, dis); } a.equal(m.lista.some(i => /^dps(175|p)$/.test(i.id)), !!FC_DIS[dis].dps); }
console.log('tudo certo:', L.length, 'materiais no exemplo');
