export type PortalMode = 'user' | 'admin';

export type NavTab =
  | 'communities'
  | 'teams'
  | 'hackathon-teams'
  | 'opportunities'
  | 'host-opportunity'
  | 'apply-roles'
  | 'chat'
  | 'hackathons'
  | 'join-hackathon'
  | 'movies'
  | 'games'
  | 'about'
  | 'profile'
  | 'overview'
  | 'admin-hackathons'
  | 'governance'
  | 'mesh'
  | 'node'
  | 'ledger'
  | 'settings';

export type HackathonTrackId = 'crypto-build' | 'earn-posts' | 'networkathon-2026';

export type HackathonTeamRole =
  | 'Team Leader'
  | 'Smart Contract / Backend'
  | 'Frontend / UI'
  | 'Media & Promotion'
  | 'Community Promoter'
  | 'Designer'
  | 'Member';

export interface HackathonTeamMember {
  handle: string;
  name: string;
  role: HackathonTeamRole;
  joinedAt: string;
}

export interface HackathonJoinRequest {
  id: string;
  handle: string;
  name: string;
  note: string;
  requestedAt: string;
}

export interface HackathonTeam {
  id: string;
  code: string;
  name: string;
  hackathonId: string;
  hackathonTitle: string;
  leaderHandle: string;
  leaderName: string;
  description: string;
  members: HackathonTeamMember[];
  joinRequests: HackathonJoinRequest[];
  createdAt: string;
}

export interface HackathonApplication {
  id: string;
  trackId: HackathonTrackId;
  trackTitle: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  applicantDid: string;
  ideaTitle: string;
  ideaPitch: string;
  teamStatus: 'looking-for-team' | 'have-team';
  teamNotes: string;
  socialHandle: string;
  submittedAt: string;
  status: 'Submitted';
}

export type NodeStatus = 'active' | 'paused' | 'syncing';

export type CommunityRole =
  | 'Community Leader'
  | 'Admin'
  | 'Moderator'
  | 'Coordinator'
  | 'Contributor'
  | 'Community Promoter'
  | 'Community Media Manager'
  | 'Regional Leader'
  | 'Member';

export interface CommunityAdminPermissions {
  canManageMembers: boolean;
  canAssignRoles: boolean;
  canManageEvents: boolean;
  canModerate: boolean;
  canPost: boolean;
}

export interface CommunityOpportunityApplicant {
  id: string;
  name: string;
  handle: string;
  email: string;
  pitch: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  appliedAt: string;
}

export interface CommunityOpportunityWinner {
  id: string;
  rankLabel: string;
  winnerId: string;
  winnerName: string;
  prize: string;
  giftSent: boolean;
  giftCode?: string;
  giftReceived: boolean;
}

export interface CommunityOpportunity {
  id: string;
  communityId?: string;
  communityName?: string;
  communityOnly: boolean;
  title: string;
  category: string;
  dates: string;
  startDate?: string;
  endDate?: string;
  venue?: string;
  prize: string;
  rewards?: { prize: string; toWhom: string }[];
  description: string;
  creatorHandle: string;
  creatorName: string;
  status: 'OPEN' | 'CLOSED' | 'WINNER_ANNOUNCED';
  winnerText?: string;
  winners?: CommunityOpportunityWinner[];
  announcements: {
    id: string;
    text: string;
    createdAt: string;
    recipientHandle?: string;
    recipientName?: string;
  }[];
  applicants: CommunityOpportunityApplicant[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  serverId: string;
  channel: string;
  authorName: string;
  authorHandle: string;
  text: string;
  createdAtMs: number;
}

export interface ChatServer {
  id: string;
  name: string;
  inviteCode: string;
  ownerHandle: string;
  communityId?: string;
  channels: string[];
  mutedUsers?: Record<string, Record<string, number>>;
  createdAt: string;
}

export interface PlatformRoleApplication {
  id: string;
  roleTitle: string;
  communitySize: string;
  name: string;
  email: string;
  phone: string;
  whatCanProvide: string;
  expectations: string;
  country: string;
  state: string;
  city: string;
  applicantHandle?: string;
  submittedAt: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
}

export interface TeamOpportunityPost {
  id: string;
  authorName: string;
  authorHandle: string;
  content: string;
  createdAtMs: number;
  isAdminPinned?: boolean;
}

export interface GlobalTeam {
  id: string;
  name: string;
  purpose: string;
  status: 'verified' | 'unverified';
  isActiveNow: boolean;
  activeProjectNote?: string;
  leadHandle: string;
  memberHandles: string[];
  opportunities: TeamOpportunityPost[];
}

export interface AdminAnnouncement {
  id: string;
  title: string;
  message: string;
  msg?: string;
  audience?: string;
  target?: string;
  targetType?: 'role' | 'hackathon';
  targetHackathon?: string;
  createdAt: string;
  date?: string;
}

export interface CommunityMember {
  id: string;
  displayName: string;
  handle: string;
  role: CommunityRole;
  joinedAt: string;
  status: 'online' | 'idle' | 'banned';
  keyFingerprint: string;
}

export interface CommunityComment {
  id: string;
  authorName: string;
  authorHandle: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  channelId: string;
  authorName: string;
  authorHandle: string;
  authorRole: CommunityRole;
  content: string;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
  pinned?: boolean;
  comments: CommunityComment[];
}

export interface CommunityChannel {
  id: string;
  name: string;
  topic: string;
  isPrivate?: boolean;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  visibility: 'public' | 'private';
  inviteCode: string;
  accentColor: string;
  logoUrl?: string;
  allowMemberPosts?: boolean;
  adminPermissions?: CommunityAdminPermissions;
  joined: boolean;
  verified?: boolean;
  rank: number;
  communityPoints: number;
  channels: CommunityChannel[];
  members: CommunityMember[];
  posts: CommunityPost[];
}

export interface CommunityWar {
  id: string;
  title: string;
  theme: string;
  communityAId: string;
  communityAName: string;
  communityAScore: number;
  communityBId: string;
  communityBName: string;
  communityBScore: number;
  endsIn: string;
  prizePool: string;
  status: 'live' | 'upcoming' | 'completed';
}

export interface GlobalHackathon {
  id: string;
  title: string;
  subtitle: string;
  isCurrent: boolean;
  status: 'live' | 'upcoming' | 'ended';
  dates: string;
  prizeSummary: string;
}

export interface NetworkathonState {
  myShareCode: string;
  points: number;
  streak?: number;
  isRegisteredUser: boolean;
  lastCodeEnteredDate: string | null;
  redeemedCodes: { code: string; pointsAwarded: number; date: string }[];
  pendingReferralPoints?: number;
  claimedReferralPoints?: number;
}

export interface UserProfile {
  displayName: string;
  email: string;
  handle: string;
  bio: string;
  avatarColor: string;
  identityKey: string;
  walletAddress: string;
  password?: string;
  phone?: string;
  graduationYear?: string;
  collegeOrDegree?: string;
  country?: string;
  state?: string;
  city?: string;
  role?: string;
}

export interface PeerNode {
  id: string;
  codename: string;
  region: string;
  countryCode: string;
  protocol: 'WebRTC-Mesh' | 'QUIC-Relay' | 'WSS-Edge';
  latencyMs: number;
  uptimePct: number;
  bandwidthMbps: number;
  trustScore: number;
  status: 'online' | 'degraded';
  coordinates: { x: number; y: number };
}

export interface EpochRecord {
  epoch: number;
  timestamp: string;
  packetsVerified: number;
  bandwidthMB: number;
  rewardSNT: number;
  proofHash: string;
  status: 'finalized' | 'pending';
}

export interface TelemetryPoint {
  time: string;
  throughputMbps: number;
  latencyMs: number;
  peers: number;
}

export interface StreamTarget {
  id: string;
  name: string;
  category: 'movie' | 'game';
  tagline: string;
  url: string;
  badge: string;
  latencyHint: string;
  protocolNote: string;
}

export interface BackendConfig {
  githubOwner: string;
  githubRepo: string;
  clusterSlotId: string;
  cloudflareEndpoint: string;
  sharedStatusRepo: string;
}

export interface SiteNavTabConfig {
  id: NavTab;
  label: string;
  visible: boolean;
  badge?: string;
}

export interface SiteRewardConfig {
  id: string;
  category: string;
  title: string;
  detail: string;
  requirement: string;
  costPoints: number;
}

export interface SiteAdminAdsConfig {
  enabled: boolean;
  sharePercent: number;
  banner728x90?: string;
  banner320x50?: string;
  banner468x60?: string;
  nativeAdUrl?: string;
}

export interface SiteChatConfig {
  globalChatEnabled: boolean;
  globalChatUnlockDate?: string;
  globalChatLockedMessage?: string;
  officialChannels?: string[];
  clearGlobalBeforeMs?: number;
}

export interface SiteConfig {
  navTabs: SiteNavTabConfig[];
  heroHackathon: {
    id: string;
    title: string;
    subtitle: string;
    organizer: string;
    dates: string;
    statusBadge: string;
    codePrefix: string;
  };
  pointsConfig: {
    dailyCodePoints: number;
    registeredReferralPoints: number;
    guestReferralPoints: number;
    maxCodesPerDay: number;
    streakEnabled: boolean;
  };
  labels: {
    claimDailyBtn: string;
    claimCodeBtn: string;
    rewardsBtn: string;
    welcomeBadge: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
  };
  rewards: SiteRewardConfig[];
  adminAds?: SiteAdminAdsConfig;
  chatConfig?: SiteChatConfig;
}
