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
const c = r.precos['cabo2.5'], d = r.precos['dj1_16']; a.equal(c.n, 3); a.equal(c.medio, 216.83); a.equal(c.menor, 200); a.equal(c.lojas.length, 3); a.equal(d.medio, 12); a.equal(d.n, 2); a(r.precos.octo.semPreco); a.equal(ab.PRECOS.d[1][1], '216,83');
const antes = u.n; post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5')] }); a.equal(u.n, antes); // não gasta de novo
Object.keys(ca).forEach(k => delete ca[k]); u.cod = 403; r = post({ acao: 'precos', aparelho: 'abc', itens: [it('cabo2.5')] }); a(r.precos['cabo2.5'].guardado && r.aviso); u.cod = 200; // sem crédito usa o guardado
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
console.log('tudo certo:', L.length, 'materiais no exemplo');
