import * as T from './engine.js';
// The catalog and loader can be used without the garage UI.
const embedded=typeof inlineCatalog!=='undefined';
const directory=embedded?null:new URL('models/',import.meta.url);
export async function collection(base=directory){
 if(embedded)return inlineCatalog;
 const response=await fetch(new URL('catalog.json',base),{cache:'no-cache'});
 if(!response.ok)throw Error('Missing catalog');
 return response.json()
}
export async function vehicle(entry,base=directory){
 let bytes;
 if(embedded){
   const binary=atob(packed[entry.id]),data=new Uint8Array(binary.length);
   for(let i=0;i<binary.length;i++)data[i]=binary.charCodeAt(i);
   bytes=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }else{
   const r=await fetch(new URL(entry.file+'?v='+entry.rev,base));
   if(!r.ok)throw Error('Missing '+entry.file);
   bytes=await r.arrayBuffer()
 }
 return (await new T.GLTFLoader().parseAsync(bytes,'')).scene
}
