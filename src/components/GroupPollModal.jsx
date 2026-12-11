import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, MessageCircle, RefreshCw, Vote, X } from 'lucide-react';
import { createGroupPoll, fetchGroupPoll, voteGroupPoll } from '../utils/communityApi';
import { playPop, playVictory } from '../utils/sound';

const VOTED_POLLS_KEY = 'worthit_voted_polls_v1';

function getVotedPolls() {
  try {
    const raw = localStorage.getItem(VOTED_POLLS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function markPollVoted(pollId, vote) {
  try {
    const map = getVotedPolls();
    map[pollId] = vote;
    localStorage.setItem(VOTED_POLLS_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function GroupPollModal({
  initialPollId,
  itemName,
  priceInInr,
  currency,
  inrPerUsd,
  accent,
  currentUser,
  onClose,
}) {
  const [poll, setPoll] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(Boolean(initialPollId));
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [votedMap, setVotedMap] = useState(() => getVotedPolls());

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!initialPollId) return;
    let active = true;
    setLoading(true);
    fetchGroupPoll(initialPollId).then((res) => {
      if (!active) return;
      setLoading(false);
      if (res.error) setError(res.error);
      else {
        setPoll(res.poll);
        setIsDemo(Boolean(res.isDemo));
      }
    });
    return () => {
      active = false;
    };
  }, [initialPollId]);

  const formatMoney = (inr, cur = currency) => {
    if (cur === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const handleCreate = async () => {
    if (priceInInr <= 0 || loading) return;
    setLoading(true);
    setError('');
    playPop();

    const res = await createGroupPoll({
      item: itemName.trim() || 'Impulse Purchase',
      priceInINR: priceInInr,
      currency,
      creator: currentUser?.username || 'A Friend',
    });
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setPoll(res.poll);
    setIsDemo(Boolean(res.isDemo));
  };

  const handleVote = async (vote) => {
    if (!poll || votedMap[poll.pollId] || loading) return;
    playVictory();
    markPollVoted(poll.pollId, vote);
    setVotedMap((prev) => ({ ...prev, [poll.pollId]: vote }));

    // Optimistic update
    setPoll((prev) => ({
      ...prev,
      buyVotes: vote === 'buy' ? prev.buyVotes + 1 : prev.buyVotes,
      saveVotes: vote === 'save' ? prev.saveVotes + 1 : prev.saveVotes,
    }));

    const res = await voteGroupPoll({ pollId: poll.pollId, vote });
    if (res.poll) {
      setPoll(res.poll);
    }
  };

  const handleRefresh = async () => {
    if (!poll) return;
    playPop();
    const res = await fetchGroupPoll(poll.pollId);
    if (res.poll) setPoll(res.poll);
  };

  const pollUrl =
    poll && typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?poll=${encodeURIComponent(poll.pollId)}`
      : '';

  const handleCopyLink = async () => {
    if (!pollUrl) return;
    playPop();
    try {
      await navigator.clipboard.writeText(pollUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleWhatsAppShare = () => {
    if (!poll || !pollUrl) return;
    playPop();
    const text = `🆚 Help me decide!\n\n${poll.creator} wants to spend ${formatMoney(
      poll.priceInINR,
      poll.currency
    )} on "${poll.item}".\n\nVote ✅ Buy It or 🤡 Save Your Money here:\n${pollUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const totalVotes = poll ? poll.buyVotes + poll.saveVotes : 0;
  const buyPct = totalVotes > 0 ? Math.round((poll.buyVotes / totalVotes) * 100) : 0;
  const savePct = totalVotes > 0 ? Math.round((poll.saveVotes / totalVotes) * 100) : 0;
  const userVote = poll ? votedMap[poll.pollId] : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <Vote className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Should I Buy This? — Group Poll
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Group Poll"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="rounded-xl bg-amber-50 border-2 border-[#18181B] px-3 py-2 text-[11px] font-bold text-zinc-700">
            💡 <strong>How to use:</strong> Generate a live link and drop it in your group chat so friends can vote <em>Buy It</em> or <em>Save Your Money</em> in real time.
          </div>
          {loading ? (
            <div className="py-8 text-center text-sm font-extrabold text-zinc-600 animate-pulse">
              Loading Live Poll...
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-rose-100 border-2 border-rose-500 p-4 text-center text-xs font-extrabold text-rose-700">
              {error}
            </div>
          ) : !poll ? (
            <div className="space-y-3 text-center">
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-1">
                <div className="text-xs font-extrabold uppercase text-zinc-500">
                  Create Live WhatsApp Poll
                </div>
                <div className="text-lg font-black text-[#18181B]">
                  {itemName.trim() || 'Impulse Purchase'}
                </div>
                <div className="text-2xl font-black text-rose-600">
                  {priceInInr > 0 ? formatMoney(priceInInr) : 'Enter a price first!'}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCreate}
                disabled={priceInInr <= 0}
                style={{ backgroundColor: accent }}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] cursor-pointer disabled:opacity-50"
              >
                Create Shareable Poll Link 🆚
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 text-center space-y-1">
                <div className="flex items-center justify-center gap-2 text-[11px] font-extrabold text-zinc-500">
                  <span>{poll.creator} asks:</span>
                  {isDemo && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-[#18181B]">
                      Local Mode
                    </span>
                  )}
                </div>
                <h4 className="text-lg font-black text-[#18181B]">
                  Buy {poll.item} for {formatMoney(poll.priceInINR, poll.currency)}?
                </h4>
                <div className="text-xs font-bold text-zinc-500">{totalVotes} total votes</div>
              </div>

              {/* Voting Buttons + Live Bars */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={Boolean(userVote)}
                  onClick={() => handleVote('buy')}
                  className={`w-full text-left rounded-2xl border-2 border-[#18181B] p-3 transition-all cursor-pointer ${
                    userVote === 'buy' ? 'bg-emerald-200 shadow-brutal-sm' : 'bg-white hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm font-black mb-1.5">
                    <span>✅ Buy It (Treat Yourself)</span>
                    <span>
                      {poll.buyVotes} ({buyPct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-zinc-100 border border-[#18181B] overflow-hidden">
                    <div
                      style={{ width: `${buyPct}%` }}
                      className="h-full bg-emerald-400 transition-all duration-300"
                    />
                  </div>
                </button>

                <button
                  type="button"
                  disabled={Boolean(userVote)}
                  onClick={() => handleVote('save')}
                  className={`w-full text-left rounded-2xl border-2 border-[#18181B] p-3 transition-all cursor-pointer ${
                    userVote === 'save' ? 'bg-rose-200 shadow-brutal-sm' : 'bg-white hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm font-black mb-1.5">
                    <span>🤡 Save Your Money</span>
                    <span>
                      {poll.saveVotes} ({savePct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-zinc-100 border border-[#18181B] overflow-hidden">
                    <div
                      style={{ width: `${savePct}%` }}
                      className="h-full bg-rose-400 transition-all duration-300"
                    />
                  </div>
                </button>
              </div>

              {/* Share & Refresh */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#18181B] text-white border-2 border-[#18181B] text-xs font-extrabold cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Poll Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] border-2 border-[#18181B] text-xs font-extrabold cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp 💬</span>
                </button>

                <button
                  type="button"
                  onClick={handleRefresh}
                  title="Refresh votes"
                  className="p-2 rounded-xl bg-white border-2 border-[#18181B] cursor-pointer hover:bg-zinc-100"
                >
                  <RefreshCw className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
