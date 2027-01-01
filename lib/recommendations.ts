import type {Answers} from './assessment.ts'
import {interpret} from './interpretation.ts'
export function recommend(a:Answers){
 const v=interpret(a)
 const dry=a.type==='Dry',oily=a.type==='Oily'||a.type==='Combination'
 const existing=(key:string)=>a[key]&&!/^(no|none|nothing|nil|n\/a|no products?)$/i.test(a[key].trim())?a[key]:''
 const use=(k:string)=>existing(k)?'You listed “'+existing(k)+'”. Check its label and keep it only if it fits and feels comfortable. ':''
 const caution=v.sensitive?'Avoid introducing new products while irritated. ': 'Test new products on a small area of arm first. '
 const gentle='Avoid lash lines and direct eye contact. Stop if it stings.'
 const sun=a.spf==='Daily'?'Keep your daily habit.':'Start with daily protection.'
 const wash=use('wash')+(dry?'Choose a non-foaming cream cleanser.':'Choose a mild, fragrance-free cleanser.')+' Use lukewarm water and pat dry.'
 const cream=use('moist')+'Use a fragrance-free '+(dry?'cream':oily?'light lotion':'moisturiser')+' labelled for the eye area. Pat on gently, away from the lashes.'
 const day=[
 ['Cleanse if needed',dry?'Try a lukewarm rinse rather than washing twice.':wash],
 ['Moisturise',cream],
 ['Apply broad-spectrum SPF 30–50',sun+' Use a formula labelled for the area, away from the eyes. Reapply every two hours outdoors and after swimming or sweating.'],
 ['Protect your eyes outdoors','Wear UV-blocking sunglasses and use shade'+(a.outside==='A lot'?' and a wide-brimmed hat for long days outside.':'.')]
 ]
 const night=[['Wash gently',wash],['Moisturise',cream],['Avoid rubbing',v.rubbing?'Pat, don’t rub. If itching makes this hard, ask a clinician about the cause.':'Avoid scrubs, pulling or vigorous massage.']]
 const products=[
 ['Essential','Gentle cleanser','Washes away sunscreen and daily residue. Look for mild cleansing agents such as coco-glucoside. '+wash,caution+'Avoid the eye area unless the label permits it. Cleansers can dry or irritate skin.'],
 ['Essential',dry?'Barrier cream':oily?'Light hydrating lotion':'Gentle moisturiser', (dry?'Ceramides help support dry skin.':'Glycerin or hyaluronic acid helps retain water.')+' '+cream,caution+gentle],
 ['Essential','Broad-spectrum sunscreen',sun+' Look for SPF 30–50 with UV filters such as zinc oxide. Follow the label and use only where permitted.','Sunscreen can sting. '+gentle],
 ...(v.puffy&&!v.sensitive&&a.cream!=='Yes'?[['Optional','Caffeine eye gel','Caffeine may temporarily reduce the look of puffiness. It won’t fill hollows. Follow the label and use only a small amount.','Use only an eye-area formula. '+gentle]]:[]),
 ['Not currently necessary','Extra eye treatments',v.sensitive?'With possible sensitivity, avoid adding actives.':a.cream==='Yes'?'You already use an eye cream. There’s no need to layer a second one.':'A separate brightening cream is not essential. Start with the basics.','Avoid strong acids, retinoids, steroid creams and hydroquinone around the eyes without clinician guidance.']
 ]
 const tips=[v.sensitive&&'Give irritated skin a break. Avoid new actives and seek advice if symptoms persist.',(v.poor||v.short)&&'Aim for regular bed and wake times. Track how rested you feel.',v.puffy&&'For ordinary puffiness, try a cool, clean cloth for a few minutes. Don’t press on your eyes.',v.shadow&&'If light changes the appearance, a cream may not address the shadow.'].filter(Boolean) as string[]
 return {day,night,products,tips}
}
