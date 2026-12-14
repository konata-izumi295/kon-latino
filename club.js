const $=s=>document.querySelector(s);
const slides=[['banda','Selección de personaje'],['inicio','Pantalla de inicio'],['club','Sala del club'],['pausa','Pausa durante una canción']];
let index=0;
function show(i){
 index=(i+slides.length)%slides.length;
 $('#slide').src='img/'+slides[index][0]+'.png';
 $('#slide').alt=slides[index][1];
 $('#caption').textContent='0'+(index+1)+'  /  '+slides[index][1];
 [...$('#dots').children].forEach((el,j)=>el.setAttribute('aria-current',j===index));
}
slides.forEach(([file,title],i)=>{
 const dot=document.createElement('button');dot.ariaLabel=title;dot.onclick=()=>show(i);$('#dots').append(dot);
 const pic=document.createElement('button');pic.innerHTML='<img loading="lazy" src="img/'+file+'.png" alt="">'+title;
 pic.onclick=()=>{$('dialog img').src=pic.firstChild.src;$('dialog img').alt=title;$('dialog p').textContent=title;$('dialog').showModal()};$('#shots').append(pic);
});
$('dialog').onclick=e=>{if(e.target.matches('dialog,button'))$('dialog').close()};
$('#prev').onclick=()=>show(index-1);$('#next').onclick=()=>show(index+1);show(0);
$('.screen').onclick=()=>$('#shots').children[index].click();
const menu=$('.menu');
function toggleMenu(open){
 menu.setAttribute('aria-expanded',String(open));
 $('#links').classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus()}
});
const tabs=document.querySelectorAll('[data-tab]');
tabs.forEach(b=>b.onclick=()=>tabs.forEach(t=>{t.setAttribute('aria-pressed',b===t);$('#'+t.dataset.tab).hidden=t!==b}));
document.querySelectorAll('pre').forEach(pre=>{
 const btn=document.createElement('button');
 btn.className='copy';
 btn.textContent='Copiar comando';
 btn.onclick=async()=>{
  try{await navigator.clipboard.writeText(pre.textContent);btn.textContent='✓ Copiado'}
  catch{const sel=window.getSelection();sel.selectAllChildren(pre);btn.textContent='Texto seleccionado'}
  setTimeout(()=>btn.textContent='Copiar comando',2200);
 };
 pre.after(btn);
});
const valid=[
 ['HD japonesa','5655c1a934ff493f62e820a7d61770af099a19902183f90a988fcf6107c4594b','Aplica el parche base v5.'],
 ['Latino v5','c4d75d84c3a0de531a0b147cf18982ed1e94ed979f1a689026597592c46b49d2','Lista para PPSSPP. Para PS3 aplica la actualización v5.3.'],
 ['PS3 v5.3','e51a334192736cb62f957fd89002a9dc8a9ea8036e9538b3216534a4f2d411cb','Cópiala junto con el perfil del ZIP.']];
$('#hashes').innerHTML=valid.map(([title,hash])=>'<b>'+title+'</b><br><code>'+hash+'</code><br>').join('');
let serial=0;
$('#iso').onchange=async e=>{
 const file=e.target.files[0],id=++serial;if(!file)return;
 const report=t=>{if(id===serial)$('#result').textContent=t};
 if(![1282244608,1863092224].includes(file.size))return report('El tamaño no coincide. Revisa si elegiste la ISO interna HD.');
 try{
 const hash=await hashwasm.createSHA256();hash.init();
 for(let off=0;off<file.size;off+=4194304){
 if(id!==serial)return;
 report('Verificando… '+Math.floor(100*off/file.size)+' %');
 hash.update(new Uint8Array(await file.slice(off,off+4194304).arrayBuffer()));
 }
 const sha=hash.digest('hex'),m=valid.find(x=>x[1]===sha);
 report(m?'✓ '+m[0]+' verificada. '+m[2]:'La huella no coincide con las versiones compatibles. Revisa el origen de la ISO.');
 }catch{report('No se pudo completar la lectura. Compara la huella SHA-256 manualmente.')}
};
