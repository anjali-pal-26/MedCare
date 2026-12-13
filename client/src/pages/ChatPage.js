// client/src/pages/ChatPage.js
import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { sendSymptomMessage }           from '../services/api';
import { analyseImageTF, fileToBase64, resizeImageToBase64 } from '../services/imageAnalysis';

const CHIPS = [
  { icon: '🤒', label: 'Fever',       text: 'I have a headache and high fever since yesterday' },
  { icon: '💔', label: 'Chest pain',  text: 'I have chest pain and shortness of breath' },
  { icon: '🤢', label: 'Stomach',     text: 'I have stomach ache and vomiting' },
  { icon: '😵', label: 'Dizziness',   text: 'I feel very dizzy and extremely tired' },
  { icon: '🤧', label: 'Cold / Cough',text: 'I have a running nose, sore throat and cough' },
  { icon: '🦴', label: 'Joint pain',  text: 'I have severe knee and back pain' },
  { icon: '🧴', label: 'Skin rash',   text: 'I have a skin rash and itching on my arm' },
];

export default function ChatPage() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: 'Hello! 👋 I\'m your MedCare AI Health Assistant.\n\nDescribe your symptoms and I\'ll suggest possible conditions, home remedies, and OTC medicines. You can also **upload a prescription or scan image** for AI analysis!\n\n⚠️ This is for guidance only — always consult a real doctor for diagnosis.',
  }]);
  const [input,      setInput]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [tfLoading,  setTfLoading]  = useState(false);
  const [imageReady, setImageReady] = useState(null);
  const fileRef = useRef(null);
  const endRef  = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function handleImagePick(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    setTfLoading(true);
    toast('🔍 TensorFlow analysing image...');
    try {
      const tfResult = await analyseImageTF(file);
      const { base64, mediaType } = file.type.startsWith('image/')
        ? await resizeImageToBase64(file)
        : { base64: await fileToBase64(file), mediaType: file.type };
      setImageReady({ base64, mediaType, name: file.name, tfNote: tfResult.medicalNote });
      toast.success(`📷 Image ready: ${file.name}`);
      setMessages(m => [...m, {
        role: 'assistant',
        content: `🤖 **Image Analysis Result:**\n${tfResult.medicalNote}\n\nNow sending to AI for detailed medical context...`,
      }]);
    } catch { toast.error('Image processing failed'); }
    finally { setTfLoading(false); }
  }

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText && !imageReady) return;
    const userMsg = { role: 'user', content: imageReady ? `[📎 ${imageReady.name}] ${userText}` : userText };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);
    const image = imageReady;
    setImageReady(null);
    try {
      const history = messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
      const reply   = await sendSymptomMessage(userText, history, image ? { base64: image.base64, mediaType: image.mediaType } : null);
      setMessages(m => [...m, { role: 'assistant', content: reply }]);
    } catch (err) {
      const note = err.response?.status === 503
        ? '\n\nℹ️ Offline mode — add your ANTHROPIC_API_KEY in server/.env for full AI answers.'
        : '';
      setMessages(m => [...m, { role: 'assistant', content: getOfflineReply(userText) + note }]);
    } finally { setLoading(false); }
  }

  function renderText(text) {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return <span key={i}>{parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}{i < text.split('\n').length - 1 && <br />}</span>;
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', paddingTop: 64 }}>
      {/* Page header */}
      <div className="page-banner" style={{ paddingTop: 28, paddingBottom: 28, flexShrink: 0 }}>
        <div className="page-banner-inner">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontFamily: 'Nunito,sans-serif', fontSize: 28, fontWeight: 900, marginBottom: 4 }}>
                🤖 AI Health Assistant
              </h1>
              <p style={{ fontFamily: 'Lora,serif', fontSize: 14, opacity: .85 }}>
                Describe symptoms · Upload prescriptions · Get home remedies
              </p>
            </div>
            {/* Small badge — not a big heading */}
            <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 10, padding: '6px 14px', fontFamily: 'Nunito,sans-serif', fontSize: 12, fontWeight: 700 }}>
              Powered by Claude AI + TensorFlow.js
            </div>
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', maxWidth: 900, margin: '0 auto', width: '100%', flexDirection: 'column', padding: '0 20px' }}>

        {/* Quick chips */}
        <div style={{ display: 'flex', gap: 8, padding: '16px 0 8px', overflowX: 'auto', scrollbarWidth: 'none', flexShrink: 0 }}>
          {CHIPS.map(c => (
            <button key={c.label} onClick={() => sendMessage(c.text)} style={{ background: 'var(--gl)', color: 'var(--g1)', fontFamily: 'Nunito,sans-serif', fontSize: 13, fontWeight: 700, padding: '7px 14px', borderRadius: 20, cursor: 'pointer', border: '1.5px solid var(--gl2)', whiteSpace: 'nowrap', transition: '.15s', flexShrink: 0 }}
              onMouseEnter={e => { e.target.style.background = 'var(--g2)'; e.target.style.color = 'white'; }}
              onMouseLeave={e => { e.target.style.background = 'var(--gl)'; e.target.style.color = 'var(--g1)'; }}>
              {c.icon} {c.label}
            </button>
          ))}
        </div>

        {/* Upload button */}
        <div style={{ paddingBottom: 12, flexShrink: 0 }}>
          <button onClick={() => fileRef.current?.click()} disabled={tfLoading} style={{ width: '100%', background: 'white', border: `2px dashed ${imageReady ? 'var(--g2)' : '#6ee7b7'}`, borderRadius: 12, padding: '12px', fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 700, color: imageReady ? 'var(--g1)' : 'var(--g2)', cursor: 'pointer', transition: '.2s' }}>
            {tfLoading ? '🔍 TensorFlow analysing image...' : imageReady ? `📎 ${imageReady.name} — Ready to send` : '📷 Upload Prescription / Scan Image (AI + TensorFlow Analysis)'}
          </button>
          <input ref={fileRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={handleImagePick} />
        </div>

        {/* Messages */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 12 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div className={`chat-bubble ${m.role === 'assistant' ? 'chat-ai' : 'chat-user'}`}>
                {m.role === 'assistant' && (
                  <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 11, fontWeight: 700, color: 'var(--g2)', marginBottom: 5 }}>
                    🌿 MedCare AI Assistant
                  </div>
                )}
                {renderText(m.content)}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex' }}>
              <div className="chat-bubble chat-ai">
                <div style={{ fontFamily: 'Nunito,sans-serif', fontSize: 11, fontWeight: 700, color: 'var(--g2)', marginBottom: 5 }}>🌿 MedCare AI Assistant</div>
                <div style={{ display: 'flex', gap: 4 }}>{[0,1,2].map(d => <div key={d} className="dot" style={{ animationDelay: `${d*.2}s` }} />)}</div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, paddingBottom: 20, display: 'flex', gap: 10, flexShrink: 0, background: 'var(--cream)' }}>
          <input
            style={{ flex: 1, border: '2px solid var(--gl2)', borderRadius: 12, padding: '12px 16px', fontFamily: 'Nunito,sans-serif', fontSize: 14, fontWeight: 600, outline: 'none', background: 'white', transition: 'border-color .18s' }}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Describe your symptoms in detail..."
            onFocus={e => e.target.style.borderColor = 'var(--g2)'}
            onBlur={e => e.target.style.borderColor = 'var(--gl2)'}
          />
          <button onClick={() => sendMessage()} className="btn btn-green" style={{ padding: '12px 24px', fontSize: 16, borderRadius: 12 }}>
            Send ➤
          </button>
        </div>
      </div>
    </div>
  );
}

function getOfflineReply(text) {
  const t = text.toLowerCase();
  if (t.includes('fever') || t.includes('headache')) return '🤒 **Likely: Viral Fever**\n\n🏠 Home remedies: Ginger+tulsi+honey tea 3×, cold compress, ORS/coconut water, rest.\n💊 OTC: Paracetamol 500mg every 6 hrs.\n\n⚠️ See doctor if fever > 103°F or lasts 3+ days.';
  if (t.includes('chest')) return '⚠️ Chest pain — most common cause is acidity.\n\n🏠 Cold milk, Gelusil antacid, avoid spicy food.\n🚨 If pain spreads to arm/jaw — call 108 immediately!';
  if (t.includes('stomach') || t.includes('vomit')) return '🤢 **Likely: Gastroenteritis**\n\n🏠 ORS every hour, BRAT diet, ginger+jeera water.\n💊 OTC: Ondansetron 4mg for vomiting.';
  return '🌿 Thanks for sharing your symptoms!\n\n🏠 Stay hydrated, rest well, eat light meals.\n\n👨‍⚕️ For accurate diagnosis, book a doctor appointment.';
}
