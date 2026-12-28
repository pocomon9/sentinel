import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Megaphone,
  Plus,
  Search,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  Community,
  CommunityOpportunity,
  HackathonApplication,
  UserProfile,
} from '../../types/sentinel';

interface HostOpportunityViewProps {
  userProfile: UserProfile;
  isSignedIn: boolean;
  onRequireAuth: () => void;
  communities: Community[];
  opportunities: CommunityOpportunity[];
  onUpdateOpportunities: (next: CommunityOpportunity[]) => void;
  onSubmitHostRequest: (app: HackathonApplication) => void;
  onSendNotification?: (title: string, message: string) => void;
}

export const HostOpportunityView: React.FC<HostOpportunityViewProps> = ({
  userProfile,
  isSignedIn,
  onRequireAuth,
  communities,
  opportunities,
  onUpdateOpportunities,
  onSubmitHostRequest,
  onSendNotification,
}) => {
  const [reqName, setReqName] = useState(userProfile.displayName || '');
  const [reqEmail, setReqEmail] = useState(userProfile.email || '');
  const [reqPhone, setReqPhone] = useState(userProfile.phone || '');
  const [reqHackName, setReqHackName] = useState('');
  const [reqRights, setReqRights] = useState(
    'Full creator management: approve/reject applicants, post announcements, announce winners',
  );
  const [reqDesc, setReqDesc] = useState('');
  const [reqSubmitted, setReqSubmitted] = useState(false);

  // Creator Studio (publish & manage interactive opportunities directly)
  const [searchQuery, setSearchQuery] = useState('');
  const [oppTitle, setOppTitle] = useState('');
  const [oppCat, setOppCat] = useState('Hackathon');
  const [oppDates, setOppDates] = useState('');
  const [oppPrize, setOppPrize] = useState('');
  const [oppDesc, setOppDesc] = useState('');
  const [communityOnly, setCommunityOnly] = useState(false);
  const [applyPitchByOpp, setApplyPitchByOpp] = useState<Record<string, string>>({});
  const [annDraftByOpp, setAnnDraftByOpp] = useState<Record<string, string>>({});
  const [winnerDraftByOpp, setWinnerDraftByOpp] = useState<Record<string, string>>({});

  const joinedCommunity = communities.find((c) => c.joined);

  const handleHostRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (!reqName.trim() || !reqEmail.trim() || !reqPhone.trim() || !reqHackName.trim() || !reqDesc.trim()) {
      return;
    }
    onSubmitHostRequest({
      id: `HOST-${Date.now().toString(36).toUpperCase()}`,
      trackId: 'crypto-build',
      trackTitle: `Host Opportunity Request: ${reqHackName.trim()}`,
      applicantName: reqName.trim(),
      applicantEmail: reqEmail.trim(),
      applicantPhone: reqPhone.trim(),
      applicantDid: userProfile.identityKey,
      ideaTitle: reqHackName.trim(),
      ideaPitch: `${reqDesc.trim()} | Managing Rights: ${reqRights.trim()}`,
      teamStatus: 'have-team',
      teamNotes: `WhatsApp/Telegram: ${reqPhone.trim()} | Community: ${joinedCommunity?.name || 'Independent'}`,
      socialHandle: userProfile.handle,
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Submitted',
    });
    setReqSubmitted(true);
    setReqHackName('');
    setReqDesc('');
  };

  const handleCreateOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (!oppTitle.trim() || !oppDesc.trim()) return;
    const next: CommunityOpportunity = {
      id: `C-OPP-${Date.now().toString(36).toUpperCase()}`,
      communityId: communityOnly && joinedCommunity ? joinedCommunity.id : undefined,
      communityName: communityOnly && joinedCommunity ? joinedCommunity.name : undefined,
      communityOnly: Boolean(communityOnly && joinedCommunity),
      title: oppTitle.trim(),
      category: oppCat.trim() || 'Hackathon',
      dates: oppDates.trim() || 'Open Now',
      prize: oppPrize.trim() || 'Rewards & Recognition',
      description: oppDesc.trim(),
      creatorHandle: userProfile.handle,
      creatorName: userProfile.displayName,
      status: 'OPEN',
      announcements: [],
      applicants: [],
      createdAt: new Date().toISOString(),
    };
    onUpdateOpportunities([next, ...opportunities]);
    setOppTitle('');
    setOppDates('');
    setOppPrize('');
    setOppDesc('');
  };

  const handleApplyToOpp = (oppId: string) => {
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    const pitch = (applyPitchByOpp[oppId] || '').trim() || 'Interested in participating!';
    onUpdateOpportunities(
      opportunities.map((o) => {
        if (o.id !== oppId) return o;
        if (o.applicants.some((a) => a.handle === userProfile.handle)) return o;
        return {
          ...o,
          applicants: [
            ...o.applicants,
            {
              id: `APP-${Date.now()}`,
              name: userProfile.displayName,
              handle: userProfile.handle,
              email: userProfile.email,
              pitch,
              status: 'PENDING',
              appliedAt: new Date().toLocaleDateString(),
            },
          ],
        };
      }),
    );
    setApplyPitchByOpp((prev) => ({ ...prev, [oppId]: '' }));
  };

  const handleApplicantDecision = (oppId: string, appId: string, status: 'APPROVED' | 'REJECTED') => {
    onUpdateOpportunities(
      opportunities.map((o) =>
        o.id === oppId
          ? { ...o, applicants: o.applicants.map((a) => (a.id === appId ? { ...a, status } : a)) }
          : o,
      ),
    );
  };

  const handlePostOppAnnouncement = (oppId: string) => {
    const text = (annDraftByOpp[oppId] || '').trim();
    if (!text) return;
    let targetTitle = '';
    onUpdateOpportunities(
      opportunities.map((o) => {
        if (o.id !== oppId) return o;
        targetTitle = o.title;
        return {
          ...o,
          announcements: [
            { id: `OA-${Date.now()}`, text, createdAt: new Date().toLocaleString() },
            ...o.announcements,
          ],
        };
      }),
    );
    setAnnDraftByOpp((prev) => ({ ...prev, [oppId]: '' }));
    if (onSendNotification && targetTitle) {
      onSendNotification(`Update: ${targetTitle}`, text);
    }
  };

  const handleAnnounceWinner = (oppId: string) => {
    const winnerText = (winnerDraftByOpp[oppId] || '').trim();
    if (!winnerText) return;
    let targetTitle = '';
    onUpdateOpportunities(
      opportunities.map((o) => {
        if (o.id !== oppId) return o;
        targetTitle = o.title;
        return { ...o, status: 'WINNER_ANNOUNCED', winnerText };
      }),
    );
    setWinnerDraftByOpp((prev) => ({ ...prev, [oppId]: '' }));
    if (onSendNotification && targetTitle) {
      onSendNotification(`Winner Announced: ${targetTitle}`, winnerText);
    }
  };

  const visibleOpportunities = opportunities.filter((o) => {
    if (o.communityOnly && o.communityId !== joinedCommunity?.id) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${o.title} ${o.category} ${o.description} ${o.creatorName} ${o.communityName || ''}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      {/* 1. Official Host Hackathon / Opportunity Application */}
      <form
        onSubmit={handleHostRequestSubmit}
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-semibold text-emerald-700 mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              COMMUNITY LEADERS &amp; CREATORS
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Apply to Host a Hackathon / Earning Opportunity
            </h2>
            <p className="text-xs text-slate-600">
              Want Sentinel to feature and support your community&apos;s hackathon or earning opportunity? Submit your details below and our team will contact you soon.
            </p>
          </div>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
            >
              Sign In to Apply
            </button>
          )}
        </div>

        {reqSubmitted && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Request Submitted!</strong> Our team will contact you soon on WhatsApp/Telegram or Email.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            value={reqName}
            onChange={(e) => setReqName(e.target.value)}
            required
            placeholder="Your Name *"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
          />
          <input
            type="email"
            value={reqEmail}
            onChange={(e) => setReqEmail(e.target.value)}
            required
            placeholder="Email Address *"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
          />
          <input
            type="tel"
            value={reqPhone}
            onChange={(e) => setReqPhone(e.target.value)}
            required
            placeholder="Phone No. (WhatsApp / Telegram) *"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
          />
          <input
            type="text"
            value={reqHackName}
            onChange={(e) => setReqHackName(e.target.value)}
            required
            placeholder="Hackathon / Opportunity Name *"
            className="sm:col-span-2 lg:col-span-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
          />
          <input
            type="text"
            value={reqRights}
            onChange={(e) => setReqRights(e.target.value)}
            required
            placeholder="Managing Rights & Rules *"
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
          />
        </div>
        <textarea
          rows={2}
          value={reqDesc}
          onChange={(e) => setReqDesc(e.target.value)}
          required
          placeholder="Hackathon / Opportunity description, rewards, eligibility & managing rights *"
          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          Submit Hosting Request
        </button>
      </form>

      {/* 2. Creator Studio: Publish & Manage Opportunities Directly */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Creator Opportunity Studio (Create, Manage, Announce &amp; Pick Winners)
            </h3>
            <p className="text-xs text-slate-500">
              Opportunity creators control everything: publish, review/approve/reject applicants, post announcements, and announce winners.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search opportunities..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
          </div>
        </div>

        <form onSubmit={handleCreateOpportunity} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
            Publish New Opportunity / Hackathon
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <input
              type="text"
              value={oppTitle}
              onChange={(e) => setOppTitle(e.target.value)}
              required
              placeholder="Title *"
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200"
            />
            <input
              type="text"
              value={oppCat}
              onChange={(e) => setOppCat(e.target.value)}
              placeholder="Category (Hackathon, Design...)"
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200"
            />
            <input
              type="text"
              value={oppDates}
              onChange={(e) => setOppDates(e.target.value)}
              placeholder="Dates (e.g. Jan 10 – Jan 20)"
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200"
            />
            <input
              type="text"
              value={oppPrize}
              onChange={(e) => setOppPrize(e.target.value)}
              placeholder="Prize / Reward Pool"
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200"
            />
          </div>
          <textarea
            rows={2}
            value={oppDesc}
            onChange={(e) => setOppDesc(e.target.value)}
            required
            placeholder="Opportunity rules & description *"
            className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {joinedCommunity ? (
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={communityOnly}
                  onChange={(e) => setCommunityOnly(e.target.checked)}
                />
                <span>
                  Community-Only Opportunity (visible only to <strong>{joinedCommunity.name}</strong> members)
                </span>
              </label>
            ) : (
              <span className="text-[11px] text-slate-500">Join a community to publish community-only opportunities.</span>
            )}
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
            >
              Publish Opportunity
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {visibleOpportunities.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
              No opportunities match your search yet. Publish one above!
            </div>
          ) : (
            visibleOpportunities.map((o) => {
              const isCreator = o.creatorHandle === userProfile.handle;
              const alreadyApplied = o.applicants.some((a) => a.handle === userProfile.handle);
              return (
                <div key={o.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold">
                          {o.category}
                        </span>
                        {o.communityOnly && (
                          <span className="px-2 py-0.5 rounded-md bg-violet-100 text-violet-800 text-[10px] font-mono font-semibold">
                            Community Only: {o.communityName}
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-slate-500">{o.dates}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{o.title}</h4>
                      <p className="text-xs text-slate-600 mt-0.5">{o.description}</p>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Creator: <strong>{o.creatorName}</strong> • Prize: <strong>{o.prize}</strong>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-mono font-bold text-slate-700">
                      {o.status}
                    </span>
                  </div>

                  {o.winnerText && (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        <strong>Winner Announced:</strong> {o.winnerText}
                      </span>
                    </div>
                  )}

                  {o.announcements.length > 0 && (
                    <div className="space-y-1">
                      {o.announcements.slice(0, 3).map((an) => (
                        <div key={an.id} className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 flex items-center gap-2">
                          <Megaphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{an.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isCreator && (
                    <div className="flex flex-wrap items-center gap-2">
                      {alreadyApplied ? (
                        <span className="text-xs font-semibold text-emerald-700">
                          ✓ You applied to this opportunity
                        </span>
                      ) : (
                        <>
                          <input
                            type="text"
                            value={applyPitchByOpp[o.id] || ''}
                            onChange={(e) =>
                              setApplyPitchByOpp((prev) => ({ ...prev, [o.id]: e.target.value }))
                            }
                            placeholder="Short pitch / note..."
                            className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleApplyToOpp(o.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            Apply Now
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {isCreator && (
                    <div className="pt-2 border-t border-slate-200 space-y-2.5 text-xs">
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-amber-600" />
                        Creator Controls ({o.applicants.length} Applicant(s))
                      </div>
                      {o.applicants.map((ap) => (
                        <div key={ap.id} className="p-2.5 rounded-lg bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-slate-900">{ap.name}</span>{' '}
                            <span className="font-mono text-[10px] text-slate-500">{ap.handle}</span>
                            <div className="text-[11px] text-slate-600">{ap.pitch}</div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-mono">{ap.status}</span>
                            <button
                              type="button"
                              onClick={() => handleApplicantDecision(o.id, ap.id, 'APPROVED')}
                              className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApplicantDecision(o.id, ap.id, 'REJECTED')}
                              className="px-2 py-1 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        </div>
                      ))}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={annDraftByOpp[o.id] || ''}
                            onChange={(e) =>
                              setAnnDraftByOpp((prev) => ({ ...prev, [o.id]: e.target.value }))
                            }
                            placeholder="Send announcement to participants..."
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() => handlePostOppAnnouncement(o.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer"
                          >
                            Announce
                          </button>
                        </div>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={winnerDraftByOpp[o.id] || ''}
                            onChange={(e) =>
                              setWinnerDraftByOpp((prev) => ({ ...prev, [o.id]: e.target.value }))
                            }
                            placeholder="Winner name & prize note..."
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleAnnounceWinner(o.id)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 text-white font-semibold cursor-pointer"
                          >
                            Announce Winner
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
