import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Megaphone,
  Rocket,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  HackathonApplication,
  HackathonTrackId,
  NavTab,
  UserProfile,
} from '../../types/sentinel';

interface HackathonJoinViewProps {
  userProfile: UserProfile;
  initialTrack?: HackathonTrackId;
  applications: HackathonApplication[];
  onSubmitApplication: (app: HackathonApplication) => void;
  onNavigateTab: (tab: NavTab) => void;
  onRegisterTeamFromApplication?: (opts: {
    trackId: HackathonTrackId;
    trackTitle: string;
    mode: 'join' | 'lead';
    teamCode: string;
    teamName?: string;
    description?: string;
  }) => void;
}

const TRACKS: {
  id: HackathonTrackId;
  title: string;
  badge: string;
  summary: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'earn-posts',
    title: 'Next Hackathon — Earn via Posts',
    badge: 'Jan 5, 2027',
    summary:
      'Announcing on January 5th for all communities and members: earn directly via posts! Just 100 followers needed — join now and earn; more followers = more rewards.',
    highlights: [
      'Open to anyone with 100+ social followers',
      'Higher follower reach unlocks bigger reward tiers',
      'Official kickoff announcement on Jan 5, 2027',
    ],
    icon: Megaphone,
  },
  {
    id: 'crypto-build',
    title: 'Crypto Build in Public Hackathon',
    badge: '0 Funds Needed',
    summary:
      'Ever thought of launching your own crypto? Join & register now! You just need an idea — we will support and promote you in every way. Best earning opportunity: apply even with 0 funds — we will provide you funds! You find the team.',
    highlights: [
      '0 funds needed — Sentinel provides project funds',
      'Full promotion, launch support & technical mentorship',
      'You bring the idea and find your team',
    ],
    icon: Trophy,
  },
  {
    id: 'networkathon-2026',
    title: 'Networkathon 2026 — Global Edge Sprint',
    badge: 'Live Now',
    summary:
      'Started by Baylight Community. Participate with your community and daily support codes to unlock Claude Pro, cash prizes, BigBasket & Starbucks vouchers.',
    highlights: [
      'Daily sharable support codes (+50 pts for registered users only)',
      'Boosts both personal rewards & community rank',
      'Active across all Sentinel communities',
    ],
    icon: Coins,
  },
];

export const HackathonJoinView: React.FC<HackathonJoinViewProps> = ({
  userProfile,
  initialTrack = 'earn-posts',
  applications,
  onSubmitApplication,
  onNavigateTab,
  onRegisterTeamFromApplication,
}) => {
  const [selectedTrack, setSelectedTrack] =
    useState<HackathonTrackId>(initialTrack);
  const [earnPostsRole, setEarnPostsRole] = useState<'member' | 'leadership'>('member');
  const [followerCount, setFollowerCount] = useState('');

  useEffect(() => {
    setSelectedTrack(initialTrack);
  }, [initialTrack]);
  const [applicantName, setApplicantName] = useState(userProfile.displayName);
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaPitch, setIdeaPitch] = useState('');
  const [teamStatus, setTeamStatus] = useState<
    'looking-for-team' | 'have-team'
  >('looking-for-team');
  const [teamNotes, setTeamNotes] = useState('');
  const [joinTeamCode, setJoinTeamCode] = useState('');
  const [interestedInTeam, setInterestedInTeam] = useState(true);
  const [leaderTeamName, setLeaderTeamName] = useState('');
  const [leaderTeamCode] = useState(
    () => `TEAM-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
  );
  const [socialHandle, setSocialHandle] = useState('');
  const [wantCryptoRewards, setWantCryptoRewards] = useState(false);
  const [justSubmitted, setJustSubmitted] =
    useState<HackathonApplication | null>(null);

  const activeTrack =
    TRACKS.find((t) => t.id === selectedTrack) ?? TRACKS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isSocialPromo = selectedTrack === 'earn-posts';
    if (!applicantName.trim() || !applicantEmail.trim()) {
      return;
    }
    if (!isSocialPromo && (!ideaTitle.trim() || !ideaPitch.trim())) {
      return;
    }
    const resolvedTrackTitle = isSocialPromo
      ? earnPostsRole === 'leadership'
        ? 'Earn via Posts — Leadership Role'
        : 'Earn via Posts — Member'
      : activeTrack.title;
    const newApp: HackathonApplication = {
      id: `APP-${selectedTrack === 'crypto-build' ? 'CRYPTO' : selectedTrack === 'earn-posts' ? (earnPostsRole === 'leadership' ? 'POSTS-LEAD' : 'POSTS-MEM') : 'NET'}-${Math.random()
        .toString(36)
        .slice(2, 7)
        .toUpperCase()}`,
      trackId: selectedTrack,
      trackTitle: resolvedTrackTitle,
      applicantName: applicantName.trim(),
      applicantEmail: applicantEmail.trim(),
      applicantPhone: applicantPhone.trim() || undefined,
      applicantDid: userProfile.identityKey,
      ideaTitle: isSocialPromo
        ? `${earnPostsRole === 'leadership' ? 'Leadership Role' : 'Member'} (${followerCount.trim() || '100+'} ${earnPostsRole === 'leadership' ? 'team' : 'followers'})`
        : ideaTitle.trim(),
      ideaPitch: isSocialPromo
        ? `Role: ${earnPostsRole === 'leadership' ? 'Leadership Role (50+ team)' : 'Member (100+ followers)'}${wantCryptoRewards ? ' • Wants Crypto Rewards' : ''}`
        : ideaPitch.trim(),
      teamStatus: isSocialPromo ? (earnPostsRole === 'leadership' ? 'have-team' : 'looking-for-team') : teamStatus,
      teamNotes:
        teamStatus === 'have-team' || (isSocialPromo && earnPostsRole === 'leadership')
          ? `Team Code: ${leaderTeamCode} • ${leaderTeamName.trim() || ideaTitle.trim()} • ${followerCount.trim() || teamNotes.trim()}`.trim()
          : `${joinTeamCode.trim() ? `Join Code: ${joinTeamCode.trim().toUpperCase()} ` : ''}${interestedInTeam ? '[Interested in joining a team] ' : ''}${followerCount.trim() ? `Followers: ${followerCount.trim()}` : ''}`.trim(),
      socialHandle: socialHandle.trim(),
      submittedAt: new Date().toLocaleString(),
      status: 'Submitted',
    };
    onSubmitApplication(newApp);
    if (onRegisterTeamFromApplication && !isSocialPromo) {
      if (teamStatus === 'have-team') {
        onRegisterTeamFromApplication({
          trackId: selectedTrack,
          trackTitle: activeTrack.title,
          mode: 'lead',
          teamCode: leaderTeamCode,
          teamName: leaderTeamName.trim() || ideaTitle.trim(),
          description: ideaPitch.trim(),
        });
      } else if (joinTeamCode.trim()) {
        onRegisterTeamFromApplication({
          trackId: selectedTrack,
          trackTitle: activeTrack.title,
          mode: 'join',
          teamCode: joinTeamCode.trim().toUpperCase(),
        });
      }
    }
    setJustSubmitted(newApp);
    setIdeaTitle('');
    setIdeaPitch('');
    setTeamNotes('');
    setJoinTeamCode('');
    setLeaderTeamName('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-white via-emerald-50/40 to-slate-50 border border-emerald-600/35 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-600/15 border border-emerald-600/35 text-[11px] font-mono font-semibold text-emerald-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>OFFICIAL HACKATHON JOINING PORTAL</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Join &amp; Register for Sentinel Hackathons
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Choose a track below and submit your application. For{' '}
              <strong className="text-slate-900">
                Crypto Build in Public
              </strong>
              , you need <strong className="text-emerald-700">0 funds</strong> —
              we provide the funds &amp; promotion, and you find your team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('hackathons')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-600/40 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Hackathons</span>
          </button>
        </div>
      </div>

      {/* Track Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TRACKS.map((track) => {
          const Icon = track.icon;
          const active = track.id === selectedTrack;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedTrack(track.id)}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                active
                  ? 'bg-emerald-50 border-emerald-600 shadow-sm ring-1 ring-emerald-500/20'
                  : 'bg-white border-slate-200 hover:border-emerald-600/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-50 border border-slate-200 text-emerald-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/15 border border-emerald-600/35 text-[10px] font-mono font-semibold text-emerald-700">
                  {track.badge}
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  {track.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {track.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Registration Form + Track Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
        >
          {selectedTrack === 'earn-posts' && (
            <div className="space-y-3 pb-3 border-b border-slate-200">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-600/15 border border-emerald-600/30 text-[11px] font-mono font-semibold text-emerald-700">
                <Megaphone className="w-3.5 h-3.5" />
                <span>SEPARATE REGISTRATION · EXPORTABLE BY ROLE</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setEarnPostsRole('member'); setTeamStatus('looking-for-team'); }}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    earnPostsRole === 'member'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">Member Registration</div>
                  <div className="text-[11px] text-slate-600">100+ followers • Earn individually via posts</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setEarnPostsRole('leadership'); setTeamStatus('have-team'); }}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    earnPostsRole === 'leadership'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">Leadership Role Registration</div>
                  <div className="text-[11px] text-slate-600">Must have 50+ team • Get cut in promotions</div>
                </button>
              </div>
              <input
                type="text"
                value={followerCount}
                onChange={(e) => setFollowerCount(e.target.value)}
                required
                placeholder={earnPostsRole === 'leadership' ? 'Your Team / Community Size (e.g. 50+ members) *' : 'Your Social Follower Count (e.g. 150 followers) *'}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Registration Form — {activeTrack.title}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Linked Identity:{' '}
                <span className="font-mono text-emerald-700">
                  {userProfile.identityKey}
                </span>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-mono text-emerald-700">
              {activeTrack.badge}
            </span>
          </div>

          {justSubmitted && (
            <div className="p-4 rounded-xl bg-emerald-600/15 border border-emerald-600/40 flex items-start gap-3 animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Application Registered! ({justSubmitted.id})
                </div>
                <p className="text-xs text-emerald-700">
                  Your entry &ldquo;{justSubmitted.ideaTitle}&rdquo; for{' '}
                  {justSubmitted.trackTitle} has been saved. Our team will
                  review and reach out with support &amp; funding next steps.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-900">
                Your Name / Builder Handle *
              </span>
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-900">
                Email Address *
              </span>
              <input
                type="email"
                required
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-900">
                Mobile Number (Optional)
              </span>
              <input
                type="tel"
                value={applicantPhone}
                onChange={(e) => setApplicantPhone(e.target.value)}
                placeholder="+91 98765 43210 (Optional)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-900">
                Social Profile (X / IG / YouTube) (Optional)
              </span>
              <input
                type="text"
                value={socialHandle}
                onChange={(e) => setSocialHandle(e.target.value)}
                placeholder="@yourhandle"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-900">
                  Project / Crypto Idea Title *
                </span>
                <input
                  type="text"
                  required
                  value={ideaTitle}
                  onChange={(e) => setIdeaTitle(e.target.value)}
                  placeholder={
                    selectedTrack === 'crypto-build'
                      ? 'e.g. EcoPulse Token — Community Carbon Rewards'
                      : 'e.g. My Hackathon Entry Title'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-900">
                  Idea Pitch &amp; What Support You Need *
                </span>
                <textarea
                  required
                  rows={4}
                  value={ideaPitch}
                  onChange={(e) => setIdeaPitch(e.target.value)}
                  placeholder="Describe your idea in a few lines. Remember: 0 funds needed — tell us what you want to launch and how we can fund & promote it!"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900 resize-none"
                />
              </label>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>Team &amp; Leadership Role</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTeamStatus('looking-for-team')}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer text-left ${
                    teamStatus === 'looking-for-team'
                      ? 'bg-emerald-600/20 border-emerald-600 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div>Join Members</div>
                  <div className="text-[10px] font-normal opacity-80">
                    Participate &amp; earn directly
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setTeamStatus('have-team')}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer text-left ${
                    teamStatus === 'have-team'
                      ? 'bg-emerald-600/20 border-emerald-600 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div>Lead a Team (Leadership Role)</div>
                  <div className="text-[10px] font-normal opacity-80">
                    Provide team members or share your Team Code so members join later
                  </div>
                </button>
              </div>
            </div>

            {teamStatus === 'looking-for-team' ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-800">
                    Team Code to Join (Optional)
                  </span>
                  <input
                    type="text"
                    value={joinTeamCode}
                    onChange={(e) => setJoinTeamCode(e.target.value.toUpperCase())}
                    placeholder="e.g. TEAM-4F9A (leave blank if joining solo)"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
                  />
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={interestedInTeam}
                    onChange={(e) => setInterestedInTeam(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className="text-xs text-slate-700 font-medium">
                    Interested to join a team (show me as open to teams)
                  </span>
                </label>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    Your Shareable Team Code (members can join later):
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 font-mono text-xs font-bold text-emerald-700">
                    {leaderTeamCode}
                  </span>
                </div>
                <input
                  type="text"
                  value={leaderTeamName}
                  onChange={(e) => setLeaderTeamName(e.target.value)}
                  placeholder="Team Name (e.g. Sentinel Builders)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={teamNotes}
                  onChange={(e) => setTeamNotes(e.target.value)}
                  placeholder="Initial Team Members / Roles (Optional — you can edit roles anytime in Hackathon Teams)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
              </div>
            )}

            {selectedTrack !== 'crypto-build' && (
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wantCryptoRewards}
                  onChange={(e) => setWantCryptoRewards(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-xs font-semibold text-slate-900">
                  Interested in Crypto — Want Crypto Rewards
                </span>
              </label>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-slate-600">
              0 entry fee • 0 funds needed • Instant registration receipt
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition-colors cursor-pointer shadow-sm"
            >
              <Rocket className="w-4 h-4" />
              <span>Submit Application</span>
            </button>
          </div>
        </form>

        {/* Right Column: Track Highlights & Submitted Applications */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              What You Get — {activeTrack.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {activeTrack.summary}
            </p>
            <ul className="space-y-2 pt-1">
              {activeTrack.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-emerald-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Your Applications
              </h3>
              <span className="text-[11px] font-mono text-emerald-700">
                {applications.length}
              </span>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-slate-600">
                No applications submitted yet. Fill out the form to join!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {app.ideaTitle}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600/15 text-[10px] font-mono text-emerald-700 shrink-0">
                        {app.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {app.trackTitle}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span>{app.id}</span>
                      <span>{app.submittedAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
