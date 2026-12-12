import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, X } from 'lucide-react';
import { getChatbotReply } from '../utils/chatbotEngine';
import { playChime, playPop } from '../utils/sound';

const QUICK_PROMPTS = [
  '🎮 How to Play?',
  '🔓 Unlock Fun Tools',
  '🗺️ 730-Day Map',
  '🏆 Arena & XP',
  '😈 10-Stage Boss',
  '🥚 Easter Eggs',
  '🔥 Roast My Cart',
];

const STARTER_CARDS = [
  { emoji: '🎮', title: 'How to Play?', prompt: '🎮 How to Play?' },
  { emoji: '🔓', title: 'Unlock Fun Tools', prompt: 'How do Fun Tools unlock?' },
  { emoji: '🗺️', title: '730-Day Map', prompt: '730 day login streak treasure map' },
  { emoji: '🔥', title: 'Roast My Cart!', prompt: 'Roast my cart!' },
];

function renderFormattedText(text) {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <div key={lineIdx} className={line === '' ? 'h-1.5' : 'leading-relaxed'}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-black">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={pIdx}
                className="px-1 py-0.5 rounded bg-zinc-200 text-[#18181B] font-mono text-[11px]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <span key={pIdx}>{part}</span>;
        })}
      </div>
    );
  });
}

export function WorthItChatbot({ accent, context }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: `Hey! 👋 I'm **WorthIt AI**. Ask me **"How to play?"**, **"How to beat the 10-stage Surprise Me boss?"**, **"Secret Easter eggs"**, or **"Roast my cart!"**`,
    },
  ]);

  const scrollRef = useRef(null);
  const nextIdRef = useRef(2);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking, isOpen]);

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean || isThinking) return;

    playPop();
    const userMsg = { id: nextIdRef.current++, sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      const replyText = getChatbotReply(clean, context);
      playPop();
      setMessages((prev) => [
        ...prev,
        { id: nextIdRef.current++, sender: 'bot', text: replyText },
      ]);
      setIsThinking(false);
    }, 320);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="fixed left-3 right-3 bottom-36 sm:left-auto sm:right-7 sm:bottom-44 sm:w-[380px] z-50 bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden flex flex-col max-h-[62vh]"
          >
            {/* Header */}
            <div
              style={{ backgroundColor: accent }}
              className="px-4 py-3 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] flex items-center justify-center">
                  <Bot className="w-4 h-4 stroke-[2.5] text-[#18181B]" />
                </div>
                <div>
                  <div className="text-sm font-black text-[#18181B] leading-none flex items-center gap-1.5">
                    <span>WorthIt AI Guide</span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-300 border border-[#18181B] text-[9px] font-black">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-ping" />
                      ONLINE
                    </span>
                  </div>
                  <div className="text-[10px] font-extrabold text-[#18181B]/75 mt-0.5">
                    Ask anything — games, streaks, XP &amp; roasts
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close WorthIt AI"
                className="w-7 h-7 rounded-lg bg-white border-2 border-[#18181B] flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-white"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    style={msg.sender === 'user' ? { backgroundColor: accent } : undefined}
                    className={`max-w-[88%] rounded-2xl border-2 border-[#18181B] px-3 py-2 text-xs font-medium text-[#18181B] ${
                      msg.sender === 'user'
                        ? 'shadow-brutal-sm font-bold'
                        : 'bg-[#FAFAFA]'
                    }`}
                  >
                    {renderFormattedText(msg.text)}
                  </div>
                </motion.div>
              ))}

              {/* Inviting 2x2 Starter Cards on first open */}
              {messages.length === 1 && !isThinking && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="pt-1 space-y-1.5"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                    ✨ Tap to start chatting:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {STARTER_CARDS.map((card) => (
                      <motion.button
                        key={card.title}
                        type="button"
                        onClick={() => sendMessage(card.prompt)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        className="p-2 rounded-xl bg-[#FAFAFA] hover:bg-amber-50 border-2 border-[#18181B] shadow-brutal-sm text-left cursor-pointer"
                      >
                        <div className="text-lg leading-none">{card.emoji}</div>
                        <div className="text-[11px] font-black text-[#18181B] mt-1">
                          {card.title}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border-2 border-[#18181B] bg-[#FAFAFA] px-3 py-2 text-xs font-extrabold text-zinc-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick-Ask Chips */}
            <div className="px-3 py-2 bg-[#FAFAFA] border-t-2 border-zinc-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="px-2.5 py-1 rounded-full bg-white hover:bg-zinc-100 border-2 border-[#18181B] text-[11px] font-extrabold whitespace-nowrap cursor-pointer shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 bg-[#FAFAFA] border-t-2 border-[#18181B] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask how to play, secrets, or chat..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border-2 border-[#18181B] bg-white text-xs font-bold focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                style={{ backgroundColor: accent }}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center text-[#18181B] cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chatbot Launcher Button (just above Surprise Me & Enable Chaos Mode) */}
      <motion.button
        type="button"
        onClick={() => {
          if (!isOpen) playChime();
          else playPop();
          setIsOpen((o) => !o);
        }}
        whileHover={{ scale: 1.05, y: -2, boxShadow: '5px 5px 0px #18181B' }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 right-4 sm:bottom-28 sm:right-7 z-[45] inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-full bg-white border-2 border-[#18181B] shadow-brutal font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
      >
        <span
          style={{ backgroundColor: accent }}
          className="w-7 h-7 rounded-full border-2 border-[#18181B] flex items-center justify-center text-base leading-none shrink-0"
        >
          {isOpen ? '✕' : '🤖'}
        </span>
        <span>{isOpen ? 'Close AI' : 'WorthIt AI'}</span>
      </motion.button>
    </>
  );
}
