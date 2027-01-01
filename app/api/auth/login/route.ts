import {NextResponse} from 'next/server'
import {supabaseAdmin} from '../../../../lib/server/supabase-admin'
import {makeSession,sessionCookie} from '../../../../lib/server/session'

export const runtime='nodejs'
export async function POST(request:Request){
 try{
  const body=await request.json() as {username?:unknown;password?:unknown}
  const username=typeof body.username==='string'?body.username.trim().toLowerCase():''
  const password=typeof body.password==='string'?body.password:''
  if(!/^[a-z0-9][a-z0-9_-]{1,31}$/.test(username)||!password||password.length>256)return NextResponse.json({error:'Enter a valid username and password.'},{status:400})
  const {data,error}=await supabaseAdmin().rpc('verify_app_login',{p_username:username,p_password:password})
  if(error)throw error
  const user=Array.isArray(data)?data[0]:null
  if(!user?.user_id||!user?.username)return NextResponse.json({error:'Username or password is incorrect.'},{status:401})
  const {token,maxAge}=makeSession(user.user_id,user.username)
  const response=NextResponse.json({username:user.username})
  response.cookies.set(sessionCookie,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge})
  return response
 }catch{return NextResponse.json({error:'Login service is not configured. Check the server secret and Supabase SQL setup.'},{status:503})}
}
