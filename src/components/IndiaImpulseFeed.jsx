import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Lock, MapPin, Send, Unlock } from 'lucide-react';
import {
  fetchImpulseFeed,
  postImpulseEntry,
  reactToFeedEntry,
} from '../utils/communityApi';
import { playPop } from '../utils/sound';

export function IndiaImpulseFeed({
  itemName,
  priceInInr,
  currency,
  inrPerUsd,
  accent,
  currentUser,
  userLocation,
  isLocationUnlocked,
  onRequestUnlock,
  onFeedChanged,
}) {
  const [feed, setFeed] = useState([]);
  const [feedError, setFeedError] = useState('');
  const [votedIds, setVotedIds] = useState({}); // { [id]: 'respect' | 'clown' }
  const [actionType, setActionType] = useState('resisted'); // 'resisted' | 'bought'
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    if (!isLocationUnlocked) return;
    let active = true;
    fetchImpulseFeed().then(({ feed: list, error }) => {
      if (active) {
        setFeed(list);
        setFeedError(error || '');
      }
    });
    return () => {
      active = false;
    };
  }, [isLocationUnlocked]);

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const handleReact = async (id, reaction) => {
    if (votedIds[id]) return;
    playPop();

    setVotedIds((prev) => ({ ...prev, [id]: reaction }));
    setFeed((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          respectCount: reaction === 'respect' ? (item.respectCount || 0) + 1 : item.respectCount,
          clownCount: reaction === 'clown' ? (item.clownCount || 0) + 1 : item.clownCount,
        };
      })
    );

    await reactToFeedEntry(id, reaction);
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!isLocationUnlocked) {
      onRequestUnlock?.();
      return;
    }
    if (isPosting || priceInInr <= 0) return;
    setIsPosting(true);
    playPop();

    const payload = {
      item: itemName.trim() || 'Impulse Buy',
      priceInINR: Math.round(priceInInr),
      city: userLocation?.city || '',
      state: userLocation?.state || '',
      college: userLocation?.college || '',
      action: actionType,
      username: currentUser?.username || 'Someone',
    };

    const { entry, error } = await postImpulseEntry(payload);
    if (entry) {
      setFeedError('');
      setFeed((prev) => [entry, ...prev].slice(0, 20));
      onFeedChanged?.(actionType === 'resisted');
    } else if (error) {
      setFeedError(error);
    }
    setIsPosting(false);
  };

  return (
    <section className="mt-8 rounded-3xl bg-white border-2 border-[#18181B] shadow-brutal p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            style={{ backgroundColor: accent }}
            className="w-9 h-9 rounded-xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center shrink-0"
          >
            <Flame className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#18181B]">
              🇮🇳 Live India Impulse Feed
            </h3>
            <p className="text-xs font-bold text-zinc-500">
              Upvote real resists or roast 2 AM confessions across India
            </p>
          </div>
        </div>

        {isLocationUnlocked && (
          <button
            type="button"
            onClick={() => {
              playPop();
              onRequestUnlock?.();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFAFA] hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>
              {userLocation.city}, {userLocation.state}
              {userLocation.college ? ` • ${userLocation.college}` : ''}
            </span>
          </button>
        )}
      </div>

      {!isLocationUnlocked ? (
        <div className="rounded-2xl bg-[#FAFAFA] border-2 border-dashed border-[#18181B] p-6 sm:p-8 text-center space-y-3">
          <div
            style={{ backgroundColor: accent }}
            className="w-12 h-12 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center mx-auto"
          >
            <Lock className="w-6 h-6 stroke-[2.5] text-[#18181B]" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-black text-[#18181B]">
              Live India Impulse Feed is Locked
            </h4>
            <p className="text-xs sm:text-sm font-bold text-zinc-600 max-w-md mx-auto">
              Enter your <strong>City, State &amp; College</strong> to view real live entries and
              post your resisted impulses or confessions!
            </p>
          </div>
          <motion.button
            type="button"
            onClick={() => {
              playPop();
              onRequestUnlock?.();
            }}
            whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
            whileTap={{ scale: 0.96 }}
            style={{ backgroundColor: accent }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black text-[#18181B] cursor-pointer"
          >
            <Unlock className="w-4 h-4 stroke-[2.5]" />
            <span>Unlock with My Location 📍</span>
          </motion.button>
        </div>
      ) : (
        <>
          {/* Inline Drop Confession / Resist Bar */}
          <form
            onSubmit={handlePost}
            className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-3 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="text-zinc-600">+ Drop to Feed:</span>
              <span className="px-2.5 py-1 rounded-lg bg-white border-2 border-[#18181B]">
                {itemName.trim() || 'Impulse Buy'} ({formatMoney(priceInInr)})
              </span>

              <div className="inline-flex rounded-xl border-2 border-[#18181B] bg-white p-0.5 gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setActionType('resisted');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                    actionType === 'resisted' ? 'bg-emerald-400 text-[#18181B]' : 'text-zinc-500'
                  }`}
                >
                  🫡 Resisted
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setActionType('bought');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                    actionType === 'bought' ? 'bg-rose-400 text-white' : 'text-zinc-500'
                  }`}
                >
                  🤡 Bought It
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isPosting || priceInInr <= 0}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              style={{ backgroundColor: accent }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{isPosting ? 'Posting...' : 'Post to Live Feed'}</span>
            </motion.button>
          </form>

          {feedError && (
            <div className="rounded-xl bg-amber-50 border-2 border-[#18181B] px-3 py-2 text-xs font-extrabold text-[#18181B]">
              ⚠️ {feedError}
            </div>
          )}

          {/* Feed Cards */}
          {feed.length === 0 ? (
            <div className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-6 text-center space-y-1">
              <div className="text-3xl">🇮🇳</div>
              <div className="text-sm font-black text-[#18181B]">No Live Entries Yet!</div>
              <p className="text-xs font-bold text-zinc-600">
                Be the first from {userLocation.city} to drop a resisted impulse or confession above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {feed.map((entry) => {
                const momos = Math.max(1, Math.round(entry.priceInINR / 50));
                const voted = votedIds[entry.id];
                const isResisted = entry.action === 'resisted';
                const locationLabel = [entry.city, entry.state].filter(Boolean).join(', ') || 'India';

                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] shadow-brutal-sm p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="text-xs sm:text-sm font-bold text-[#18181B] leading-snug">
                      <span className="font-black">{entry.username || 'Someone'}</span> in{' '}
                      <span className="underline decoration-2">{locationLabel}</span>{' '}
                      {isResisted ? (
                        <span className="text-emerald-700 font-black">just resisted</span>
                      ) : (
                        <span className="text-rose-600 font-black">caved &amp; bought</span>
                      )}{' '}
                      <span className="font-black">
                        {formatMoney(entry.priceInINR)} {entry.item}
                      </span>{' '}
                      <span className="text-zinc-500 text-xs">
                        ({momos.toLocaleString('en-IN')} plates of momos{' '}
                        {isResisted ? 'saved' : 'gone'})
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={Boolean(voted)}
                          onClick={() => handleReact(entry.id, 'respect')}
                          className={`px-2.5 py-1 rounded-full border-2 border-[#18181B] text-xs font-extrabold transition-colors cursor-pointer ${
                            voted === 'respect'
                              ? 'bg-emerald-300'
                              : 'bg-white hover:bg-emerald-50 disabled:opacity-75'
                          }`}
                        >
                          🫡 Respect ({entry.respectCount || 0})
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(voted)}
                          onClick={() => handleReact(entry.id, 'clown')}
                          className={`px-2.5 py-1 rounded-full border-2 border-[#18181B] text-xs font-extrabold transition-colors cursor-pointer ${
                            voted === 'clown'
                              ? 'bg-rose-300'
                              : 'bg-white hover:bg-rose-50 disabled:opacity-75'
                          }`}
                        >
                          🤡 Clown ({entry.clownCount || 0})
                        </button>
                      </div>

                      {entry.college && (
                        <span className="text-[10px] font-extrabold text-zinc-500 truncate max-w-[120px]">
                          🎓 {entry.college}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
