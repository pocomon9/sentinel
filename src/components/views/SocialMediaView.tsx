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
        <iframe
          key={active.id}
          src={active.url}
          title={active.name}
          className="w-full h-[65vh] bg-slate-100 border-0"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
        />
      </div>
    </div>
  );
};
