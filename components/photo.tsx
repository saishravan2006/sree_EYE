'use client'
import {useRef,useState,useEffect,type ChangeEvent} from 'react'
import {Camera,ImagePlus} from 'lucide-react'
import {addPhoto,resizePhoto,localDay,weekStart,weekLabel,weeklyPhoto,listPhotos,dayLabel,type Photo} from '../lib/photos'

export function PhotoImage({image,alt}:{image:Blob;alt:string}){
 const [src,setSrc]=useState('')
 useEffect(()=>{const url=URL.createObjectURL(image);setSrc(url);return ()=>URL.revokeObjectURL(url)},[image])
 return src?<img className="trackerImage" src={src} alt={alt}/>:null
}

export function WeeklyStep({finish,onBack}:{finish:(status:'saved'|'existing')=>boolean;onBack:()=>void}){
 const [current,setCurrent]=useState<Photo>(),[replacing,replace]=useState(false)
 const [loading,wait]=useState(true),[error,msg]=useState('')
 const [week,setWeek]=useState(()=>weekStart(localDay()))
 async function check(useExisting=false){
  wait(true);msg('')
  try{
   const list=await listPhotos(),day=localDay(),latest=weeklyPhoto(list,day)
   setWeek(weekStart(day));setCurrent(latest);replace(false)
   if(useExisting){
    if(!latest||latest.id!==current?.id)msg('Your weekly photo changed. Check the tracker before continuing.')
    else finish('existing')
   }
  }catch{msg('Could not check your tracker. Allow browser storage and try again.')}
  finally{wait(false)}
 }
 useEffect(()=>{check()},[])
 return <>
  <p><strong>Required · {weekLabel(week)}</strong></p>
  <p>You need one photo for this week to finish your assessment. Your photo stays in this browser and won’t be included in your AI prompt.</p>
  {error&&<p className="error" role="alert">{error}</p>}
  {loading?<p role="status">Checking your tracker…</p>:error?<div className="actions"><button className="plain" onClick={onBack}>Back</button><button className="primary" onClick={()=>check()}>Check tracker again</button></div>
   :current&&!replacing?<><p>Already saved on {dayLabel(current.day)}. You can use this photo or replace it.</p>
   <PhotoImage image={current.image} alt="Your saved photo for this week"/>
   <div className="actions"><button className="plain" onClick={onBack}>Back</button><button className="secondary" onClick={()=>replace(true)}>Replace photo</button><button className="primary" onClick={()=>check(true)}>Use photo &amp; view result</button></div></>
   :<PhotoForm week={week} existing={current} assessment onSave={()=>{if(!finish('saved'))check()}} onBack={replacing?()=>replace(false):onBack}/>}
 </>
}

export function PhotoForm({week,existing,assessment=false,onSave,onBack}:{week:string;existing?:Photo;assessment?:boolean;onSave:()=>void;onBack:()=>void}){
 const [photo,setPhoto]=useState<Blob>()
 const [consent,agree]=useState(false),[busy,wait]=useState(false),[error,msg]=useState('')
 const camera=useRef<HTMLInputElement>(null),gallery=useRef<HTMLInputElement>(null)
 async function choose(e:ChangeEvent<HTMLInputElement>){
  const file=e.target.files?.[0]
  e.target.value=''
  if(!file)return
  wait(true);msg('');agree(false);setPhoto(undefined)
  try{setPhoto(await resizePhoto(file))}
  catch(err){msg(err instanceof Error?err.message:'Could not open the picture.')}
  finally{wait(false)}
 }
 async function save(){
  if(!photo||!consent||busy)return
  wait(true);msg('')
  try{await addPhoto(photo,week,existing?.id);setPhoto(undefined);agree(false);onSave()}
  catch(err){msg(err instanceof Error&&err.message.startsWith('The week')?err.message:'Could not save the photo. Check your browser storage or try again.')}
  finally{wait(false)}
 }
 return <div className="photoForm">
  {existing&&<p className="notice">Saving will replace the tracker photo from {dayLabel(existing.day)}. Other weeks and original files on your device won’t change.</p>}
  <p>Use the same lighting, camera, distance and time of day when you can. Avoid filters. Photos are dated when you add them.</p>
  <div className="photoPickers">
   <input ref={camera} hidden type="file" accept="image/*" capture="user" onChange={choose} aria-label="Take a photo"/>
   <input ref={gallery} hidden type="file" accept="image/*" onChange={choose} aria-label="Choose a photo"/>
   <button className="secondary" disabled={busy} onClick={()=>camera.current?.click()}><Camera size={19}/>{photo?'Retake photo':'Take photo'}</button>
   <button className="secondary" disabled={busy} onClick={()=>gallery.current?.click()}><ImagePlus size={19}/>Choose photo</button>
  </div>
  {photo&&<PhotoImage image={photo} alt="Preview of the photo to save"/>}
  <p className="small">A resized copy stays in this browser, even if your assessment answers are temporary. Anyone with access to this browser profile could see it. Photos aren’t uploaded, analysed or added to your AI prompt.</p>
  {photo&&<label className="chatChoice"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>agree(e.target.checked)}/>{existing?'I agree to replace this week’s photo in my tracker on this device.':'I agree to save this photo in my tracker on this device.'}</label>}
  {error&&<p role="alert" className="error">{error}</p>}
  {busy&&<p role="status">Preparing your photo…</p>}
  <div className="actions">
   <button className="plain" disabled={busy} onClick={onBack}>Back</button>
   <button className="primary" disabled={!photo||!consent||busy} onClick={save}>{existing?'Replace photo':'Save photo'}{assessment?' & view result':' in tracker'}</button>
  </div>
 </div>
}
