import React, { useEffect, useState } from 'react';
import { Ban, Hash, Lock, MessageSquare, Plus, Search, Send, Server, ShieldCheck, Trash2, UserCheck, UserMinus, UserPlus, Users } from 'lucide-react';
import {
  ChatMessage,
  ChatServer,
  Community,
  SiteChatConfig,
  UserProfile,
} from '../../types/sentinel';

interface ChatServersViewProps {
  userProfile: UserProfile;
  communities: Community[];
  isSignedIn: boolean;
  onRequireAuth: () => void;
  apiBase?: string;
  siteChatConfig?: SiteChatConfig;
}

export const ChatServersView: React.FC<ChatServersViewProps> = ({
  userProfile,
  communities,
  isSignedIn,
  onRequireAuth,
  apiBase,
  siteChatConfig,
}) => {
  const joinedCommunity = communities.find((c) => c.joined);
  const myCommunityMember = joinedCommunity?.members.find(
    (m) => m.handle === userProfile.handle || m.id === 'mem-me',
  );
  const canAdminCommunityChat =
    myCommunityMember?.role === 'Community Leader' ||
    myCommunityMember?.role === 'Regional Leader' ||
    myCommunityMember?.role === 'Admin' ||
    myCommunityMember?.role === 'Moderator';
  const canDeleteChannel =
    myCommunityMember?.role === 'Admin' ||
    myCommunityMember?.role === 'Community Leader' ||
    myCommunityMember?.role === 'Regional Leader';

  const [p2pQuery, setP2pQuery] = useState('');
  const [p2pResults, setP2pResults] = useState<{ id: string; name: string; handle: string }[]>([]);
  const [p2pPeers, setP2pPeers] = useState<{ id: string; name: string; handle: string }[]>(() => {
    try {
      const p = JSON.parse(localStorage.getItem('sentinel_p2p_peers_v1') || '[]');
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  });
  const [friends, setFriends] = useState<{ id: string; name: string; handle: string }[]>(() => {
    try {
      const f = JSON.parse(localStorage.getItem('sentinel_chat_friends_v1') || '[]');
      return Array.isArray(f) ? f : [];
    } catch {
      return [];
    }
  });

  const isFriend = (id: string) => friends.some((f) => f.id.toLowerCase() === id.toLowerCase());
  const toggleFriend = (peer: { id: string; name: string; handle: string }) => {
    const next = isFriend(peer.id)
      ? friends.filter((f) => f.id.toLowerCase() !== peer.id.toLowerCase())
      : [peer, ...friends];
    setFriends(next);
    localStorage.setItem('sentinel_chat_friends_v1', JSON.stringify(next));
  };

  const officialChannels =
    siteChatConfig?.officialChannels && siteChatConfig.officialChannels.length > 0
      ? siteChatConfig.officialChannels
      : ['general', 'hackathons', 'ideas', 'help'];

  const officialServer: ChatServer = {
    id: 'srv-sentinel',
    name: 'Sentinel Official (Global)',
    inviteCode: 'SNT-GLOBAL',
    ownerHandle: '@sentinel.snt',
    channels: officialChannels,
    createdAt: '2026-12-01',
  };

  const communityDefaultServer: ChatServer | null = joinedCommunity
    ? {
        id: `comm-${joinedCommunity.id}`,
        name: `${joinedCommunity.name} (Community)`,
        inviteCode: joinedCommunity.inviteCode,
        ownerHandle: userProfile.handle,
        communityId: joinedCommunity.id,
        channels: ['general', 'announcements', 'events'],
        mutedUsers: {},
        createdAt: '2026-12-01',
      }
    : null;

  const [servers, setServers] = useState<ChatServer[]>(() => {
    try {
      const s = JSON.parse(localStorage.getItem('sentinel_chat_servers_v2') || 'null');
      return Array.isArray(s) ? s : [];
    } catch {
      return [];
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const m = JSON.parse(localStorage.getItem('sentinel_chat_msgs_v2') || '[]');
      const now = Date.now();
      const cutoff24h = now - 24 * 60 * 60 * 1000;
      const cutoff30d = now - 30 * 24 * 60 * 60 * 1000;
      return Array.isArray(m)
        ? m.filter((x: ChatMessage) =>
            String(x.serverId).startsWith('comm-') ? x.createdAtMs >= cutoff30d : x.createdAtMs >= cutoff24h,
          )
        : [];
    } catch {
      return [];
    }
  });

  // Visible servers: ONLY user's joined community server + Sentinel Official (Global) + P2P Direct Chats
  const visibleServers: ChatServer[] = [];
  if (communityDefaultServer) {
    const storedComm = servers.find((s) => s.id === communityDefaultServer.id);
    visibleServers.push(storedComm || communityDefaultServer);
  }
  p2pPeers.forEach((peer) => {
    const pair = [userProfile.identityKey || userProfile.handle, peer.id || peer.handle]
      .map((x) => x.trim().toLowerCase())
      .sort()
      .join('__');
    visibleServers.push({
      id: `p2p-${pair}`,
      name: `P2P: ${peer.name} (${peer.id})`,
      inviteCode: peer.id,
      ownerHandle: peer.handle,
      channels: ['direct'],
      createdAt: '',
    });
  });
  visibleServers.push(officialServer);

  const [activeServerId, setActiveServerId] = useState(visibleServers[0]?.id || 'srv-sentinel');
  const activeServer = visibleServers.find((s) => s.id === activeServerId) || visibleServers[0];
  const [activeChannel, setActiveChannel] = useState(activeServer?.channels[0] || 'general');
  const [draft, setDraft] = useState('');
  const [newChannelName, setNewChannelName] = useState('');

  useEffect(() => {
    if (activeServer && !activeServer.channels.includes(activeChannel)) {
      setActiveChannel(activeServer.channels[0] || 'general');
    }
  }, [activeServerId, activeServer, activeChannel]);

  useEffect(() => {
    if (!apiBase) return;
    let cancelled = false;
    const sync = () => {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (cancelled || !d) return;
          if (Array.isArray(d.servers)) {
            setServers(d.servers);
            localStorage.setItem('sentinel_chat_servers_v2', JSON.stringify(d.servers));
          }
          if (Array.isArray(d.messages)) {
            setMessages(d.messages);
            localStorage.setItem('sentinel_chat_msgs_v2', JSON.stringify(d.messages));
          }
        })
        .catch(() => {});
    };
    sync();
    const id = setInterval(sync, 6000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [apiBase]);

  const isGlobalServer = activeServer?.id === 'srv-sentinel';
  const isP2PServer = String(activeServer?.id || '').startsWith('p2p-');
  const globalChatUnlocked = Boolean(siteChatConfig?.globalChatEnabled);
  const unlockDateLabel = siteChatConfig?.globalChatUnlockDate || '2027-01-01';
  const lockedMessage =
    siteChatConfig?.globalChatLockedMessage?.trim() ||
    `Global Chat with All Opens After ${unlockDateLabel} — Stay Connected!`;
  const muteUntil = activeServer?.mutedUsers?.[activeChannel]?.[userProfile.handle] || 0;
  const isMutedInChannel = muteUntil > Date.now();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (isGlobalServer && !globalChatUnlocked) return;
    if (isMutedInChannel) return;
    const text = draft.trim();
    if (!text || !activeServer) return;
    const msg: ChatMessage = {
      id: `MSG-${Date.now().toString(36)}`,
      serverId: activeServer.id,
      channel: activeChannel,
      authorName: userProfile.displayName,
      authorHandle: userProfile.handle,
      text,
      createdAtMs: Date.now(),
    };
    const next = [...messages, msg];
    setMessages(next);
    localStorage.setItem('sentinel_chat_msgs_v2', JSON.stringify(next));
    setDraft('');
    if (apiBase) {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      }).catch(() => {});
    }
  };

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (isGlobalServer || !canAdminCommunityChat || !activeServer) return;
    const ch = newChannelName.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!ch || activeServer.channels.includes(ch)) return;
    const baseList = servers.some((s) => s.id === activeServer.id)
      ? servers
      : [...servers, activeServer];
    const next = baseList.map((s) =>
      s.id === activeServer.id ? { ...s, channels: [...s.channels, ch] } : s,
    );
    setServers(next);
    localStorage.setItem('sentinel_chat_servers_v2', JSON.stringify(next));
    setActiveChannel(ch);
    setNewChannelName('');
    if (apiBase) {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add-channel', serverId: activeServer.id, channel: ch }),
      }).catch(() => {});
    }
  };

  const handleRemoveChannel = (ch: string) => {
    if (isGlobalServer || isP2PServer || !canDeleteChannel || !activeServer || activeServer.channels.length <= 1) return;
    const baseList = servers.some((s) => s.id === activeServer.id)
      ? servers
      : [...servers, activeServer];
    const next = baseList.map((s) =>
      s.id === activeServer.id ? { ...s, channels: s.channels.filter((c) => c !== ch) } : s,
    );
    setServers(next);
    localStorage.setItem('sentinel_chat_servers_v2', JSON.stringify(next));
    if (activeChannel === ch) setActiveChannel(next.find((s) => s.id === activeServer.id)?.channels[0] || 'general');
    if (apiBase) {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove-channel', serverId: activeServer.id, channel: ch }),
      }).catch(() => {});
    }
  };

  const handleMute24h = (targetHandle: string) => {
    if (isGlobalServer || !canAdminCommunityChat || !activeServer) return;
    const untilMs = Date.now() + 24 * 60 * 60 * 1000;
    const baseList = servers.some((s) => s.id === activeServer.id)
      ? servers
      : [...servers, activeServer];
    const next = baseList.map((s) => {
      if (s.id !== activeServer.id) return s;
      const prevMuted = s.mutedUsers || {};
      const chMuted = prevMuted[activeChannel] || {};
      return { ...s, mutedUsers: { ...prevMuted, [activeChannel]: { ...chMuted, [targetHandle]: untilMs } } };
    });
    setServers(next);
    localStorage.setItem('sentinel_chat_servers_v2', JSON.stringify(next));
    if (apiBase) {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mute-member', serverId: activeServer.id, channel: activeChannel, handle: targetHandle, untilMs }),
      }).catch(() => {});
    }
  };

  const handleSearchP2P = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = p2pQuery.trim();
    if (!q) return;
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase.replace(/\/$/, '')}/api/users/find?q=${encodeURIComponent(q)}`, { cache: 'no-store' });
        if (res.ok) {
          const d = await res.json();
          if (Array.isArray(d.users) && d.users.length > 0) {
            setP2pResults(d.users);
            return;
          }
        }
      } catch {}
    }
    // Fallback: allow opening direct P2P room by exact Sentinel ID (SNT-...)
    setP2pResults([{ id: q.toUpperCase(), name: q.toUpperCase(), handle: `@${q.toLowerCase()}.snt` }]);
  };

  const openP2PChat = (peer: { id: string; name: string; handle: string }) => {
    if (!p2pPeers.some((p) => p.id.toLowerCase() === peer.id.toLowerCase())) {
      const next = [peer, ...p2pPeers];
      setP2pPeers(next);
      localStorage.setItem('sentinel_p2p_peers_v1', JSON.stringify(next));
    }
    const pair = [userProfile.identityKey || userProfile.handle, peer.id || peer.handle]
      .map((x) => x.trim().toLowerCase())
      .sort()
      .join('__');
    setActiveServerId(`p2p-${pair}`);
    setActiveChannel('direct');
    setP2pResults([]);
    setP2pQuery('');
  };

  const clearGlobalBefore = siteChatConfig?.clearGlobalBeforeMs || 0;
  const channelMessages = messages.filter((m) => {
    if (m.serverId !== activeServer?.id || m.channel !== activeChannel) return false;
    if (isGlobalServer && clearGlobalBefore && m.createdAtMs < clearGlobalBefore) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            Community Chats, P2P Direct &amp; Sentinel Official
          </h2>
          <p className="text-xs text-slate-600">
            <strong>Decentralized Safest Chat:</strong> Community chats (1-month retention), P2P Direct Chats by Sentinel ID (24h auto-delete), and Sentinel Official.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono text-emerald-800 inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> {isP2PServer ? 'P2P Direct · 24h Auto-Delete' : isGlobalServer ? 'Global · Admin Controlled' : 'Community · 1-Month Auto-Delete'}
        </span>
      </div>

      {!joinedCommunity && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Join a community in the <strong>Community</strong> tab to unlock your Community-Only Chat server!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Servers & Channels Sidebar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">Servers</div>
            {visibleServers.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => setActiveServerId(srv.id)}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                  srv.id === activeServer?.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {srv.id === 'srv-sentinel' && !globalChatUnlocked ? (
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Server className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{srv.name}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="text-[10px] font-mono font-bold uppercase text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> P2P Direct Chat (24h Auto-Delete)
            </div>
            <form onSubmit={handleSearchP2P} className="flex gap-1">
              <input
                type="text"
                value={p2pQuery}
                onChange={(e) => setP2pQuery(e.target.value)}
                placeholder="Find by SNT-ID or Name..."
                className="flex-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono"
              />
              <button type="submit" className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] cursor-pointer" title="Find user">
                <Search className="w-3 h-3" />
              </button>
            </form>
            {p2pResults.length > 0 && (
              <div className="space-y-1">
                {p2pResults.map((u) => (
                  <div key={u.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openP2PChat(u)}
                      className="flex-1 px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-left text-[11px] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-semibold text-emerald-950 truncate">{u.name}</span>
                      <span className="font-mono text-[10px] text-emerald-700 inline-flex items-center gap-1">
                        <UserCheck className="w-3 h-3" /> {u.id}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFriend(u)}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-semibold cursor-pointer ${
                        isFriend(u.id) ? 'bg-slate-200 text-slate-700' : 'bg-emerald-600 text-white'
                      }`}
                      title={isFriend(u.id) ? 'Remove friend' : 'Save to Friends for quick chat'}
                    >
                      {isFriend(u.id) ? <UserMinus className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {friends.length > 0 && (
              <div className="pt-1.5 space-y-1">
                <div className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Friends ({friends.length})
                </div>
                {friends.map((fr) => (
                  <div key={fr.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openP2PChat(fr)}
                      className="flex-1 px-2 py-1 rounded-lg bg-slate-50 hover:bg-emerald-50 text-left text-[11px] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-medium text-slate-800 truncate">{fr.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{fr.id}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFriend(fr)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Remove from Friends"
                    >
                      <UserMinus className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">
              Channels · {activeServer?.name}
            </div>
            {(activeServer?.channels || []).map((ch) => (
              <div key={ch} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveChannel(ch)}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center gap-1.5 cursor-pointer ${
                    ch === activeChannel
                      ? 'bg-emerald-50 text-emerald-800 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Hash className="w-3.5 h-3.5" />
                  <span>{ch}</span>
                </button>
                {!isGlobalServer && !isP2PServer && canDeleteChannel && (activeServer?.channels.length || 0) > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveChannel(ch)}
                    className="p-1 rounded text-rose-500 hover:bg-rose-50 cursor-pointer"
                    title="Remove channel (Admin Only)"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            {!isGlobalServer && !isP2PServer && canAdminCommunityChat && (
              <form onSubmit={handleAddChannel} className="flex gap-1 pt-1">
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="+ channel"
                  className="flex-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
                />
                <button type="submit" className="px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] inline-flex items-center gap-0.5 cursor-pointer">
                  <Plus className="w-3 h-3" /> Add
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Message Feed */}
        <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 flex flex-col h-[60vh] overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-emerald-600" />
              {activeChannel}
            </span>
            <div className="flex items-center gap-2">
              {isP2PServer && activeServer?.inviteCode && (
                <button
                  type="button"
                  onClick={() =>
                    toggleFriend({
                      id: activeServer.inviteCode,
                      name: activeServer.name.replace(/^P2P:\s*/, '').replace(/\s*\([^)]*\)$/, ''),
                      handle: activeServer.ownerHandle,
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    isFriend(activeServer.inviteCode)
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {isFriend(activeServer.inviteCode) ? (
                    <><UserMinus className="w-3 h-3" /> Saved Friend</>
                  ) : (
                    <><UserPlus className="w-3 h-3" /> Add Friend</>
                  )}
                </button>
              )}
              <span className="font-mono text-[11px] text-slate-500">
                {activeServer?.name} · {channelMessages.length} msg(s)
              </span>
            </div>
          </div>

          {isGlobalServer && !globalChatUnlocked ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
              <Lock className="w-8 h-8 text-emerald-600" />
              <div className="text-sm font-bold text-slate-900">
                {lockedMessage}
              </div>
              <p className="text-xs text-slate-600 max-w-md">
                Right now, <strong>Community-Only Chats</strong> are open to all community members. Global chat across the entire Sentinel Official server unlocks after 1st January 2027 (managed by Admin).
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {channelMessages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No messages in #{activeChannel} yet. Say hello!
                  </div>
                ) : (
                  channelMessages.map((m) => (
                    <div key={m.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {m.authorName}{' '}
                          <span className="font-mono font-normal text-[10px] text-emerald-700">
                            {m.authorHandle}
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          {!isGlobalServer && canAdminCommunityChat && m.authorHandle !== userProfile.handle && (
                            <button
                              type="button"
                              onClick={() => handleMute24h(m.authorHandle)}
                              className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              title="Block member from sending in this channel for 24 hours"
                            >
                              <Ban className="w-3 h-3" /> Mute 24h
                            </button>
                          )}
                          <span className="text-[10px] font-mono text-slate-400">
                            {new Date(m.createdAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-700">{m.text}</p>
                    </div>
                  ))
                )}
              </div>

              {isMutedInChannel ? (
                <div className="p-3 border-t border-slate-200 bg-rose-50 text-xs text-rose-700 text-center font-semibold">
                  You are muted from sending messages in #{activeChannel} for 24 hours.
                </div>
              ) : (
                <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-slate-50 flex gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={isSignedIn ? `Message #${activeChannel}...` : 'Sign in to chat...'}
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
