import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  BadgeCheck,
  Check,
  Copy,
  Crown,
  Flame,
  Gift,
  HeartHandshake,
  Lock,
  Megaphone,
  Plus,
  Sparkles,
  Swords,
  Ticket,
  Trophy,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_CONFIG, NETWORKATHON_REWARDS } from '../../data/mockNetwork';
import {
  Community,
  CommunityWar,
  GlobalHackathon,
  HackathonTrackId,
  NetworkathonState,
  SiteConfig,
  UserProfile,
} from '../../types/sentinel';

interface HackathonsViewProps {
  communities: Community[];
  userProfile: UserProfile;
  hackathons: GlobalHackathon[];
  wars: CommunityWar[];
  networkathon: NetworkathonState;
  isSignedIn: boolean;
  apiBase?: string;
  siteConfig?: SiteConfig;
  onOpenAuth: () => void;
  onUpdateNetworkathon: (next: NetworkathonState) => void;
  onUpdateWars: (next: CommunityWar[]) => void;
  onBoostCommunityPoints: (communityId: string, delta: number) => void;
  onOpenJoinPage?: (track?: HackathonTrackId) => void;
}

export const HackathonsView: React.FC<HackathonsViewProps> = ({
  communities,
  userProfile,
  hackathons,
  wars,
  networkathon,
  isSignedIn,
  apiBase,
  siteConfig = DEFAULT_SITE_CONFIG,
  onOpenAuth,
  onUpdateNetworkathon,
  onUpdateWars,
  onBoostCommunityPoints,
  onOpenJoinPage,
}) => {
  const hero = siteConfig.heroHackathon;
  const ptsCfg = siteConfig.pointsConfig;
  const lbl = siteConfig.labels;
  const rewardsList = siteConfig.rewards?.length
    ? siteConfig.rewards
    : NETWORKATHON_REWARDS.map((r) => ({ ...r, costPoints: 100 }));
  const [claimGiftMsg, setClaimGiftMsg] = useState<string | null>(null);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [showWarForm, setShowWarForm] = useState(false);
  const [warTitle, setWarTitle] = useState('');
  const [warTheme, setWarTheme] = useState('');
  const [opponentId, setOpponentId] = useState('');

  const myCommunity = useMemo(
    () => communities.find((c) => c.joined),
    [communities],
  );

  const isMyCommunityOwner = useMemo(() => {
    if (!myCommunity) return false;
    const me = myCommunity.members.find(
      (m) => m.handle === userProfile.handle || m.id === 'mem-me',
    );
    return (
      me?.role === 'Regional Leader' || me?.role === 'Community Leader'
    );
  }, [myCommunity, userProfile.handle]);

  const rankedCommunities = useMemo(
    () =>
      [...communities].sort((a, b) => b.communityPoints - a.communityPoints),
    [communities],
  );

  const eligibleOpponents = useMemo(() => {
    if (!myCommunity) return [];
    return rankedCommunities.filter((c) => c.id !== myCommunity.id);
  }, [myCommunity, rankedCommunities]);

  const today = new Date().toISOString().slice(0, 10);
  const alreadyRedeemedToday = networkathon.lastCodeEnteredDate === today;
  const currentHackathon =
    hackathons.find((h) => h.isCurrent && h.status === 'live') ??
    hackathons[0];

  const handleCopyMyCode = async () => {
    try {
      await navigator.clipboard.writeText(networkathon.myShareCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      setFeedback({
        type: 'error',
        text: 'Registered users only! Please sign in with your Name & Email to earn +50 points.',
      });
      onOpenAuth();
      return;
    }

    if (alreadyRedeemedToday) {
      setFeedback({
        type: 'error',
        text: 'Daily limit reached: you can only enter 1 support code per day.',
      });
      return;
    }

    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned || cleaned.length < 4) {
      setFeedback({
        type: 'error',
        text: 'Please enter a valid Networkathon support code.',
      });
      return;
    }

    if (cleaned === networkathon.myShareCode.toUpperCase()) {
      setFeedback({
        type: 'error',
        text: 'You cannot enter your own shareable code. Support another member!',
      });
      return;
    }

    const awarded = 50;
    const nextStreak = (networkathon.streak ?? networkathon.redeemedCodes.length) + 1;
    onUpdateNetworkathon({
      ...networkathon,
      points: networkathon.points + awarded,
      streak: nextStreak,
      lastCodeEnteredDate: today,
      redeemedCodes: [
        { code: cleaned, pointsAwarded: awarded, date: today },
        ...networkathon.redeemedCodes,
      ],
    });
    if (myCommunity) {
      onBoostCommunityPoints(myCommunity.id, awarded);
    }
    if (apiBase) {
      fetch(`${apiBase}/api/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetCode: cleaned,
          supporterEmail: userProfile.email,
          supporterPoints: networkathon.points + awarded,
          isRegistered: isSignedIn,
        }),
      }).catch(() => {});
    }
    setCodeInput('');
    setFeedback({
      type: 'success',
      text: `Code ${cleaned} verified! +50 points added to your score & your community's rank points.`,
    });
  };

  const [referralFeedback, setReferralFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!apiBase || !isSignedIn || !userProfile.email) return;
    const qs = new URLSearchParams({
      email: userProfile.email,
      id: userProfile.identityKey,
    });
    fetch(`${apiBase}/api/referral-status?${qs.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (
          data &&
          typeof data.pendingReferralPoints === 'number' &&
          data.pendingReferralPoints !== (networkathon.pendingReferralPoints || 0)
        ) {
          onUpdateNetworkathon({
            ...networkathon,
            pendingReferralPoints: data.pendingReferralPoints,
          });
        }
      })
      .catch(() => {});
  }, [apiBase, isSignedIn, userProfile.email, userProfile.identityKey]);

  const handleClaimReferralPoints = async () => {
    let claimable = networkathon.pendingReferralPoints || 0;
    if (apiBase && isSignedIn) {
      try {
        const res = await fetch(`${apiBase}/api/claim-referral`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userProfile.email,
            identityKey: userProfile.identityKey,
            shareCode: networkathon.myShareCode,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.claimed === 'number') {
            // Use server value directly so we never double-count local pendingReferralPoints
            claimable = data.claimed;
          }
        }
      } catch {
        // ignore network error
      }
    }

    if (claimable <= 0) {
      setReferralFeedback(
        'No pending code-used points right now. Share your code to earn +100 pts (registered) or +5 pts (unregistered)!',
      );
      return;
    }

    onUpdateNetworkathon({
      ...networkathon,
      points: networkathon.points + claimable,
      pendingReferralPoints: 0,
      claimedReferralPoints:
        (networkathon.claimedReferralPoints || 0) + claimable,
    });
    if (myCommunity) {
      onBoostCommunityPoints(myCommunity.id, claimable);
    }
    setReferralFeedback(
      `Claimed +${claimable} points from members who used your code!`,
    );
  };

  const handleOwnerStartWar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myCommunity || !warTitle.trim()) return;
    const targetId = opponentId || eligibleOpponents[0]?.id;
    const opponent = communities.find((c) => c.id === targetId);
    if (!opponent) return;

    const newWar: CommunityWar = {
      id: `war-${Date.now()}`,
      title: warTitle.trim(),
      theme: warTheme.trim() || 'Rank-Matched Community Sprint',
      communityAId: myCommunity.id,
      communityAName: myCommunity.name,
      communityAScore: 0,
      communityBId: opponent.id,
      communityBName: opponent.name,
      communityBScore: 0,
      endsIn: '5d 00h',
      prizePool: 'War Points + Rank Boost',
      status: 'live',
    };
    onUpdateWars([newWar, ...wars]);
    setWarTitle('');
    setWarTheme('');
    setShowWarForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Competition Banner — Networkathon 2026 */}
      {currentHackathon && (
        <div className="rounded-2xl bg-gradient-to-br from-white via-emerald-50/50 to-slate-50 border border-emerald-600/35 p-6 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <img
                src="./images/hero-networkathon.svg"
                alt="Networkathon 2026"
                className="hidden sm:block w-28 h-16 rounded-xl object-cover border border-slate-200 shrink-0 animate-float-slow"
              />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600/20 border border-emerald-600/40 text-[11px] font-semibold text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                    <Flame className="w-3.5 h-3.5" />
                    {hero.statusBadge}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] font-semibold text-amber-700">
                    Started by {hero.organizer}
                  </span>
                  <span className="text-xs font-mono text-slate-600">
                    {hero.dates}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {hero.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  {hero.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-emerald-600/40 text-center">
                <div className="text-[11px] font-medium text-slate-600">
                  Your Networkathon Score
                </div>
                <div className="text-xl font-mono font-bold text-emerald-700">
                  {networkathon.points.toLocaleString()} pts
                </div>
                <div className="text-[10px] font-mono text-amber-700 font-semibold mt-0.5 flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-amber-600" />
                  <span>
                    Streak: {networkathon.streak ?? networkathon.redeemedCodes.length} day(s)
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSupportModal(true)}
                  className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>{lbl.claimDailyBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowReferralModal(true)}
                  className="px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Ticket className="w-4 h-4 text-emerald-600" />
                  <span>{lbl.claimCodeBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRewardsModal(true)}
                  className="px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-emerald-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Gift className="w-4 h-4 text-emerald-600" />
                  <span>{lbl.rewardsBtn}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Your Shareable Networkathon Code
                </div>
                <div className="text-base font-mono font-semibold text-slate-900 mt-0.5">
                  {networkathon.myShareCode}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  Every member point also adds to your community’s Rank Points!
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyMyCode}
                className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-emerald-700 flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Daily Support Code Rule
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700">
                  {isSignedIn ? 'Registered' : 'Sign In Required'}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-white border border-emerald-600/35">
                <div className="text-xs font-semibold text-emerald-700">
                  Registered Users Only
                </div>
                <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                  +{ptsCfg.dailyCodePoints} Points / code ({ptsCfg.maxCodesPerDay} code per day)
                </div>
              </div>
            </div>
          </div>

          {showReferralModal &&
            createPortal(
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
                <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-2xl animate-pop-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Gift className="w-4 h-4 text-emerald-600" />
                      <span>Claim Code Points</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowReferralModal(false)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                      aria-label="Close popup"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-slate-900">
                      When Someone Uses Your Code ({networkathon.myShareCode})
                    </div>
                    <p className="text-xs text-slate-600">
                      Unregistered user = <strong className="text-slate-900">+5 pts</strong> ·
                      Registered user = <strong className="text-emerald-700">+100 pts</strong>
                    </p>
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                      <span className="text-xs text-emerald-800 font-medium">Pending Points</span>
                      <span className="text-sm font-mono font-bold text-emerald-700">
                        {networkathon.pendingReferralPoints || 0} pts
                      </span>
                    </div>
                    {referralFeedback && (
                      <p className="text-xs font-medium text-emerald-800">
                        {referralFeedback}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleClaimReferralPoints}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Claim Code Points
                    </button>
                  </div>
                </div>
              </div>,
              document.body,
            )}

          {showSupportModal &&
            createPortal(
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-2xl animate-pop-in">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Ticket className="w-4 h-4 text-emerald-600" />
                    <span>Claim Daily Points</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSupportModal(false)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                    aria-label="Close popup"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Enter Someone Else's Code Only (+50 pts) */}
                <form onSubmit={handleRedeemCode} className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      Enter Member Code (1 code/day · +50 pts)
                    </span>
                    <span className="text-[11px] font-mono text-emerald-700">
                      {alreadyRedeemedToday ? 'Used today' : '1 remaining today'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px]">
                    <span className="font-semibold text-amber-800 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      <span>Code Streak</span>
                    </span>
                    <span className="font-mono font-bold text-amber-800">
                      {networkathon.streak ?? networkathon.redeemedCodes.length} day(s)
                    </span>
                  </div>

                  <input
                    type="text"
                    value={codeInput}
                    disabled={alreadyRedeemedToday}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Enter member code (e.g. NET-SAM-9921)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 disabled:opacity-60 focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="submit"
                    disabled={alreadyRedeemedToday}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold cursor-pointer"
                  >
                    {alreadyRedeemedToday ? 'Redeemed Today' : 'Submit Code'}
                  </button>

                  {feedback && (
                    <div
                      className={`text-xs font-medium ${
                        feedback.type === 'success'
                          ? 'text-emerald-700'
                          : 'text-rose-600'
                      }`}
                    >
                      {feedback.text}
                    </div>
                  )}
                </form>
              </div>
            </div>,
              document.body,
            )}
        </div>
      )}

      {/* Community Leaderboard with Avatars & Secret Annual Rewards */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-600" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Community Ranks &amp; Annual Secret Rewards
              </h3>
              <p className="text-xs text-slate-600">
                More member points = higher community rank. Top-ranked
                communities unlock{' '}
                <strong className="text-emerald-700">
                  Annual Secret Rewards
                </strong>{' '}
                &amp; can{' '}
                <strong className="text-emerald-700">
                  arrange Hackathon Events
                </strong>
                .
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] font-semibold text-amber-700">
            <Lock className="w-3 h-3" />
            Yearly Secret Rewards
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rankedCommunities.map((comm, index) => {
            const rankNum = index + 1;
            const isHighRank = rankNum <= 2;
            return (
              <div
                key={comm.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-600/50 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/20 border border-emerald-600/40 text-emerald-700 text-[11px] font-mono font-semibold">
                    Rank #{rankNum}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-700">
                    {comm.communityPoints.toLocaleString()} pts
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${comm.accentColor} flex items-center justify-center text-xs font-bold text-white shrink-0`}
                  >
                    {comm.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <span>{comm.name}</span>
                    {comm.verified && (
                      <BadgeCheck
                        className="w-4 h-4 text-blue-600 shrink-0"
                        aria-label="Verified Community"
                      />
                    )}
                  </div>
                </div>
                <div className="text-[11px] text-slate-600">
                  {isHighRank
                    ? 'Eligible: Secret Annual Rewards + Can Host Hackathons'
                    : 'Earn more member points to unlock Hackathon Hosting'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rewards & Upcoming Hackathons Modal */}
      {showRewardsModal &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-2xl animate-pop-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Rewards Gateway &amp; Upcoming Hackathons
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Your Balance:{' '}
                  <strong className="text-emerald-700 font-mono">
                    {networkathon.points.toLocaleString()} pts
                  </strong>{' '}
                  · Streak:{' '}
                  <strong className="text-amber-700 font-mono">
                    {networkathon.streak ?? networkathon.redeemedCodes.length} day(s)
                  </strong>{' '}
                  · More points, streaks &amp; followers unlock bigger rewards!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRewardsModal(false)}
                className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-emerald-600/40 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-emerald-600" />
                    <span>Next Hackathon — Earn via Posts</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600/20 text-[10px] font-mono font-semibold text-emerald-700">
                    Jan 5th
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Announcing on <strong>January 5th</strong> for all communities
                  and members: earn directly via posts!{' '}
                  <strong className="text-slate-900">
                    Just 100 followers needed
                  </strong>{' '}
                  — join now and earn;{' '}
                  <strong className="text-emerald-700">
                    more followers = more rewards
                  </strong>
                  !
                </p>
                {onOpenJoinPage && (
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRewardsModal(false);
                        onOpenJoinPage('earn-posts');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-600/40 text-[11px] font-semibold text-emerald-700 cursor-pointer"
                    >
                      <span>Join &amp; Register</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-emerald-600" />
                    <span>Crypto Build in Public Hackathon</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[10px] font-mono font-semibold text-emerald-700">
                    0 Funds Needed
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ever thought of launching your own crypto?{' '}
                  <strong className="text-slate-900">
                    Join &amp; register now!
                  </strong>{' '}
                  You just need an idea — we will support and promote you in
                  every way.{' '}
                  <strong className="text-emerald-700">
                    Best earning opportunity: apply even with 0 funds — we will
                    provide you funds! You find the team.
                  </strong>
                </p>
                <div className="text-[11px] text-slate-600">
                  Meeting: <strong className="text-slate-900">Jan 6, 2027 • 4:55 – 5:55 PM</strong>
                </div>
                {onOpenJoinPage && (
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRewardsModal(false);
                        onOpenJoinPage('crypto-build');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <span>Join &amp; Register Now</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {claimGiftMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                {claimGiftMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {rewardsList.map((rew) => {
                const cost = Number(rew.costPoints || 0);
                const canAfford = cost > 0 && networkathon.points >= cost && isSignedIn;
                return (
                  <div
                    key={rew.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                          {rew.category}
                        </span>
                        <span className="font-semibold text-emerald-700">
                          {rew.requirement || `${cost} pts`}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 pt-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{rew.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rew.detail}
                      </p>
                    </div>
                    {cost > 0 && (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          if (!isSignedIn) {
                            onOpenAuth();
                            return;
                          }
                          if (networkathon.points < cost) return;
                          onUpdateNetworkathon({
                            ...networkathon,
                            points: networkathon.points - cost,
                          });
                          setClaimGiftMsg(
                            `Claimed "${rew.title}" for ${cost} pts! Your claim is recorded.`,
                          );
                        }}
                        className={`w-full py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          canAfford
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {canAfford
                          ? `Claim Gift (${cost} pts)`
                          : `Need ${cost} pts`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span>Top Code-Entry Streak Rewards</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[10px] font-mono font-semibold text-amber-800">
                  Your Streak: {networkathon.streak ?? networkathon.redeemedCodes.length} day(s)
                </span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Members with the <strong>highest daily code-entry streak</strong> also win special bonus rewards! (Dec 20, 2026 – Jan 20, 2027).
              </p>
            </div>
          </div>
        </div>,
          document.body,
        )}

      {/* Community Wars (Owner-Initiated by Rank + Progress Bars) */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        {!myCommunity && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            <strong>Not in a community yet:</strong> Join a community by invite code in the <strong>Community</strong> tab to discover community events, participate in Community Wars, and boost your community&apos;s rank!
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-rose-600" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Community Wars (Rank-Matched 1v1 Battles)
              </h3>
              <p className="text-xs text-slate-600">
                Community Owners can challenge another community according to
                their rank to fight for War Points &amp; Rank.
              </p>
            </div>
          </div>

          {isMyCommunityOwner && eligibleOpponents.length > 0 && (
            <button
              type="button"
              onClick={() => setShowWarForm((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Challenge Community</span>
            </button>
          )}
        </div>

        {showWarForm && myCommunity && (
          <form
            onSubmit={handleOwnerStartWar}
            className="p-4 rounded-xl bg-slate-50 border border-rose-500/30 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              value={warTitle}
              onChange={(e) => setWarTitle(e.target.value)}
              placeholder="War title (e.g. Rank Clash)"
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-rose-400"
            />
            <input
              type="text"
              value={warTheme}
              onChange={(e) => setWarTheme(e.target.value)}
              placeholder="Theme (e.g. Hackathon Sprint)"
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-rose-400"
            />
            <select
              value={opponentId || eligibleOpponents[0]?.id}
              onChange={(e) => setOpponentId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-rose-400"
            >
              {eligibleOpponents.map((opp) => (
                <option key={opp.id} value={opp.id}>
                  vs {opp.name} ({opp.communityPoints} pts)
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
            >
              Start War
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {wars.map((war) => {
            const total = war.communityAScore + war.communityBScore || 1;
            const pctA = Math.round((war.communityAScore / total) * 100);
            return (
              <div
                key={war.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-[10px] font-mono font-semibold text-rose-700 uppercase">
                    {war.status} · {war.endsIn} left
                  </span>
                  <span className="text-[11px] font-mono text-slate-600">
                    {war.prizePool}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {war.title}
                  </div>
                  <div className="text-xs text-slate-600">{war.theme}</div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-emerald-700">
                      {war.communityAName} ({war.communityAScore})
                    </span>
                    <span className="text-slate-900">
                      {war.communityBName} ({war.communityBScore})
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                    <div
                      className="bg-emerald-600 h-full"
                      style={{ width: `${pctA}%` }}
                    />
                    <div
                      className="bg-sky-500 h-full"
                      style={{ width: `${100 - pctA}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Hackathons Directory */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-slate-900">
            Global Hackathons
          </h3>
        </div>

        <div className="divide-y divide-[#1E332B]">
          {hackathons.map((h) => (
            <div
              key={h.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {h.title}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                      h.status === 'live'
                        ? 'bg-emerald-600/20 text-emerald-700 border border-emerald-600/40'
                        : h.status === 'upcoming'
                          ? 'bg-sky-500/15 text-sky-700 border border-sky-500/30'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {h.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{h.subtitle}</p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <div className="text-xs font-mono text-slate-900 flex items-center sm:justify-end gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>{h.dates}</span>
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {h.prizeSummary}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
