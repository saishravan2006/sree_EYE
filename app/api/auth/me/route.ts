import {NextResponse} from 'next/server'
import {currentUser} from '../../../../lib/server/session'

export const runtime='nodejs'
export async function GET(){
 try{
  const user=await currentUser()
  return user?NextResponse.json({username:user.username}):NextResponse.json({error:'Not signed in.'},{status:401})
 }catch{return NextResponse.json({error:'Login service is not configured.'},{status:503})}
}
