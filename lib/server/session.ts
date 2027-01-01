import {createHmac,timingSafeEqual} from 'node:crypto'
import {cookies} from 'next/headers'
import {supabaseAdmin} from './supabase-admin'

export const sessionCookie='sree_session'
const ttl=12*60*60
type Claims={id:string;username:string;exp:number}

function sessionSecret(){
 const value=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY
 if(!value)throw new Error('Server Supabase secret is missing.')
 return value
}
export function makeSession(id:string,username:string){
 const payload=Buffer.from(JSON.stringify({id,username,exp:Math.floor(Date.now()/1000)+ttl})).toString('base64url')
 const sig=createHmac('sha256',sessionSecret()).update(payload).digest('base64url')
 return {token:`${payload}.${sig}`,maxAge:ttl}
}
function readSession(token:string):Claims|null{
 try{
  const [payload,sig]=token.split('.')
  if(!payload||!sig)return null
  const expected=createHmac('sha256',sessionSecret()).update(payload).digest()
  const received=Buffer.from(sig,'base64url')
  if(received.length!==expected.length||!timingSafeEqual(received,expected))return null
  const claims=JSON.parse(Buffer.from(payload,'base64url').toString()) as Claims
  return claims.id&&claims.username&&claims.exp>Date.now()/1000?claims:null
 }catch{return null}
}
export async function currentUser(){
 const token=(await cookies()).get(sessionCookie)?.value
 if(!token)return null
 const claims=readSession(token)
 if(!claims)return null
 const {data,error}=await supabaseAdmin().from('app_users').select('id,username').eq('id',claims.id).eq('is_active',true).maybeSingle()
 return error||!data?null:{id:data.id as string,username:data.username as string}
}
