import {safety} from '../lib/safety'
import type {Answers} from '../lib/assessment'
import {CircleAlert} from 'lucide-react'
export function Screening({answers}:{answers:Answers}){
 const s=safety(answers)
 if(s.urgent)return <div className="notice urgent" role="alert"><h3 className="inline"><CircleAlert/>Seek urgent medical care now</h3><p>Do not wait for this assessment. Sudden swelling on one side, eye pain or a change in vision needs prompt evaluation. If you suddenly lose vision, have severe eye pain or struggle to breathe, call local emergency services now.</p></div>
 if(!s.reasons.length)return null
 return <div className="notice" role="status"><h3>Speak with a healthcare professional</h3><p>You reported {s.reasons.join(', ')}. Arrange a medical review rather than relying on skincare alone. {answers.symptoms==='Yes'&&'Seek urgent care for new or worsening breathlessness.'}</p>{s.medical&&<p>A clinician may consider a complete blood count (CBC) or ferritin test if appropriate. This does not diagnose iron deficiency. Don’t start iron based on this assessment.</p>}</div>
}
