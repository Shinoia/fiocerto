/* busca no site inteiro, feita no aparelho */
(function(G){var sem=function(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()},PESO={'Página':9,'Aparelho':8,'Defeito':8,'Tabela':7,'Código de erro':6,'Como ligar':5,'Conserto':5,'Comprar certo':4,'Simulador':4,'Manutenção':3,'Manual':1},FORA=/^(o|a|os|as|de|da|do|das|dos|e|em|no|na|para|pra|por|com|um|uma|que|qual|como|meu|minha|nao|se)$/;
var SIN={dijuntor:'disjuntor',desjuntor:'disjuntor',desarma:'desarm',desarmando:'desarm',cai:'desarm',caindo:'desarm',fio:'cabo fio',cabo:'cabo fio',lampada:'lampada luz',luz:'luz lampada',ligar:'ligar instal',airfryer:'air fryer fritadeira',microondas:'micro ondas',pisca:'pisc',piscando:'pisc'};
function prepara(L){return L.map(function(x){return{x:x,t:' '+sem(x[0]),k:' '+sem(x[0]+' '+x[3]+' '+x[2])}})}
function acha(I,q){var p=sem(q).split(' ').filter(function(w){return w&&(!FORA.test(w)||w.length>3)});if(!p.length)p=sem(q).split(' ').filter(Boolean);if(!p.length)return[];
 var g=p.map(function(w){return(SIN[w]||w).split(' ')}),r=[];
 I.forEach(function(i){var s=PESO[i.x[2]]||2,ok=0;g.forEach(function(a){var t=a.some(function(w){return i.t.indexOf(' '+w)>=0}),k=t||a.some(function(w){return i.k.indexOf(' '+w)>=0});if(k){ok++;s+=t?12:5}});
  if(ok===g.length)s+=30;else if(ok<Math.max(1,g.length-1)||g.length<2)return;if(i.t.indexOf(' '+sem(q))>=0)s+=15;r.push([s-i.t.length/200,i.x])});
 r.sort(function(a,b){return b[0]-a[0]});var c=r.length&&r[0][0]>=30?r.filter(function(x){return x[0]>=30}):r;return c.slice(0,40).map(function(x){return x[1]})}
G.FC_BUSCA={prepara:prepara,acha:acha};if(typeof document==='undefined')return;
var $=function(i){return document.getElementById(i)},q=$('bq');if(!q)return;var I=null,tm,R=new URL('.',document.currentScript.src).href;
function vai(){var t=q.value.trim(),l=$('bl'),m=$('bm');l.textContent='';$('btudo').hidden=t.length>1;if($('meus').childNodes.length)$('meus').hidden=t.length>1;$('bp').hidden=t.length<2;try{history.replaceState(null,'',t?'#'+encodeURIComponent(t):location.pathname)}catch(e){}
 if(t.length<2){m.textContent='';return}if(!I){m.textContent='Abrindo a busca…';return}
 var r=acha(I,t);m.textContent=r.length?(r.length===40?'Mais de 40 resultados. Escreva mais uma palavra.':r.length+(r.length===1?' resultado':' resultados')):'Nada com essas palavras. Tente outra, ou pergunte na caixa.';
 r.forEach(function(x){var li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('small');a.href=R+x[1].replace(/#q=(.*)$/,function(z,k){return'#q='+encodeURIComponent(k)});a.textContent=x[0];s.textContent=x[2];li.appendChild(a);li.appendChild(s);l.appendChild(li)})}
q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(vai,120)});$('fbus').addEventListener('submit',function(e){e.preventDefault();vai()});
$('bper').onclick=function(){try{sessionStorage.setItem('fc_txt',q.value)}catch(e){}location.href=R+'resposta/'};
if(location.hash.length>1)try{q.value=decodeURIComponent(location.hash.slice(1))}catch(e){}
fetch(R+'busca.json?v='+(/v=(\d+)/.exec(document.currentScript.src)||[0,''])[1]).then(function(r){return r.json()}).then(function(j){I=prepara(j);vai()},function(){$('bm').textContent='A busca não abriu. Confira a internet.'});vai();
})(typeof window!=='undefined'?window:module.exports);
