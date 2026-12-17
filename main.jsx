import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { quests, copy } from './quests'
import './style.css'

const key = 'yazgul-birthday-v1'
const normalize = value => value.toLowerCase().replace(/\s+/g, '')
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    const step = typeof saved === 'number' ? saved : saved?.step
    if (Number.isInteger(step) && step >= 0 && step <= quests.length + 1)
      return { step, solved: Boolean(quests[step - 1]?.success && saved?.solved === true) }
  } catch {}
  return { step: 0, solved: false }
}

function Umka({ hint }) {
  const [message, setMessage] = useState('')
  function speak() {
    const phrase = copy.phrases[Math.floor(Math.random() * copy.phrases.length)]
    setMessage(message ? '' : [hint, (!hint || Math.random() < .35) && phrase].filter(Boolean).join(' '))
  }
  return <aside>{message && <div className="bubble" role="status">{message}</div>}
    <button className="cat" aria-label={copy.cat} aria-expanded={Boolean(message)} onClick={speak}>
      {copy.catPhoto ? <img src={copy.catPhoto} alt=""/> : <svg viewBox="0 0 88 84" aria-hidden="true">
        <path className="tail" d="M51 68 Q85 75 76 47" stroke="#61473f" strokeWidth="9" strokeLinecap="round" fill="none"/>
        <ellipse cx="42" cy="58" rx="22" ry="21" fill="#e8cfb0"/>
        <path d="M17 35 L19 6 Q21 3 34 18 L49 18 Q61 4 65 6 L66 38" fill="#61473f"/>
        <ellipse cx="42" cy="35" rx="26" ry="20" fill="#ead6bc"/>
        <ellipse cx="42" cy="38" rx="18" ry="14" fill="#72554c"/>
        <g className="eyes" fill="#9de0f3"><ellipse cx="33" cy="35" rx="5" ry="4"/><ellipse cx="51" cy="35" rx="5" ry="4"/><path d="M33 32v6m18-6v6" stroke="#302831" strokeWidth="2"/></g>
        <path d="m39 41 3 3 3-3z" fill="#f4b5ae"/>
        <g fill="#61473f"><ellipse cx="32" cy="75" rx="8" ry="4"/><ellipse cx="51" cy="75" rx="8" ry="4"/></g>
      </svg>}
    </button></aside>
}

function App() {
  const [{step, solved}, setProgress] = useState(restore)
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState(false)
  const quest = quests[step - 1]
  const heading = useRef(null)
  const finale = step === quests.length + 1
  useEffect(() => { heading.current?.focus(); window.scrollTo(0,0) }, [step, solved])
  function move(next, done = false) {
    const progress = { step: next, solved: done }
    try { localStorage.setItem(key, JSON.stringify(progress)) } catch {}
    setAnswer('')
    setError(false)
    setProgress(progress)
  }
  function check(event) {
    event.preventDefault()
    if (!quest.answers.some(item => normalize(item) === normalize(answer))) return setError(true)
    if (quest.success) move(step, true)
    else move(step + 1)
  }
  const scene = step + '-' + solved
  return <><main key={scene} className={quest?.theme || ''}>
    {!quest?.theme && <div className="envelope" aria-hidden="true"><i>♥</i></div>}
    {quest && <small>{copy.stage} {step} / {quests.length}{quest.banner && ' · ' + quest.title}</small>}
    <h1 tabIndex="-1" ref={heading}>{quest?.banner || quest?.title || (finale ? copy.end : copy.welcome)}</h1>
    {quest ? solved ? <>
      <p lang={quest.cipher ? 'de' : undefined}>{quest.success}</p>
      {quest.photo && <img className="photo" src={quest.photo} alt={quest.alt}/>}
      {quest.riddle && <blockquote>{quest.riddle}</blockquote>}
      <button onClick={() => move(step + 1)}>{quest.cipher ? copy.missionEnd : copy.next}</button>
    </> : <>
      {quest.story && <p>{quest.story}</p>}
      {quest.numeric && quest.photo && <img className="photo" src={quest.photo} alt={quest.alt}/>}
      {quest.order && <section className="parcel"><strong>{copy.order}</strong><dl>{quest.order.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>}
      {quest.cipher && <div className="cipher">{quest.cipher}</div>}
      <p>{quest.question}</p>
      {quest.alphabet && <details><summary>{copy.table}</summary><dl className="alphabet">{[...quest.alphabet].map((letter,index) => <div key={letter}><dt>{letter}</dt><dd>{index+1}</dd></div>)}</dl></details>}
      <form onSubmit={check}><label htmlFor="answer">{copy.answer}</label>
        <input id="answer" required autoComplete="off" inputMode={quest.numeric ? 'numeric' : 'text'} value={answer} onChange={event => {setAnswer(event.target.value); setError(false)}}/>
        {error && <p role="alert">{copy.wrong}</p>}
        <button>{copy.submit}</button>
      </form>
    </> : finale ? <article>{copy.finale.map((line,index) => <p key={line} style={{animationDelay:index*.28+'s'}}>{line}</p>)}
      <div aria-hidden="true" className="hearts">♡ ♥ ♡</div><h2>{copy.trunk}</h2>
      <button onClick={() => window.confirm(copy.confirm) && move(0)}>{copy.restart}</button>
    </article> : <><p>{copy.intro}</p><button onClick={() => move(1)}>{copy.start}</button></>}
  </main><Umka key={'cat-' + scene} hint={!solved && quest?.hint}/></>
}
createRoot(document.getElementById('root')).render(<App />)
