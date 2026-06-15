import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, TrendingUp, Target, AlertTriangle, Dumbbell } from 'lucide-react';
import type { ActivityData } from '../types';

interface Props {
  data: ActivityData;
}

interface ChatMessage {
  role: 'assistant' | 'user';
  content: string;
  isTyping?: boolean;
}

const quickActions = [
  { icon: Target, label: 'Recommend next week\'s training', color: 'var(--t-primary)' },
  { icon: TrendingUp, label: 'Am I on track for my FTP goal?', color: 'var(--t-tertiary)' },
  { icon: AlertTriangle, label: 'Am I at risk of overtraining?', color: 'var(--t-error)' },
  { icon: Dumbbell, label: 'What are my weaknesses?', color: '#4ade80' },
];

function generateWeeklySummary(data: ActivityData): string {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const recent = data.activities
    .filter((a) => new Date(a.date) >= weekAgo)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalRides = recent.length;
  const totalDuration = recent.reduce((sum, a) => sum + a.duration_min, 0);
  const totalTSS = recent.reduce((sum, a) => sum + (a.tss ?? 0), 0);
  const avgPower = totalRides > 0
    ? Math.round(recent.reduce((sum, a) => sum + (a.avg_power_w ?? 0), 0) / totalRides)
    : 0;
  const maxNP = Math.max(...recent.map((a) => a.np_w ?? 0));
  const ftp = data.athlete.ftp_current ?? data.ftp_tests.at(-1)?.ftp_w ?? 0;

  if (totalRides === 0) {
    return `No rides logged in the past week. Your current FTP is **${ftp}W**. Consider getting back on the bike with an easy endurance ride to maintain your base fitness.`;
  }

  const hours = Math.floor(totalDuration / 60);
  const mins = totalDuration % 60;

  return `Here's your **weekly training summary**:\n\n` +
    `**${totalRides} rides** · ${hours}h ${mins}m total · **${totalTSS} TSS**\n\n` +
    `Your average power was **${avgPower}W** with a peak normalized power of **${maxNP}W** ` +
    `(${Math.round((maxNP / ftp) * 100)}% of your ${ftp}W FTP).\n\n` +
    `${totalTSS > 400
      ? '⚠️ Your training load is quite high. Make sure you\'re getting adequate recovery between sessions.'
      : totalTSS > 250
        ? '✅ Solid training volume. You\'re building fitness without overreaching — keep this up.'
        : '💡 Your volume is on the lighter side. Consider adding an extra ride or extending your long ride to build more aerobic base.'
    }`;
}

// Simulated AI responses
const mockResponses: Record<string, string> = {
  'Recommend next week\'s training': `Based on your recent load, here's a suggested plan:\n\n` +
    `**Monday** — Rest day\n` +
    `**Tuesday** — 60 min Sweet Spot (2×20 min @ 88-93% FTP)\n` +
    `**Wednesday** — 45 min Recovery spin\n` +
    `**Thursday** — 70 min Threshold intervals (3×12 min @ 95-100% FTP)\n` +
    `**Friday** — Rest day\n` +
    `**Saturday** — 90 min Endurance ride (65-75% FTP)\n` +
    `**Sunday** — 60 min Tempo with hill repeats\n\n` +
    `Target TSS: ~320. This balances adaptation with recovery given your current fitness.`,

  'Am I on track for my FTP goal?': `Your FTP has improved from **248W → 274W** over the past 6 months — ` +
    `that's a **10.5% increase**, which is excellent progress.\n\n` +
    `At this rate, you could realistically target **285-290W** by mid-summer. ` +
    `The key will be maintaining consistency with your threshold and sweet spot work ` +
    `while progressively increasing your long ride duration.\n\n` +
    `💡 Consider testing every 6-8 weeks to track progress accurately.`,

  'Am I at risk of overtraining?': `Looking at your recent data, your training load appears **manageable** right now.\n\n` +
    `**Positive signs:**\n` +
    `• Your intensity factor stays mostly below 0.95\n` +
    `• You're mixing high and low intensity well\n` +
    `• Recovery rides are genuinely easy\n\n` +
    `**Watch out for:**\n` +
    `• Back-to-back high TSS days (Nov had a few)\n` +
    `• If resting HR rises 5+ bpm, take an extra rest day\n\n` +
    `Overall: You're in a good place. Keep the easy days easy.`,

  'What are my weaknesses?': `Based on your power data, here's what I see:\n\n` +
    `**Strength:** Sustained threshold power — your IF values around 0.93-0.98 show strong FTP-relative efforts.\n\n` +
    `**Areas to improve:**\n` +
    `1. **VO2max repeats** — Your short burst power could be higher relative to FTP. Add 4-5 min intervals at 106-120% FTP.\n` +
    `2. **Endurance pacing** — Long rides average 73% IF, which is slightly high. Try keeping them at 65-70% for better aerobic adaptation.\n` +
    `3. **Cadence variety** — Consider adding low-cadence force work (60-70 rpm) to build muscular endurance.\n\n` +
    `Focus on VO2max work for the biggest short-term gains.`,
};

function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12.5, lineHeight: 1.55, color: 'var(--t-text)' }}>
      {lines.map((line, i) => {
        if (line.trim() === '') return <div key={i} style={{ height: 8 }} />;
        // Bold
        const parts = line.split(/(\*\*.*?\*\*)/g);
        const rendered = parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j} style={{ color: 'var(--t-text)', fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
          }
          return <span key={j} style={{ color: 'var(--t-text-muted)' }}>{part}</span>;
        });
        return <div key={i}>{rendered}</div>;
      })}
    </div>
  );
}

export default function InsightsScreen({ data }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { role: 'assistant', content: generateWeeklySummary(data) },
  ]);
  const [input, setInput] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim() || isResponding) return;

    const userMsg: ChatMessage = { role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, userMsg, { role: 'assistant', content: '', isTyping: true }]);
    setInput('');
    setIsResponding(true);

    // Simulate AI response
    const response = mockResponses[text.trim()]
      ?? `That's a great question. Based on your ${data.activities.length} logged rides and current FTP of **${data.athlete.ftp_current ?? 274}W**, I'd suggest focusing on consistency and progressive overload. Want me to dive deeper into any specific aspect of your training?`;

    setTimeout(() => {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: response },
      ]);
      setIsResponding(false);
    }, 1200 + Math.random() * 800);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Header */}
      <div className="shrink-0 flex items-center gap-2 mb-3">
        <div
          className="flex items-center justify-center rounded-lg"
          style={{ width: 28, height: 28, background: 'var(--t-primary-glow)' }}
        >
          <Sparkles size={14} style={{ color: 'var(--t-primary)' }} />
        </div>
        <div>
          <h2
            className="font-bold"
            style={{
              fontFamily: 'Lexend, sans-serif',
              fontSize: '1.1rem',
              color: 'var(--t-text)',
              lineHeight: 1.2,
            }}
          >
            AI Coach
          </h2>
          <p style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}>
            Powered by your training data
          </p>
        </div>
      </div>

      {/* Chat messages */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto"
        style={{
          maskImage: 'linear-gradient(to bottom, black 94%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 94%, transparent 100%)',
        }}
      >
        <div className="flex flex-col gap-3 pb-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className="rounded-2xl px-3.5 py-2.5 transition-colors duration-300"
                style={{
                  maxWidth: '88%',
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                    : 'var(--t-bg-card)',
                  borderBottomRightRadius: msg.role === 'user' ? 6 : 16,
                  borderBottomLeftRadius: msg.role === 'assistant' ? 6 : 16,
                }}
              >
                {msg.isTyping ? (
                  <div className="flex items-center gap-1.5 py-1 px-1">
                    {[0, 1, 2].map((d) => (
                      <div
                        key={d}
                        className="rounded-full"
                        style={{
                          width: 6,
                          height: 6,
                          background: 'var(--t-text-muted)',
                          animation: `typingDot 1.2s ease-in-out ${d * 0.15}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                ) : msg.role === 'user' ? (
                  <span style={{ fontSize: 13, color: '#fff', fontFamily: 'Inter, sans-serif', lineHeight: 1.5 }}>
                    {msg.content}
                  </span>
                ) : (
                  <SimpleMarkdown text={msg.content} />
                )}
              </div>
            </div>
          ))}

          {/* Quick action buttons — show only after initial summary, before any user message */}
          {messages.length === 1 && !isResponding && (
            <div className="flex flex-col gap-1.5 mt-1">
              <span
                className="font-bold px-1"
                style={{
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  color: 'var(--t-text-muted)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                THINGS YOU CAN ASK
              </span>
              {quickActions.map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.label}
                    onClick={() => sendMessage(qa.label)}
                    className="flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-xl transition-all active:scale-[0.98]"
                    style={{ background: 'var(--t-bg-card)', border: 'none', cursor: 'pointer' }}
                  >
                    <Icon size={14} strokeWidth={2.2} style={{ color: qa.color, flexShrink: 0 }} />
                    <span
                      className="font-medium"
                      style={{
                        fontSize: 12,
                        color: 'var(--t-text)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {qa.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Input bar */}
      <div className="shrink-0 pt-2 pb-1">
        <div
          className="flex items-center gap-2 rounded-full px-4 py-2 transition-colors duration-300"
          style={{ background: 'var(--t-bg-card)', border: '1px solid var(--t-border)' }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
            placeholder="Ask about your training..."
            disabled={isResponding}
            className="flex-1 bg-transparent outline-none font-medium"
            style={{
              fontSize: 13,
              color: 'var(--t-text)',
              fontFamily: 'Inter, sans-serif',
              border: 'none',
              opacity: isResponding ? 0.5 : 1,
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isResponding}
            className="flex items-center justify-center rounded-full transition-all active:scale-90"
            style={{
              width: 32,
              height: 32,
              background: input.trim() && !isResponding
                ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                : 'var(--t-bg-muted)',
              border: 'none',
              cursor: input.trim() && !isResponding ? 'pointer' : 'default',
              flexShrink: 0,
            }}
          >
            <Send
              size={14}
              strokeWidth={2.5}
              style={{ color: input.trim() && !isResponding ? '#fff' : 'var(--t-text-muted)' }}
            />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes typingDot {
          0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
          30% { opacity: 1; transform: translateY(-3px); }
        }
        input::placeholder { color: var(--t-text-muted); opacity: 0.6; }
      `}</style>
    </div>
  );
}
