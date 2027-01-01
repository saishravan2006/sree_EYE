'use client'
import {FormEvent,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {supabase} from '../../lib/supabase'

const accountEmails:Record<string,string>={
 sreenitha:'sreenitha@gmail.com',
 anush:'anush@accounts.sree-undereye.invalid',
}
export default function Login(){
 const router=useRouter(),[signup,setSignup]=useState(false),[username,setUsername]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setMessage('')
  if(!supabase){setMessage('Supabase is not configured for this site. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the host environment settings, then rebuild or redeploy.');setBusy(false);return}
  const authEmail=accountEmails[username.trim().toLowerCase()]
  if(!authEmail){setMessage('That username is not enabled for this private app.');setBusy(false);return}
  const base=(process.env.NEXT_PUBLIC_BASE_PATH||'').replace(/\/+$/,'')
  const result=signup?await supabase.auth.signUp({email:authEmail,password,options:{emailRedirectTo:`${window.location.origin}${base}/login/`}}):await supabase.auth.signInWithPassword({email:authEmail,password})
  if(result.error)setMessage(result.error.message)
  else if(signup&&!result.data.session)setMessage('Account created, but email confirmation is still on in Supabase. Turn it off in Authentication settings, then sign in here.')
  else router.replace('/')
  setBusy(false)
 }
 return <main className="page narrow"><section className="panel"><div className="eyebrow">Private account</div><h1>{signup?'Create your account':'Sign in'}</h1><p>Your assessment and results are saved to your Supabase account.</p>
  <form onSubmit={submit}><label className="field">Username<input autoComplete="username" required value={username} onChange={e=>setUsername(e.target.value)}/></label><label className="field">Password<input type="password" autoComplete={signup?'new-password':'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
  {message&&<p role="status" className="notice">{message}</p>}<div className="actions"><button className="primary" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button></div></form>
  <button className="plain" type="button" onClick={()=>{setSignup(!signup);setMessage('')}}>{signup?'Already have an account? Sign in':'New here? Create an account'}</button>
  <p className="small">Use the account username and a unique password. Supabase Auth handles the password; this app never stores it.</p><Link href="/" className="textlink">Back to home</Link>
 </section></main>
}
