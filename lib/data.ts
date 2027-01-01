import type {Answers} from './assessment'
import {initial} from './assessment'
export type Data={draft:Answers;report?:Answers;step:number}
export function fresh():Data{return {draft:{...initial},step:0}}
