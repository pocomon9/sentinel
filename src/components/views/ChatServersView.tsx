import React, { useEffect, useState } from 'react';
import { Clock, Hash, MessageSquare, Plus, Send, Server } from 'lucide-react';
import { ChatMessage, ChatServer, UserProfile } from '../../types/sentinel';

const DEFAULT_SERVERS: ChatServer[] = [
  {
    id: 'srv-sentinel',
    name: 'Sentinel Official',
    inviteCode: 'SNT-MAIN',
    ownerHandle: '@sentinel.snt',
    channels: ['general', 'hackathons', 'ideas', 'help'],
    createdAt: '2026-12-01',
  },
];

interface ChatServersViewProps {
  userProfile: UserProfile;
  isSignedIn: boolean;
  onRequireAuth: () => void;
  apiBase?: string;
}

export const ChatServersView: React.FC<ChatServersViewProps> = ({
  userProfile,
  isSignedIn,
  onRequireAuth,
  apiBase,
}) => {
  const [servers, setServers] = useState<ChatServer[]>(() => {
    try {
      const s = JSON.parse(localStorage.getItem('sentinel_chat_servers_v1') || 'null');
      return Array.isArray(s) && s.length ? s : DEFAULT_SERVERS;
    } catch {
      return DEFAULT_SERVERS;
    }
  });
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const m = JSON.parse(localStorage.getItem('sentinel_chat_msgs_v1') || '[]');
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      return Array.isArray(m) ? m.filter((x: ChatMessage) => x.createdAtMs >= cutoff) : [];
    } catch {
      return [];
    }
  });
  const [activeServerId, setActiveServerId] = useState(servers[0]?.id || 'srv-sentinel');
  const activeServer = servers.find((s) => s.id === activeServerId) || servers[0];
  const [activeChannel, setActiveChannel] = useState(activeServer?.channels[0] || 'general');
  const [draft, setDraft] = useState('');
  const [newServerName, setNewServerName] = useState('');
  const [showNewServer, setShowNewServer] = useState(false);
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
          if (Array.isArray(d.servers) && d.servers.length > 0) {
            const merged = [
              ...DEFAULT_SERVERS,
              ...d.servers.filter((s: ChatServer) => s.id !== 'srv-sentinel'),
            ];
            setServers(merged);
            localStorage.setItem('sentinel_chat_servers_v1', JSON.stringify(merged));
          }
          if (Array.isArray(d.messages)) {
            setMessages(d.messages);
            localStorage.setItem('sentinel_chat_msgs_v1', JSON.stringify(d.messages));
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

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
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
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const next = [...messages.filter((m) => m.createdAtMs >= cutoff), msg];
    setMessages(next);
    localStorage.setItem('sentinel_chat_msgs_v1', JSON.stringify(next));
    setDraft('');
    if (apiBase) {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      }).catch(() => {});
    }
  };

  const handleCreateServer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    const name = newServerName.trim();
    if (!name) return;
    const srv: ChatServer = {
      id: `srv-${Date.now().toString(36)}`,
      name,
      inviteCode: `SNT-${name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) || 'CHAT'}`,
      ownerHandle: userProfile.handle,
      channels: ['general', 'announcements'],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = [...servers, srv];
    setServers(next);
    localStorage.setItem('sentinel_chat_servers_v1', JSON.stringify(next));
    setActiveServerId(srv.id);
    setActiveChannel('general');
    setNewServerName('');
    setShowNewServer(false);
    if (apiBase) {
      fetch(`${apiBase.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create-server', server: srv }),
      }).catch(() => {});
    }
  };

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    const ch = newChannelName.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!ch || !activeServer || activeServer.channels.includes(ch)) return;
    const next = servers.map((s) =>
      s.id === activeServer.id ? { ...s, channels: [...s.channels, ch] } : s,
    );
    setServers(next);
    localStorage.setItem('sentinel_chat_servers_v1', JSON.stringify(next));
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

  const channelMessages = messages.filter(
    (m) => m.serverId === activeServer?.id && m.channel === activeChannel,
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            Sentinel Chat &amp; Servers
          </h2>
          <p className="text-xs text-slate-600">
            Chat live with your Sentinel account, create your own servers &amp; channels — no external login needed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-mono text-amber-800 inline-flex items-center gap-1">
            <Clock className="w-3 h-3" /> Chats auto-delete after 24h
          </span>
          <button
            type="button"
            onClick={() => (isSignedIn ? setShowNewServer((v) => !v) : onRequireAuth())}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Create Server
          </button>
        </div>
      </div>

      {showNewServer && (
        <form onSubmit={handleCreateServer} className="rounded-2xl bg-white border border-emerald-200 p-4 flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            value={newServerName}
            onChange={(e) => setNewServerName(e.target.value)}
            required
            placeholder="New Server Name (e.g. Builders Lounge)"
            className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">
            Launch Server
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Servers & Channels Sidebar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">Servers</div>
            {servers.map((srv) => (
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
                  <Server className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{srv.name}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">
              Channels · {activeServer?.name}
            </div>
            {(activeServer?.channels || []).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setActiveChannel(ch)}
                className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center gap-1.5 cursor-pointer ${
                  ch === activeChannel
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Hash className="w-3.5 h-3.5" />
                <span>{ch}</span>
              </button>
            ))}
            <form onSubmit={handleAddChannel} className="flex gap-1 pt-1">
              <input
                type="text"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="+ channel"
                className="flex-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
              />
              <button type="submit" className="px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] cursor-pointer">
                Add
              </button>
            </form>
          </div>
        </div>

        {/* Message Feed */}
        <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 flex flex-col h-[60vh] overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-emerald-600" />
              {activeChannel}
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {activeServer?.name} · {channelMessages.length} msg(s)
            </span>
          </div>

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
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(m.createdAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-700">{m.text}</p>
                </div>
              ))
            )}
          </div>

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
        </div>
      </div>
    </div>
  );
};
