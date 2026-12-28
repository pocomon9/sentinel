import React, { useMemo, useState } from 'react';
import {
  Bell,
  Download,
  Menu,
  Search,
  Trophy,
} from 'lucide-react';
import {
  AdminAnnouncement,
  BackendConfig,
  GlobalHackathon,
  GlobalTeam,
  NavTab,
  NodeStatus,
  PortalMode,
  UserProfile,
} from '../types/sentinel';

interface TopBarProps {
  portalMode: PortalMode;
  onChangePortal: (mode: PortalMode) => void;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  nodeStatus: NodeStatus;
  onToggleNode: () => void;
  userProfile: UserProfile;
  userPoints: number;
  isSignedIn: boolean;
  onOpenAuth: () => void;
  backendConfig: BackendConfig;
  announcements: AdminAnnouncement[];
  teams: GlobalTeam[];
  hackathons: GlobalHackathon[];
  onOpenMobile: () => void;
  onInstallApp?: () => void;
  onEnableAlerts?: () => void;
  alertsEnabled?: boolean;
  socialAlertCount?: number;
}

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  communities: {
    title: 'Community Hub',
    subtitle: 'Join your community, post in channels & connect with builders',
  },
  teams: {
    title: 'Global Teams & Projects',
    subtitle: 'Active Networkathon sprints & upcoming learn-and-earn projects',
  },
  'hackathon-teams': {
    title: 'Hackathon Teams',
    subtitle: 'Create & manage teams, edit member roles, apply to join & find hackathons',
  },
  opportunities: {
    title: 'Earn & Opportunities',
    subtitle: 'Join hackathons, search opportunities & earn rewards',
  },
  'host-opportunity': {
    title: 'Host & Manage Opportunities',
    subtitle: 'Apply to host a hackathon or create & manage community opportunities',
  },
  'apply-roles': {
    title: 'Apply for Sentinel Roles',
    subtitle: '11 open platform roles across Core, Regional, Tech, Events & Media',
  },
  'social-media': {
    title: 'Social Media Hub',
    subtitle: 'WhatsApp, Instagram, X (Twitter), Discord & Reddit in one place',
  },
  hackathons: {
    title: 'Hackathons & Community Wars',
    subtitle: 'Claim daily points, compete in rank-matched Wars & win rewards',
  },
  'join-hackathon': {
    title: 'Join & Register — Hackathons',
    subtitle: 'Apply with 0 funds — bring your idea & team, we provide funding & promotion',
  },
  about: {
    title: 'About Sentinel',
    subtitle: 'How the decentralized network, roles, teams & rewards work',
  },
  profile: {
    title: 'Profile & Points',
    subtitle: 'Your identity, achievement badges, contribution stats & rewards',
  },
  movies: {
    title: 'Movie Stream',
    subtitle: 'Coming soon to Sentinel',
  },
  games: {
    title: 'Game Stream',
    subtitle: 'Play browser & WebGPU titles directly',
  },
  overview: {
    title: 'Platform Overview',
    subtitle: 'Global edge telemetry, relay throughput & network health',
  },
  'admin-hackathons': {
    title: 'Admin Hackathon & War Publisher',
    subtitle: 'Push Global Hackathons & launch Community Wars',
  },
  governance: {
    title: 'Governance & Role Hierarchy',
    subtitle: 'Announcements, team verification & 4-tier permission hierarchy',
  },
  mesh: {
    title: 'Global Mesh Topology',
    subtitle: 'Active decentralized edge relays and cross-region routing',
  },
  node: {
    title: 'Browser Node & Identity',
    subtitle: 'Local WebRTC worker allocation & live verification logs',
  },
  ledger: {
    title: 'Epoch Ledger',
    subtitle: 'Verifiable bandwidth proofs and settled SNT epoch distributions',
  },
  settings: {
    title: 'Backend & Sync',
    subtitle: 'Configure GitHub cluster slot IDs and edge endpoints',
  },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  userProfile,
  userPoints,
  isSignedIn,
  onOpenAuth,
  announcements,
  teams,
  hackathons,
  onOpenMobile,
  onInstallApp,
  onEnableAlerts,
  alertsEnabled,
  socialAlertCount = 0,
}) => {
  const meta = TAB_TITLES[activeTab];
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ label: string; kind: string; tab: NavTab }> = [];

    teams
      .filter((t) => t.name.toLowerCase().includes(q))
      .forEach((t) =>
        results.push({ label: t.name, kind: 'Team', tab: 'teams' }),
      );

    hackathons
      .filter((h) => h.title.toLowerCase().includes(q))
      .forEach((h) =>
        results.push({ label: h.title, kind: 'Hackathon', tab: 'hackathons' }),
      );

    if ('community hub'.includes(q) || 'sentinel commons'.includes(q)) {
      results.push({
        label: 'Sentinel Commons',
        kind: 'Community',
        tab: 'communities',
      });
    }
    if ('earn'.includes(q) || 'crypto'.includes(q) || 'jan 5'.includes(q)) {
      results.push({
        label: 'Earn & Opportunities',
        kind: 'Opportunities',
        tab: 'opportunities',
      });
    }

    return results.slice(0, 6);
  }, [searchQuery, teams, hackathons]);

  return (
    <header className="h-16 px-4 lg:px-6 border-b border-slate-200 bg-white/95 backdrop-blur-md flex items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
              {meta.title}
            </h1>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-emerald-600/15 text-emerald-700 border border-emerald-600/30">
              {isSignedIn ? 'Registered' : 'Guest'}
            </span>
          </div>
          <p className="text-xs text-slate-600 truncate hidden md:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Global Search + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Global Search */}
        <div className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setShowSearch(true)}
            onBlur={() => setTimeout(() => setShowSearch(false), 180)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearch(true);
            }}
            placeholder="Search teams, hackathons..."
            className="pl-8 pr-3 py-1.5 w-48 lg:w-56 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-600"
          />
          {showSearch && searchResults.length > 0 && (
            <div className="absolute right-0 mt-1.5 w-72 rounded-xl bg-white border border-slate-200 shadow-2xl p-1.5 z-50">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={() => {
                    onSelectTab(item.tab);
                    setSearchQuery('');
                    setShowSearch(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left hover:bg-emerald-600/15 text-slate-900 cursor-pointer"
                >
                  <span className="truncate font-medium">{item.label}</span>
                  <span className="text-[10px] font-mono text-emerald-700 ml-2 shrink-0">
                    {item.kind}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Download App (PWA) & Notification Center */}
        {onInstallApp && (
          <button
            type="button"
            onClick={onInstallApp}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
            title="Download / Install Sentinel Mobile & Desktop App"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download App</span>
          </button>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            className="relative p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {(announcements.length + socialAlertCount) > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                {announcements.length + socialAlertCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white border border-slate-200 shadow-2xl p-3 space-y-2.5 z-50">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900 border-b border-slate-200 pb-2">
                <span>Notifications</span>
                {onEnableAlerts && (
                  <button
                    type="button"
                    onClick={onEnableAlerts}
                    className={`text-[10px] font-mono px-2 py-0.5 rounded cursor-pointer ${
                      alertsEnabled
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-900 text-white'
                    }`}
                  >
                    {alertsEnabled ? 'Alerts ON' : 'Enable Phone Alerts'}
                  </button>
                )}
              </div>
              {announcements.slice(0, 3).map((a) => (
                <div
                  key={a.id}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1"
                >
                  <div className="text-xs font-semibold text-emerald-700">
                    {a.title}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {a.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('hackathons')}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600/15 border border-emerald-600/35 text-xs font-mono font-semibold text-emerald-700 hover:bg-emerald-600/25 cursor-pointer"
        >
          <Trophy className="w-3.5 h-3.5 text-emerald-600" />
          <span>{userPoints.toLocaleString()} pts</span>
        </button>

        {isSignedIn ? (
          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 cursor-pointer"
            title="Open Profile & Points"
          >
            <div
              className={`w-7 h-7 rounded-full bg-gradient-to-br ${userProfile.avatarColor} flex items-center justify-center text-[11px] font-bold text-white`}
            >
              {userProfile.displayName.slice(0, 2).toUpperCase()}
            </div>
            <span className="hidden xl:inline text-xs font-medium text-slate-900">
              {userProfile.displayName.split(' ')[0]}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
