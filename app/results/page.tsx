'use client'
import {useData,Empty} from '../../components/shell'
import {Screening} from '../../components/screen'
import {interpret} from '../../lib/interpretation'
import {safety} from '../../lib/safety'
import {questions,groups} from '../../lib/assessment'
import Link from 'next/link'
import {ChatPrompt} from "../../components/chat-prompt"
import {useSearchParams} from 'next/navigation'
import {Suspense} from 'react'
import {example} from '../../lib/example'
export default function Results(){
 return <Suspense fallback={<main className="page">Loading your result…</main>}><ResultPage/></Suspense>
}
function ResultPage(){
 const params=useSearchParams(),sample=params.get('sample')==='1'
 const {data}=useData(),a=sample?example:data.report
 if(!a)return <Empty/>
 const v=interpret(a)
 return <main className="page"><div className="eyebrow">Assessment Result</div><h1>{sample?'Sample assessment result':'Your under-eye profile'}</h1>
 {sample&&<div className="notice"><strong>Example only</strong> · These fictional answers are not Sree’s results. <Link className="textlink" href="/assessment/">Take my assessment</Link></div>}
 {!sample&&['saved','existing'].includes(params.get('photo')||'')&&<p role="status">{params.get('photo')==='saved'?'This week’s photo was saved in':'You used this week’s photo from'} <Link className="textlink inlineLink" href="/tracker/">Tracker</Link>.</p>}
 <p>{a.age} years old · {a.type} skin · {a.colour==='Unsure'?'Colour uncertain':a.colour+' tone'} · {a.location}</p>
 <p>First noticed: {a.onset.toLowerCase()}. Typical sleep: {a.sleep}. These observations suggest possibilities, not a diagnosis.</p>
 <Screening answers={a}/>
 {safety(a).skipped&&<p className="small">Some wellbeing questions were skipped. This check cannot rule out a health concern.</p>}
 <ChatPrompt key={sample?"sample":"real"} answers={a} sample={sample}/>
 <details open={sample}><summary>My written answers</summary>{questions.filter(q=>!q.opts&&!q.numeric).map(q=><div className="fieldRow" key={q.key}><span>{q.title}</span><strong>{a[q.key]||"Skipped"}</strong></div>)}</details>
 <div className="split"><section className="panel"><h2>What your skin needs most</h2><p>{v.sensitive?'Start by avoiding irritation. When the area feels comfortable, keep care simple.':v.brown?'Protect against UV exposure and avoid rubbing. These are steps you can control, even when the underlying colour is uncertain.':v.shadow?'A shadow can change with lighting. Focus on protecting your skin, rather than trying to change the shape beneath it.':'Aim for comfort and consistency. A gentle routine is a better starting point than adding several products at once.'}</p></section>
 <section className="panel"><h2>Your priorities</h2><ol>{v.priorities.map(t=><li key={t}>{t}</li>)}</ol></section></div>
 <h2>Possible contributing factors</h2><div className="split">{v.findings.length?v.findings.map(f=><article key={f.name} className="panel"><h3>{f.name}</h3><p className="clues">{f.observed.join(' · ')}</p><p>{f.why}</p><p>{f.limit}</p><p><strong>Next step:</strong> {f.step}</p></article>):<p>There isn’t enough information to identify a clear pattern. If you’re concerned, talk to a dermatologist.</p>}</div>
 <details><summary>Review my answers</summary>{groups.map(g=><div key={g}><h3>{g}</h3>{questions.filter(q=>q.group===g).map(q=><p key={q.key}>{q.title} <strong>{a[q.key]||'Skipped'}</strong></p>)}</div>)}</details>
 <div className="actions"><Link className="secondary" href="/assessment/">{data.step?'Resume assessment':sample?'Take my assessment':'Retake assessment'}</Link><Link href="/tracker/" className="secondary">Open weekly tracker</Link><Link href="/" className="primary">Home</Link></div>
 </main>
}
