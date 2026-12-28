import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  Compass,
  Copy,
  Hash,
  Heart,
  Lock,
  Megaphone,
  MessageSquare,
  Pin,
  Plus,
  Send,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import {
  AdminAnnouncement,
  Community,
  CommunityOpportunity,
  CommunityRole,
  UserProfile,
} from '../../types/sentinel';
import { OpportunityWinnersPanel } from './OpportunityWinnersPanel';

interface CommunityHubViewProps {
  communities: Community[];
  announcements: AdminAnnouncement[];
  userProfile: UserProfile;
  isSignedIn: boolean;
  onRequireAuth: () => void;
  onUpdateCommunities: (next: Community[]) => void;
  communityOpportunities?: CommunityOpportunity[];
  onUpdateOpportunities?: (next: CommunityOpportunity[]) => void;
  onSendNotification?: (title: string, message: string) => void;
}

type HubMode = 'workspace' | 'discover';
type CommunitySubTab = 'feed' | 'events' | 'members' | 'manage';

const ROLE_COLORS: Record<CommunityRole, string> = {
  'Regional Leader': 'bg-amber-50 text-amber-700 border-amber-200',
  'Community Leader': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Moderator: 'bg-rose-50 text-rose-700 border-rose-200',
  Coordinator: 'bg-teal-50 text-teal-700 border-teal-200',
  Contributor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Community Promoter': 'bg-sky-50 text-sky-700 border-sky-200',
  'Community Media Manager': 'bg-violet-50 text-violet-700 border-violet-200',
  Member: 'bg-slate-100 text-slate-600 border-slate-200',
};

const ACCENT_OPTIONS = [
  'from-emerald-600 to-emerald-700',
  'from-emerald-500 to-teal-700',
  'from-sky-500 to-indigo-600',
  'from-amber-500 to-orange-600',
];

export const CommunityHubView: React.FC<CommunityHubViewProps> = ({
  communities,
  announcements,
  userProfile,
  isSignedIn,
  onRequireAuth,
  onUpdateCommunities,
  communityOpportunities = [],
  onUpdateOpportunities,
  onSendNotification,
}) => {
  const joinedCommunity = useMemo(
    () => communities.find((c) => c.joined),
    [communities],
  );

  const [hubMode, setHubMode] = useState<HubMode>(
    joinedCommunity ? 'workspace' : 'discover',
  );
  const [subTab, setSubTab] = useState<CommunitySubTab>('feed');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [postDraft, setPostDraft] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(
    null,
  );
  const [ruleAlert, setRuleAlert] = useState<string>('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Decentralized Social');
  const [newDescription, setNewDescription] = useState('');
  const [newVisibility, setNewVisibility] = useState<'public' | 'private'>(
    'public',
  );
  const [newAccent, setNewAccent] = useState(ACCENT_OPTIONS[0]);

  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');

  const [inviteInput, setInviteInput] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const activeCommunity = joinedCommunity;

  const activeChannel = useMemo(() => {
    if (!activeCommunity) return undefined;
    return (
      activeCommunity.channels.find((ch) => ch.id === selectedChannelId) ??
      activeCommunity.channels[0]
    );
  }, [activeCommunity, selectedChannelId]);

  const myMemberRecord = useMemo(() => {
    if (!activeCommunity) return undefined;
    return activeCommunity.members.find(
      (m) => m.handle === userProfile.handle || m.id === 'mem-me',
    );
  }, [activeCommunity, userProfile.handle]);

  const myRole = myMemberRecord?.role;
  const isLeader = myRole === 'Community Leader' || myRole === 'Regional Leader';
  const isAdmin = myRole === 'Admin';
  const adminPerms = activeCommunity?.adminPermissions ?? {
    canManageMembers: true,
    canAssignRoles: true,
    canManageEvents: true,
    canModerate: true,
    canPost: true,
  };
  const canAssignRoles = isLeader || (isAdmin && adminPerms.canAssignRoles);
  const canRemoveOrBan = isLeader || myRole === 'Moderator' || (isAdmin && adminPerms.canManageMembers);
  const canManageEvents = isLeader || myRole === 'Coordinator' || (isAdmin && adminPerms.canManageEvents);
  const canManage =
    isLeader ||
    isAdmin ||
    myRole === 'Moderator' ||
    myRole === 'Coordinator' ||
    myRole === 'Community Promoter' ||
    myRole === 'Community Media Manager';

  const [evTitle, setEvTitle] = useState('');
  const [evStartDate, setEvStartDate] = useState('');
  const [evEndDate, setEvEndDate] = useState('');
  const [evVenue, setEvVenue] = useState('');
  const [evRewards, setEvRewards] = useState<{ prize: string; toWhom: string }[]>([
    { prize: '', toWhom: '1st Place' },
  ]);
  const [evAudience, setEvAudience] = useState<'community' | 'global'>('community');
  const [evDesc, setEvDesc] = useState('');
  const [evAnnDrafts, setEvAnnDrafts] = useState<Record<string, string>>({});
  const [evAnnTarget, setEvAnnTarget] = useState<Record<string, string>>({});

  const updateCommunity = (
    communityId: string,
    updater: (c: Community) => Community,
  ) => {
    onUpdateCommunities(
      communities.map((c) => (c.id === communityId ? updater(c) : c)),
    );
  };

  const handleOpenCreateModal = () => {
    if (joinedCommunity) {
      setRuleAlert(
        `1-Community Rule: You are already a member of "${joinedCommunity.name}". Leave your current community in Manage before creating a new one.`,
      );
      return;
    }
    setRuleAlert('');
    setShowCreateModal(true);
  };

  const handleCreateCommunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (joinedCommunity) return;
    const trimmed = newName.trim();
    if (!trimmed) return;

    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `comm-${Date.now()}`;
    const inviteCode = `SNT-${slug.slice(0, 6).toUpperCase() || 'HUB'}-${Math.floor(
      100 + Math.random() * 900,
    )}`;

    const annId = `ch-${Date.now()}-1`;
    const created: Community = {
      id,
      name: trimmed,
      slug: slug || id,
      category: newCategory,
      description:
        newDescription.trim() ||
        'User-created decentralized community space on Sentinel.',
      visibility: newVisibility,
      inviteCode,
      accentColor: newAccent,
      joined: true,
      rank: communities.length + 1,
      communityPoints: 100,
      channels: [
        {
          id: annId,
          name: 'announcements',
          topic: 'Community announcements & rules',
        },
        {
          id: `ch-${Date.now()}-2`,
          name: 'general',
          topic: 'General chat and member threads',
        },
      ],
      members: [
        {
          id: 'mem-me',
          displayName: userProfile.displayName,
          handle: userProfile.handle,
          role: 'Community Leader',
          joinedAt: new Date().toISOString().slice(0, 10),
          status: 'online',
          keyFingerprint: userProfile.identityKey,
        },
      ],
      posts: [
        {
          id: `post-${Date.now()}`,
          channelId: annId,
          authorName: userProfile.displayName,
          authorHandle: userProfile.handle,
          authorRole: 'Community Leader',
          content: `Welcome to ${trimmed}! Share the invite code ${inviteCode} to bring members in.`,
          createdAt: 'Just now',
          likes: 1,
          pinned: true,
          comments: [],
        },
      ],
    };

    onUpdateCommunities([created, ...communities]);
    setSelectedChannelId(annId);
    setHubMode('workspace');
    setSubTab('feed');
    setShowCreateModal(false);
    setNewName('');
    setNewDescription('');
  };

  const handleJoinCommunity = (communityId: string) => {
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (joinedCommunity && joinedCommunity.id !== communityId) {
      setRuleAlert(
        `1-Community Rule: You are already in "${joinedCommunity.name}". Leave it first to join another community.`,
      );
      return;
    }
    setRuleAlert('');
    updateCommunity(communityId, (c) => {
      const alreadyMember = c.members.some(
        (m) => m.handle === userProfile.handle || m.id === 'mem-me',
      );
      return {
        ...c,
        joined: true,
        members: alreadyMember
          ? c.members
          : [
              ...c.members,
              {
                id: 'mem-me',
                displayName: userProfile.displayName,
                handle: userProfile.handle,
                role: 'Member',
                joinedAt: new Date().toISOString().slice(0, 10),
                status: 'online',
                keyFingerprint: userProfile.identityKey,
              },
            ],
      };
    });
    setHubMode('workspace');
    setSubTab('feed');
  };

  const handleLeaveCurrentCommunity = () => {
    if (!activeCommunity) return;
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      joined: false,
      members: c.members.filter((m) => m.id !== 'mem-me'),
    }));
    setRuleAlert('');
    setHubMode('discover');
  };

  const handleJoinByInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (joinedCommunity) {
      setInviteFeedback(
        `1-Community Rule: Leave "${joinedCommunity.name}" first before joining via invite.`,
      );
      return;
    }
    const code = inviteInput.trim().toUpperCase();
    if (!code) return;
    const match = communities.find(
      (c) => c.inviteCode.toUpperCase() === code,
    );
    if (!match) {
      setInviteFeedback('No community found for that invite code.');
      return;
    }
    handleJoinCommunity(match.id);
    setInviteInput('');
    setInviteFeedback('');
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity) return;
    const clean = newChannelName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');
    if (!clean) return;
    const chId = `ch-${Date.now()}`;
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      channels: [
        ...c.channels,
        { id: chId, name: clean, topic: `Discussion in #${clean}` },
      ],
    }));
    setSelectedChannelId(chId);
    setNewChannelName('');
    setShowNewChannel(false);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity || !activeChannel || !postDraft.trim()) return;
    const newPost = {
      id: `post-${Date.now()}`,
      channelId: activeChannel.id,
      authorName: userProfile.displayName,
      authorHandle: userProfile.handle,
      authorRole: myMemberRecord?.role ?? 'Member',
      content: postDraft.trim(),
      createdAt: 'Just now',
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      posts: [newPost, ...c.posts],
    }));
    setPostDraft('');
  };

  const handleToggleLike = (postId: string) => {
    if (!activeCommunity) return;
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      posts: c.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p,
      ),
    }));
  };

  const handleAddComment = (postId: string) => {
    if (!activeCommunity) return;
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      posts: c.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  authorName: userProfile.displayName,
                  authorHandle: userProfile.handle,
                  content: text,
                  createdAt: 'Just now',
                },
              ],
            }
          : p,
      ),
    }));
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleRoleChange = (memberId: string, role: CommunityRole) => {
    if (!activeCommunity) return;
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      members: c.members.map((m) =>
        m.id === memberId ? { ...m, role } : m,
      ),
    }));
  };

  const handleToggleBan = (memberId: string) => {
    if (!activeCommunity) return;
    updateCommunity(activeCommunity.id, (c) => ({
      ...c,
      members: c.members.map((m) =>
        m.id === memberId
          ? { ...m, status: m.status === 'banned' ? 'online' : 'banned' }
          : m,
      ),
    }));
  };

  const handleCopyInvite = async () => {
    if (!activeCommunity) return;
    try {
      await navigator.clipboard.writeText(activeCommunity.inviteCode);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const channelPosts = useMemo(() => {
    if (!activeCommunity || !activeChannel) return [];
    return activeCommunity.posts
      .filter((p) => p.channelId === activeChannel.id)
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [activeCommunity, activeChannel]);

  const latestAnnouncement = announcements[0];

  return (
    <div className="space-y-5">
      {/* Rich Admin Announcement Card */}
      {latestAnnouncement && (
        <div className="rounded-2xl bg-gradient-to-r from-white via-emerald-50/70 to-slate-50 border border-emerald-600/35 p-4 flex items-start gap-3 shadow-sm">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-700 flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-900">
                {latestAnnouncement.title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-600/15 border border-emerald-600/30 text-[10px] font-mono text-emerald-700">
                {latestAnnouncement.audience}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {latestAnnouncement.message}
            </p>
          </div>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHubMode('workspace')}
            disabled={!joinedCommunity}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
              hubMode === 'workspace'
                ? 'bg-emerald-600/15 text-emerald-700 border border-emerald-600/40'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>My Community</span>
          </button>
          <button
            type="button"
            onClick={() => setHubMode('discover')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              hubMode === 'discover'
                ? 'bg-emerald-600/15 text-emerald-700 border border-emerald-600/40'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Discover &amp; Join</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create Community</span>
        </button>
      </div>

      {ruleAlert && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex items-center justify-between gap-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{ruleAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setRuleAlert('')}
            className="p-1 text-amber-700 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Discover & Join — Invite Code ONLY */}
      {hubMode === 'discover' ? (
        <form
          onSubmit={handleJoinByInvite}
          className="rounded-2xl bg-white border border-slate-200 p-6 max-w-2xl space-y-4 shadow-sm"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Enter Code to Find &amp; Join Community
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Communities are invite-only to discover. Enter a valid community
              invite code below to join.
            </p>
            {inviteFeedback && (
              <p className="text-xs text-rose-600 mt-2 font-medium">
                {inviteFeedback}
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value)}
              placeholder="Enter community invite code (e.g. SNT-CINEMA-88)"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Find &amp; Join
            </button>
          </div>
        </form>
      ) : activeCommunity ? (
        <div className="space-y-4">
          {/* Community Cover Banner & Header */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
            <div className="h-28 bg-gradient-to-r from-emerald-50 via-emerald-100/60 to-slate-50 relative overflow-hidden flex items-center justify-end px-6">
              <img
                src="./images/hero-community.svg"
                alt="Community Banner"
                className="h-24 w-48 rounded-xl object-cover opacity-80 border border-slate-200 hidden sm:block animate-float-slow"
              />
            </div>

            <div className="p-5 -mt-6 relative flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="flex items-end gap-3.5">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${activeCommunity.accentColor} border-4 border-white flex items-center justify-center text-base font-bold text-white shrink-0 shadow-md overflow-hidden`}
                >
                  {activeCommunity.logoUrl ? (
                    <img
                      src={activeCommunity.logoUrl}
                      alt={activeCommunity.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    activeCommunity.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="pt-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{activeCommunity.name}</span>
                      {activeCommunity.verified && (
                        <BadgeCheck
                          className="w-4 h-4 text-blue-600 shrink-0"
                          aria-label="Verified Community"
                        />
                      )}
                    </h2>
                    {activeCommunity.visibility === 'private' && (
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                    )}
                    {myMemberRecord && (
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-mono ${ROLE_COLORS[myMemberRecord.role]}`}
                      >
                        {myMemberRecord.role}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600/15 border border-emerald-600/30 text-[10px] font-mono text-emerald-700">
                      Rank #{activeCommunity.rank}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {activeCommunity.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Avatar Stack (no member counts) */}
                <div className="hidden sm:flex -space-x-2 mr-1">
                  {activeCommunity.members.slice(0, 4).map((m) => (
                    <div
                      key={m.id}
                      title={m.displayName}
                      className="w-7 h-7 rounded-full bg-slate-100 border-2 border-[#121E19] flex items-center justify-center text-[10px] font-bold text-emerald-700"
                    >
                      {m.displayName.slice(0, 1)}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-mono text-emerald-700 flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied {activeCommunity.inviteCode}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Invite: {activeCommunity.inviteCode}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-0.5">
                  {(
                    [
                      { id: 'feed', label: 'Channels', icon: Hash },
                      { id: 'events', label: 'Events', icon: Megaphone },
                      { id: 'members', label: 'Roles', icon: Shield },
                      { id: 'manage', label: 'Manage', icon: Settings },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = subTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSubTab(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-emerald-600 text-white font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Channels & Feed */}
          {subTab === 'feed' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 h-fit">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Channels
                  </span>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => setShowNewChannel((v) => !v)}
                      className="p-1 rounded text-slate-600 hover:text-emerald-700 hover:bg-slate-100 cursor-pointer"
                      title="Create channel"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {showNewChannel && (
                  <form onSubmit={handleCreateChannel} className="flex gap-1.5">
                    <input
                      type="text"
                      value={newChannelName}
                      onChange={(e) => setNewChannelName(e.target.value)}
                      placeholder="channel-name"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                )}

                <div className="space-y-1">
                  {activeCommunity.channels.map((ch, idx) => {
                    const isActive = activeChannel?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setSelectedChannelId(ch.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-emerald-600/15 text-emerald-700 border border-emerald-600/35'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Hash className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{ch.name}</span>
                        </span>
                        {!isActive && idx === 0 && (
                          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-3 space-y-4">
                {activeChannel && (
                  <div className="rounded-2xl bg-white border border-slate-200 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Hash className="w-4 h-4 text-emerald-600" />
                      <span>{activeChannel.name}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {activeChannel.topic}
                    </p>

                    <form
                      onSubmit={handlePublishPost}
                      className="mt-4 flex flex-col sm:flex-row gap-2.5"
                    >
                      <input
                        type="text"
                        value={postDraft}
                        onChange={(e) => setPostDraft(e.target.value)}
                        placeholder={`Message #${activeChannel.name} as ${userProfile.displayName}...`}
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-600"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post</span>
                      </button>
                    </form>
                  </div>
                )}

                {channelPosts.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-xs text-slate-500">
                    No posts in #{activeChannel?.name} yet. Start the
                    conversation above!
                  </div>
                ) : (
                  channelPosts.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-2xl bg-white border border-slate-200 hover:border-[#2C4A3E] p-4 space-y-3 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[11px] font-bold text-emerald-700">
                            {post.authorName.slice(0, 1)}
                          </div>
                          <span className="text-xs font-semibold text-slate-900">
                            {post.authorName}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            {post.authorHandle}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full border text-[10px] font-mono ${ROLE_COLORS[post.authorRole]}`}
                          >
                            {post.authorRole}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          {post.pinned && (
                            <span className="flex items-center gap-1 text-amber-700 font-mono">
                              <Pin className="w-3 h-3" />
                              Pinned
                            </span>
                          )}
                          <span>{post.createdAt}</span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {post.content}
                      </p>

                      <div className="flex items-center gap-4 pt-1">
                        <button
                          type="button"
                          onClick={() => handleToggleLike(post.id)}
                          className={`flex items-center gap-1.5 text-xs cursor-pointer ${
                            post.likedByMe
                              ? 'text-rose-600'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              post.likedByMe ? 'fill-current' : ''
                            }`}
                          />
                          <span>{post.likes}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenCommentsPostId(
                              openCommentsPostId === post.id ? null : post.id,
                            )
                          }
                          className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{post.comments.length} Replies</span>
                        </button>
                      </div>

                      {openCommentsPostId === post.id && (
                        <div className="pt-3 border-t border-slate-200 space-y-2.5">
                          {post.comments.map((c) => (
                            <div
                              key={c.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="font-semibold text-slate-900">
                                  {c.authorName}{' '}
                                  <span className="font-mono text-slate-500">
                                    {c.authorHandle}
                                  </span>
                                </span>
                                <span>{c.createdAt}</span>
                              </div>
                              <p className="text-slate-600 mt-1">{c.content}</p>
                            </div>
                          ))}

                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={commentDrafts[post.id] ?? ''}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({
                                  ...prev,
                                  [post.id]: e.target.value,
                                }))
                              }
                              placeholder="Write a reply..."
                              className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddComment(post.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white cursor-pointer"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Roles & Permissions (NO member counts) */}
          {subTab === 'members' && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Roles &amp; Permissions
                </h3>
                <p className="text-xs text-slate-600">
                  Assign Admin/Moderator roles or moderate community access.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-3 font-medium">Member</th>
                      <th className="pb-3 font-medium">Identity Key</th>
                      <th className="pb-3 font-medium">Joined</th>
                      <th className="pb-3 font-medium">Role</th>
                      <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E332B]/70">
                    {activeCommunity.members.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-100/50">
                        <td className="py-3">
                          <div className="font-medium text-slate-900">
                            {m.displayName}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {m.handle}
                          </div>
                        </td>
                        <td className="py-3 font-mono text-slate-600">
                          {m.keyFingerprint}
                        </td>
                        <td className="py-3 font-mono text-slate-500">
                          {m.joinedAt}
                        </td>
                        <td className="py-3">
                          {canAssignRoles && m.role !== 'Regional Leader' && (isLeader || (m.role !== 'Community Leader' && m.role !== 'Admin')) ? (
                            <select
                              value={m.role}
                              onChange={(e) =>
                                handleRoleChange(
                                  m.id,
                                  e.target.value as CommunityRole,
                                )
                              }
                              className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                            >
                              {isLeader && <option value="Community Leader">Community Leader</option>}
                              {isLeader && <option value="Admin">Admin</option>}
                              <option value="Moderator">Moderator</option>
                              <option value="Coordinator">Coordinator</option>
                              <option value="Contributor">Contributor</option>
                              <option value="Community Promoter">Community Promoter</option>
                              <option value="Community Media Manager">Community Media Manager</option>
                              <option value="Member">Member</option>
                            </select>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[11px] font-mono ${ROLE_COLORS[m.role]}`}
                            >
                              {m.role}
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          {canRemoveOrBan && m.role !== 'Regional Leader' && m.role !== 'Community Leader' ? (
                            <button
                              type="button"
                              onClick={() => handleToggleBan(m.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer ${
                                m.status === 'banned'
                                  ? 'bg-emerald-600/20 text-emerald-700'
                                  : 'bg-rose-500/15 text-rose-700 hover:bg-rose-500/25'
                              }`}
                            >
                              {m.status === 'banned' ? 'Unban' : 'Ban / Remove'}
                            </button>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-500">
                              {m.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Community Events & Opportunities (Community-Only) */}
          {subTab === 'events' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <strong>Community-Only Opportunities &amp; Ad Rights:</strong> Community Hub is ad-free. All community events, sponsorships, and ad rights belong <strong>100% to the Community Owners</strong>, and community-only opportunities are visible exclusively to members of <strong>{activeCommunity.name}</strong>.
              </div>

              {canManageEvents && onUpdateOpportunities && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!isSignedIn) { onRequireAuth(); return; }
                    if (!evTitle.trim() || !evDesc.trim()) return;
                    const cleanRewards = evRewards
                      .map((r) => ({ prize: r.prize.trim(), toWhom: r.toWhom.trim() || 'Winner' }))
                      .filter((r) => r.prize);
                    const prizeSummary =
                      cleanRewards.map((r) => `${r.prize} (${r.toWhom})`).join(' · ') || 'Community Rewards';
                    const isCommunityOnly = evAudience === 'community';
                    const dateLabel =
                      evStartDate && evEndDate
                        ? `${evStartDate} → ${evEndDate}`
                        : evEndDate
                          ? `Until ${evEndDate}`
                          : evStartDate || 'Open Now';
                    const created: CommunityOpportunity = {
                      id: `COMM-EV-${Date.now().toString(36).toUpperCase()}`,
                      communityId: activeCommunity.id,
                      communityName: activeCommunity.name,
                      communityOnly: isCommunityOnly,
                      title: evTitle.trim(),
                      category: isCommunityOnly ? 'Community Hackathon' : 'Global Hackathon',
                      dates: dateLabel,
                      startDate: evStartDate || undefined,
                      endDate: evEndDate || undefined,
                      venue: evVenue.trim() || 'Online / Sentinel Network',
                      prize: prizeSummary,
                      rewards: cleanRewards,
                      description: evDesc.trim(),
                      creatorHandle: userProfile.handle,
                      creatorName: userProfile.displayName,
                      status: 'OPEN',
                      announcements: [],
                      applicants: [],
                      createdAt: new Date().toISOString(),
                    };
                    onUpdateOpportunities([created, ...communityOpportunities]);
                    if (onSendNotification) {
                      onSendNotification(
                        isCommunityOnly ? `${activeCommunity.name} Event` : `Global Event: ${created.title}`,
                        `${created.title} is now open! Venue: ${created.venue}`,
                      );
                    }
                    setEvTitle('');
                    setEvStartDate('');
                    setEvEndDate('');
                    setEvVenue('');
                    setEvRewards([{ prize: '', toWhom: '1st Place' }]);
                    setEvDesc('');
                  }}
                  className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">Publish Community / Global Hackathon &amp; Event</div>
                    <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setEvAudience('community')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${evAudience === 'community' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
                      >
                        Community-Only ({activeCommunity.name})
                      </button>
                      <button
                        type="button"
                        onClick={() => setEvAudience('global')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${evAudience === 'global' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                      >
                        Global (All Members)
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    <input type="text" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} required placeholder="Event / Hackathon Title *" className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200" />
                    <input type="text" value={evVenue} onChange={(e) => setEvVenue(e.target.value)} placeholder="Venue (Online / Meet / City)" className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200" />
                    <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-500 shrink-0">Start:</span>
                      <input type="date" value={evStartDate} onChange={(e) => setEvStartDate(e.target.value)} className="w-full bg-transparent text-xs" />
                    </label>
                    <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200" title="Applications auto-close after this date">
                      <span className="text-[10px] text-slate-500 shrink-0">Close *:</span>
                      <input type="date" value={evEndDate} onChange={(e) => setEvEndDate(e.target.value)} required className="w-full bg-transparent text-xs" />
                    </label>
                  </div>
                  <div className="space-y-1.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">Rewards &amp; To Whom (Multiple Allowed)</span>
                      <button
                        type="button"
                        onClick={() => setEvRewards((prev) => [...prev, { prize: '', toWhom: '' }])}
                        className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold cursor-pointer"
                      >
                        + Add Reward
                      </button>
                    </div>
                    {evRewards.map((rw, rIdx) => (
                      <div key={rIdx} className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 items-center">
                        <input
                          type="text"
                          value={rw.prize}
                          onChange={(e) => setEvRewards((prev) => prev.map((x, i) => (i === rIdx ? { ...x, prize: e.target.value } : x)))}
                          placeholder="Reward (e.g. ₹2,000 / Claude Pro)"
                          className="sm:col-span-2 px-2.5 py-1 rounded bg-white border border-slate-200"
                        />
                        <input
                          type="text"
                          value={rw.toWhom}
                          onChange={(e) => setEvRewards((prev) => prev.map((x, i) => (i === rIdx ? { ...x, toWhom: e.target.value } : x)))}
                          placeholder="To whom (e.g. 1st Place, All Members)"
                          className="sm:col-span-2 px-2.5 py-1 rounded bg-white border border-slate-200"
                        />
                        {evRewards.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setEvRewards((prev) => prev.filter((_, i) => i !== rIdx))}
                            className="px-2 py-1 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <textarea rows={2} value={evDesc} onChange={(e) => setEvDesc(e.target.value)} required placeholder="Event rules & description *" className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200" />
                  <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">
                    {evAudience === 'community' ? `Publish to ${activeCommunity.name}` : 'Publish Globally (All Members)'}
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {communityOpportunities.filter((o) => o.communityId === activeCommunity.id).length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
                    No community-only hackathons or events published in {activeCommunity.name} yet.
                  </div>
                ) : (
                  communityOpportunities
                    .filter((o) => o.communityId === activeCommunity.id)
                    .map((ev) => {
                      const already = ev.applicants.some((a) => a.handle === userProfile.handle);
                      const isExpired = Boolean(ev.endDate && new Date(`${ev.endDate}T23:59:59`).getTime() < Date.now());
                      const effectiveStatus = isExpired && ev.status === 'OPEN' ? 'CLOSED' : ev.status;
                      return (
                        <div key={ev.id} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-sm text-slate-900">{ev.title}</div>
                              <div className="text-[11px] text-slate-500">
                                {ev.dates} {ev.venue ? `• Venue: ${ev.venue}` : ''} • Prize: <strong>{ev.prize}</strong> • By {ev.creatorName}
                              </div>
                              <p className="text-slate-600 mt-1">{ev.description}</p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[10px]">{effectiveStatus}</span>
                          </div>
                          {ev.announcements.filter((an) => !an.recipientHandle || canManageEvents || an.recipientHandle === userProfile.handle).length > 0 && (
                            <div className="space-y-1">
                              {ev.announcements
                                .filter((an) => !an.recipientHandle || canManageEvents || an.recipientHandle === userProfile.handle)
                                .slice(0, 5)
                                .map((an) => (
                                  <div key={an.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-2">
                                      <Megaphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                      <span>{an.text}</span>
                                    </span>
                                    {an.recipientName && (
                                      <span className="px-1.5 py-0.5 rounded bg-violet-100 text-violet-800 text-[10px] font-mono shrink-0">
                                        To: {an.recipientName}
                                      </span>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )}
                          {onUpdateOpportunities && (
                            <OpportunityWinnersPanel
                              opp={ev}
                              userProfile={userProfile}
                              canManage={canManageEvents}
                              onUpdateOpp={(updater) =>
                                onUpdateOpportunities(
                                  communityOpportunities.map((x) => (x.id === ev.id ? updater(x) : x)),
                                )
                              }
                              onNotify={onSendNotification}
                            />
                          )}
                          {!already && effectiveStatus === 'OPEN' && onUpdateOpportunities && (
                            <button
                              type="button"
                              onClick={() => {
                                if (!isSignedIn) { onRequireAuth(); return; }
                                onUpdateOpportunities(
                                  communityOpportunities.map((x) =>
                                    x.id === ev.id
                                      ? {
                                          ...x,
                                          applicants: [
                                            ...x.applicants,
                                            { id: `APP-${Date.now()}`, name: userProfile.displayName, handle: userProfile.handle, email: userProfile.email, pitch: 'Community Member Entry', status: 'PENDING', appliedAt: new Date().toLocaleDateString() },
                                          ],
                                        }
                                      : x,
                                  ),
                                );
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                            >
                              Join Community Event
                            </button>
                          )}
                          {!already && effectiveStatus !== 'OPEN' && (
                            <div className="text-[11px] font-semibold text-rose-600">
                              Applications closed{ev.endDate ? ` on ${ev.endDate}` : ''}.
                            </div>
                          )}
                          {already && <div className="text-emerald-700 font-semibold">✓ Registered for this community event</div>}
                          {canManageEvents && onUpdateOpportunities && (
                            <div className="pt-2 border-t border-slate-100 space-y-2">
                              <div className="font-semibold text-slate-800">Manage Applicants ({ev.applicants.length})</div>
                              {ev.applicants.map((ap) => (
                                <div key={ap.id} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg">
                                  <span><strong>{ap.name}</strong> ({ap.handle}) — {ap.status}</span>
                                  <div className="flex gap-1">
                                    <button type="button" onClick={() => onUpdateOpportunities(communityOpportunities.map((x) => x.id === ev.id ? { ...x, applicants: x.applicants.map((a) => a.id === ap.id ? { ...a, status: 'APPROVED' } : a) } : x))} className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] cursor-pointer">Approve</button>
                                    <button type="button" onClick={() => onUpdateOpportunities(communityOpportunities.map((x) => x.id === ev.id ? { ...x, applicants: x.applicants.map((a) => a.id === ap.id ? { ...a, status: 'REJECTED' } : a) } : x))} className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] cursor-pointer">Reject</button>
                                  </div>
                                </div>
                              ))}
                              <div className="flex flex-wrap gap-1.5">
                                <select
                                  value={evAnnTarget[ev.id] || 'all'}
                                  onChange={(e) => setEvAnnTarget((p) => ({ ...p, [ev.id]: e.target.value }))}
                                  className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                                >
                                  <option value="all">All Participants</option>
                                  {ev.applicants.map((ap) => (
                                    <option key={ap.id} value={ap.handle}>
                                      Only: {ap.name} ({ap.handle})
                                    </option>
                                  ))}
                                </select>
                                <input type="text" value={evAnnDrafts[ev.id] || ''} onChange={(e) => setEvAnnDrafts((p) => ({ ...p, [ev.id]: e.target.value }))} placeholder="Send announcement (notifies target participant)..." className="flex-1 min-w-[160px] px-2 py-1 rounded border border-slate-200" />
                                <button type="button" onClick={() => {
                                  const msg = (evAnnDrafts[ev.id] || '').trim();
                                  if (!msg) return;
                                  const targetHandle = evAnnTarget[ev.id] && evAnnTarget[ev.id] !== 'all' ? evAnnTarget[ev.id] : undefined;
                                  const targetUser = targetHandle ? ev.applicants.find((a) => a.handle === targetHandle) : undefined;
                                  onUpdateOpportunities(communityOpportunities.map((x) => x.id === ev.id ? { ...x, announcements: [{ id: `A-${Date.now()}`, text: msg, createdAt: new Date().toLocaleString(), recipientHandle: targetHandle, recipientName: targetUser?.name }, ...x.announcements] } : x));
                                  if (onSendNotification && (!targetHandle || targetHandle === userProfile.handle)) {
                                    onSendNotification(`${activeCommunity.name}: ${ev.title}`, msg);
                                  }
                                  setEvAnnDrafts((p) => ({ ...p, [ev.id]: '' }));
                                }} className="px-2.5 py-1 rounded bg-slate-900 text-white cursor-pointer">Announce</button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          )}

          {/* Manage */}
          {subTab === 'manage' && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 max-w-2xl space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <strong>Community Ownership &amp; Ad Rights:</strong> Community Hub has zero platform ads. All community branding, events, and ad rights are reserved by the Community Owners.
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Community Settings
              </h3>

              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Community Logo URL (or Upload Image — Leader Only)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={activeCommunity.logoUrl || ''}
                    disabled={!isLeader}
                    placeholder="https://... or upload an image"
                    onChange={(e) =>
                      updateCommunity(activeCommunity.id, (c) => ({
                        ...c,
                        logoUrl: e.target.value,
                      }))
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 disabled:opacity-60"
                  />
                  {isLeader && (
                    <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer">
                      Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              updateCommunity(activeCommunity.id, (c) => ({
                                ...c,
                                logoUrl: reader.result as string,
                              }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              {isLeader && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="font-semibold text-slate-900">Admin Permissions (Controlled by Community Leader)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        ['canManageMembers', 'Admins can manage/remove members'],
                        ['canAssignRoles', 'Admins can assign permitted roles'],
                        ['canManageEvents', 'Admins can manage events/hackathons'],
                        ['canModerate', 'Admins can moderate discussions'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <label key={k} className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={adminPerms[k]}
                          onChange={(e) =>
                            updateCommunity(activeCommunity.id, (c) => ({
                              ...c,
                              adminPermissions: { ...adminPerms, [k]: e.target.checked },
                            }))
                          }
                        />
                        <span>{lbl}</span>
                      </label>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={activeCommunity.allowMemberPosts !== false}
                      onChange={(e) =>
                        updateCommunity(activeCommunity.id, (c) => ({
                          ...c,
                          allowMemberPosts: e.target.checked,
                        }))
                      }
                    />
                    <span>Allow regular Members to publish posts</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Community Name
                </label>
                <input
                  type="text"
                  value={activeCommunity.name}
                  disabled={!canManage}
                  onChange={(e) =>
                    updateCommunity(activeCommunity.id, (c) => ({
                      ...c,
                      name: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 disabled:opacity-60 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={activeCommunity.description}
                  disabled={!canManage}
                  onChange={(e) =>
                    updateCommunity(activeCommunity.id, (c) => ({
                      ...c,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 disabled:opacity-60 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">
                  Leaving frees your community slot so you can join another.
                </span>
                <button
                  type="button"
                  onClick={handleLeaveCurrentCommunity}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 text-xs font-medium cursor-pointer"
                >
                  Leave Community
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3 shadow-sm">
          <div className="text-base font-bold text-slate-900">
            Join a Community to Discover Community Events &amp; Hackathons
          </div>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            You are not in any community yet. Enter a community invite code
            (e.g. <span className="font-mono text-emerald-700">SNT-COMMONS-2026</span> or{' '}
            <span className="font-mono text-emerald-700">SNT-CINEMA-88</span>) to join, or create your own community.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setHubMode('discover')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Enter Invite Code
            </button>
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Create Community
            </button>
          </div>
        </div>
      )}

      {/* Create Community Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-2xl animate-pop-in">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Create a Sentinel Community
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCommunity} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Community Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Builders Guild"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option>Decentralized Social</option>
                    <option>Movies &amp; Watch Parties</option>
                    <option>Gaming &amp; Tournaments</option>
                    <option>Tech &amp; Developers</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Visibility
                  </label>
                  <select
                    value={newVisibility}
                    onChange={(e) =>
                      setNewVisibility(e.target.value as 'public' | 'private')
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private (Invite Only)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What is this community about?"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Badge Accent
                </label>
                <div className="flex items-center gap-2">
                  {ACCENT_OPTIONS.map((grad) => (
                    <button
                      key={grad}
                      type="button"
                      onClick={() => setNewAccent(grad)}
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${grad} cursor-pointer ${
                        newAccent === grad
                          ? 'ring-2 ring-[#A3E6C1] ring-offset-2 ring-offset-[#121E19]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Create Community
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
