export type Photo={id:number;day:string;image:Blob}

export function localDay(date=new Date()){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function dayLabel(day:string){
 return new Date(day+'T12:00:00').toLocaleDateString('en-GB',{dateStyle:'long'})
}
export function weekStart(day:string){
 const date=new Date(day+'T12:00:00')
 date.setDate(date.getDate()-(date.getDay()+6)%7)
 return localDay(date)
}
export function weekLabel(day:string){
 const start=weekStart(day),end=new Date(start+'T12:00:00')
 end.setDate(end.getDate()+6)
 return dayLabel(start)+' – '+dayLabel(localDay(end))
}
export function weeklyPhoto(list:Photo[],day:string){
 const start=weekStart(day)
 return list.find(p=>weekStart(p.day)===start)
}

async function openStore(){
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open('sree-undereye-tracker',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
}
async function useStore<T>(mode:IDBTransactionMode,action:(s:IDBObjectStore)=>IDBRequest<T>){
 const db=await openStore()
 try{
  return await new Promise<T>((resolve,reject)=>{
   const tx=db.transaction('photos',mode)
   const req=action(tx.objectStore('photos'))
   tx.oncomplete=()=>resolve(req.result)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
export async function listPhotos(){
 const list=await useStore<Photo[]>('readonly',s=>s.getAll())
 return list.sort((a,b)=>b.id-a.id)
}
export async function addPhoto(image:Blob,week:string,replaceId?:number){
 // Check and write in one transaction so simultaneous tabs cannot add duplicates.
 const db=await openStore()
 try{
  await new Promise<void>((resolve,reject)=>{
   const tx=db.transaction('photos','readwrite'),store=tx.objectStore('photos')
   const read=store.getAll()
   let changed=false
   tx.oncomplete=()=>resolve()
   tx.onabort=()=>reject(changed?Error('The week or saved photo changed. Reload the page to check your tracker.'):tx.error)
   read.onsuccess=()=>{
    const now=new Date(),day=localDay(now)
    const current=weeklyPhoto(read.result.reverse(),day)
    if(weekStart(day)!==week||current?.id!==replaceId){changed=true;tx.abort();return}
    if(current)store.delete(current.id)
    store.add({id:now.getTime(),day,image})
   }
  })
 }finally{db.close()}
}
export async function deletePhoto(id:number){
 await useStore('readwrite',s=>s.delete(id))
}
export async function clearPhotos(){
 await useStore('readwrite',s=>s.clear())
}
export async function resizePhoto(file:File){
 if(file.size>20*1024*1024||!file.size)throw Error('Choose a picture under 20 MB.')
 const src=URL.createObjectURL(file)
 try{
  const img=new Image()
  img.src=src
  await img.decode()
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight))
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error()
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),'image/jpeg',.85))
 }catch{throw Error('This photo could not be opened. Try a JPEG, PNG or WebP image.')}
 finally{URL.revokeObjectURL(src)}
}
