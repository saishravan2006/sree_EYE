'use client'
import Link from 'next/link'
import {Eye,Blend,FileCheck2,LockKeyhole,ClipboardList,ChevronRight} from 'lucide-react'
import {useData} from '../components/shell'
export default function Home(){
 const {data}=useData()
 const cards=[['Understand','Learn what may contribute to your under-eye darkness.',data.step?'/assessment/':data.report?'/results/':'/assessment/',Eye],['Personalise','Answer questions about your skin and lifestyle.','/assessment/',Blend],['Review','See your assessment result and what your answers suggest.','/results/',FileCheck2]] as const
 return <main className="home">
 <section className="hero"><div className="portrait" style={{backgroundImage: "url("+(process.env.NEXT_PUBLIC_BASE_PATH||"").replace(/\/+$/, "")+"/portrait.webp)"}} role="img" aria-label="A woman gently applying moisturiser beneath her eye"/><div className="copy">
 <div className="eyebrow">A little care, a little science.</div>
 <h1>Understand your skin.<br/><em>Treat the cause.</em></h1>
 <p>Every under-eye concern has a story. Let’s understand yours and create a care routine that makes sense for your skin.</p>
 <Link className="primary heroButton" href="/assessment/"><ClipboardList size={20} strokeWidth={1.7}/>{data.step?'Continue my assessment':'Start my assessment'}</Link>
 <div className="under"><LockKeyhole size={15}/> A personal skincare journey, designed around you.</div>
 </div></section>
 <section className="cards" aria-label="Explore">{cards.map(([title,desc,url,Icon])=><Link key={title} href={url} className="intro"><span className="round"><Icon size={29} strokeWidth={1.35}/></span><div><h2>{title}</h2><p>{desc}</p></div><ChevronRight size={20} className="go"/></Link>)}</section>
 </main>
}
