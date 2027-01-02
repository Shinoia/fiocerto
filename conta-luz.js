/* conta de luz por aparelho, troca de aparelho, fator de potência e demanda contratada */
(function(G){
var BA={verde:0,amarela:.01885,v1:.04463,v2:.07877}; /* R$ por kWh, sem imposto */
function num(t){t=String(t).trim().replace(/\s|R\$/g,'');if(t.indexOf(',')>=0)t=t.replace(/\./g,'').replace(',','.');var n=parseFloat(t);return isFinite(n)?n:NaN}
function kwh(w,h,d,q){return w*h*d*(q||1)/1000}
function volta(v,n,p,c){var e=(v-n)*c;return{mes:e,meses:e>0?p/e:0}}
function fp(k,r){return k/Math.sqrt(k*k+r*r)}
function reativo(k,r,t){var f=fp(k,r);return{fp:f,multa:f>=.92?0:k*(.92/f-1)*t}}
function ultra(c,m,t){return{passou:m>c*1.05,base:Math.max(c,m)*t,multa:m>c*1.05?(m-c)*2*t:0}}
G.FC_LUZ={kwh:kwh,volta:volta,reativo:reativo,ultra:ultra,num:num,BA:BA};if(typeof document==='undefined')return;
var $=function(i){return document.getElementById(i)};if(!$('lz'))return;var nb=function(n,c){return n.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c})},rs=function(n){return'R$ '+nb(n,2)},L=[],AP=JSON.parse($('lap').textContent);
try{var g=JSON.parse(localStorage.getItem('fc_luz')||'null');if(g&&g.L){L=g.L.filter(function(x){return x&&typeof x.n==='string'}).slice(0,60);$('lp').value=String(g.p||'').slice(0,12)}}catch(x){}
function guarda(){try{localStorage.setItem('fc_luz',JSON.stringify({L:L,p:$('lp').value}))}catch(x){}}
function pinta(){var b=$('lz');b.textContent='';L.forEach(function(x,i){var tr=document.createElement('tr'),c=function(t,k,l){var td=document.createElement('td');if(k){var p=document.createElement('input');p.value=String(x[k]).replace('.',',');p.inputMode='decimal';p.setAttribute('aria-label',l+' de '+x.n);p.oninput=function(){var v=num(p.value);if(v>=0){x[k]=v;guarda();soma()}};td.appendChild(p)}else td.textContent=t;tr.appendChild(td)},th=document.createElement('th');th.scope='row';th.textContent=x.n;tr.appendChild(th);c('','q','Quantidade');c('','w','Watts');c('','h','Horas por dia');c('');tr.lastChild.id='lk'+i;
 var td=document.createElement('td'),bt=document.createElement('button');bt.type='button';bt.className='liga';bt.textContent='Tirar';bt.setAttribute('aria-label','Tirar '+x.n);bt.onclick=function(){L.splice(i,1);guarda();pinta()};td.appendChild(bt);tr.appendChild(td);b.appendChild(tr)});$('lt').hidden=!L.length;soma()}
function soma(){var t=0,p=num($('lp').value),ba=BA[$('lb').value]||0,m='';L.forEach(function(x,i){var k=x.k?x.k*x.q:kwh(x.w,x.h,30,x.q);t+=k;$('lk'+i).textContent=nb(k,1)+' kWh'+(p>0?', '+rs(k*(p+ba)):'')});
 if(L.length)m='Total: '+nb(t,0)+' kWh por mês'+(p>0?', cerca de '+rs(t*(p+ba))+(ba?' com a bandeira':'')+'.':'. Ponha o preço do kWh para ver em reais.');$('ltot').textContent=m}
$('lsel').innerHTML=AP.map(function(a,i){return'<option value="'+i+'">'+a[0].replace(/[<>&]/g,'')+'</option>'}).join('')+'<option value="x">Outro aparelho</option>';
$('ladd').onclick=function(){var v=$('lsel').value,a=AP[v];if(L.length>=60)return;L.push(a?{n:a[0],q:1,w:a[1],h:a[2]}:{n:'Outro '+(L.length+1),q:1,w:100,h:1});guarda();pinta()};
$('lp').oninput=function(){guarda();soma()};$('lb').onchange=soma;pinta();
var liga=function(f,c){$(f).addEventListener('input',c);$(f).addEventListener('submit',function(e){e.preventDefault()});c()},v=function(i){return num($(i).value)};
liga('ftro',function(){var a=v('tv'),n=v('tn'),p=v('tp'),c=v('tc'),m=$('tr');if(!(a>0&&n>=0&&p>0&&c>0)){m.textContent='Preencha os quatro campos.';return}var r=volta(a,n,p,c);m.textContent=r.mes<=0?'O novo não gasta menos: a troca não se paga pela conta de luz.':'Economia de '+rs(r.mes)+' por mês. A troca se paga em '+nb(r.meses,0)+(Math.round(r.meses)===1?' mês.':' meses.')});
liga('ffp',function(){var k=v('pk'),r=v('pr'),t=v('pt'),m=$('pm');if(!(k>0&&r>=0&&t>0)){m.textContent='Preencha os três campos.';return}var x=reativo(k,r,t);m.textContent='Fator de potência: '+nb(x.fp,2)+'. '+(x.multa?'NÃO PASSA: abaixo de 0,92. Cobrança estimada: '+rs(x.multa)+' no mês.':'PASSA: não há cobrança de reativo.')});
liga('fdc',function(){var c=v('dc'),d=v('dm'),t=v('dt'),m=$('dr');if(!(c>0&&d>0&&t>0)){m.textContent='Preencha os três campos.';return}var x=ultra(c,d,t);m.textContent=x.passou?'NÃO PASSA: passou da tolerância de 5%. Multa estimada: '+rs(x.multa)+', além dos '+rs(x.base)+' da demanda.':d<c*.8?'PASSA, mas você paga '+nb(c,0)+' kW e usou '+nb(d,0)+'. Sobra '+rs((c-d)*t)+' por mês: avalie baixar o contrato.':'PASSA: dentro da tolerância de 5%. Demanda do mês: '+rs(x.base)+'.'});
})(typeof window!=='undefined'?window:module.exports);
