'use strict';
const byId=id=>document.getElementById(id);
const first=byId('passage').textContent,second="The interplay of The Sun and The Moon feels like the meeting of two distinct yet entwined rhythms of being: the vivid clarity of day and the nebulous pull of night. Together, they paint a picture of a life reaching a point of undeniable truth, only to brush up against the mysteries that lie just beyond that truth's edge. This is a moment poised between awareness and uncertainty, revelation and intuition.";
let swapped=false;
byId('swap').onclick=()=>{
 swapped=!swapped;
 byId('pair').classList.toggle('reverse',swapped);
 byId('order').textContent=swapped?'The Sun, then The Moon':'The Moon, then The Sun';
 byId('passage').textContent=swapped?second:first;
 byId('whole').href='play/#read/'+(swapped?'c19u_c18u':'c18u_c19u');
};
const get=byId('get'),info=byId('saveStatus');
const base='The-GPT-4o-Tarot.html';
function encode(arr){
 const a=[];for(let n=0;n<arr.length;n+=24576)a.push(btoa(String.fromCharCode(...arr.subarray(n,n+24576))));
 return a.join('')
}
let downloadLink;
get.onclick=async()=>{
 if(downloadLink){downloadLink.click();return}
 if(get.disabled)return;
 const label=get.querySelector('span'),abort=new AbortController();
 get.disabled=true;label.textContent='Preparing…';info.textContent='Preparing your offline deck…';
 try{
  const r=await fetch('download/parts.json',{signal:abort.signal});if(!r.ok)throw Error();
  const {seed,sizes,bytes}=await r.json();
  const data=Uint8Array.from(atob(seed),c=>c.charCodeAt(0));
  const shell=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const tag='<script id="bundle" type="application/json">';
  const page=shell.replace('@@deckTemplate@@',seed);
  const start=page.indexOf(tag+'null');if(start<0)throw Error();
  const keys=Object.keys(sizes),items=new Array(keys.length);
  let index=0,total=0;
  await Promise.all(Array.from({length:6},async()=>{
    while(index<keys.length){
      const i=index++,key=keys[i];
      const res=await fetch('play/assets/'+key,{signal:abort.signal});if(!res.ok)throw Error();
      const arr=new Uint8Array(await res.arrayBuffer());
      if(arr.byteLength!==sizes[key])throw Error();
      items[i]=new Blob([i?',':'',JSON.stringify(key),':"',encode(arr),'"']);
      const pct=Math.floor(++total/keys.length*100);
      if(pct%5===0)info.textContent='Preparing your offline deck · '+pct+'%';
    }
  }));
  const out=new Blob([page.slice(0,start+tag.length),'{',...items,'}',page.slice(start+tag.length+4)],{type:'text/html;charset=utf-8'});
  if(out.size!==bytes)throw Error();
  downloadLink=document.createElement('a');downloadLink.href=URL.createObjectURL(out);downloadLink.download=base;
  downloadLink.textContent='Save another copy';downloadLink.target='_blank';downloadLink.rel='noopener';
  info.replaceChildren('Your file is ready. ',downloadLink);downloadLink.click();
 }catch{
  abort.abort();info.textContent='The download was interrupted. Please try again in a recent browser with a connection.';
 }finally{label.textContent='Download deck';get.disabled=false}
};
