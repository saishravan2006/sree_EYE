'use client'
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react'
import {usePathname,useRouter} from 'next/navigation'
import Link from 'next/link'
import {House,FileCheck2,Camera} from 'lucide-react'
import {type Data,fresh} from '../lib/data'
import {clearPhotos} from "../lib/photos"
import {questions} from '../lib/assessment'
import {supabase} from '../lib/supabase'
const key='sree.undereye.v1'
type Store={data:Data;save:(patch:Partial<Data>)=>boolean;local:boolean;enable:()=>boolean;erase:()=>Promise<boolean>;email:string;signOut:()=>Promise<void>}
const C=createContext<Store|null>(null)
export const useData=()=>useContext(C)!
const nav=[['Home','/',House],['Assessment Result','/results/',FileCheck2],['Tracker','/tracker/',Camera]] as const
function Logo(){return <Link className="brand" href="/" aria-label="Sree Undereye home"><span className="mark"><span/></span><span>SREE <b>UNDEREYE</b></span></Link>}
export function Provider({children}:{children:ReactNode}){
 const [data,set]=useState<Data>(fresh),[local,persist]=useState(false),[note,msg]=useState(''),[ready,loaded]=useState(false),[email,setEmail]=useState(''),[userId,setUserId]=useState('')
 const path=usePathname(),router=useRouter(),isLogin=path==='/login'||path==='/login/'
 async function hydrate(userId:string){
  if(!supabase)return
  const {data:row,error}=await supabase.from('user_assessments').select('payload').eq('user_id',userId).maybeSingle()
  if(error){msg('Could not load your account data. Run supabase/schema.sql in the Supabase SQL Editor, then reload.');return}
  if(row?.payload){const d=row.payload as Data;if(d.draft&&Number.isInteger(d.step)&&d.step>=0&&d.step<=questions.length){set(d);persist(true);try{localStorage.setItem(key,JSON.stringify(d))}catch{}}}
  else{try{const raw=localStorage.getItem(key);if(raw){const d=JSON.parse(raw) as Data;if(d.draft&&Number.isInteger(d.step)&&d.step>=0&&d.step<=questions.length){set(d);persist(true);void supabase.from('user_assessments').upsert({user_id:userId,payload:d})}}}catch{msg('Could not read previous browser data.')}}
 }
 useEffect(()=>{
  if(!supabase){loaded(true);return}
  let active=true
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
   setEmail(session?.user.email||'')
   setUserId(session?.user.id||'')
   if(event==='SIGNED_OUT'){try{localStorage.removeItem(key)}catch{}set(fresh());persist(false);loaded(true)}
   else if(event==='SIGNED_IN'&&session)void hydrate(session.user.id)
  })
  void supabase.auth.getSession().then(async({data:result,error})=>{
   if(!active)return
   if(error)msg('Could not check your sign-in. Reload and try again.')
   const user=result.session?.user
   setEmail(user?.email||'')
   setUserId(user?.id||'')
   if(user){persist(true);await hydrate(user.id)}
   loaded(true)
  })
  return()=>{active=false;subscription.unsubscribe()}
 },[])
 useEffect(()=>{if(ready){if(!email&&!isLogin)router.replace('/login/');else if(email&&isLogin)router.replace('/')}},[email,isLogin,ready,router])
 function save(patch:Partial<Data>){const d={...data,...patch};set(d);persist(true);try{localStorage.setItem(key,JSON.stringify(d))}catch{}if(supabase&&userId){void supabase.from('user_assessments').upsert({user_id:userId,payload:d}).then(({error})=>{if(error)msg('Could not sync your answers to Supabase. Check the SQL setup and connection.');else msg('')},()=>msg('Could not reach Supabase. Your progress is cached in this browser.'))}return true}
 function enable(){return save({})}
 async function erase(){try{await clearPhotos();localStorage.removeItem(key);if(supabase&&userId){const {error}=await supabase.from('user_assessments').delete().eq('user_id',userId);if(error)throw error}persist(true);set(fresh());msg('Assessment data cleared from your account.');return true}catch{msg('Could not clear saved account data. Try again.');return false}}
 async function signOut(){try{localStorage.removeItem(key)}catch{}await supabase?.auth.signOut()}
 const links=nav.map(([name,url,Icon])=><Link aria-current={path===url?'page':undefined} key={url} href={url}><Icon size={21} strokeWidth={1.6}/>{name}</Link>)
 return <C.Provider value={{data,local,enable,erase,save,email,signOut}}>
 <header><div className="bar"><Logo/>{email&&<nav aria-label="Main">{links}<button className="plain" onClick={()=>void signOut()}>Sign out</button></nav>}</div></header>
 {note&&<div className="banner" role="alert">{note}<button onClick={()=>msg('')}>Dismiss</button></div>}
 {ready&&(isLogin||email)?children:<main className="page" role="status">{ready?'Opening your private account…':'Loading…'}</main>}
 <footer><div><span>Educational guidance, not a medical diagnosis.</span></div></footer>
 {email&&<nav className="bottom" aria-label="Mobile">{links}</nav>}
 </C.Provider>
}
export function Empty({title='Your assessment result'}:{title?:string}){
 const {data}=useData()
 return <main className="page narrow"><div className="panel"><h1>{title}</h1><p>Complete your assessment to see what may contribute to your under-eye darkness and which steps to prioritise.</p><Link href="/assessment/" className="primary">{data.step?'Continue':'Start'} my assessment</Link></div></main>
}
