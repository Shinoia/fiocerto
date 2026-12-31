/* Orçamento em PDF com a marca de quem tem conta. O arquivo é feito no aparelho. */
(function(){
var raiz=new URL('.',document.currentScript.src).href,v=(document.currentScript.src.split('?')[1]||'');
function carrega(){return window.jspdf?Promise.resolve():new Promise(function(ok,nao){var s=document.createElement('script');s.src=raiz+'jspdf.js?'+v;s.onload=ok;s.onerror=function(){nao(Error('rede'))};document.head.appendChild(s)})}
/* x: {emp, cli:{nome,telefone,endereco}, data, servico, itens:[[nome,qtd,preço,total]], so, mat, mao, total, falta} */
window.FC_PDF=function(x){return carrega().then(function(){
 var d=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),E=x.emp||{},L=16,D=194,y=16,alt=281;
 var f=function(t,n,c){d.setFont('helvetica',n?'bold':'normal');d.setFontSize(t);d.setTextColor(c||20)},
 limpo=function(t){return String(t==null?'':t).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/[^\n\x20-\xff\u20ac]/g,'')},
 cabe=function(h){if(y+h>alt-3){d.addPage();y=18;return true}return false},
 bloco=function(t,tam,w,x0){f(tam);d.splitTextToSize(limpo(t),w||D-L).forEach(function(l){cabe(6);f(tam);d.text(l,x0||L,y);y+=tam*.46});};
 /* cabeçalho */
 var tx=L,base=y;
 if(E.logo)try{var p=d.getImageProperties(E.logo),w=Math.min(52,26*p.width/p.height),h=w*p.height/p.width;d.addImage(E.logo,L,y,w,h);tx=L+w+7;base=y+h}catch(z){}
 var ty=y+5;f(16,1);d.splitTextToSize(limpo(E.nome||'Orçamento de instalação elétrica'),D-tx).slice(0,2).forEach(function(l){d.text(l,tx,ty);ty+=6.5});
 f(9.5,0,70);[[E.cnpj?'CNPJ '+E.cnpj:'',E.registro].filter(Boolean).join('   '),[E.telefone,E.email].filter(Boolean).join('   '),E.endereco].filter(Boolean).forEach(function(t){d.splitTextToSize(limpo(t),D-tx).slice(0,2).forEach(function(l){d.text(l,tx,ty);ty+=4.4})});
 y=Math.max(base,ty-3)+5;d.setDrawColor(20);d.setLineWidth(.6);d.line(L,y,D,y);y+=9;
 f(18,1);d.text('Orçamento',L,y);f(10);d.text('Data: '+x.data+(+E.validade?'     Válido por '+E.validade+' dias':''),D,y,{align:'right'});y+=9;
 if(x.cli.nome){f(11,1);d.splitTextToSize(limpo('Cliente: '+x.cli.nome),D-L).forEach(function(l){d.text(l,L,y);y+=5});var c=[x.cli.telefone,x.cli.endereco].filter(Boolean).join('   ');if(c)bloco(c,10);y+=3}
 if(x.servico){f(11,1);d.text('Serviço',L,y);y+=5;bloco(x.servico,10);y+=4}
 /* materiais */
 var cab=function(){f(9.5,1);d.text('Material',L,y);d.text('Quantidade',x.so?D:138,y,{align:'right'});if(!x.so){d.text('Preço',165,y,{align:'right'});d.text('Total',D,y,{align:'right'})}y+=2;d.setLineWidth(.3);d.line(L,y,D,y);y+=4.6};
 if(x.itens.length){cabe(20);cab();x.itens.forEach(function(i){f(9.5);var n=d.splitTextToSize(limpo(i[0]),x.so?145:100);if(cabe(n.length*4.3+2))cab();f(9.5);d.text(n,L,y);d.text(limpo(i[1]),x.so?D:138,y,{align:'right'});if(!x.so){d.text(i[2]||'a consultar',165,y,{align:'right'});d.text(i[3]||'',D,y,{align:'right'})}y+=n.length*4.3;d.setDrawColor(205);d.setLineWidth(.15);d.line(L,y-1.6,D,y-1.6);d.setDrawColor(20);y+=1.9})}
 /* total */
 cabe(34);y+=4;[['Material',x.mat],['Mão de obra',x.mao]].forEach(function(l){f(11);d.text(l[0],120,y);d.text(l[1],D,y,{align:'right'});y+=6});
 d.setLineWidth(.6);d.line(120,y-2.5,D,y-2.5);y+=4;f(15,1);d.text('Total',120,y);d.text(x.total,D,y,{align:'right'});y+=8;
 if(x.falta){bloco(x.falta===1?'Falta o preço de 1 material.':'Faltam os preços de '+x.falta+' materiais.',10);y+=2}
 if(E.condicoes){cabe(16);f(11,1);d.text('Condições',L,y);y+=5;bloco(E.condicoes,10);y+=3}
 cabe(28);y+=18;d.setLineWidth(.3);d.line(L,y,95,y);d.line(115,y,D,y);y+=4.5;f(9.5);d.text(d.splitTextToSize(limpo(E.nome||'Responsável'),78)[0],L,y);d.text(d.splitTextToSize(limpo(x.cli.nome||'Cliente'),78)[0],115,y);
 for(var n=d.getNumberOfPages(),i=1;i<=n&&n>1;i++){d.setPage(i);f(9,0,110);d.text('Página '+i+' de '+n,D,290,{align:'right'})}
 d.setProperties({title:'Orçamento'+(x.cli.nome?' - '+limpo(x.cli.nome):'')});
 return d})}
})();
