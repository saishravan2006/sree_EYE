'use client'
import {useData} from '../../components/shell'
import {useState,useEffect,useRef} from 'react'
import {questions,valid,complete,groups} from '../../lib/assessment'
import {Screening} from '../../components/screen'
import {safety} from '../../lib/safety'
import {useRouter} from 'next/navigation'
import {WeeklyStep} from '../../components/photo'
import {example} from '../../lib/example'
import {Check,ShieldCheck,Copy} from 'lucide-react'
import Link from 'next/link'
export default function Assessment(){
 const {data,local,enable,save,erase}=useData(),router=useRouter()
 const [start,setStart]=useState(true),[val,setVal]=useState(data.draft[questions[data.step]?.key]??''),[error,setError]=useState('')
 const [confirm,ask]=useState(false)
 const heading=useRef<HTMLHeadingElement>(null)
 const i=data.step,q=questions[i],last=i===questions.length-1
 const current=q?{...data.draft,[q.key]:val}:data.draft
 const urgent=safety(current).urgent
 useEffect(()=>{if(start){window.scrollTo(0,0);heading.current?.focus({preventScroll:true})}},[i,start])
 function move(to:number,skip=false){
  const value=skip?'':val.trim()
  if(to>i&&!valid(q,value)){setError(q.numeric?'Enter a whole age between 18 and 120. If you’re under 18, speak with a clinician before starting a routine.':'Select an answer to continue.');return}
  const draft={...data.draft,[q.key]:value}
  if(to===questions.length){
   if(complete(draft)){if(save({draft,step:to})){setVal('');setError('')}return}
   to=questions.findIndex(item=>!valid(item,draft[item.key]))
  }
  if(save({draft,step:to})){setVal(draft[questions[to].key]??'');setError('')}
 }
 function finish(photo:'saved'|'existing'){
  if(!complete(data.draft)||urgent||!save({report:data.draft,step:0}))return false
  router.push('/results/?photo='+photo)
  return true
 }
 if(start&&i===questions.length)return <main className="page narrow assess">
  <div className="progressLabel"><strong>Weekly tracker</strong><span>{i+1} of {questions.length+1}</span></div>
  <progress aria-label="Assessment progress" max={questions.length+1} value={i+1}/>
  <section className="panel"><h1 ref={heading} tabIndex={-1}>Your weekly photo</h1>
  <WeeklyStep finish={finish} onBack={()=>{const prev=i-1;if(save({step:prev}))setVal(data.draft[questions[prev].key]||'')}}/>
  </section></main>
 if(!start)return <main className="page narrow"><section className="panel"><span className="eyebrow">Your assessment</span><h1>Let’s get to know your skin.</h1><p>Answer 37 questions about your skin, habits and wellbeing. You can skip sensitive questions. To finish, you’ll need a photo for this week in your tracker. You can take one, choose one or use a photo already saved this week.</p>
 <div className="notice"><h3 className="inline"><Copy size={21}/>After your assessment</h3>
 <p>On <strong>Assessment Result</strong>, tap <strong>Copy prompt</strong>. Open your preferred AI chat, paste the whole prompt and send it.</p>
 <p>It combines your answers with instructions to explain possible causes, check uncertainty and suggest next steps. That gives the AI more context than a general question. It won’t include your photo.</p></div>
 <div className="notice"><h3 className="inline"><ShieldCheck/>Your answers stay on this device</h3><p>{local?'This browser saves your answers and result. You can clear them below.':'Choose whether to save your answers in this browser. Your weekly photo is saved separately with your permission. Others using this browser profile could see them. Without saving, a reload or closing this tab clears your work.'}</p></div>
 <div className="actions">{!local&&<button className="primary" onClick={()=>{if(enable())setStart(true)}}>Save here and start</button>}<button className={local?'primary':'secondary'} onClick={()=>setStart(true)}>{local?'Start assessment':'Continue without saving answers'}</button></div>
 <Link href="/results/?sample=1" className="textlink">View a sample result with example answers</Link>
 {data.report&&<Link href="/results/" className="textlink">View last result</Link>}
 {local&&<details><summary>Manage saved data</summary><p>Only this browser stores your answers. Anyone using this browser profile could see them. Clearing saved data also removes tracker photos stored by this site, not the originals on your device.</p>{confirm?<div className="actions"><button className="secondary" onClick={()=>ask(false)}>Cancel</button><button className="danger" onClick={async()=>{if(await erase()){ask(false);setVal("");setError("")}}}>Confirm deletion</button></div>:<button className="danger" onClick={()=>ask(true)}>Clear saved data</button>}</details>}
 </section></main>
 const options=q.opts
 return <main className="page narrow assess"><div className="progressLabel"><strong>{q.group}</strong><span>{i+1} of {questions.length+1}</span></div>
 <progress aria-label="Assessment progress" max={questions.length+1} value={i+1}/>
 <form className="panel" onSubmit={e=>{e.preventDefault();if(!urgent)move(i+1)}}>
 <h1 ref={heading} tabIndex={-1} id="question">{q.title}</h1>
 {q.hint&&<p>{q.hint}</p>}
 {options?<div role="radiogroup" aria-labelledby="question" className={'options '+(options.length>5?'pair':'')}>{options.map(o=><label key={o} className={val===o?'selected':''}><input type="radio" name={q.key} checked={val===o} onChange={()=>{setVal(o);setError('')}}/>{o}{val===o&&<Check size={19}/>}</label>)}</div>:q.numeric?<input aria-labelledby="question" inputMode="numeric" maxLength={3} value={val} onChange={e=>{setVal(e.target.value);setError('')}}/>:<textarea aria-labelledby="question" rows={3} placeholder={example[q.key]?'Example: '+example[q.key]:undefined} maxLength={360} value={val} onChange={e=>setVal(e.target.value)}/>}
 {(urgent||q.group==='Wellbeing'||q.key==='side'||q.key==='change')&&<Screening answers={current}/>}
 {error&&<p role="alert" className="error">{error}</p>}
 <div className="actions"><button type="button" className="secondary" onClick={()=>i?move(i-1):setStart(false)}>Back</button>
 {q.optional&&<button type="button" className="plain" onClick={()=>move(i+1,true)}>Skip</button>}
 {!urgent&&<button type="submit" className="primary">{last?'Next: weekly photo':'Continue'}</button>}</div>
 </form><div className="muted small">{local?'Saved as you continue to your Supabase account.':'Your progress will be saved to your account.'} {groups.indexOf(q.group)+1} of {groups.length+1} sections.</div></main>
}
