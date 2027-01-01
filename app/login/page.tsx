'use client'
import {FormEvent,useState} from 'react'
import Link from 'next/link'

export default function Login(){
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setMessage('')
  try{
   const response=await fetch('/api/auth/login/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})})
   const result=await response.json() as {error?:string}
   if(!response.ok)setMessage(result.error||'Sign-in failed.')
   else window.location.assign('/')
  }catch{setMessage('Could not reach the private login service. Try again.')}
  setBusy(false)
 }
 return <main className="page narrow"><section className="panel"><div className="eyebrow">Private account</div><h1>Sign in</h1><p>Your assessment and results are saved to your Supabase account.</p>
  <form onSubmit={submit}><label className="field">Username<input autoComplete="username" required value={username} onChange={e=>setUsername(e.target.value)}/></label><label className="field">Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
  {message&&<p role="status" className="notice">{message}</p>}<div className="actions"><button className="primary" disabled={busy}>{busy?'Please wait…':'Sign in'}</button></div></form>
  <p className="small">Only accounts added by the project owner can sign in. Supabase Auth handles passwords; this app never stores them.</p><Link href="/" className="textlink">Back to home</Link>
 </section></main>
}
