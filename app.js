'use strict';
const $=id=>document.getElementById(id), usd=new Intl.NumberFormat('es-EC',{style:'currency',currency:'USD'});
const personas=$('personas'); let indice=0;
function agregar(){
 if(personas.children.length>=30)return;
 const i=++indice, row=document.createElement('div'); row.className='row';
 const crear=(label,tipo,id)=>{
  const d=document.createElement('div'), l=document.createElement('label'), input=document.createElement('input');
  d.className='field';l.textContent=label;l.htmlFor=id;input.id=id;input.type=tipo;d.append(l,input);row.append(d);return input;
 };
 const nombre=crear('Nombre','text','n'+i);nombre.placeholder='Persona '+i;nombre.maxLength=50;
 const parte=crear('Partes','number','p'+i);parte.value='1';parte.min='1';parte.max='100';parte.required=true;
 const b=document.createElement('button');b.type='button';b.className='remove';b.textContent='Quitar';b.setAttribute('aria-label','Quitar persona '+i);
 b.onclick=()=>{if(personas.children.length>1){row.remove();editar();}};row.append(b);personas.append(row);editar();
}
function editar(){
 $('resultado').hidden=true;
 $('agregar').disabled=personas.children.length>=30;
 for(const b of personas.querySelectorAll('.remove'))b.disabled=personas.children.length<=1;
}
function centavos(valor,campo,opcional=false){
 const v=valor.trim();
 if(!v&&opcional)return 0n;
 if(!/^\d{1,8}(?:[.,]\d{1,2})?$/.test(v))throw new Error(campo+': escriba un importe sin separadores de miles, con hasta dos decimales.');
 const [i,d='']=v.split(/[.,]/);return BigInt(i)*100n+BigInt(d.padEnd(2,'0'));
}
const formato=n=>usd.format(Number(n)/100);
$('agregar').onclick=agregar;
$('form').addEventListener('input',()=>{$('resultado').hidden=true;$('error').hidden=true;});
$('form').addEventListener('submit',e=>{
 e.preventDefault();$('error').hidden=true;
 try{
  const base=centavos($('subtotal').value,'Subtotal'), imp=centavos($('impuesto').value,'Impuesto',true), prop=centavos($('propina').value,'Propina',true);
  const total=base+imp+prop;
  const p=[...personas.children].map((r,i)=>{
   const [n,s]=r.querySelectorAll('input');const peso=Number(s.value);
   if(!Number.isInteger(peso)||peso<1||peso>100)throw new Error('Las partes deben ser números enteros entre 1 y 100.');
   return {i,nombre:n.value.trim()||'Persona '+(i+1),peso:BigInt(peso)};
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
  $('detalle').textContent='Subtotal '+formato(base)+' · Impuesto '+formato(imp)+' · Propina '+formato(prop)+'. Los centavos sobrantes se asignan a las partes con mayor resto.';
  $('resultado').hidden=false;
 }catch(err){$('resultado').hidden=true;$('error').textContent=err.message;$('error').hidden=false;}
});
agregar();agregar();
