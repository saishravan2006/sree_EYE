import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,questions,complete} from '../lib/assessment.ts'
import {interpret} from '../lib/interpretation.ts'
import {recommend} from '../lib/recommendations.ts'
import {safety} from '../lib/safety.ts'
const base={...initial,urgent:'None of these',type:'Normal',sensitive:'No',onset:'During teenage years',change:'No change',family:'No',colour:'Unsure',location:'Inner corners',side:'Yes',lighting:'No',hollow:'No',puff:'Never',thin:'No',vessels:'No',sleep:'7–9 hours',sleepChange:'No',rub:'Never',itch:'No',irritation:'No',spf:'Daily',outside:'Moderate'}
test('No results from starter profile alone; optional questions can be skipped',()=>{
 assert.equal(complete(initial),false);assert.equal(complete(base),true);assert.equal(complete({...base,age:'17'}),false)
 assert.equal(complete({...base,colour:''}),false);assert.equal(questions.length,37)
})
test('Unknown colour is not treated as a pigment diagnosis',()=>assert.equal(interpret(base).findings.length,0))
test('Mixed colour can coexist with shadows, puffiness and irritation',()=>{
 const a={...base,colour:'Mixed',hollow:'Yes',puff:'Frequently',rub:'Yes',family:'Yes'}
 assert.equal(interpret(a).findings.length,6)
 assert.deepEqual(interpret(a),interpret(a))
})
test('Insufficient sleep alone does not imply pigmentation',()=>assert.deepEqual(interpret({...base,sleep:'5–6 hours'}).findings.map(f=>f.name),['Sleep and puffiness']))
test('Safety does not depend on cosmetic findings or natural complexion',()=>{
 assert.equal(safety(base).reasons.length,0)
 for(const k of ['tired','symptoms','heavy','pale'])assert.equal(safety({...base,[k]:'Yes'}).medical,true)
 for(const urgent of questions[0].opts.filter(s=>s!=='None of these'))assert.equal(safety({...base,urgent}).urgent,true)
})
test('Only consider optional caffeine for puffiness without sensitivity',()=>{
 const a={...base,puff:'Sometimes'}
 assert.ok(recommend(a).products.some(p=>p[1]==='Caffeine eye gel'))
 assert.ok(!recommend({...a,reaction:'Yes'}).products.some(p=>p[1]==='Caffeine eye gel'))
 assert.notDeepEqual(recommend({...a,type:'Oily'}).day,recommend({...a,type:'Dry'}).day)
})
import {chatPrompt} from '../lib/chat-prompt.ts'
test('Chat export preserves full answers, original uncertainty and supporting findings',()=>{
 const input={...base,colour:'Mixed',sleep:'5–6 hours',wash:'Gentle cleanser',heavy:'Prefer not to answer'}
 const output=chatPrompt(input)
 for(const q of questions)assert.ok(output.includes(q.title+' '),q.key)
 assert.ok(output.includes('Gentle cleanser'))
 assert.ok(output.includes('Prefer not to answer'))
 assert.ok(output.includes('Pigmentation: Mixed tone'))
 assert.ok(output.includes('Visible blood vessels: Mixed tone'))
 assert.ok(output.includes('Sleep and puffiness: 5–6 hours'))
 assert.ok(output.includes('Skipped'))
})
test('Withholding wellbeing also removes derived medical flags without changing the report',()=>{
 const a={...base,heavy:'Yes',tired:'Yes',pale:'Yes',symptoms:'Yes'}
 assert.ok(chatPrompt(a).includes('heavy periods'))
 const output=chatPrompt(a,false)
 for(const q of questions.filter(q=>q.group==='Wellbeing'))assert.ok(!output.includes(q.title))
 assert.doesNotMatch(output,/heavy periods|frequent tiredness|unusual paleness|dizziness|Discuss the symptoms above/)
 assert.ok(output.includes('Withheld from this copy.'))
 assert.equal(a.heavy,'Yes')
})
test('Standalone prompt asks for an independent review and separates instructions, answers and findings',()=>{
 const output=chatPrompt({...base,colour:'Light brown',allergies:'Fragrance',budget:'₹500',moist:'My usual cream'})
 assert.ok(output.includes('I’m Sree.'))
 assert.ok(output.includes('Use only this message as my history.'))
 assert.ok(output.includes('There is no photo or examination.'))
 assert.ok(output.includes('Compare them with your own assessment'))
 assert.equal(output.match(/^\d\. (Safety first|My main pattern|Possible contributors|What to do first|What to expect|Follow-up)\./gm).length,6)
 assert.ok(output.indexOf('SELF-REPORTED ANSWERS')<output.indexOf('SITE FINDINGS'))
 assert.ok(output.includes('₹500')&&output.includes('Fragrance')&&output.includes('My usual cream'))
 assert.equal(output.split('SELF-REPORTED ANSWERS')[1].split('SITE FINDINGS')[0].match(/^- /gm).length,37)
})
test('Instructions and responses remain separate when free text includes line breaks',()=>{
 const output=chatPrompt({...base,life:'Study late\nNew line',colour:'Unsure'})
 assert.ok(output.includes('Study late\\nNew line'))
 assert.ok(output.includes('What colour best describes your dark circles? Unsure'))
 assert.ok(output.includes('No clear pattern from the answers provided.'))
})
import {example} from '../lib/example.ts'
import {localDay} from '../lib/photos.ts'
test('Sample has a valid response for each question and exports all written answers',()=>{
 assert.ok(complete(example))
 const prompt=chatPrompt(example)
 for(const q of questions.filter(q=>!q.opts)) {
  assert.ok(example[q.key])
  assert.ok(prompt.includes(example[q.key]))
 }
 assert.ok(!prompt.includes('Skipped\n'))
})
test('Tracker uses the local date and does not export photos in the prompt',()=>{
 assert.equal(localDay(new Date(2027,0,1,0,1)),'2027-01-01')
 const p=chatPrompt({...example,photo:'test-private-photo-value'})
 assert.ok(!p.includes('test-private-photo-value'))
})

import {weekLabel,weekStart,weeklyPhoto} from '../lib/photos.ts'
test('The local week runs Monday through Sunday across year and daylight saving boundaries',()=>{
 assert.equal(weekStart('2027-01-01'),'2026-12-28')
 assert.equal(weekStart('2027-01-03'),'2026-12-28')
 assert.equal(weekStart('2027-01-04'),'2027-01-04')
 assert.equal(weekLabel('2027-03-14'),'8 March 2027 – 14 March 2027')
 assert.equal(weekLabel('2027-11-07'),'1 November 2027 – 7 November 2027')
})
test('Only the latest photo from this week counts, including pre-existing tracker photos',()=>{
 const old={day:'2026-12-20',id:1},first={day:'2026-12-28',id:2},latest={day:'2027-01-01',id:3}
 const list=[latest,first,old]
 assert.equal(weeklyPhoto(list,'2027-01-03'),latest)
 assert.equal(weeklyPhoto(list,'2027-01-04'),undefined)
 assert.equal(weeklyPhoto(list,'2026-12-14'),old)
})
