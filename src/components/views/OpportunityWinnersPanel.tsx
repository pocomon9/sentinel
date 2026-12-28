import React, { useState } from 'react';
import { Gift, Lock, Plus, Trophy } from 'lucide-react';
import {
  CommunityOpportunity,
  CommunityOpportunityWinner,
  UserProfile,
} from '../../types/sentinel';

interface OpportunityWinnersPanelProps {
  opp: CommunityOpportunity;
  userProfile: UserProfile;
  canManage: boolean;
  onUpdateOpp: (updater: (o: CommunityOpportunity) => CommunityOpportunity) => void;
  onNotify?: (title: string, message: string) => void;
}

export const OpportunityWinnersPanel: React.FC<OpportunityWinnersPanelProps> = ({
  opp,
  userProfile,
  canManage,
  onUpdateOpp,
  onNotify,
}) => {
  const [rankLabel, setRankLabel] = useState(`${(opp.winners?.length || 0) + 1}st Place`);
  const [winnerId, setWinnerId] = useState('');
  const [winnerName, setWinnerName] = useState('');
  const [prize, setPrize] = useState('');
  const [giftCodeDrafts, setGiftCodeDrafts] = useState<Record<string, string>>({});

  const winners = opp.winners || [];
  const myId = (userProfile.identityKey || '').trim().toLowerCase();
  const myHandle = (userProfile.handle || '').trim().toLowerCase();

  const isWinnerMe = (w: CommunityOpportunityWinner) => {
    const wid = (w.winnerId || '').trim().toLowerCase();
    return Boolean(wid && (wid === myId || wid === myHandle));
  };

  const handleAddWinner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!winnerId.trim() || !winnerName.trim() || !prize.trim()) return;
    const nextWinner: CommunityOpportunityWinner = {
      id: `WIN-${Date.now().toString(36).toUpperCase()}`,
      rankLabel: rankLabel.trim() || `#${winners.length + 1}`,
      winnerId: winnerId.trim(),
      winnerName: winnerName.trim(),
      prize: prize.trim(),
      giftSent: false,
      giftReceived: false,
    };
    onUpdateOpp((o) => ({
      ...o,
      status: 'WINNER_ANNOUNCED',
      winners: [...(o.winners || []), nextWinner],
    }));
    if (onNotify) {
      onNotify(
        `Winner Announced: ${opp.title}`,
        `${nextWinner.rankLabel}: ${nextWinner.winnerName} (${nextWinner.winnerId}) — ${nextWinner.prize}`,
      );
    }
    const nextNum = winners.length + 2;
    const suffix = nextNum === 2 ? 'nd' : nextNum === 3 ? 'rd' : 'th';
    setRankLabel(`${nextNum}${suffix} Place`);
    setWinnerId('');
    setWinnerName('');
    setPrize('');
  };

  const handleSendGift = (winId: string) => {
    const code = (giftCodeDrafts[winId] || '').trim();
    onUpdateOpp((o) => ({
      ...o,
      winners: (o.winners || []).map((w) =>
        w.id === winId ? { ...w, giftSent: true, giftCode: code || w.giftCode } : w,
      ),
    }));
    const target = winners.find((w) => w.id === winId);
    if (onNotify && target) {
      onNotify(`Gift Sent — ${opp.title}`, `${target.rankLabel} gift sent to ${target.winnerName}!`);
    }
  };

  const handleToggleReceived = (winId: string) => {
    onUpdateOpp((o) => ({
      ...o,
      winners: (o.winners || []).map((w) =>
        w.id === winId && isWinnerMe(w) ? { ...w, giftReceived: !w.giftReceived } : w,
      ),
    }));
  };

  if (winners.length === 0 && !canManage && !opp.winnerText) return null;

  return (
    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-amber-950 flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-amber-600" />
          Winners &amp; Rank Rewards ({winners.length})
        </span>
        <span className="text-[10px] font-mono text-amber-800 inline-flex items-center gap-1">
          <Lock className="w-3 h-3" /> Winner-Only Gift Claim
        </span>
      </div>

      {opp.winnerText && winners.length === 0 && (
        <div className="text-amber-900">{opp.winnerText}</div>
      )}

      {winners.length > 0 && (
        <div className="space-y-2">
          {winners.map((w) => {
            const mine = isWinnerMe(w);
            return (
              <div
                key={w.id}
                className="p-2.5 rounded-lg bg-white border border-amber-200 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                      {w.rankLabel}
                    </span>
                    <span className="font-bold text-slate-900">{w.winnerName}</span>
                    <span className="font-mono text-[10px] text-slate-500">({w.winnerId})</span>
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <Gift className="w-3 h-3" /> Prize: {w.prize}
                  </div>
                  {mine && w.giftSent && w.giftCode && (
                    <div className="text-[11px] font-mono bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-emerald-900 inline-block mt-1">
                      Your Gift Code / Details: <strong>{w.giftCode}</strong>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                      w.giftReceived
                        ? 'bg-emerald-100 text-emerald-800'
                        : w.giftSent
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {w.giftReceived ? 'Gift Received ✓' : w.giftSent ? 'Gift Sent' : 'Pending Gift'}
                  </span>

                  {mine && w.giftSent && (
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={w.giftReceived}
                        onChange={() => handleToggleReceived(w.id)}
                        className="accent-white"
                      />
                      <span>{w.giftReceived ? 'Received Gift ✓' : 'Tick: Received Gift'}</span>
                    </label>
                  )}

                  {canManage && !w.giftSent && (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={giftCodeDrafts[w.id] || ''}
                        onChange={(e) =>
                          setGiftCodeDrafts((p) => ({ ...p, [w.id]: e.target.value }))
                        }
                        placeholder="Gift code / note (optional)"
                        className="w-36 px-2 py-1 rounded border border-slate-200 text-[10px] font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendGift(w.id)}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold cursor-pointer"
                      >
                        Give Gift
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {canManage && (
        <form onSubmit={handleAddWinner} className="pt-2 border-t border-amber-200/80 grid grid-cols-1 sm:grid-cols-5 gap-1.5">
          <input
            type="text"
            value={rankLabel}
            onChange={(e) => setRankLabel(e.target.value)}
            required
            placeholder="Rank (e.g. 1st Place)"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-200"
          />
          <input
            type="text"
            value={winnerId}
            onChange={(e) => setWinnerId(e.target.value)}
            required
            placeholder="Winner Sentinel ID (SNT-... or @handle) *"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 font-mono"
          />
          <input
            type="text"
            value={winnerName}
            onChange={(e) => setWinnerName(e.target.value)}
            required
            placeholder="Winner Name *"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-200"
          />
          <input
            type="text"
            value={prize}
            onChange={(e) => setPrize(e.target.value)}
            required
            placeholder="Reward / Gift *"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-200"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Winner
          </button>
        </form>
      )}
    </div>
  );
};
