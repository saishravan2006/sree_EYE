'use client'
import {useRef,useState} from 'react'
import {Check,Copy} from 'lucide-react'
import {chatPrompt} from '../lib/chat-prompt'
import type {Answers} from '../lib/assessment'

export function ChatPrompt({answers,sample=false}:{answers:Answers;sample?:boolean}){
  const [include,setInclude]=useState(true)
  const [status,setStatus]=useState<'idle'|'copied'|'manual'>('idle')
  const preview=useRef<HTMLDetailsElement>(null)
  const box=useRef<HTMLTextAreaElement>(null)
  const prompt=(sample?'SAMPLE ONLY — fictional answers. Demonstrate an example response, not a real personal assessment.\n\n':'')+chatPrompt(answers,include)

  async function copy(){
    try{
      await navigator.clipboard.writeText(prompt)
      setStatus('copied')
    }catch{
      if(preview.current)preview.current.open=true
      box.current?.focus()
      box.current?.select()
      setStatus('manual')
    }
  }

  return <section className="panel chatPrompt" aria-labelledby="chat-title">
    <div className="chatTop">
      <div>
        <h2 id="chat-title">{sample?"Try a sample prompt":"Copy your prompt for an AI review"}</h2>
        <p>For a more specific answer, send the whole prompt instead of just asking “Why do I have dark circles?” It includes your answers and tells the AI to explain which clues matter, what’s uncertain and what to do next.</p>
      </div>
      <button type="button" className="primary" onClick={copy}>
        {status==='copied'?<Check size={19}/>:<Copy size={19}/>}
        {status==='copied'?'Copied':sample?'Copy sample prompt':'Copy prompt'}
      </button>
    </div>
    <ol className="chatSteps">
      <li><strong>Copy the prompt</strong><span>Review the details below first.</span></li>
      <li><strong>Open an AI chat</strong><span>Use ChatGPT, Gemini or another AI you trust.</span></li>
      <li><strong>Paste and send</strong><span>Send the full text in one message.</span></li>
    </ol>
    <p className="small">Nothing is sent automatically. Photos stay in Tracker. AI responses vary and are not a diagnosis.</p>
    <label className="chatChoice">
      <input type="checkbox" checked={include} onChange={e=>{setInclude(e.target.checked);setStatus('idle')}}/>
      Include wellbeing answers, including menstrual history
    </label>
    <div role="status" className="chatStatus">
      {status==='copied'?'Prompt copied. Paste it into a new AI chat.':status==='manual'?'Automatic copying is unavailable. Copy the selected text below.':''}
    </div>
    <details ref={preview}>
      <summary>Preview prompt</summary>
      <button type="button" className="secondary" onClick={()=>{box.current?.focus();box.current?.select()}}>Select text</button><textarea ref={box} aria-label="Assessment chat prompt" readOnly value={prompt} rows={12}/>
    </details>
  </section>
}
