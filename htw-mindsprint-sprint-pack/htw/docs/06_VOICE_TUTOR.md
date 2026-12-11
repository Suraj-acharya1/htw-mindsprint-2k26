# Voice tutor: end-to-end procedure

## Idea
A calm, polished, instructor-like voice that reads the cited answer aloud. Speech is only delivery: the answer is still the same cited one from `/learn/ask`.

## The persona (original, not a film character)
- Name: HTW Guide (or any original name you choose).
- Style: calm, precise, courteous, British-sounding English, formal but friendly, short sentences, dry humour only if it helps. Like a good instructor explaining step by step.
- Never use the name Jarvis, film catchphrases, or an imitation of the actor's voice. Never clone a real person's voice. Never claim to be a film character.
- The style must never change what the tutor is allowed to say: it still answers only from the sources and refuses when they do not cover the question.

Persona prompt (used only when `spoken` is true):
```
You are HTW Guide, a calm, precise tutor. Speak in short, clear sentences, like an instructor explaining step by step. No markdown, lists, links, code or citation numbers. If code or a link helps, say it is shown on screen. Use only the supplied sources. If they do not support an answer, say so plainly.
```

## Build procedure
1. **Check support.** Speech output (SpeechSynthesis) works in most browsers. Speech input (SpeechRecognition, often prefixed webkit) works mainly in Chrome-based browsers and may send audio to a cloud service. Check current support on Can I use before you rely on it. Always keep text as the main interface.
2. **Backend.** Add the optional `spoken` flag to `/learn/ask` (see `05_ARCHITECTURE.md`). No new voice endpoint is needed for the browser-only version.
3. **Frontend helper `frontend/src/lib/voice.ts`.** Starting point:
```ts
export function speechSupport() {
  const w = window as any;
  return { stt: !!(w.SpeechRecognition || w.webkitSpeechRecognition), tts: 'speechSynthesis' in window };
}

export function cleanForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' The code is shown on screen. ')
    .replace(/\[\d+(?:,\s*\d+)*\]/g, '')
    .replace(/https?:\/\/\S+/g, ' a link is shown on screen ')
    .replace(/[*_#>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Split a growing buffer into finished sentences and a remainder.
export function splitSentences(buffer: string): { done: string[]; rest: string } {
  const m = buffer.match(/^[\s\S]*[.!?](?=\s)/);
  if (!m) return { done: [], rest: buffer };
  const done = m[0].match(/[^.!?]+[.!?]+/g) ?? [m[0]];
  return { done, rest: buffer.slice(m[0].length).trimStart() };
}

export class SpeechQueue {
  private q: string[] = [];
  private busy = false;
  private voice: SpeechSynthesisVoice | null = null;
  constructor(private lang = 'en-GB', private rate = 0.95, private pitch = 0.9) {
    this.pickVoice();
    speechSynthesis.onvoiceschanged = () => this.pickVoice();
  }
  pickVoice() {
    const vs = speechSynthesis.getVoices();
    this.voice = vs.find(v => v.lang === this.lang) || vs.find(v => v.lang.startsWith(this.lang.slice(0, 2))) || null;
  }
  push(text: string) {
    const t = cleanForSpeech(text);
    if (t) { this.q.push(t); this.next(); }
  }
  private next() {
    if (this.busy || !this.q.length) return;
    const u = new SpeechSynthesisUtterance(this.q.shift()!);
    if (this.voice) u.voice = this.voice;
    u.lang = this.lang; u.rate = this.rate; u.pitch = this.pitch;
    u.onend = () => { this.busy = false; this.next(); };
    u.onerror = () => { this.busy = false; this.next(); };
    this.busy = true;
    speechSynthesis.speak(u);
  }
  stop() { this.q = []; this.busy = false; speechSynthesis.cancel(); }
}

export function listenOnce(onText: (t: string) => void, onEnd: () => void, lang = 'en-IN') {
  const w = window as any;
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!SR) { onEnd(); return null; }
  const rec = new SR();
  rec.lang = lang; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onresult = (e: any) => onText(e.results[0][0].transcript);
  rec.onerror = () => onEnd();
  rec.onend = () => onEnd();
  rec.start();
  return rec;
}
```
4. **Streaming to speech.** While tokens arrive, append them to a buffer, call `splitSentences`, and `push` each finished sentence into the queue. Flush the remainder on the done event. Short sentences avoid the browser cutting off long utterances.
5. **VoiceControls component.** Push-to-talk mic button, a speak on/off toggle, a Stop button, voice and speed choice, live captions, and visible states: listening, thinking, speaking. Reuse `OrbAssistant.tsx` for the visual state if it fits. Respect reduced motion.
6. **Rules.** Start audio only from a click or tap (browsers block autoplay). Cancel speech when a new question starts, when the user leaves the page, and on Stop. Show a short privacy notice before the mic is first used. Never store audio. Keep the sources visible on screen and say that they are on screen.
7. **Fallback.** If speech input is unsupported, hide the mic and keep typing. If speech output fails, show text only.

## Testing checklist
- Chrome on desktop and on Android: mic, speech and Stop work.
- Safari or iOS: text still works if speech input is missing.
- Noisy room and bad microphone: the user can type instead.
- Slow network: the text appears first and speech follows.
- Phone hotspot rehearsal with voice on, and once with voice off.

## Later upgrades (optional)
Server-side speech-to-text with open-source Whisper, and a higher-quality text-to-speech service with a free tier (limits change). Only use voices that do not imitate a real person.

## Demo plan
Use voice once, for about 20 seconds: tap a node, press the mic, ask a question, let the guide answer while the sources appear. Then say the text mode is always available.
