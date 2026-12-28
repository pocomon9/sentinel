import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ExternalLink,
  Globe,
  Megaphone,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { GlobalTeam, NavTab, NetworkathonState } from '../../types/sentinel';

interface AdminOpportunity {
  id: string;
  category: string;
  title: string;
  dates: string;
  description?: string;
  linkLabel?: string;
  linkUrl?: string;
  status: string;
}

interface OpportunitiesViewProps {
  networkathon: NetworkathonState;
  teams: GlobalTeam[];
  apiBase?: string;
  onNavigateTab: (tab: NavTab) => void;
}

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  teams,
  apiBase,
  onNavigateTab,
}) => {
  const [adminOpportunities, setAdminOpportunities] = useState<AdminOpportunity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const activeTeams = teams.filter(
    (t) => t.status === 'verified' && t.isActiveNow,
  );

  useEffect(() => {
    if (!apiBase) return;
    let cancelled = false;
    fetch(`${apiBase.replace(/\/$/, '')}/api/db?t=${Date.now()}`, {
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.opportunities)) {
          setAdminOpportunities(data.opportunities);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiBase]);

  const filteredOpps = adminOpportunities.filter((o) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${o.title} ${o.category} ${o.description || ''} ${o.dates}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search opportunities, hackathons, categories..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('host-opportunity')}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Host / Create Opportunity
        </button>
      </div>
      {/* Main Earn Opportunity — Earn via Posts + sentiniel.info */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-600/40 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Next Hackathon — Earn via Posts
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono font-semibold text-amber-700">
                  Jan 5, 2027
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                Announcing on <strong className="text-slate-900">5th January 2027</strong> for all
                communities &amp; members: earn directly via posts!{' '}
                <strong className="text-emerald-700">Just 100 followers needed</strong> — no
                registration required; users earn individually and communities earn separate
                rewards!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('hackathons')}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>View Hackathons &amp; Rewards</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* More Earning Opportunities -> sentiniel.info */}
        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0" />
            <div className="text-xs text-slate-700">
              <strong className="text-slate-900">More Earning Opportunities:</strong>{' '}
              Claim your own monetized Sentinel subdomain &amp; earn with Partner Collab on{' '}
              <span className="font-mono font-semibold text-emerald-700">sentiniel.info</span>
            </div>
          </div>
          <a
            href="https://sifihub.github.io/sentinel-info/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
          >
            <span>Visit sentiniel.info</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Live Admin-Published Opportunities */}
      {filteredOpps.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Admin-Published Opportunities (Live Sync)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredOpps.map((opp) => (
              <div
                key={opp.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 font-mono text-[10px] font-semibold">
                    {opp.category} • {opp.status}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {opp.dates}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900">
                  {opp.title}
                </div>
                {opp.description && (
                  <p className="text-slate-600 leading-relaxed">{opp.description}</p>
                )}
                {opp.linkUrl && (
                  <a
                    href={opp.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                  >
                    <span>{opp.linkLabel || 'Open'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Team Projects (Running Now) */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Active Team Projects (Running Now)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('teams')}
            className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
          >
            View Teams
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeTeams.map((team) => (
            <div
              key={team.id}
              className="p-4 rounded-xl bg-emerald-600/10 border border-emerald-600/35 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  {team.name}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600/20 text-emerald-700 text-[10px] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  Running Now
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {team.activeProjectNote}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
