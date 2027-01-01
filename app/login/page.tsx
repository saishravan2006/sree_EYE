'use client'
import {FormEvent,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {supabase} from '../../lib/supabase'

function authEmailFor(username:string){
 const normalized=username.trim().toLowerCase()
 if(!/^[a-z0-9][a-z0-9_-]{1,31}$/.test(normalized))return null
 if(normalized==='sreenitha')return 'sreenitha@gmail.com'
 if(normalized==='saishravan')return 'saishravan@gmail.com'
 return `${normalized}@accounts.sree-undereye.invalid`
}
export default function Login(){
 const router=useRouter(),[username,setUsername]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setMessage('')
  if(!supabase){setMessage('Supabase is not configured for this site. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the host environment settings, then rebuild or redeploy.');setBusy(false);return}
  const authEmail=authEmailFor(username)
  if(!authEmail){setMessage('Enter a username using letters, numbers, underscores, or hyphens.');setBusy(false);return}
  const {error}=await supabase.auth.signInWithPassword({email:authEmail,password})
  if(error)setMessage('Sign-in failed. Check that the account was added in Supabase and the username and password are correct.')
  else router.replace('/')
  setBusy(false)
 }
 return <main className="page narrow"><section className="panel"><div className="eyebrow">Private account</div><h1>Sign in</h1><p>Your assessment and results are saved to your Supabase account.</p>
  <form onSubmit={submit}><label className="field">Username<input autoComplete="username" required value={username} onChange={e=>setUsername(e.target.value)}/></label><label className="field">Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
  {message&&<p role="status" className="notice">{message}</p>}<div className="actions"><button className="primary" disabled={busy}>{busy?'Please wait…':'Sign in'}</button></div></form>
  <p className="small">Only accounts added by the project owner can sign in. Supabase Auth handles passwords; this app never stores them.</p><Link href="/" className="textlink">Back to home</Link>
 </section></main>
}
