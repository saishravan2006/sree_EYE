import type {Answers} from './assessment.ts'
import {safety} from './safety.ts'
export function interpret(a:Answers){
 const findings:{name:string;observed:string[];why:string;limit:string;step:string}[]=[]
 const add=(name:string,clues:(string|false|undefined)[],why:string,limit:string,step:string)=>{
  const observed=clues.filter((t):t is string=>!!t)
  if(observed.length)findings.push({name,observed,why,limit,step})
 }
 const rubbing=['Yes','Sometimes'].includes(a.rub)
 const sun=a.spf&&a.spf!=='Daily'
 const sensitive=a.sensitive!=='No'||a.reaction==='Yes'||a.itch!=='No'||a.irritation!=='No'
 const short=['Below 5 hours','5–6 hours','6–7 hours'].includes(a.sleep)
 const poor=['Yes','Sometimes'].includes(a.sleepChange)
 const puffy=['Frequently','Sometimes'].includes(a.puff)
 const colour=a.colour&&a.colour!=='Unsure'?a.colour+' tone':''
 const long=['Since childhood','During teenage years'].includes(a.onset)
 const family=a.family==='Yes'
 const brown=['Brown','Light brown','Mixed'].includes(a.colour)
 const vein=['Purple','Blue','Reddish','Mixed'].includes(a.colour)
 const shadow=a.hollow==='Yes'||['Yes','Slightly'].includes(a.lighting)
 if(brown||rubbing||sun&&a.outside==='A lot')add('Pigmentation',[brown&&colour,long&&a.onset,family&&'Similar circles in your family',sun&&'Sunscreen: '+a.spf.toLowerCase(),a.outside==='A lot'&&'Lots of outdoor time',rubbing&&'Eye rubbing'],'Melanin can give skin a brown tone. Sun exposure and repeated irritation can deepen colour.','A mixed tone can also reflect shadows or vessels. Colour alone cannot tell us how much pigment is present.','Protect the area from sunlight and avoid friction.')
 add('Visible blood vessels',[vein&&colour,a.thin==='Yes'&&'Thin-looking skin',a.vessels==='Yes'&&'Visible vessels'], 'Vessels under delicate skin can show through as a blue or purple tint.','Redness can also come from irritation. A questionnaire cannot show what lies beneath the skin.','Use gentle care. A cream cannot reliably hide visible vessels.')
 if(shadow)add('Structural shadows',[a.hollow==='Yes'&&'A hollow beneath the eye',a.lighting==='Yes'&&'Changes with lighting',a.lighting==='Slightly'&&'Slight change with lighting',a.location==='Inner corners'&&'Most noticeable at inner corners',puffy&&'Puffiness'],'A groove or a raised area can cast a shadow, especially in overhead light.','A change with lighting is a clue, not proof of a particular facial structure.','Compare in soft, even daylight. Moisturiser cannot fill a hollow.')
 add('Sleep and puffiness',[short&&a.sleep+' of sleep',poor&&(a.sleepChange==='Yes'?'Worse after poor sleep':'Sometimes worse after poor sleep'),puffy&&'Puffiness: '+a.puff.toLowerCase()],'Tiredness and puffiness can make existing circles look more prominent.','Puffiness can have other causes. More sleep may not change longstanding colour.','Keep a regular sleep schedule and note changes under similar light.')
 add('Irritation',[rubbing&&'Eye rubbing',a.itch==='Yes'&&'Itching',a.itch==='Occasionally'&&'Occasional itching',a.irritation==='Yes'&&'Irritation',a.irritation==='Occasionally'&&'Occasional irritation',a.reaction==='Yes'&&'Previous product reaction',['Yes','Sometimes'].includes(a.sensitive)&&'Sensitive skin'],'Rubbing or a reaction to a product may inflame delicate skin and leave darker marks.','Sensitivity does not identify an allergy or a specific trigger.','Stop products that sting and ask a clinician about persistent itching.')
 if(family)add('Family traits',['Similar circles in your family',long&&a.onset],'Skin thickness, pigmentation and facial contours can run in families.','Shared habits and surroundings may also play a role.','Focus on comfort and sun protection rather than trying to erase a natural feature.')
 const priorities=[safety(a).reasons.length&&'Discuss the symptoms above with a clinician.',sensitive&&'Keep the routine simple and pause irritating products.',rubbing&&'Avoid rubbing your eyes.',sun&&'Make sun protection a daily habit.',(short||poor)&&'Aim for a consistent sleep schedule.',!sun&&'Keep up daily sun protection.','Maintain moisture with a gentle, fragrance-free formula.',shadow&&'Compare appearance under the same lighting.'].filter(Boolean) as string[]
 return {findings,priorities,sensitive,short,poor,puffy,rubbing,brown,shadow}
}
