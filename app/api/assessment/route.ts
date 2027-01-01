import {NextResponse} from 'next/server'
import {currentUser} from '../../../lib/server/session'
import {supabaseAdmin} from '../../../lib/server/supabase-admin'

export const runtime='nodejs'
export async function GET(){
 try{
  const user=await currentUser()
  if(!user)return NextResponse.json({error:'Not signed in.'},{status:401})
  const {data,error}=await supabaseAdmin().from('user_assessments').select('payload').eq('user_id',user.id).maybeSingle()
  if(error)throw error
  return NextResponse.json({payload:data?.payload??null})
 }catch{return NextResponse.json({error:'Could not load assessment data.'},{status:503})}
}
export async function PUT(request:Request){
 try{
  const user=await currentUser()
  if(!user)return NextResponse.json({error:'Not signed in.'},{status:401})
  const body=await request.json() as {payload?:unknown}
  if(!body.payload||typeof body.payload!=='object'||Array.isArray(body.payload))return NextResponse.json({error:'Invalid assessment data.'},{status:400})
  const {error}=await supabaseAdmin().from('user_assessments').upsert({user_id:user.id,payload:body.payload,updated_at:new Date().toISOString()})
  if(error)throw error
  return NextResponse.json({ok:true})
 }catch{return NextResponse.json({error:'Could not save assessment data.'},{status:503})}
}
export async function DELETE(){
 try{
  const user=await currentUser()
  if(!user)return NextResponse.json({error:'Not signed in.'},{status:401})
  const {error}=await supabaseAdmin().from('user_assessments').delete().eq('user_id',user.id)
  if(error)throw error
  return NextResponse.json({ok:true})
 }catch{return NextResponse.json({error:'Could not delete assessment data.'},{status:503})}
}
