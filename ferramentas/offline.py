# sw.js: guarda o site no aparelho. Página vem da internet quando há; sem rede, vem da cópia.
import glob
_pre=['./']+[k+'/' for k,_ in ETAPAS]+['resposta/','simulador/','simbolos/','manual-ferramentas/','montagens/']+[f'montagens/{a}/' for a,_,_ in MONT]+['documentos/','epi/','epi/servicos/','curso-epi/']+['negocio/','busca/']+[u for u in OURL if u!='negocio/' and not u.startswith('conserto/')]+['conserto/']+[u for u in GURL if not u.startswith('erros/') or u=='erros/']+['como-funciona/','sem-internet/']
_arq=['estilo.css','kit.js','comum.js','config.js','documentos.js','jspdf.js','negocio.js','curso.js','guiado.js','aparelho.js','busca.js','demanda.js','conta-luz.js','carro.js','busca.json']+[a for a in APP]
_arq=sorted({a for a in _arq if os.path.exists(a)})
pag('sem-internet/index.html','Sem internet | '+NOME,'Esta página ainda não foi guardada no aparelho.','<div class="meio sec texto"><h1>Sem internet</h1><p>Esta página ainda não foi guardada neste aparelho. Quando a internet voltar, abra uma vez e ela fica guardada.</p><p>Estas partes funcionam sem internet:</p><ul><li><a href="./">Início e caixa de texto</a></li><li><a href="projeto/">Meu projeto</a></li><li><a href="simulador/">Simulador</a></li><li><a href="documentos/">Recibo, contrato e relatório</a></li><li><a href="epi/">EPI</a></li></ul></div>',(),'',False,f'<base href="{BASE}">')
_s=open('sem-internet/index.html').read().replace('href="#conteudo"',f'href="{BASE}sem-internet/#conteudo"');open('sem-internet/index.html','w').write(_s)
open('sw.js','w').write('''/* gerado por ferramentas/offline.py */
var V='qf-%s',P=%s;
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return Promise.all(P.map(function(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return/^qf-/.test(x)&&x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function guarda(q,r){if(r&&r.ok&&r.type==='basic'){var c=r.clone();caches.open(V).then(function(k){k.put(q,c)})}return r}
self.addEventListener('fetch',function(e){var q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||/\\/(admin|conta)\\/|sw\\.js$/.test(u.pathname))return;
 if(q.mode==='navigate'){var k=u.origin+u.pathname;
  e.respondWith(new Promise(function(ok){var t=setTimeout(function(){caches.match(k).then(function(r){if(r)ok(r)})},5000);
   fetch(q).then(function(r){clearTimeout(t);ok(guarda(k,r))}).catch(function(){clearTimeout(t);caches.match(k).then(function(r){return r||caches.match('sem-internet/')}).then(function(r){ok(r||Response.error())})})}));return}
 e.respondWith(caches.match(q).then(function(r){return r||fetch(q).then(function(r){return guarda(q,r)}).catch(function(){return caches.match(q,{ignoreSearch:true}).then(function(r){return r||Response.error()})})}))});
'''%(VS+'-'+VP,json.dumps(_pre+[a+'?v='+VS for a in _arq]+['manifest.webmanifest','logo.svg','icones/icone.svg','icones/icone-192.png']+[f for f in sorted(glob.glob('fontes/*.woff2'))])))
