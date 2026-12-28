import React, { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Copy,
  Flame,
  Gift,
  LogOut,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import {
  Community,
  CommunityOpportunity,
  NetworkathonState,
  UserProfile,
} from '../../types/sentinel';

interface ProfileViewProps {
  profile: UserProfile;
  communities: Community[];
  networkathon: NetworkathonState;
  communityOpportunities?: CommunityOpportunity[];
  onToggleGiftReceived?: (oppId: string, winId: string) => void;
  isSignedIn: boolean;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onSaveProfile: (next: UserProfile) => void;
}

const AVATAR_GRADIENTS = [
  'from-emerald-600 to-emerald-700',
  'from-emerald-500 to-teal-700',
  'from-sky-500 to-indigo-600',
  'from-amber-500 to-orange-600',
];

const ACHIEVEMENTS = [
  {
    id: 'ach-pioneer',
    title: 'Networkathon Pioneer',
    desc: 'Active participant in Networkathon 2026',
    icon: Flame,
  },
  {
    id: 'ach-builder',
    title: 'Multi-Team Builder',
    desc: 'Joined Global Teams to learn & earn',
    icon: Sparkles,
  },
  {
    id: 'ach-rank',
    title: 'Rewards Eligible',
    desc: 'Reached 100+ pts for Lucky Draw & Tiers',
    icon: Award,
  },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  communities,
  networkathon,
  communityOpportunities = [],
  onToggleGiftReceived,
  isSignedIn,
  onOpenAuth,
  onSignOut,
  onSaveProfile,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [saved, setSaved] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [showActivity, setShowActivity] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const joinedCommunity = communities.find((c) => c.joined);
  const progressPct = Math.min(
    100,
    Math.round((networkathon.points / 1000) * 100),
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyId = () => {
    navigator.clipboard?.writeText(profile.identityKey).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Clean Profile Header Card */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-20 bg-gradient-to-r from-emerald-100 via-emerald-50 to-slate-100" />
        <div className="px-6 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-9">
            <div className="flex items-end gap-4">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${form.avatarColor} border-4 border-white flex items-center justify-center text-lg font-bold text-white shadow-md`}
              >
                {profile.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    {isSignedIn ? profile.displayName : 'Guest User'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700">
                    {isSignedIn ? 'Registered' : 'Not Signed In'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {isSignedIn
                    ? `${profile.email || 'No email'} · ${profile.handle}`
                    : 'Sign in with your Name & Email to earn +50 pts per support code'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-mono text-slate-700 cursor-pointer"
              >
                {copiedId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied ID</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{profile.identityKey}</span>
                  </>
                )}
              </button>

              {isSignedIn ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white cursor-pointer"
                >
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </div>

          {/* Points & Community Strip */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Networkathon Points</div>
              <div className="text-lg font-bold font-mono text-emerald-700 flex items-center gap-1.5 mt-0.5">
                <Trophy className="w-4 h-4 text-emerald-600" />
                <span>{networkathon.points.toLocaleString()} pts</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden mt-2">
                <div
                  className="h-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Your Community (Max 1)</div>
              <div className="text-sm font-semibold text-slate-900 mt-1 truncate">
                {joinedCommunity ? joinedCommunity.name : 'None joined yet'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-500">Badges &amp; History</div>
                <div className="text-xs font-semibold text-slate-900 mt-1">
                  {networkathon.redeemedCodes.length} codes redeemed
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowActivity((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-emerald-700 cursor-pointer"
              >
                {showActivity ? 'Hide' : 'View'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Activity & Badges */}
      {showActivity && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Achievements</h3>
            {ACHIEVEMENTS.map((ach) => {
              const Icon = ach.icon;
              return (
                <div
                  key={ach.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {ach.title}
                    </div>
                    <div className="text-[11px] text-slate-600">{ach.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
            {networkathon.redeemedCodes.length === 0 ? (
              <p className="text-xs text-slate-600">No support codes entered yet.</p>
            ) : (
              networkathon.redeemedCodes.map((entry, idx) => (
                <div
                  key={`${entry.code}-${idx}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-mono text-slate-900">{entry.code}</span>
                  </div>
                  <span className="font-mono font-semibold text-emerald-700">
                    +{entry.pointsAwarded} pts
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Update / Complete Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Complete &amp; Update Profile
              </h3>
              <p className="text-xs text-slate-600">
                Add your optional phone number, graduation passing year, and location.
              </p>
            </div>
          </div>
          {saved && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
              Saved!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-900">Full Name</span>
            <input
              type="text"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-900">Email Address</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Phone Number (Optional)
            </span>
            <input
              type="tel"
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Graduation Passing Year
            </span>
            <input
              type="text"
              value={form.graduationYear || ''}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              placeholder="e.g. 2026 or 2027"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
            />
          </label>

          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-slate-900">
              College / Degree (Optional)
            </span>
            <input
              type="text"
              value={form.collegeOrDegree || ''}
              onChange={(e) => setForm({ ...form, collegeOrDegree: e.target.value })}
              placeholder="e.g. B.Tech Computer Science"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-900">Country</span>
            <input
              type="text"
              value={form.country || ''}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="e.g. India"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-900">State</span>
              <input
                type="text"
                value={form.state || ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="e.g. Karnataka"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-900">City</span>
              <input
                type="text"
                value={form.city || ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Bengaluru"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600">Avatar Color:</span>
            {AVATAR_GRADIENTS.map((grad) => (
              <button
                key={grad}
                type="button"
                onClick={() => setForm({ ...form, avatarColor: grad })}
                className={`w-6 h-6 rounded-full bg-gradient-to-br ${grad} cursor-pointer ${
                  form.avatarColor === grad ? 'ring-2 ring-emerald-600 ring-offset-2' : ''
                }`}
                aria-label="Select avatar color"
              />
            ))}
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            Save Profile
          </button>
        </div>
      </form>

      {/* Permanent Won Gifts & Codes Vault */}
      {(() => {
        const myId = (profile.identityKey || '').trim().toLowerCase();
        const myHandle = (profile.handle || '').trim().toLowerCase();
        const myGifts = communityOpportunities.flatMap((opp) =>
          (opp.winners || [])
            .filter((w) => {
              const wid = (w.winnerId || '').trim().toLowerCase();
              return Boolean(wid && (wid === myId || wid === myHandle));
            })
            .map((w) => ({ opp, w })),
        );
        return (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-600" />
                My Won Gifts &amp; Codes (Permanent — Never Deleted)
              </h3>
              <span className="text-[11px] font-mono text-slate-500">
                {myGifts.length} Gift(s)
              </span>
            </div>
            {myGifts.length === 0 ? (
              <p className="text-xs text-slate-500">
                Gifts &amp; reward codes you win in Community or Global Hackathons are saved here permanently.
              </p>
            ) : (
              <div className="space-y-2">
                {myGifts.map(({ opp, w }) => (
                  <div
                    key={`${opp.id}-${w.id}`}
                    className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-900">
                        {opp.title} — <span className="text-amber-800">{w.rankLabel}</span>
                      </div>
                      <div className="text-emerald-700 font-semibold">Prize: {w.prize}</div>
                      {w.giftSent && w.giftCode && (
                        <div className="font-mono text-[11px] bg-white border border-emerald-200 px-2 py-0.5 rounded inline-block text-emerald-900 mt-1">
                          Gift Code / Details: <strong>{w.giftCode}</strong>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[10px] font-mono">
                        {w.giftReceived ? 'Gift Received ✓' : w.giftSent ? 'Gift Sent' : 'Pending Gift'}
                      </span>
                      {w.giftSent && onToggleGiftReceived && (
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={w.giftReceived}
                            onChange={() => onToggleGiftReceived(opp.id, w.id)}
                            className="accent-white"
                          />
                          <span>{w.giftReceived ? 'Received ✓' : 'Tick: Received Gift'}</span>
                        </label>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
