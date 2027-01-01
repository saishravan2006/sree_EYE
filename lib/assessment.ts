export type Answers=Record<string,string>
export type Question={key:string;title:string;group:string;opts?:string[];hint?:string;optional?:boolean;numeric?:boolean}
const q=(group:string,key:string,title:string,options?:string,hint?:string,optional=false):Question=>({group,key,title,opts:options?.split('|'),hint,optional})
const p='Your profile',h='History',a='Appearance',l='Lifestyle',w='Wellbeing',c='Current skincare'
export const profile:Question[]=[
 {...q(p,'age','How old are you?',undefined,'This routine is designed for adults.'),numeric:true},
 q(p,'gender','How do you describe your gender?','Female|Male|Non-binary|Another identity|Prefer not to say',undefined,true),
 q(p,'complexion','How would you describe your complexion?','Very fair|Fair|Medium|Tan|Deep|Unsure','This describes your natural skin tone, not a change in colour.',true),
 q(p,'type','What’s your skin type?','Dry|Oily|Combination|Normal|Unsure'),
 q(p,'sensitive','Does your skin react easily?','Yes|Sometimes|No|Unsure'),
 q(p,'allergies','Any known allergies?',undefined,'List any known triggers, or enter “None reported”.',true),
 q(p,'routine','What’s your usual skincare routine?',undefined,'Include any other products or treatments you use.',true),
 q(p,'life','What’s a typical day like for you?',undefined,'You can mention study, work, screen time or sleep habits.',true),
 q(p,'budget','What’s your skincare budget?',undefined,'Optional. Include a currency and a spending limit.',true)
]
export const alertQ=q('Safety check','urgent','Are you having any new eye symptoms?','Sudden swelling on one side|Eye pain|New vision changes|None of these|Not sure','If you have more than one, select any one. These symptoms need prompt attention.')
export const questions:Question[]=[alertQ,...profile,
 q(h,'onset','When did you first notice your dark circles?','Since childhood|During teenage years|Within the last year|Recently|Unsure'),
 q(h,'change','Have they become more noticeable?','Gradually|Suddenly|No change|Unsure'),
 q(h,'family','Does anyone in your family have similar dark circles?','Yes|No|Unsure'),
 q(a,'colour','What colour best describes your dark circles?','Brown|Light brown|Blue|Purple|Reddish|Grey|Mixed|Unsure','Think about how they look in soft daylight, without makeup.'),
 q(a,'location','Where are they most noticeable?','Inner corners|Entire lower eye area|Outer corners|Directly underneath the eyes|Around the entire eye'),
 q(a,'side','Are both eyes similar?','Yes|Left side is darker|Right side is darker|Very different'),
 q(a,'lighting','Does lighting change how noticeable they are?','Yes|Slightly|No|Unsure'),
 q(a,'hollow','Do you notice hollowness beneath your eyes?','Yes|No|Unsure','Look for a dip or groove between your lower eyelid and cheek.'),
 q(a,'puff','Do you experience puffiness?','Frequently|Sometimes|Rarely|Never'),
 q(a,'vessels','Can you see fine blood vessels under your eyes?','Yes|No|Unsure'),
 q(a,'thin','Does the skin under your eyes look thin or translucent?','Yes|No|Unsure'),
 q(l,'sleep','How much do you usually sleep each night?','Below 5 hours|5–6 hours|6–7 hours|7–9 hours|Above 9 hours'),
 q(l,'sleepChange','Do your circles look worse after poor sleep?','Yes|No|Sometimes|Unsure'),
 q(l,'rub','Do you rub your eyes frequently?','Yes|Sometimes|Rarely|Never'),
 q(l,'itch','Is the skin around your eyes itchy?','Yes|Occasionally|No'),
 q(l,'irritation','Do you experience eye-area irritation?','Yes|No|Occasionally'),
 q(l,'spf','Do you use sunscreen?','Daily|Sometimes|Rarely|Never'),
 q(l,'outside','How much time do you spend outdoors?','Very little|Moderate|A lot'),
 q(w,'tired','Do you frequently feel tired?','Yes|No|Sometimes','These questions are for safety only. They cannot diagnose a condition.',true),
 q(w,'symptoms','Have you experienced dizziness, breathlessness or frequent headaches?','Yes|No','If you’re struggling to breathe, get emergency help now.',true),
 q(w,'heavy','Are your menstrual periods particularly heavy?','Yes|No|Not applicable|Prefer not to answer',undefined,true),
 q(w,'pale','Have you noticed unusual paleness?','Yes|No|Unsure','Think about a change from your usual skin tone.',true),
 q(c,'wash','Which face wash do you use?',undefined,'Enter the name, or “None”.',true),
 q(c,'moist','Which moisturiser do you use?',undefined,'Enter the name, or “None”.',true),
 q(c,'cream','Do you use any eye cream?','Yes|No|Unsure',undefined,true),
 q(c,'tried','Have you tried any dark-circle treatments?',undefined,'Include any previous treatments and how your skin responded.',true),
 q(c,'reaction','Have you experienced irritation from skincare products?','Yes|No|Unsure',undefined,true)
]
export const initial:Answers={age:'18',gender:'Female',complexion:'Very fair',allergies:'None reported'}
export const valid=(question:Question,v?:string)=>question.optional&&!v||!!v&&(question.numeric?/^\d{1,3}$/.test(v)&&Number(v)>=18&&Number(v)<=120:question.opts?question.opts.includes(v):!!v.trim())
export const complete=(a:Answers)=>questions.every(q=>valid(q,a[q.key]))
export const groups=[...new Set(questions.map(q=>q.group))]
