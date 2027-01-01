'use client'
import {useCallback,useEffect,useState} from 'react'
import {dayLabel,deletePhoto,listPhotos,localDay,weekStart,weekLabel,weeklyPhoto,type Photo} from '../../lib/photos'
import {PhotoForm,PhotoImage} from '../../components/photo'
import {Camera} from 'lucide-react'
import Link from 'next/link'
export default function Tracker(){
 const [list,setList]=useState<Photo[]>([]),[loading,wait]=useState(true),[adding,add]=useState(false)
 const [error,msg]=useState(''),[remove,ask]=useState<number>(),[busy,setBusy]=useState(false)
 const [selected,select]=useState<number[]>([])
 const [day,setDay]=useState(()=>localDay())
 const load=useCallback(async()=>{
  try{const photos=await listPhotos();setList(photos);setDay(localDay());select(ids=>ids.filter(id=>photos.some(p=>p.id===id)));msg('')}
  catch{msg('Photos are unavailable. Check browser storage settings and try again.')}
  finally{wait(false)}
 },[])
 useEffect(()=>{
  load()
  const refresh=()=>{if(!adding)load()}
  window.addEventListener('focus',refresh)
  return ()=>window.removeEventListener('focus',refresh)
 },[load,adding])
 async function erase(id:number){
  setBusy(true)
  try{await deletePhoto(id);ask(undefined);select(old=>old.filter(n=>n!==id));await load()}
  catch{msg('Could not remove this photo. Please try again.')}
  finally{setBusy(false)}
 }
 const pair=list.filter(p=>selected.includes(p.id))
 const title=(p:Photo)=>dayLabel(p.day)+' · '+new Date(p.id).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
 const current=weeklyPhoto(list,day)
 return <main className="page"><div className="eyebrow">Tracker</div><h1>Weekly tracker</h1>
 <p>Save one under-eye photo each week. Use the same lighting and angle so you can compare weeks.</p>
 {!loading&&(!error||list.length>0)&&<section className="panel">
  <h2>This week</h2><p>{weekLabel(day)}</p>
  {adding?<PhotoForm week={weekStart(day)} existing={current} onSave={()=>add(false)} onBack={()=>add(false)}/>:<>
   <p role="status">{current?'Photo saved on '+dayLabel(current.day)+'.':'Your photo for this week is due.'}</p>
   <button className={current?'secondary':'primary'} disabled={busy} onClick={()=>{ask(undefined);add(true)}}><Camera size={20}/>{current?'Replace':'Add'} this week’s photo</button>
  </>}
 </section>}
 {error&&<p role="alert" className="error">{error}</p>}
 {loading?<p role="status">Loading photos…</p>:!list.length&&!error?<div className="panel"><h2>No photos yet</h2><p>Take a photo here or at the end of your assessment. Your photos stay in this browser.</p><Link href="/assessment/" className="textlink">Go to assessment</Link></div>:null}
 {list.length>1&&<><h2>Compare weeks</h2><p>Choose two photos below. The older photo appears first.</p>{pair.length===2&&<div className="comparison">{pair.slice().reverse().map(p=><div key={p.id}><PhotoImage image={p.image} alt={title(p)}/><p>{title(p)}</p></div>)}</div>}</>}
 {list.length>0&&<h2>Photo history</h2>}
 <div className="photoGrid">{list.map(p=><article className="panel" key={p.id}>
  <h3>{weekLabel(p.day)}</h3><p className="small">{weeklyPhoto(list,p.day)?.id===p.id?'Saved':'Earlier photo'} · {title(p)}</p><PhotoImage image={p.image} alt={'Under-eye photo from '+title(p)}/>
  {list.length>1&&<label className="chatChoice"><input type="checkbox" checked={selected.includes(p.id)} disabled={selected.length===2&&!selected.includes(p.id)} onChange={e=>select(e.target.checked?[...selected,p.id]:selected.filter(n=>n!==p.id))}/>Compare this photo</label>}
  {remove===p.id?<><p>Delete this copy from the tracker?</p><div className="actions"><button className="secondary" disabled={busy} onClick={()=>ask(undefined)}>Cancel</button><button className="danger" disabled={busy} onClick={()=>erase(p.id)}>Confirm deletion</button></div></>:<button className="danger" disabled={busy||adding} onClick={()=>ask(p.id)}>Delete photo</button>}
 </article>)}</div>
 </main>
}
