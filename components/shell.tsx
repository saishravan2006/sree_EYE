'use client'
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import {usePathname,useRouter} from 'next/navigation'
import Link from 'next/link'
import {House,FileCheck2,Camera} from 'lucide-react'
import {type Data,fresh} from '../lib/data'
import {clearPhotos} from '../lib/photos'
import {questions} from '../lib/assessment'

type Store={data:Data;save:(patch:Partial<Data>)=>boolean;local:boolean;enable:()=>boolean;erase:()=>Promise<boolean>;username:string;signOut:()=>Promise<void>}
const C=createContext<Store|null>(null)
export const useData=()=>useContext(C)!
const nav=[['Home','/',House],['Assessment Result','/results/',FileCheck2],['Tracker','/tracker/',Camera]] as const
function Logo(){return <Link className="brand" href="/" aria-label="Sree Undereye home"><span className="mark"><span/></span><span>SREE <b>UNDEREYE</b></span></Link>}

export function Provider({children}:{children:ReactNode}){
 const [data,set]=useState<Data>(fresh),[local,persist]=useState(false),[note,msg]=useState(''),[ready,loaded]=useState(false),[username,setUsername]=useState('')
 const saveQueue=useRef(Promise.resolve())
 const path=usePathname(),router=useRouter(),isLogin=path==='/login'||path==='/login/'
 async function hydrate(){
  const response=await fetch('/api/assessment/',{cache:'no-store'})
  if(!response.ok)throw new Error('Could not load account data.')
  const result=await response.json() as {payload?:Data|null}
  const d=result.payload
  if(d?.draft&&Number.isInteger(d.step)&&d.step>=0&&d.step<=questions.length)set(d)
  else set(fresh())
 }
 useEffect(()=>{
  let active=true
  void (async()=>{
   try{
    const response=await fetch('/api/auth/me/',{cache:'no-store'})
    if(response.ok){const result=await response.json() as {username:string};if(active){setUsername(result.username);persist(true)}await hydrate()}
   }catch{if(active)msg('Could not load your account. Check the server configuration and reload.')}
   finally{if(active)loaded(true)}
  })()
  return()=>{active=false}
 },[])
 useEffect(()=>{if(ready){if(!username&&!isLogin)router.replace('/login/');else if(username&&isLogin)router.replace('/')}},[username,isLogin,ready,router])
 function save(patch:Partial<Data>){
  const d={...data,...patch};set(d);persist(true)
  saveQueue.current=saveQueue.current.catch(()=>{}).then(async()=>{const response=await fetch('/api/assessment/',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload:d})});if(!response.ok)throw new Error();msg('')}).catch(()=>msg('Could not save to Supabase. Check the server secret and database setup.'))
  return true
 }
 function enable(){return save({})}
 async function erase(){
  try{
   await saveQueue.current
   const response=await fetch('/api/assessment/',{method:'DELETE'})
   if(!response.ok)throw new Error()
   await clearPhotos();persist(true);set(fresh());msg('Assessment data cleared from your account.');return true
  }catch{msg('Could not clear saved account data. Try again.');return false}
 }
 async function signOut(){
  await saveQueue.current
  await fetch('/api/auth/logout/',{method:'POST'})
  setUsername('');persist(false);set(fresh());router.replace('/login/')
 }
 const links=nav.map(([name,url,Icon])=><Link aria-current={path===url?'page':undefined} key={url} href={url}><Icon size={21} strokeWidth={1.6}/>{name}</Link>)
 return <C.Provider value={{data,local,enable,erase,save,username,signOut}}>
  <header><div className="bar"><Logo/>{username&&<nav aria-label="Main">{links}<button className="plain" onClick={()=>void signOut()}>Sign out</button></nav>}</div></header>
  {note&&<div className="banner" role="alert">{note}<button onClick={()=>msg('')}>Dismiss</button></div>}
  {ready&&(isLogin||username)?children:<main className="page" role="status">{ready?'Opening your private account…':'Loading…'}</main>}
  <footer><div><span>Educational guidance, not a medical diagnosis.</span></div></footer>
  {username&&<nav className="bottom" aria-label="Mobile">{links}</nav>}
 </C.Provider>
}
export function Empty({title='Your assessment result'}:{title?:string}){
 const {data}=useData()
 return <main className="page narrow"><div className="panel"><h1>{title}</h1><p>Complete your assessment to see what may contribute to your under-eye darkness and which steps to prioritise.</p><Link href="/assessment/" className="primary">{data.step?'Continue':'Start'} my assessment</Link></div></main>
}
