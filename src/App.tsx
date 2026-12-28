import React, { useEffect, useState } from 'react';
import { ArrowRight, Megaphone, Sparkles, Trophy, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CommunityHubView } from './components/views/CommunityHubView';
import { TeamsView } from './components/views/TeamsView';
import { OpportunitiesView } from './components/views/OpportunitiesView';
import { HostOpportunityView } from './components/views/HostOpportunityView';
import { ApplyRolesView } from './components/views/ApplyRolesView';
import { SocialMediaView } from './components/views/SocialMediaView';
import { HackathonsView } from './components/views/HackathonsView';
import { HackathonJoinView } from './components/views/HackathonJoinView';
import { HackathonTeamsView } from './components/views/HackathonTeamsView';
import { AboutView } from './components/views/AboutView';
import {
  PartnerAdBanner,
  detectPartnerSubdomain,
} from './components/views/PartnerSlotViewer';
import { ProfileView } from './components/views/ProfileView';
import { AdminHackathonPushView } from './components/views/AdminHackathonPushView';
import { AdminGovernanceView } from './components/views/AdminGovernanceView';
import { OverviewView } from './components/views/OverviewView';
import { MeshView } from './components/views/MeshView';
import { BrowserNodeView } from './components/views/BrowserNodeView';
import { LedgerView } from './components/views/LedgerView';
import { StreamingPortalView } from './components/views/StreamingPortalView';
import { SettingsView } from './components/views/SettingsView';
import {
  DEFAULT_BACKEND_CONFIG,
  DEFAULT_SITE_CONFIG,
  DEFAULT_STREAM_TARGETS,
  DEFAULT_USER_PROFILE,
  EPOCH_HISTORY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_COMMUNITIES,
  INITIAL_COMMUNITY_WARS,
  INITIAL_GLOBAL_HACKATHONS,
  INITIAL_GLOBAL_TEAMS,
  INITIAL_NETWORKATHON,
  INITIAL_TELEMETRY,
  PEER_NODES,
  SEEDED_USERS,
} from './data/mockNetwork';
import {
  AdminAnnouncement,
  BackendConfig,
  Community,
  CommunityOpportunity,
  CommunityWar,
  GlobalHackathon,
  GlobalTeam,
  HackathonApplication,
  HackathonTeam,
  HackathonTrackId,
  NavTab,
  NetworkathonState,
  NodeStatus,
  PortalMode,
  SiteConfig,
  StreamTarget,
  TelemetryPoint,
  UserProfile,
} from './types/sentinel';

const ENV_API_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_SENTINEL_API_URL || '';

const IS_LOCAL_HOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

const STORAGE_KEYS = {
  backend: 'sentinel_backend_config_v1',
  streams: 'sentinel_stream_targets_v1',
  communities: 'sentinel_communities_v5',
  teams: 'sentinel_global_teams_v1',
  announcements: 'sentinel_announcements_v1',
  profile: 'sentinel_user_profile_v2',
  hackathons: 'sentinel_hackathons_v1',
  wars: 'sentinel_wars_v1',
  networkathon: 'sentinel_networkathon_v2',
  applications: 'sentinel_hackathon_applications_v2',
  communityOpportunities: 'sentinel_community_opportunities_v1',
  hackathonTeams: 'sentinel_hackathon_teams_v1',
  signedIn: 'sentinel_signed_in_v2',
  users: 'sentinel_registered_users_v2',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStored<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const App: React.FC = () => {
  const [{ subdomain: partnerSubdomain, demoAds }] = useState(() =>
    detectPartnerSubdomain(),
  );
  const [portalMode, setPortalMode] = useState<PortalMode>('user');
  const [activeTab, setActiveTab] = useState<NavTab>('communities');
  const [showWelcomePopup, setShowWelcomePopup] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [nodeStatus, setNodeStatus] = useState<NodeStatus>('active');
  const [telemetry, setTelemetry] =
    useState<TelemetryPoint[]>(INITIAL_TELEMETRY);
  const [sessionUptimeSeconds, setSessionUptimeSeconds] = useState(1420);
  const [totalEarnedSNT, setTotalEarnedSNT] = useState(66.91);
  const [logs, setLogs] = useState<string[]>([
    '[12:45:01] Sentinel browser daemon initialized (Ed25519 key loaded)',
    '[12:45:03] Connected to edge anycast gateway',
    '[12:45:06] WebRTC mesh handshake verified with fra-edge-09 (14 ms)',
    '[12:45:10] Epoch #4182 telemetry proof queued for settlement',
  ]);

  const [communities, setCommunities] = useState<Community[]>(() =>
    loadStored(STORAGE_KEYS.communities, INITIAL_COMMUNITIES),
  );
  const [teams, setTeams] = useState<GlobalTeam[]>(() =>
    loadStored(STORAGE_KEYS.teams, INITIAL_GLOBAL_TEAMS),
  );
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>(() =>
    loadStored(STORAGE_KEYS.announcements, INITIAL_ANNOUNCEMENTS),
  );
  const [myHackathonTracks, setMyHackathonTracks] = useState<string[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    loadStored(STORAGE_KEYS.profile, DEFAULT_USER_PROFILE),
  );
  const [hackathons, setHackathons] = useState<GlobalHackathon[]>(() =>
    loadStored(STORAGE_KEYS.hackathons, INITIAL_GLOBAL_HACKATHONS),
  );
  const [wars, setWars] = useState<CommunityWar[]>(() =>
    loadStored(STORAGE_KEYS.wars, INITIAL_COMMUNITY_WARS),
  );
  const [networkathon, setNetworkathon] = useState<NetworkathonState>(() =>
    loadStored(STORAGE_KEYS.networkathon, INITIAL_NETWORKATHON),
  );
  const [applications, setApplications] = useState<HackathonApplication[]>(() =>
    loadStored(STORAGE_KEYS.applications, []),
  );
  const [communityOpportunities, setCommunityOpportunities] = useState<CommunityOpportunity[]>(() =>
    loadStored(STORAGE_KEYS.communityOpportunities, []),
  );
  const [installPromptEvt, setInstallPromptEvt] = useState<any>(null);
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(
    () => typeof Notification !== 'undefined' && Notification.permission === 'granted',
  );
  const [showNotifPrompt, setShowNotifPrompt] = useState<boolean>(
    () => typeof Notification !== 'undefined' && Notification.permission !== 'granted',
  );
  const [popupAlert, setPopupAlert] = useState<{ title: string; body: string } | null>(null);
  const [socialAlerts, setSocialAlerts] = useState<Record<string, number>>(() =>
    loadStored('sentinel_social_alerts_v1', {}),
  );

  const totalSocialAlerts = Object.values(socialAlerts).reduce((a, b) => a + b, 0);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const sendBrowserNotification = (title: string, body: string) => {
    setPopupAlert({ title, body });
    setTimeout(() => setPopupAlert((cur) => (cur?.title === title && cur?.body === body ? null : cur)), 6500);
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png' }))
        .catch(() => {
          try { new Notification(title, { body, icon: '/icon-192.png' }); } catch {}
        });
    } else {
      try { new Notification(title, { body, icon: '/icon-192.png' }); } catch {}
    }
  };

  const handleInstallApp = async () => {
    if (installPromptEvt && typeof installPromptEvt.prompt === 'function') {
      installPromptEvt.prompt();
      try { await installPromptEvt.userChoice; } catch {}
      setInstallPromptEvt(null);
      return;
    }
    alert('To install Sentinel as an App on your phone or desktop:\n• Android / Chrome: Tap Browser Menu (⋮) → "Install app" or "Add to Home screen"\n• iPhone / Safari: Tap Share → "Add to Home Screen"');
  };

  const handleEnableAlerts = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    const granted = perm === 'granted';
    setAlertsEnabled(granted);
    if (granted) {
      setShowNotifPrompt(false);
      sendBrowserNotification('Sentinel Alerts Enabled', 'You will now receive community & platform announcements on your device.');
    }
  };
  const [hackathonTeams, setHackathonTeams] = useState<HackathonTeam[]>(() =>
    loadStored(STORAGE_KEYS.hackathonTeams, []),
  );
  const [isSignedIn, setIsSignedIn] = useState<boolean>(() =>
    loadStored(STORAGE_KEYS.signedIn, false),
  );
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    const stored = loadStored<UserProfile[]>(STORAGE_KEYS.users, []);
    const merged = [...stored];
    for (const seed of SEEDED_USERS) {
      if (
        !merged.some(
          (u) =>
            u.email?.toLowerCase() === seed.email?.toLowerCase() ||
            u.identityKey === seed.identityKey,
        )
      ) {
        merged.push(seed);
      }
    }
    return merged;
  });
  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => !loadStored(STORAGE_KEYS.signedIn, false));
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [remoteApiUrl, setRemoteApiUrl] = useState<string>('');
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [joinTrack, setJoinTrack] = useState<HackathonTrackId>('earn-posts');

  const API_BASE =
    ENV_API_URL || remoteApiUrl || (IS_LOCAL_HOST ? 'http://127.0.0.1:4455' : '');

  const ENDPOINT_REGISTRY_URL =
    'https://raw.githubusercontent.com/NexusPrime1112/cludlnkfrsre/main/endpoints.json';

  const pickFastestEndpoint = async (data: unknown): Promise<string> => {
    const candidates = new Set<string>();
    const cutoffMs = Date.now() - 160 * 60 * 1000;
    if (data && typeof data === 'object') {
      const obj = data as {
        apiUrl?: unknown;
        endpoints?: Record<string, unknown> | unknown[];
      };
      if (obj.endpoints && typeof obj.endpoints === 'object') {
        const vals = Array.isArray(obj.endpoints)
          ? obj.endpoints
          : Object.values(obj.endpoints);
        for (const v of vals) {
          if (typeof v === 'string' && v.trim()) candidates.add(v.trim());
          else if (v && typeof v === 'object') {
            const entry = v as { apiUrl?: unknown; updatedAt?: unknown };
            const ts = typeof entry.updatedAt === 'string' ? Date.parse(entry.updatedAt) : NaN;
            if (!Number.isNaN(ts) && ts < cutoffMs) continue;
            if (typeof entry.apiUrl === 'string' && entry.apiUrl.trim()) {
              candidates.add(entry.apiUrl.trim());
            }
          }
        }
      }
      if (typeof obj.apiUrl === 'string' && obj.apiUrl.trim() && candidates.size === 0) {
        candidates.add(obj.apiUrl.trim());
      }
    }
    const list = Array.from(candidates);
    if (list.length === 0) return '';

    const results = await Promise.all(
      list.map(async (base) => {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 4000);
        const t0 = performance.now();
        try {
          const res = await fetch(`${base.replace(/\/$/, '')}/api/health`, {
            cache: 'no-store',
            signal: ctrl.signal,
          });
          if (!res.ok) return null;
          const h = (await res.json()) as { ok?: boolean; activeRequests?: number };
          if (!h?.ok) return null;
          const latency = performance.now() - t0;
          const loadPenalty = Number(h.activeRequests || 0) * 80;
          return { base, score: latency + loadPenalty };
        } catch {
          return null;
        } finally {
          clearTimeout(tid);
        }
      }),
    );

    const healthy = results
      .filter((r): r is { base: string; score: number } => Boolean(r))
      .sort((a, b) => a.score - b.score);
    return healthy[0]?.base || list[0];
  };

  const fetchEndpointRegistry = async () => {
    for (const url of [
      `${ENDPOINT_REGISTRY_URL}?t=${Date.now()}`,
      `./api-endpoint.json?t=${Date.now()}`,
    ]) {
      try {
        const r = await fetch(url, { cache: 'no-store' });
        if (r.ok) {
          const d = await r.json();
          const best = await pickFastestEndpoint(d);
          if (best) return best;
        }
      } catch {
        // try fallback
      }
    }
    return '';
  };

  useEffect(() => {
    fetch(
      `https://raw.githubusercontent.com/NexusPrime1112/cludlnkfrsre/main/site-config.json?t=${Date.now()}`,
      { cache: 'no-store' },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg && typeof cfg === 'object') {
          setSiteConfig({
            ...DEFAULT_SITE_CONFIG,
            ...cfg,
            heroHackathon: { ...DEFAULT_SITE_CONFIG.heroHackathon, ...(cfg.heroHackathon || {}) },
            pointsConfig: { ...DEFAULT_SITE_CONFIG.pointsConfig, ...(cfg.pointsConfig || {}) },
            labels: { ...DEFAULT_SITE_CONFIG.labels, ...(cfg.labels || {}) },
            navTabs: Array.isArray(cfg.navTabs) && cfg.navTabs.length ? cfg.navTabs : DEFAULT_SITE_CONFIG.navTabs,
            rewards: Array.isArray(cfg.rewards) && cfg.rewards.length ? cfg.rewards : DEFAULT_SITE_CONFIG.rewards,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchEndpointRegistry()
      .then((best) => {
        if (best) setRemoteApiUrl(best);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const base = API_BASE;
    if (!base) return;
    const params = new URLSearchParams();
    if (userProfile.email) params.set('email', userProfile.email);
    if (userProfile.identityKey) params.set('id', userProfile.identityKey);
    fetch(`${base}/api/announcements?${params.toString()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.myTracks)) setMyHackathonTracks(data.myTracks);
        if (Array.isArray(data.announcements) && data.announcements.length > 0) {
          const normalized: AdminAnnouncement[] = data.announcements.map((a: AdminAnnouncement) => ({
            ...a,
            id: a.id || `ANN-${a.title}-${a.date || a.createdAt || ''}`,
            message: a.message || a.msg || '',
            audience: a.audience || a.target || 'All Registered Members',
            createdAt: a.createdAt || a.date || new Date().toISOString(),
          }));
          setAnnouncements(normalized);
          saveStored(STORAGE_KEYS.announcements, normalized);
        }
      })
      .catch(() => {});
  }, [API_BASE, userProfile.email, userProfile.identityKey]);

  const completeSignIn = (
    profileToUse: UserProfile,
    netOverride?: Partial<NetworkathonState>,
  ) => {
    setUserProfile(profileToUse);
    saveStored(STORAGE_KEYS.profile, profileToUse);
    const nextNet: NetworkathonState = {
      ...networkathon,
      ...netOverride,
      isRegisteredUser: true,
    };
    setNetworkathon(nextNet);
    saveStored(STORAGE_KEYS.networkathon, nextNet);
    setIsSignedIn(true);
    saveStored(STORAGE_KEYS.signedIn, true);
    setAuthError(null);
    setAuthPassword('');
    setShowAuthModal(false);
  };

  const resolveApiBase = async (): Promise<string> => {
    if (ENV_API_URL) return ENV_API_URL;
    const best = await fetchEndpointRegistry();
    if (best) {
      setRemoteApiUrl(best);
      return best;
    }
    return remoteApiUrl || (IS_LOCAL_HOST ? 'http://127.0.0.1:4455' : '');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idOrEmail = authEmail.trim().toLowerCase();
    const pass = authPassword;
    if (!idOrEmail || pass.length < 4) {
      setAuthError('Please enter your Email/ID and a password (min 4 characters).');
      return;
    }

    const activeBase = await resolveApiBase();

    const existing = registeredUsers.find(
      (u) =>
        u.email?.toLowerCase() === idOrEmail ||
        u.identityKey?.toLowerCase() === idOrEmail,
    );

    if (authMode === 'login') {
      if (existing) {
        if (existing.password && existing.password !== pass) {
          setAuthError('Incorrect password. Please try again.');
          return;
        }
        completeSignIn(existing);
        return;
      }

      // Fallback to remote API if configured (for cross-device logins)
      if (activeBase) {
        try {
          const res = await fetch(`${activeBase}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idOrEmail, password: pass }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data?.user) {
              const u = data.user;
              const slug = (u.name || 'user').trim().toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '') || 'user';
              const uniqueHandle = u.handle || `@${slug}-${(u.id || '0000').slice(4, 8).toLowerCase()}.snt`;
              const remoteProfile: UserProfile = {
                ...DEFAULT_USER_PROFILE,
                displayName: u.name || 'Member',
                email: u.email,
                handle: uniqueHandle,
                identityKey: u.id,
                phone: u.phone || '',
                graduationYear: u.gradYear || '',
                password: pass,
              };
              const nextUsers = [remoteProfile, ...registeredUsers];
              setRegisteredUsers(nextUsers);
              saveStored(STORAGE_KEYS.users, nextUsers);
              const tag = (u.name || 'USER').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'USER';
              completeSignIn(remoteProfile, {
                points: typeof u.points === 'number' ? u.points : 0,
                pendingReferralPoints: typeof u.pendingReferralPoints === 'number' ? u.pendingReferralPoints : 0,
                myShareCode: `NET-${tag}-${(u.id || '0000').slice(4, 8)}`,
                redeemedCodes: [],
              });
              return;
            }
          }
        } catch {
          // Offline or static GitHub Pages without API proxy
        }
      }

      setAuthError('No account found for this Email or Sentinel ID on this browser. Switch to Register to create one.');
      return;
    }

    if (!authName.trim()) return;
    if (existing) {
      setAuthError('An account with this email already exists. Switch to Log In.');
      return;
    }

    const newId = `SNT-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${Math.random()
      .toString(16)
      .slice(2, 6)
      .toUpperCase()}`;
    const slug = authName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.|\.$/g, '') || 'user';
    const cleanHandle = `@${slug}-${newId.slice(4, 8).toLowerCase()}.snt`;
    const nextProfile: UserProfile = {
      ...DEFAULT_USER_PROFILE,
      displayName: authName.trim(),
      email: authEmail.trim(),
      handle: cleanHandle,
      identityKey: newId,
      password: pass,
    };
    const nextUsers = [nextProfile, ...registeredUsers];
    setRegisteredUsers(nextUsers);
    saveStored(STORAGE_KEYS.users, nextUsers);

    // New members start with 0 communities joined until they enter an invite code
    const resetCommunities = communities.map((c) => ({ ...c, joined: false }));
    setCommunities(resetCommunities);
    saveStored(STORAGE_KEYS.communities, resetCommunities);

    if (activeBase) {
      try {
        await fetch(`${activeBase}/api/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: nextProfile.identityKey,
            name: nextProfile.displayName,
            email: nextProfile.email,
            handle: cleanHandle,
            password: pass,
          }),
        });
      } catch {
        // ignore if offline
      }
    }
    const tag = authName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'USER';
    completeSignIn(nextProfile, {
      points: 0,
      myShareCode: `NET-${tag}-${newId.slice(4, 8)}`,
      lastCodeEnteredDate: null,
      redeemedCodes: [],
    });
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    saveStored(STORAGE_KEYS.signedIn, false);
    const nextNet: NetworkathonState = {
      ...networkathon,
      isRegisteredUser: false,
    };
    setNetworkathon(nextNet);
    saveStored(STORAGE_KEYS.networkathon, nextNet);
    setShowAuthModal(true);
  };

  const openJoinPage = (track: HackathonTrackId = 'crypto-build') => {
    setJoinTrack(track);
    setPortalMode('user');
    setActiveTab('join-hackathon');
    setShowWelcomePopup(false);
  };

  const handleSubmitApplication = async (app: HackathonApplication) => {
    setApplications((prev) => {
      const next = [app, ...prev];
      saveStored(STORAGE_KEYS.applications, next);
      return next;
    });
    if (app.trackTitle) {
      setMyHackathonTracks((prev) =>
        prev.includes(app.trackTitle) ? prev : [...prev, app.trackTitle],
      );
    }
    const activeBase = API_BASE || (await resolveApiBase());
    if (activeBase) {
      fetch(`${activeBase}/api/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(app),
      }).catch(() => {});
    }
  };
  const [backendConfig, setBackendConfig] = useState<BackendConfig>(() =>
    loadStored(STORAGE_KEYS.backend, DEFAULT_BACKEND_CONFIG),
  );
  const [streamTargets, setStreamTargets] = useState<StreamTarget[]>(() =>
    loadStored(STORAGE_KEYS.streams, DEFAULT_STREAM_TARGETS),
  );

  useEffect(() => {
    if (nodeStatus !== 'active') return;
    const timer = setInterval(() => {
      setSessionUptimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [nodeStatus]);

  useEffect(() => {
    if (nodeStatus !== 'active') return;

    const pulse = setInterval(() => {
      const now = new Date();
      const label = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

      setTelemetry((prev) => {
        const last = prev[prev.length - 1];
        const nextThroughput = Math.max(
          110,
          Math.min(
            310,
            last.throughputMbps + Math.round((Math.random() - 0.45) * 26),
          ),
        );
        const nextLatency = Math.max(
          12,
          Math.min(38, last.latencyMs + Math.round((Math.random() - 0.5) * 4)),
        );
        const nextPeers = Math.max(
          18,
          Math.min(40, last.peers + Math.round((Math.random() - 0.5) * 3)),
        );

        return [
          ...prev.slice(1),
          {
            time: label,
            throughputMbps: nextThroughput,
            latencyMs: nextLatency,
            peers: nextPeers,
          },
        ];
      });

      setTotalEarnedSNT((prev) => prev + 0.02);
      setLogs((prev) => [
        ...prev.slice(-24),
        `[${now.toTimeString().slice(0, 8)}] Verified relay heartbeat — mesh consensus OK`,
      ]);
    }, 4000);

    return () => clearInterval(pulse);
  }, [nodeStatus]);

  const handleChangePortal = (mode: PortalMode) => {
    setPortalMode(mode);
    setActiveTab(mode === 'user' ? 'communities' : 'overview');
  };

  const handleToggleNode = () => {
    if (nodeStatus === 'active') {
      setNodeStatus('paused');
      setLogs((prev) => [
        ...prev.slice(-24),
        '[daemon] Browser relay paused by operator',
      ]);
      return;
    }

    setNodeStatus('syncing');
    setTimeout(() => {
      setNodeStatus('active');
      setLogs((prev) => [
        ...prev.slice(-24),
        '[daemon] Mesh re-synchronized — WebRTC relay active',
      ]);
    }, 700);
  };

  const handleUpdateCommunities = (next: Community[]) => {
    setCommunities(next);
    saveStored(STORAGE_KEYS.communities, next);
  };

  const handleUpdateTeams = (next: GlobalTeam[]) => {
    setTeams(next);
    saveStored(STORAGE_KEYS.teams, next);
  };

  const handleAddAnnouncement = (next: AdminAnnouncement) => {
    const updated = [next, ...announcements];
    setAnnouncements(updated);
    saveStored(STORAGE_KEYS.announcements, updated);
  };

  const handleBoostCommunityPoints = (communityId: string, delta: number) => {
    const next = communities.map((c) =>
      c.id === communityId
        ? { ...c, communityPoints: c.communityPoints + delta }
        : c,
    );
    handleUpdateCommunities(next);
  };

  const handleSaveProfile = (next: UserProfile) => {
    setUserProfile(next);
    saveStored(STORAGE_KEYS.profile, next);
    setRegisteredUsers((prev) => {
      const exists = prev.some((u) => u.identityKey === next.identityKey);
      const updated = exists
        ? prev.map((u) => (u.identityKey === next.identityKey ? next : u))
        : [next, ...prev];
      saveStored(STORAGE_KEYS.users, updated);
      return updated;
    });
    if (API_BASE) {
      fetch(`${API_BASE}/api/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      }).catch(() => {});
    }
  };

  const handleUpdateHackathons = (next: GlobalHackathon[]) => {
    setHackathons(next);
    saveStored(STORAGE_KEYS.hackathons, next);
  };

  const handleUpdateWars = (next: CommunityWar[]) => {
    setWars(next);
    saveStored(STORAGE_KEYS.wars, next);
  };

  const handleUpdateNetworkathon = (next: NetworkathonState) => {
    setNetworkathon(next);
    saveStored(STORAGE_KEYS.networkathon, next);
    if (API_BASE && isSignedIn) {
      fetch(`${API_BASE}/api/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...userProfile, points: next.points }),
      }).catch(() => {});
    }
  };

  const handleSaveBackend = (next: BackendConfig) => {
    setBackendConfig(next);
    saveStored(STORAGE_KEYS.backend, next);
  };

  const handleUpdateStreamUrl = (id: string, nextUrl: string) => {
    const updated = streamTargets.map((item) =>
      item.id === id ? { ...item, url: nextUrl } : item,
    );
    setStreamTargets(updated);
    saveStored(STORAGE_KEYS.streams, updated);
  };

  const userTrackSet = new Set(
    [
      ...myHackathonTracks,
      ...applications.flatMap((a) => [a.trackTitle, a.trackId].filter(Boolean)),
    ].map((t) => String(t).trim().toLowerCase()),
  );

  const visibleAnnouncements = announcements.filter((a) => {
    const rawTarget = (a.target || a.audience || '').trim();
    const hackathonName =
      a.targetHackathon ||
      (rawTarget.startsWith('Hackathon: ') ? rawTarget.slice(11).trim() : '');
    if (a.targetType === 'hackathon' || hackathonName) {
      return userTrackSet.has(hackathonName.toLowerCase());
    }
    const roleMap: Record<string, string> = {
      'Regional Leaders': 'Regional Leader',
      'Community Leaders': 'Community Leader',
      'Community Promoters': 'Community Promoter',
      'Community Media Managers': 'Community Media Manager',
    };
    if (roleMap[rawTarget]) {
      return userProfile.role === roleMap[rawTarget];
    }
    return true;
  });

  const totalAppBadge = visibleAnnouncements.length + totalSocialAlerts;
  useEffect(() => {
    const nav = navigator as Navigator & {
      setAppBadge?: (n?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    if (typeof nav.setAppBadge === 'function') {
      if (totalAppBadge > 0) nav.setAppBadge(totalAppBadge).catch(() => {});
      else if (typeof nav.clearAppBadge === 'function') nav.clearAppBadge().catch(() => {});
    }
  }, [totalAppBadge]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        portalMode={portalMode}
        onChangePortal={handleChangePortal}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        nodeStatus={nodeStatus}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadAnnouncements={visibleAnnouncements.length}
        unreadSocial={totalSocialAlerts}
        navTabConfigs={siteConfig.navTabs}
      />

      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <TopBar
          portalMode={portalMode}
          onChangePortal={handleChangePortal}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          nodeStatus={nodeStatus}
          onToggleNode={handleToggleNode}
          userProfile={userProfile}
          userPoints={networkathon.points}
          isSignedIn={isSignedIn}
          onOpenAuth={() => setShowAuthModal(true)}
          backendConfig={backendConfig}
          announcements={visibleAnnouncements}
          teams={teams}
          hackathons={hackathons}
          onOpenMobile={() => setMobileOpen(true)}
          onInstallApp={handleInstallApp}
          onEnableAlerts={handleEnableAlerts}
          alertsEnabled={alertsEnabled}
          socialAlertCount={totalSocialAlerts}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto space-y-4">
          {activeTab !== 'communities' &&
            (partnerSubdomain ||
              demoAds ||
              (siteConfig.adminAds?.enabled && (siteConfig.adminAds?.sharePercent || 0) > 0)) && (
              <PartnerAdBanner
                subdomain={partnerSubdomain}
                demoAds={demoAds}
                position="top"
                apiBase={API_BASE}
                adminAds={siteConfig.adminAds}
              />
            )}
          <div key={activeTab} className="animate-fade-in">
            {activeTab === 'communities' && (
              <CommunityHubView
                communities={communities}
                announcements={visibleAnnouncements}
                userProfile={userProfile}
                isSignedIn={isSignedIn}
                onRequireAuth={() => setShowAuthModal(true)}
                onUpdateCommunities={handleUpdateCommunities}
                communityOpportunities={communityOpportunities}
                onUpdateOpportunities={(next) => {
                  setCommunityOpportunities(next);
                  saveStored(STORAGE_KEYS.communityOpportunities, next);
                }}
                onSendNotification={sendBrowserNotification}
              />
            )}

            {activeTab === 'teams' && (
              <TeamsView
                teams={teams}
                userProfile={userProfile}
                portalMode={portalMode}
                onUpdateTeams={handleUpdateTeams}
              />
            )}

            {activeTab === 'hackathon-teams' && (
              <HackathonTeamsView
                teams={hackathonTeams}
                hackathons={hackathons}
                userProfile={userProfile}
                onUpdateTeams={(next) => {
                  setHackathonTeams(next);
                  saveStored(STORAGE_KEYS.hackathonTeams, next);
                }}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'opportunities' && (
              <OpportunitiesView
                networkathon={networkathon}
                teams={teams}
                apiBase={API_BASE}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'host-opportunity' && (
              <HostOpportunityView
                userProfile={userProfile}
                isSignedIn={isSignedIn}
                onRequireAuth={() => setShowAuthModal(true)}
                communities={communities}
                opportunities={communityOpportunities}
                onUpdateOpportunities={(next) => {
                  setCommunityOpportunities(next);
                  saveStored(STORAGE_KEYS.communityOpportunities, next);
                }}
                onSubmitHostRequest={handleSubmitApplication}
                onSendNotification={sendBrowserNotification}
              />
            )}

            {activeTab === 'apply-roles' && (
              <ApplyRolesView
                userProfile={userProfile}
                isSignedIn={isSignedIn}
                onRequireAuth={() => setShowAuthModal(true)}
                apiBase={API_BASE}
              />
            )}

            {activeTab === 'social-media' && (
              <SocialMediaView
                socialAlerts={socialAlerts}
                onMarkChecked={(pid) => {
                  const next = { ...socialAlerts, [pid]: 0 };
                  setSocialAlerts(next);
                  saveStored('sentinel_social_alerts_v1', next);
                }}
                onTriggerAlert={(pid, pname) => {
                  const next = { ...socialAlerts, [pid]: (socialAlerts[pid] || 0) + 1 };
                  setSocialAlerts(next);
                  saveStored('sentinel_social_alerts_v1', next);
                  sendBrowserNotification(`${pname} Reminder`, `New activity/message check reminder on ${pname}`);
                }}
              />
            )}

            {activeTab === 'hackathons' && (
              <HackathonsView
                communities={communities}
                userProfile={userProfile}
                hackathons={hackathons}
                wars={wars}
                networkathon={networkathon}
                isSignedIn={isSignedIn}
                apiBase={API_BASE}
                siteConfig={siteConfig}
                onOpenAuth={() => setShowAuthModal(true)}
                onUpdateNetworkathon={handleUpdateNetworkathon}
                onUpdateWars={handleUpdateWars}
                onBoostCommunityPoints={handleBoostCommunityPoints}
                onOpenJoinPage={openJoinPage}
              />
            )}

            {activeTab === 'join-hackathon' && (
              <HackathonJoinView
                userProfile={userProfile}
                initialTrack={joinTrack}
                applications={applications}
                onSubmitApplication={handleSubmitApplication}
                onNavigateTab={setActiveTab}
                onRegisterTeamFromApplication={(opts) => {
                  if (opts.mode === 'lead') {
                    const alreadyInHackathon = hackathonTeams.some(
                      (t) =>
                        t.hackathonId === opts.trackId &&
                        (t.leaderHandle === userProfile.handle ||
                          t.members.some((m) => m.handle === userProfile.handle)),
                    );
                    if (alreadyInHackathon) return;
                    const created: HackathonTeam = {
                      id: `HT-${Date.now().toString(36).toUpperCase()}`,
                      code: opts.teamCode,
                      name: opts.teamName || `${userProfile.displayName}'s Team`,
                      hackathonId: opts.trackId,
                      hackathonTitle: opts.trackTitle,
                      leaderHandle: userProfile.handle,
                      leaderName: userProfile.displayName,
                      description: opts.description || 'Hackathon squad',
                      members: [
                        {
                          handle: userProfile.handle,
                          name: userProfile.displayName,
                          role: 'Team Leader',
                          joinedAt: new Date().toLocaleDateString(),
                        },
                      ],
                      joinRequests: [],
                      createdAt: new Date().toLocaleDateString(),
                    };
                    const next = [created, ...hackathonTeams];
                    setHackathonTeams(next);
                    saveStored(STORAGE_KEYS.hackathonTeams, next);
                  } else if (opts.mode === 'join' && opts.teamCode) {
                    const next = hackathonTeams.map((t) => {
                      if (t.code.toUpperCase() !== opts.teamCode.toUpperCase()) return t;
                      if (t.members.some((m) => m.handle === userProfile.handle)) return t;
                      return {
                        ...t,
                        members: [
                          ...t.members,
                          {
                            handle: userProfile.handle,
                            name: userProfile.displayName,
                            role: 'Member' as const,
                            joinedAt: new Date().toLocaleDateString(),
                          },
                        ],
                      };
                    });
                    setHackathonTeams(next);
                    saveStored(STORAGE_KEYS.hackathonTeams, next);
                  }
                }}
              />
            )}

            {activeTab === 'about' && <AboutView />}

            {activeTab === 'profile' && (
              <ProfileView
                profile={userProfile}
                communities={communities}
                networkathon={networkathon}
                communityOpportunities={communityOpportunities}
                onToggleGiftReceived={(oppId, winId) => {
                  const next = communityOpportunities.map((o) =>
                    o.id === oppId
                      ? {
                          ...o,
                          winners: (o.winners || []).map((w) =>
                            w.id === winId ? { ...w, giftReceived: !w.giftReceived } : w,
                          ),
                        }
                      : o,
                  );
                  setCommunityOpportunities(next);
                  saveStored(STORAGE_KEYS.communityOpportunities, next);
                }}
                isSignedIn={isSignedIn}
                onOpenAuth={() => setShowAuthModal(true)}
                onSignOut={handleSignOut}
                onSaveProfile={handleSaveProfile}
              />
            )}

            {activeTab === 'movies' && (
              <StreamingPortalView
                category="movie"
                targets={streamTargets}
                onUpdateTargetUrl={handleUpdateStreamUrl}
              />
            )}

            {activeTab === 'games' && (
              <StreamingPortalView
                category="game"
                targets={streamTargets}
                onUpdateTargetUrl={handleUpdateStreamUrl}
              />
            )}

            {activeTab === 'overview' && (
              <OverviewView
                nodeStatus={nodeStatus}
                telemetry={telemetry}
                peers={PEER_NODES}
                epochs={EPOCH_HISTORY}
                totalEarnedSNT={totalEarnedSNT}
                sessionUptimeSeconds={sessionUptimeSeconds}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'admin-hackathons' && (
              <AdminHackathonPushView
                communities={communities}
                hackathons={hackathons}
                wars={wars}
                onUpdateHackathons={handleUpdateHackathons}
                onUpdateWars={handleUpdateWars}
              />
            )}

            {activeTab === 'governance' && (
              <AdminGovernanceView
                communities={communities}
                teams={teams}
                announcements={visibleAnnouncements}
                onUpdateCommunities={handleUpdateCommunities}
                onUpdateTeams={handleUpdateTeams}
                onAddAnnouncement={handleAddAnnouncement}
              />
            )}

            {activeTab === 'mesh' && <MeshView peers={PEER_NODES} />}

            {activeTab === 'node' && (
              <BrowserNodeView
                nodeStatus={nodeStatus}
                nodeFingerprint={userProfile.identityKey}
                logs={logs}
              />
            )}

            {activeTab === 'ledger' && (
              <LedgerView
                epochs={EPOCH_HISTORY}
                totalEarnedSNT={totalEarnedSNT}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                config={backendConfig}
                onSaveConfig={handleSaveBackend}
              />
            )}
          </div>
          {activeTab !== 'communities' &&
            (partnerSubdomain ||
              demoAds ||
              (siteConfig.adminAds?.enabled && (siteConfig.adminAds?.sharePercent || 0) > 0)) && (
              <PartnerAdBanner
                subdomain={partnerSubdomain}
                demoAds={demoAds}
                position="bottom"
                adminAds={siteConfig.adminAds}
              />
            )}
        </main>
      </div>

      {portalMode === 'user' && (
        <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      )}

      {/* Startup Notification Permission Popup (Every Startup Until Granted) */}
      {showNotifPrompt && !alertsEnabled && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4 animate-pop-in">
            <div className="flex items-center gap-3">
              <img src="/icon-192.png" alt="Sentinel" className="w-10 h-10 rounded-xl shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Enable Sentinel Notifications
                </h3>
                <p className="text-[11px] text-slate-500">
                  Get instant alerts for announcements, gifts &amp; messages
                </p>
              </div>
            </div>
            {typeof Notification !== 'undefined' && Notification.permission === 'denied' ? (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                Notifications are currently blocked by your browser. Click the site settings/lock icon in the address bar and set <strong>Notifications → Allow</strong>, then reload.
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                Allow notifications on your phone or PC so you never miss community events, winner announcements, or gift codes.
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleEnableAlerts}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Allow Notifications
              </button>
              <button
                type="button"
                onClick={() => setShowNotifPrompt(false)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App Popup Notification Toast */}
      {popupAlert && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 text-white border border-emerald-500/40 shadow-2xl p-3.5 flex items-start gap-3 animate-pop-in">
          <img src="/icon-192.png" alt="Sentinel" className="w-8 h-8 rounded-lg shrink-0" />
          <div className="min-w-0 flex-1 text-xs">
            <div className="font-bold text-emerald-400">{popupAlert.title}</div>
            <div className="text-slate-200 mt-0.5">{popupAlert.body}</div>
          </div>
          <button
            type="button"
            onClick={() => setPopupAlert(null)}
            className="text-slate-400 hover:text-white text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Direct On-Load / Reload Announcements Popup (Shown FIRST) */}
      {showWelcomePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xl animate-pop-in">
            <div className="relative shrink-0 bg-gradient-to-r from-emerald-50 via-white to-slate-50 border-b border-slate-200 p-3.5 sm:p-4 text-slate-900">
              <button
                type="button"
                onClick={() => setShowWelcomePopup(false)}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Close popup"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 pr-8">
                <img
                  src="./images/hero-networkathon.svg"
                  alt="Sentinel Hackathons"
                  className="w-20 h-12 rounded-lg object-cover border border-slate-200 shadow-xs shrink-0 hidden sm:block"
                />
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-[10px] font-semibold text-emerald-800">
                    <Sparkles className="w-3 h-3" />
                    <span>UPCOMING HACKATHONS · JAN 5TH</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                    New Earning Opportunities on Sentinel
                  </h2>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-600/50 space-y-2.5 hover:-translate-y-1 transition-all duration-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Megaphone className="w-3.5 h-3.5" />
                      </span>
                      <span>Next Hackathon — Earn via Posts</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600/20 text-[10px] font-mono font-semibold text-emerald-700 shrink-0">
                      Jan 5th
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Announcing on <strong className="text-slate-900">January 5th</strong> for all
                    communities and members: earn directly via posts!{' '}
                    <strong className="text-emerald-700">Just 100 followers needed</strong> — join now and
                    earn; <strong className="text-slate-900">more followers = more rewards!</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => openJoinPage('earn-posts')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-600/40 text-emerald-700 font-semibold cursor-pointer"
                    >
                      Join &amp; Register
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-600/50 space-y-2.5 hover:-translate-y-1 transition-all duration-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Trophy className="w-3.5 h-3.5" />
                      </span>
                      <span>Crypto Build in Public Hackathon</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[10px] font-mono font-semibold text-emerald-700 shrink-0">
                      0 Funds Needed
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ever thought of launching your own crypto?{' '}
                    <strong className="text-slate-900">Join &amp; register now!</strong> You just need an
                    idea — we will support and promote you in every way.{' '}
                    <strong className="text-emerald-700">
                      Best earning opportunity: apply even with 0 funds — we will
                      provide you funds! You find the team.
                    </strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => openJoinPage('crypto-build')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                    >
                      Join &amp; Register
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWelcomePopup(false)}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Continue to Site
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowWelcomePopup(false);
                  setPortalMode('user');
                  setActiveTab('hackathons');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <span>Hackathons &amp; Rewards</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Login / Register Modal (Shown AFTER Welcome Popup) */}
      {!showWelcomePopup && showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xl animate-pop-in">
            <div className="p-6 border-b border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {authMode === 'register'
                      ? 'Create Sentinel Account'
                      : 'Log In to Sentinel'}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {authMode === 'register'
                      ? 'Register with Name & Email to earn +50 pts per support code.'
                      : 'Existing users: log in with your registered email.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
                  aria-label="Continue as guest"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Register (New)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Log In (Existing)
                </button>
              </div>
            </div>
            <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
              {authMode === 'register' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-900">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
                  />
                </label>
              )}
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-900">
                  {authMode === 'login'
                    ? 'Email Address or Sentinel ID *'
                    : 'Email Address *'}
                </span>
                <input
                  type={authMode === 'login' ? 'text' : 'email'}
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder={
                    authMode === 'login'
                      ? 'alex@sentinel.network or SNT-8F3A-92C1-E40B'
                      : 'you@example.com'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-900">
                  Password *
                </span>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Enter password (min 4 chars)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs text-slate-900"
                />
              </label>
              {authError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {authError}
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                {authMode === 'register'
                  ? 'Add optional phone, graduation passing year & location later in Profile.'
                  : 'Log in with your registered Email or Sentinel ID (SNT-...).'}
              </p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Browse as Guest
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {authMode === 'register' ? 'Register' : 'Log In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
