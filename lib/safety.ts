import type {Answers} from './assessment.ts'
export function safety(a:Answers){
 const urgent=!!a.urgent&&a.urgent!=='None of these'
 const reasons=[a.tired==='Yes'&&'frequent tiredness',a.symptoms==='Yes'&&'dizziness, breathlessness or frequent headaches',a.heavy==='Yes'&&'heavy periods',a.pale==='Yes'&&'unusual paleness',a.change==='Suddenly'&&'a sudden change',a.side!=='Yes'&&a.side&&'uneven darkness',a.itch==='Yes'&&'itching',a.irritation==='Yes'&&'irritation'].filter(Boolean)
 const medical=['tired','symptoms','heavy','pale'].some(k=>a[k]==='Yes')
 return {urgent,reasons,medical,skipped:['tired','symptoms','heavy','pale'].some(k=>!a[k]||a[k]==='Prefer not to answer')}
}
