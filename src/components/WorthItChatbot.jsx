import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, X } from 'lucide-react';
import { getChatbotReply } from '../utils/chatbotEngine';
import { playPop } from '../utils/sound';

const QUICK_PROMPTS = [
  '🎮 How to Play?',
  '🏠 How do Hostel Squads work?',
  '🧰 Which Fun Tool is the funniest?',
  '🏙️ Roast my city\'s spending',
  '😈 10-Stage Boss',
  '🥚 Easter Eggs',
  '🔥 Roast My Cart',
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
                  <div className="text-sm font-black text-[#18181B] leading-none">
                    WorthIt AI Guide
                  </div>
                  <div className="text-[10px] font-extrabold text-[#18181B]/75 mt-0.5">
                    Knows every game, secret &amp; roast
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
                <div
                  key={msg.id}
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
                </div>
              ))}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border-2 border-[#18181B] bg-[#FAFAFA] px-3 py-2 text-xs font-extrabold text-zinc-500 animate-pulse">
                    Thinking...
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
          playPop();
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
