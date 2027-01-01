'use client'
import {FormEvent,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {supabase} from '../../lib/supabase'

export default function Login(){
 const router=useRouter(),[signup,setSignup]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setMessage('')
  if(!supabase){setMessage('Supabase is not configured. Add the project URL and publishable key to .env.local, then restart the site.');setBusy(false);return}
  const base=(process.env.NEXT_PUBLIC_BASE_PATH||'').replace(/\/+$/,'')
  const result=signup?await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:`${window.location.origin}${base}/login/`}}):await supabase.auth.signInWithPassword({email:email.trim(),password})
  if(result.error)setMessage(result.error.message)
  else if(signup&&!result.data.session)setMessage('Check your email to confirm your account, then sign in here.')
  else router.replace('/')
  setBusy(false)
 }
 return <main className="page narrow"><section className="panel"><div className="eyebrow">Private account</div><h1>{signup?'Create your account':'Sign in'}</h1><p>Your assessment and results are saved to your Supabase account.</p>
  <form onSubmit={submit}><label className="field">Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="field">Password<input type="password" autoComplete={signup?'new-password':'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
  {message&&<p role="status" className="notice">{message}</p>}<div className="actions"><button className="primary" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button></div></form>
  <button className="plain" type="button" onClick={()=>{setSignup(!signup);setMessage('')}}>{signup?'Already have an account? Sign in':'New here? Create an account'}</button>
  <p className="small">Use a unique password. Your password is handled by Supabase Auth and is never stored by this app.</p><Link href="/" className="textlink">Back to home</Link>
 </section></main>
}
