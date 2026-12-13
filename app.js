'use strict';
const $=id=>document.getElementById(id), usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const personas=$('personas'); let indice=0, summary='', copyVersion=0;
const demo='https://juano-labs.juano-xd-gl.chatgpt.site/apps/divide-la-cuenta/';
function clearShare(){
 summary='';copyVersion++;$('copy-status').textContent='';
 $('share-text').value='';$('share-manual').hidden=true;
}
$('copy-split').addEventListener('click',async()=>{
 if(!summary)return;
 const value=summary, version=++copyVersion;
 const status=$('copy-status'), manual=$('share-manual'), field=$('share-text');
 status.textContent='';
 try{
  await navigator.clipboard.writeText(value);
  if(version!==copyVersion)return;
  manual.hidden=true;field.value='';status.textContent='Split copied.';
 }catch{
  if(version!==copyVersion)return;
  field.value=value;manual.hidden=false;field.focus();field.select();
  status.textContent='Automatic copy unavailable. Copy the selected text.';
 }
});
function agregar(){
 if(personas.children.length>=30)return;
 const i=++indice, row=document.createElement('div'); row.className='row';
 const crear=(label,tipo,id)=>{
  const d=document.createElement('div'), l=document.createElement('label'), input=document.createElement('input');
  d.className='field';l.textContent=label;l.htmlFor=id;input.id=id;input.type=tipo;d.append(l,input);row.append(d);return input;
 };
 const nombre=crear('Name','text','n'+i);nombre.placeholder='Person '+i;nombre.maxLength=50;
 const parte=crear('Shares','number','p'+i);parte.value='1';parte.min='1';parte.max='100';parte.required=true;
 const b=document.createElement('button');b.type='button';b.className='remove';b.textContent='Remove';b.setAttribute('aria-label','Remove person '+i);
 b.onclick=()=>{if(personas.children.length>1){row.remove();editar();}};row.append(b);personas.append(row);editar();
}
function editar(){
 clearShare();
 $('resultado').hidden=true;
 $('agregar').disabled=personas.children.length>=30;
 for(const b of personas.querySelectorAll('.remove'))b.disabled=personas.children.length<=1;
}
function centavos(valor,campo,opcional=false){
 const v=valor.trim();
 if(!v&&opcional)return 0n;
 if(!/^\d{1,8}(?:[.,]\d{1,2})?$/.test(v))throw new Error(campo+': enter an amount with up to two decimal places and no thousands separators.');
 const [i,d='']=v.split(/[.,]/);return BigInt(i)*100n+BigInt(d.padEnd(2,'0'));
}
const formato=n=>usd.format(Number(n)/100);
$('agregar').onclick=agregar;
$('form').addEventListener('input',()=>{clearShare();$('resultado').hidden=true;$('error').hidden=true;});
$('form').addEventListener('submit',e=>{
 e.preventDefault();clearShare();$('error').hidden=true;
 try{
  const base=centavos($('subtotal').value,'Subtotal'), imp=centavos($('impuesto').value,'Tax',true), prop=centavos($('propina').value,'Tip',true);
  const total=base+imp+prop;
  const p=[...personas.children].map((r,i)=>{
   const [n,s]=r.querySelectorAll('input');const peso=Number(s.value);
   if(!Number.isInteger(peso)||peso<1||peso>100)throw new Error('Shares must be whole numbers from 1 to 100.');
   return {i,nombre:n.value.trim()||'Person '+(i+1),peso:BigInt(peso)};
  });
  const divisor=p.reduce((a,b)=>a+b.peso,0n);
  for(const a of p){const n=total*a.peso;a.monto=n/divisor;a.resto=n%divisor;}
  const faltan=Number(total-p.reduce((a,b)=>a+b.monto,0n));
  const mayor=[...p].sort((a,b)=>a.resto===b.resto?a.i-b.i:a.resto>b.resto?-1:1);
  for(let n=0;n<faltan;n++)mayor[n].monto++;
  $('total').textContent=formato(total);$('montos').replaceChildren(...p.map(a=>{
   const r=document.createElement('div'),n=document.createElement('span'),m=document.createElement('strong');
   r.className='split';n.textContent=a.nombre;m.textContent=formato(a.monto);r.append(n,m);return r;
  }));
  $('detalle').textContent='Subtotal '+formato(base)+' · Tax '+formato(imp)+' · Tip '+formato(prop)+'. Any leftover cents go to the shares that were rounded down the most.';
  summary=['Tab Split',...p.map(a=>a.nombre.replace(/\s+/g,' ')+': '+formato(a.monto)),'Total: '+formato(total),'',demo].join('\n');
  $('resultado').hidden=false;
 }catch(err){$('resultado').hidden=true;$('error').textContent=err.message;$('error').hidden=false;}
});
agregar();agregar();
