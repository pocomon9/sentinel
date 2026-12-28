import React, { useState } from 'react';
import { Bell, Check, ExternalLink, MessageCircle, ShieldAlert } from 'lucide-react';

export interface SocialPlatform {
  id: 'whatsapp' | 'instagram' | 'twitter' | 'discord' | 'reddit';
  name: string;
  url: string;
  color: string;
  desc: string;
}

const PLATFORMS: SocialPlatform[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    url: 'https://web.whatsapp.com/',
    color: 'bg-emerald-600 text-white',
    desc: 'WhatsApp Web chats & community groups',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    url: 'https://www.instagram.com/',
    color: 'bg-pink-600 text-white',
    desc: 'Instagram DMs, posts & reels',
  },
  {
    id: 'twitter',
    name: 'Twitter (X.com)',
    url: 'https://x.com/',
    color: 'bg-slate-900 text-white',
    desc: 'X / Twitter feed, mentions & DMs',
  },
  {
    id: 'discord',
    name: 'Discord',
    url: 'https://discord.com/app',
    color: 'bg-indigo-600 text-white',
    desc: 'Discord servers, voice & channels',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    url: 'https://www.reddit.com/',
    color: 'bg-orange-600 text-white',
    desc: 'Reddit communities, inbox & posts',
  },
];

interface SocialMediaViewProps {
  socialAlerts: Record<string, number>;
  onMarkChecked: (platformId: string) => void;
  onTriggerAlert: (platformId: string, name: string) => void;
}

export const SocialMediaView: React.FC<SocialMediaViewProps> = ({
  socialAlerts,
  onMarkChecked,
  onTriggerAlert,
}) => {
  const [activeId, setActiveId] = useState<SocialPlatform['id']>('whatsapp');
  const [discordServerId, setDiscordServerId] = useState<string>(() => {
    try { return localStorage.getItem('sentinel_discord_server_id') || ''; } catch { return ''; }
  });
  const active = PLATFORMS.find((p) => p.id === activeId) || PLATFORMS[0];

  const openPopout = (p: SocialPlatform) => {
    window.open(p.url, `sentinel_${p.id}`, 'width=1024,height=740,noopener,noreferrer');
    onMarkChecked(p.id);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Social Media Hub (WhatsApp · Instagram · X · Discord · Reddit)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Switch between all 5 platforms below. Note: these platforms block third-party iframes with{' '}
              <span className="font-mono">X-Frame-Options</span> for login security, so use{' '}
              <strong>Open App Window</strong> if the embedded frame shows a blank/refused screen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openPopout(active)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open {active.name} Window
          </button>
        </div>

        {/* 5 Platform Tabs with Unread Dots */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PLATFORMS.map((p) => {
            const count = socialAlerts[p.id] || 0;
            const isSel = p.id === activeId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                className={`relative p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isSel
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{p.name}</span>
                  {count > 0 && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-mono font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      {count}
                    </span>
                  )}
                </div>
                <div className={`text-[10px] mt-1 truncate ${isSel ? 'text-slate-300' : 'text-slate-500'}`}>
                  {p.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Frame + Alert Controls */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Viewing <strong>{active.name}</strong> ({active.url})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onTriggerAlert(active.id, active.name)}
              className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Bell className="w-3 h-3" /> Add Reminder Dot
            </button>
            {(socialAlerts[active.id] || 0) > 0 && (
              <button
                type="button"
                onClick={() => onMarkChecked(active.id)}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3 h-3" /> Mark Read
              </button>
            )}
            <button
              type="button"
              onClick={() => openPopout(active)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ExternalLink className="w-3 h-3" /> Pop-out Login
            </button>
          </div>
        </div>
        <div className="p-8 text-center space-y-4 bg-gradient-to-b from-slate-50 to-white">
          <div className={`w-14 h-14 mx-auto rounded-2xl ${active.color} flex items-center justify-center shadow-md`}>
            <MessageCircle className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-base font-bold text-slate-900">
              Launch {active.name}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {active.name} blocks in-page <span className="font-mono">iframe</span> embedding using{' '}
              <span className="font-mono">X-Frame-Options / CSP</span> browser security headers. Open it in a dedicated app window below to log in and use your account safely.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openPopout(active)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Open {active.name} App Window
            </button>
            <a
              href={active.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onMarkChecked(active.id)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Open in New Tab
            </a>
          </div>
          {active.id === 'discord' && (
            <div className="max-w-lg mx-auto pt-4 border-t border-slate-200 space-y-3 text-left">
              <div className="text-xs font-bold text-slate-900">
                Embed Your Discord Server Widget Directly Here
              </div>
              <p className="text-[11px] text-slate-600">
                In your Discord Server: <strong>Server Settings → Widget → Enable Server Widget</strong>, then paste your <strong>Server ID</strong> below to show live online members &amp; Join button inside Sentinel:
              </p>
              <input
                type="text"
                value={discordServerId}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^0-9]/g, '');
                  setDiscordServerId(v);
                  try { localStorage.setItem('sentinel_discord_server_id', v); } catch {}
                }}
                placeholder="Paste Discord Server ID (e.g. 123456789012345678)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
              />
              {discordServerId && (
                <iframe
                  title="Discord Server Widget"
                  src={`https://discord.com/widget?id=${discordServerId}&theme=dark`}
                  className="w-full h-80 rounded-xl border border-slate-200"
                  sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
