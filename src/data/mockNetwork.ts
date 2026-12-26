import {
  AdminAnnouncement,
  BackendConfig,
  Community,
  CommunityWar,
  EpochRecord,
  GlobalHackathon,
  GlobalTeam,
  NetworkathonState,
  PeerNode,
  SiteConfig,
  StreamTarget,
  TelemetryPoint,
  UserProfile,
} from '../types/sentinel';

export const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: 'Guest Builder',
  email: '',
  handle: '@guest.snt',
  bio: 'Building on Sentinel.',
  avatarColor: 'from-emerald-600 to-emerald-700',
  identityKey: 'SNT-0000-0000-0000',
  walletAddress: '0x000...0000',
  phone: '',
  graduationYear: '',
  collegeOrDegree: '',
  country: '',
  state: '',
  city: '',
};

export const SEEDED_USERS: UserProfile[] = [];

export const INITIAL_NETWORKATHON: NetworkathonState = {
  myShareCode: 'NET-SENTINEL-0000',
  points: 0,
  isRegisteredUser: false,
  lastCodeEnteredDate: null,
  redeemedCodes: [],
};

export const INITIAL_GLOBAL_TEAMS: GlobalTeam[] = [
  {
    id: 'team-growth',
    name: 'Growth & Outreach Team',
    purpose:
      'Networkathon support codes, member onboarding, and partner outreach.',
    status: 'verified',
    isActiveNow: true,
    activeProjectNote:
      'RUNNING NOW: Networkathon 2026 Outreach Sprint — share daily codes, onboard new users (+50 pts for registered users only), and climb the Rewards Gateway.',
    leadHandle: '@priya.snt',
    memberHandles: ['@mercer.snt', '@priya.snt'],
    opportunities: [
      {
        id: 'opp-g-1',
        authorName: 'Platform Admin',
        authorHandle: '@admin.snt',
        content:
          'PINNED: Networkathon 2026 Growth Sprint is LIVE! Share your code daily and help onboard registered members (+50 pts each) to unlock Claude Pro, Cash Prizes & 5k Vouchers.',
        createdAtMs: Date.now(),
        isAdminPinned: true,
      },
    ],
  },
  {
    id: 'team-media',
    name: 'Media Team',
    purpose:
      'Video trailers, stream curation, graphics, and Networkathon announcements.',
    status: 'verified',
    isActiveNow: true,
    activeProjectNote:
      'RUNNING NOW: Networkathon Media Coverage — create short promos, community highlights, and Movie/Game Verse announcements to earn bonus team points.',
    leadHandle: '@mchen.snt',
    memberHandles: ['@mercer.snt', '@mchen.snt'],
    opportunities: [
      {
        id: 'opp-m-1',
        authorName: 'Platform Admin',
        authorHandle: '@admin.snt',
        content:
          'PINNED: Networkathon Media Bounties are open! Submit community highlight clips & poster designs inside this team board.',
        createdAtMs: Date.now(),
        isAdminPinned: true,
      },
    ],
  },
  {
    id: 'team-tech',
    name: 'Technical Team',
    purpose:
      'Frontend, Cloudflare edge, WebRTC & GitHub automation builders.',
    status: 'verified',
    isActiveNow: false,
    leadHandle: '@mercer.snt',
    memberHandles: ['@mercer.snt', '@elena.snt'],
    opportunities: [],
  },
  {
    id: 'team-security',
    name: 'Security & Moderation Team',
    purpose: 'Community safety, anti-spam verification, and war fair-play.',
    status: 'verified',
    isActiveNow: false,
    leadHandle: '@elena.snt',
    memberHandles: ['@elena.snt'],
    opportunities: [],
  },
  {
    id: 'team-design',
    name: 'Design & UI Team',
    purpose: 'Enterprise product design, design systems, and brand assets.',
    status: 'verified',
    isActiveNow: false,
    leadHandle: '@elena.snt',
    memberHandles: [],
    opportunities: [],
  },
  {
    id: 'team-ai',
    name: 'Research & AI Team',
    purpose:
      'Decentralized inference, benchmarks, and Networkathon prototypes.',
    status: 'verified',
    isActiveNow: false,
    leadHandle: '@mercer.snt',
    memberHandles: [],
    opportunities: [],
  },
];

export const INITIAL_ANNOUNCEMENTS: AdminAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Networkathon 2026 & Active Team Projects',
    message:
      'Growth & Outreach Team and Media Team projects are now LIVE! Check Opportunities to Earn and Hackathons & Wars to participate.',
    audience: 'All Communities',
    createdAt: 'Today',
  },
];

export const INITIAL_GLOBAL_HACKATHONS: GlobalHackathon[] = [
  {
    id: 'hack-networkathon-2026',
    title: 'Networkathon 2026 — Global Edge & Community Sprint',
    subtitle:
      'Started by Baylight Community · Grow your community, claim daily points, build in teams, and unlock the Rewards Gateway.',
    isCurrent: true,
    status: 'live',
    dates: 'Dec 20, 2026 – Jan 20, 2027',
    prizeSummary:
      'Claude Pro, Cash Prizes, BigBasket & Starbucks Vouchers, Goodies',
  },
  {
    id: 'hack-q1-mesh',
    title: 'Sentinel WebRTC Media Challenge',
    subtitle:
      'Build low-latency browser watch-party and cloud-gaming extensions for communities.',
    isCurrent: false,
    status: 'upcoming',
    dates: 'Jan 10 – Jan 24, 2027',
    prizeSummary: '$5,000 Pool + Goodies + Pro Subscriptions',
  },
];

export const INITIAL_COMMUNITY_WARS: CommunityWar[] = [
  {
    id: 'war-01',
    title: 'Winter Edge Clash #14',
    theme: 'Fastest Browser Relay & Media Tooling',
    communityAId: 'comm-sentinel-core',
    communityAName: 'Sentinel Commons',
    communityAScore: 1840,
    communityBId: 'comm-cinema-club',
    communityBName: 'Midnight Cinema Guild',
    communityBScore: 1695,
    endsIn: '2d 14h',
    prizePool: '2,500 War Points + 5x BigBasket Vouchers',
    status: 'live',
  },
  {
    id: 'war-02',
    title: 'Cloud Gaming Latency Cup',
    theme: 'WebGPU & Input Sync Optimization',
    communityAId: 'comm-arcade-syndicate',
    communityAName: 'Cloud Arcade Collective',
    communityAScore: 1210,
    communityBId: 'comm-sentinel-core',
    communityBName: 'Sentinel Commons',
    communityBScore: 1180,
    endsIn: '5d 06h',
    prizePool: 'Claude Pro Seats + Cash Prize',
    status: 'live',
  },
];

export const NETWORKATHON_REWARDS = [
  {
    id: 'rew-claude',
    title: 'Claude Pro Subscription',
    requirement: '500+ pts',
    category: 'AI Pro',
    detail: '1-month & 3-month Claude Pro seats for top builders & contributors.',
  },
  {
    id: 'rew-cash',
    title: 'Cash Prize Pool',
    requirement: '1,000+ pts',
    category: 'Cash',
    detail: 'Direct cash payouts for top hackathon & Community War winners.',
  },
  {
    id: 'rew-5k-lucky',
    title: '5 Lucky Winners — ₹5,000 Vouchers',
    requirement: '100+ pts (Eligible)',
    category: 'Lucky Draw',
    detail: '5 random active participants win ₹5,000 (5k) gift vouchers.',
  },
  {
    id: 'rew-starbucks',
    title: 'Top 5 — Starbucks Vouchers',
    requirement: 'Top 5 Rank',
    category: 'Leaderboard',
    detail: 'Top 5 leaderboard scorers receive exclusive Starbucks vouchers.',
  },
  {
    id: 'rew-bigbasket',
    title: 'BigBasket Vouchers',
    requirement: '300+ pts',
    category: 'Vouchers',
    detail: 'Redeemable BigBasket grocery & essentials vouchers.',
  },
  {
    id: 'rew-goodies',
    title: 'Sentinel Official Goodies',
    requirement: '200+ pts',
    category: 'Merch',
    detail: 'Limited-edition Sentinel hoodies, desk mats, and sticker packs.',
  },
];

export const INITIAL_COMMUNITIES: Community[] = [];

export const DEFAULT_BACKEND_CONFIG: BackendConfig = {
  githubOwner: 'NexusPrime1112',
  githubRepo: 'sentinel',
  clusterSlotId: 'SNT-BACKEND-01 (sifihub/sentinel-data)',
  cloudflareEndpoint: 'https://nexusprime1112.github.io/sentinel/',
  sharedStatusRepo: 'sifihub/sentinel-data',
};

export const INITIAL_TELEMETRY: TelemetryPoint[] = [
  { time: '12:00', throughputMbps: 142, latencyMs: 24, peers: 18 },
  { time: '12:05', throughputMbps: 168, latencyMs: 22, peers: 21 },
  { time: '12:10', throughputMbps: 155, latencyMs: 25, peers: 20 },
  { time: '12:15', throughputMbps: 194, latencyMs: 19, peers: 24 },
  { time: '12:20', throughputMbps: 210, latencyMs: 18, peers: 26 },
  { time: '12:25', throughputMbps: 189, latencyMs: 21, peers: 25 },
  { time: '12:30', throughputMbps: 228, latencyMs: 17, peers: 29 },
  { time: '12:35', throughputMbps: 246, latencyMs: 16, peers: 31 },
  { time: '12:40', throughputMbps: 231, latencyMs: 18, peers: 30 },
  { time: '12:45', throughputMbps: 264, latencyMs: 15, peers: 34 },
];

export const PEER_NODES: PeerNode[] = [
  {
    id: 'SNT-FRA-09A1',
    codename: 'fra-edge-09',
    region: 'EU-Central (Frankfurt)',
    countryCode: 'DE',
    protocol: 'WebRTC-Mesh',
    latencyMs: 14,
    uptimePct: 99.98,
    bandwidthMbps: 840,
    trustScore: 99.4,
    status: 'online',
    coordinates: { x: 55, y: 32 },
  },
  {
    id: 'SNT-IAD-04C2',
    codename: 'iad-relay-04',
    region: 'US-East (Ashburn)',
    countryCode: 'US',
    protocol: 'QUIC-Relay',
    latencyMs: 28,
    uptimePct: 99.95,
    bandwidthMbps: 1120,
    trustScore: 98.9,
    status: 'online',
    coordinates: { x: 26, y: 36 },
  },
  {
    id: 'SNT-SIN-11F8',
    codename: 'sin-core-11',
    region: 'AP-South (Singapore)',
    countryCode: 'SG',
    protocol: 'WSS-Edge',
    latencyMs: 36,
    uptimePct: 99.91,
    bandwidthMbps: 690,
    trustScore: 98.1,
    status: 'online',
    coordinates: { x: 76, y: 58 },
  },
  {
    id: 'SNT-NRT-07E3',
    codename: 'nrt-mesh-07',
    region: 'AP-East (Tokyo)',
    countryCode: 'JP',
    protocol: 'WebRTC-Mesh',
    latencyMs: 41,
    uptimePct: 99.87,
    bandwidthMbps: 950,
    trustScore: 97.6,
    status: 'online',
    coordinates: { x: 84, y: 35 },
  },
  {
    id: 'SNT-LHR-02B7',
    codename: 'lhr-edge-02',
    region: 'EU-West (London)',
    countryCode: 'GB',
    protocol: 'QUIC-Relay',
    latencyMs: 18,
    uptimePct: 99.96,
    bandwidthMbps: 780,
    trustScore: 99.1,
    status: 'online',
    coordinates: { x: 47, y: 26 },
  },
  {
    id: 'SNT-GRU-05D4',
    codename: 'gru-relay-05',
    region: 'SA-East (Sao Paulo)',
    countryCode: 'BR',
    protocol: 'WSS-Edge',
    latencyMs: 84,
    uptimePct: 98.42,
    bandwidthMbps: 410,
    trustScore: 94.2,
    status: 'degraded',
    coordinates: { x: 34, y: 70 },
  },
  {
    id: 'SNT-SYD-08A9',
    codename: 'syd-edge-08',
    region: 'OC-East (Sydney)',
    countryCode: 'AU',
    protocol: 'WebRTC-Mesh',
    latencyMs: 62,
    uptimePct: 99.74,
    bandwidthMbps: 560,
    trustScore: 96.8,
    status: 'online',
    coordinates: { x: 86, y: 76 },
  },
];

export const EPOCH_HISTORY: EpochRecord[] = [
  {
    epoch: 4182,
    timestamp: '2026-12-21 12:40 UTC',
    packetsVerified: 14820,
    bandwidthMB: 842.6,
    rewardSNT: 12.48,
    proofHash: '0x9f4a7c2e...81b3d0',
    status: 'pending',
  },
  {
    epoch: 4181,
    timestamp: '2026-12-21 12:30 UTC',
    packetsVerified: 16210,
    bandwidthMB: 914.2,
    rewardSNT: 14.12,
    proofHash: '0x3b81e04f...42c9a1',
    status: 'finalized',
  },
  {
    epoch: 4180,
    timestamp: '2026-12-21 12:20 UTC',
    packetsVerified: 15490,
    bandwidthMB: 876.1,
    rewardSNT: 13.35,
    proofHash: '0x7d12b99c...19f4e7',
    status: 'finalized',
  },
  {
    epoch: 4179,
    timestamp: '2026-12-21 12:10 UTC',
    packetsVerified: 13980,
    bandwidthMB: 790.4,
    rewardSNT: 11.94,
    proofHash: '0x5c60a18d...73e2b5',
    status: 'finalized',
  },
  {
    epoch: 4178,
    timestamp: '2026-12-21 12:00 UTC',
    packetsVerified: 17105,
    bandwidthMB: 968.8,
    rewardSNT: 15.02,
    proofHash: '0x1e94d55a...60a8c3',
    status: 'finalized',
  },
];

export const DEFAULT_STREAM_TARGETS: StreamTarget[] = [
  {
    id: 'game-primary',
    name: 'Sentinel Arcade — Cloud Gaming Portal',
    category: 'game',
    tagline: 'Ultra-low-latency browser game streaming & WebGPU session host.',
    url: 'https://arcade.example.com',
    badge: '60+ FPS',
    latencyHint: '12 ms WebRTC',
    protocolNote: 'WebRTC DataChannel + Input',
  },
  {
    id: 'game-mirror',
    name: 'Sentinel Arcade — Retro & Indie Hub',
    category: 'game',
    tagline: 'Instant browser-native game streaming library with controller support.',
    url: 'https://arcade-hub.example.com',
    badge: 'Instant Play',
    latencyHint: '19 ms edge',
    protocolNote: 'WASM / Cloud Stream',
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  navTabs: [
    { id: 'communities', label: 'Community', visible: true },
    { id: 'teams', label: 'Teams', visible: true },
    { id: 'hackathon-teams', label: 'Hackathon Teams', visible: true, badge: 'Manage' },
    { id: 'hackathons', label: 'Hackathons & Wars', visible: true, badge: 'Live' },
    { id: 'join-hackathon', label: 'Join Hackathon', visible: true, badge: 'Open' },
    { id: 'opportunities', label: 'Earn & Opportunities', visible: true },
    { id: 'profile', label: 'Profile & Points', visible: true },
    { id: 'about', label: 'About', visible: true },
  ],
  heroHackathon: {
    id: 'networkathon-2026',
    title: 'Networkathon 2026 — Global Edge & Community Sprint',
    subtitle: 'Started by Baylight Community · Grow your community, claim daily points, build in teams, and unlock the Rewards Gateway.',
    organizer: 'Baylight Community',
    dates: 'Dec 20, 2026 – Jan 20, 2027',
    statusBadge: 'LIVE NOW',
    codePrefix: 'NET',
  },
  pointsConfig: {
    dailyCodePoints: 50,
    registeredReferralPoints: 100,
    guestReferralPoints: 5,
    maxCodesPerDay: 1,
    streakEnabled: true,
  },
  labels: {
    claimDailyBtn: 'Claim Daily Points',
    claimCodeBtn: 'Claim Code Points',
    rewardsBtn: 'Rewards',
    welcomeBadge: 'UPCOMING HACKATHONS · JAN 5TH',
    welcomeTitle: 'New Earning Opportunities on Sentinel',
    welcomeSubtitle: 'Join early, build your followers or launch your own crypto idea with full support.',
  },
  rewards: [
    { id: 'REW-01', category: 'AI Pro', title: 'Claude Pro Subscription', requirement: '500+ pts', costPoints: 500, detail: '1-month & 3-month Claude Pro seats for top builders & contributors.' },
    { id: 'REW-02', category: 'Cash', title: 'Cash Prize Pool', requirement: '1,000+ pts', costPoints: 1000, detail: 'Direct cash payouts for top hackathon & Community War winners.' },
    { id: 'REW-03', category: 'Lucky Draw', title: '5 Lucky Winners — ₹5,000 Vouchers', requirement: '100+ pts', costPoints: 100, detail: '5 random active participants win ₹5,000 (5k) gift vouchers.' },
    { id: 'REW-04', category: 'Vouchers', title: 'BigBasket Vouchers', requirement: '300+ pts', costPoints: 300, detail: 'Redeemable BigBasket grocery & essentials vouchers.' },
    { id: 'REW-05', category: 'Merch', title: 'Sentinel Official Goodies', requirement: '200+ pts', costPoints: 200, detail: 'Limited-edition Sentinel hoodies, desk mats, and sticker packs.' },
  ],
};
