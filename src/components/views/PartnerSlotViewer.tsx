import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SiteAdminAdsConfig } from '../../types/sentinel';

interface SubdomainAdConfig {
  subdomain: string;
  parentSubdomain?: string;
  adNetwork?: string;
  adScriptUrl?: string;
  bannerAdUrl?: string;
  banner728x90?: string;
  banner468x60?: string;
  banner320x50?: string;
  banner300x250?: string;
  banner160x600?: string;
  banner160x300?: string;
  smartlinkUrl?: string;
  nativeAdUrl?: string;
  socialBarAdUrl?: string;
  popunderAdUrl?: string;
  verificationMeta?: string;
  status?: string;
}

interface WeightedAdConfig {
  subdomain: string;
  adNetwork: string;
  adScriptUrl: string;
  socialBarAdUrl?: string;
  weight: number;
}

const RAW_SUBDOMAIN_BASE =
  'https://raw.githubusercontent.com/NexusPrime1112/cludlnkfrsre/main/subdomains';

export function detectPartnerSubdomain(): {
  subdomain: string | null;
  demoAds: boolean;
} {
  if (typeof window === 'undefined') return { subdomain: null, demoAds: false };
  const q = new URLSearchParams(window.location.search);
  const demoAds = q.get('demo_ads') === '1';
  const qSub = q.get('sub')?.trim().toLowerCase();
  if (qSub && /^[a-z0-9-]+$/.test(qSub)) {
    return { subdomain: qSub, demoAds };
  }

  const host = window.location.hostname.toLowerCase();
  if (
    host.endsWith('.sentiniel.online') &&
    host !== 'www.sentiniel.online' &&
    host !== 'sentiniel.online'
  ) {
    const sub = host.slice(0, -'.sentiniel.online'.length);
    if (sub && /^[a-z0-9-]+$/.test(sub)) {
      return { subdomain: sub, demoAds };
    }
  }
  return { subdomain: null, demoAds };
}

async function fetchSubdomainConfig(
  sub: string,
): Promise<SubdomainAdConfig | null> {
  try {
    const res = await fetch(
      `${RAW_SUBDOMAIN_BASE}/${encodeURIComponent(sub)}.json?t=${Date.now()}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as SubdomainAdConfig;
    if (!data || !data.subdomain) return null;
    if (data.status === 'REJECTED' || data.status === 'SUSPENDED') return null;
    return data;
  } catch {
    return null;
  }
}

function extractScriptSrc(raw?: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  const m = s.match(/src=["'](https?:\/\/[^"']+)["']/i);
  return m ? m[1] : '';
}

function mountAdSnippet(container: HTMLElement, raw: string) {
  container.innerHTML = '';
  const s = raw.trim();
  if (/^https?:\/\//i.test(s)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = s;
    container.appendChild(script);
    return;
  }
  const divMatch = s.match(/<div[^>]+id=["']([^"']+)["'][^>]*>\s*<\/div>/i);
  if (divMatch) {
    const div = document.createElement('div');
    div.id = divMatch[1];
    container.appendChild(div);
  }
  const inlineMatch = s.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/i);
  if (inlineMatch && inlineMatch[1].trim()) {
    const inlineScript = document.createElement('script');
    inlineScript.text = inlineMatch[1];
    container.appendChild(inlineScript);
  }
  const srcMatch = s.match(/src=["'](https?:\/\/[^"']+)["']/i);
  if (srcMatch) {
    const extScript = document.createElement('script');
    extScript.async = true;
    extScript.setAttribute('data-cfasync', 'false');
    extScript.src = srcMatch[1];
    container.appendChild(extScript);
  }
}
function pickWeightedIndex(items: WeightedAdConfig[]): number {
  const total = items.reduce((acc, item) => acc + item.weight, 0);
  if (total <= 0) return 0;
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= items[i].weight;
    if (r <= 0) return i;
  }
  return 0;
}

const DEMO_ADS = [
  {
    brand: 'CloudVault Edge',
    headline: 'Deploy global Web3 & static apps in 10 seconds — Free 100GB bandwidth',
    cta: 'Try Free',
    badge: 'DEMO AD · TOP BANNER',
  },
  {
    brand: 'PixelStream Pro',
    headline: 'Zero-buffer 4K streaming & community watch rooms built for creators',
    cta: 'Explore',
    badge: 'DEMO AD · PARTNER SLOT',
  },
];

export const PartnerAdBanner: React.FC<{
  subdomain: string | null;
  demoAds?: boolean;
  position?: 'top' | 'bottom';
  apiBase?: string;
  adminAds?: SiteAdminAdsConfig;
}> = ({ subdomain, demoAds = false, position = 'top', apiBase, adminAds }) => {
  const [chain, setChain] = useState<WeightedAdConfig[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [demoIdx, setDemoIdx] = useState(0);
  const scriptMountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (demoAds || !subdomain || !apiBase || position !== 'top') return;
    const key = `sentinel_viewed_${subdomain}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    fetch(`${apiBase.replace(/\/$/, '')}/api/collab/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subdomain }),
    }).catch(() => {});
  }, [subdomain, demoAds, apiBase, position]);

  useEffect(() => {
    if (!demoAds) return;
    const id = setInterval(() => {
      setDemoIdx((prev) => (prev + 1) % DEMO_ADS.length);
    }, 15000);
    return () => clearInterval(id);
  }, [demoAds]);

  useEffect(() => {
    if (demoAds || !subdomain) return;
    let cancelled = false;

    const loadChain = async () => {
      const visited = new Set<string>();
      const collected: WeightedAdConfig[] = [];
      let cur: string | undefined = subdomain;
      let depth = 0;

      while (cur && !visited.has(cur) && depth < 5) {
        visited.add(cur);
        const cfg = await fetchSubdomainConfig(cur);
        if (!cfg) break;
        if (depth === 0 && cfg.verificationMeta && position === 'top') {
          const match = cfg.verificationMeta.match(
            /name=["']([^"']+)["'][^>]+content=["']([^"']+)["']/i,
          );
          if (match) {
            let meta = document.querySelector(
              `meta[name="${match[1]}"]`,
            ) as HTMLMetaElement | null;
            if (!meta) {
              meta = document.createElement('meta');
              meta.name = match[1];
              document.head.appendChild(meta);
            }
            meta.content = match[2];
          }
        }
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        const chosenBanner =
          position === 'top'
            ? (isMobile
                ? cfg.banner320x50 || cfg.banner468x60 || cfg.bannerAdUrl || cfg.adScriptUrl || cfg.banner728x90
                : cfg.banner728x90 || cfg.banner468x60 || cfg.bannerAdUrl || cfg.adScriptUrl || cfg.banner320x50)
            : (cfg.nativeAdUrl || cfg.banner468x60 || cfg.banner300x250 || cfg.bannerAdUrl || cfg.adScriptUrl);
        if (chosenBanner && ( /^https?:\/\//i.test(chosenBanner.trim()) || /<script/i.test(chosenBanner) )) {
          collected.push({
            subdomain: cfg.subdomain,
            adNetwork: cfg.adNetwork || 'Ad Partner',
            adScriptUrl: chosenBanner.trim(),
            socialBarAdUrl: cfg.socialBarAdUrl?.trim(),
            weight: Math.pow(0.45, depth),
          });
        }
        cur = cfg.parentSubdomain?.trim() || undefined;
        depth++;
      }

      // House slot '0' share
      if (!visited.has('0')) {
        const house = await fetchSubdomainConfig('0');
        if (house?.adScriptUrl && /^https?:\/\//i.test(house.adScriptUrl)) {
          collected.push({
            subdomain: '0',
            adNetwork: house.adNetwork || 'Sentinel',
            adScriptUrl: house.adScriptUrl.trim(),
            weight: Math.pow(0.45, depth),
          });
        }
      }

      if (!cancelled) {
        const pct = adminAds?.enabled ? Math.min(50, Math.max(0, Number(adminAds.sharePercent || 0))) : 0;
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        const adminUrl =
          position === 'top'
            ? (isMobile ? adminAds?.banner320x50 || adminAds?.banner468x60 || adminAds?.banner728x90 : adminAds?.banner728x90 || adminAds?.banner468x60 || adminAds?.banner320x50)
            : (adminAds?.nativeAdUrl || adminAds?.banner468x60 || adminAds?.banner728x90);
        if (pct > 0 && adminUrl && (/^https?:\/\//i.test(adminUrl.trim()) || /<script/i.test(adminUrl))) {
          const baseTotal = collected.reduce((s, x) => s + x.weight, 0) || 1;
          const adminWeight = pct >= 50 ? baseTotal : (baseTotal * pct) / (100 - pct);
          collected.push({
            subdomain: 'admin',
            adNetwork: 'Sentinel',
            adScriptUrl: adminUrl.trim(),
            weight: adminWeight,
          });
        }
        if (collected.length > 0) {
          setChain(collected);
          setActiveIdx(pickWeightedIndex(collected));
        }
      }
    };

    loadChain();
    return () => {
      cancelled = true;
    };
  }, [subdomain, demoAds, position, adminAds?.enabled, adminAds?.sharePercent, adminAds?.banner728x90, adminAds?.banner320x50, adminAds?.banner468x60, adminAds?.nativeAdUrl]);

  useEffect(() => {
    if (chain.length <= 1) return;
    const id = setInterval(() => {
      setActiveIdx(pickWeightedIndex(chain));
    }, 30000);
    return () => clearInterval(id);
  }, [chain]);

  const activeAd = useMemo(
    () => chain[activeIdx] || chain[0] || null,
    [chain, activeIdx],
  );

  useEffect(() => {
    if (demoAds || !activeAd || !scriptMountRef.current) return;
    mountAdSnippet(scriptMountRef.current, activeAd.adScriptUrl);
    const sbSrc = extractScriptSrc(activeAd.socialBarAdUrl);
    if (position === 'top' && sbSrc) {
      const sbId = `sentinel-socialbar-${activeAd.subdomain}`;
      if (!document.getElementById(sbId)) {
        const sb = document.createElement('script');
        sb.id = sbId;
        sb.async = true;
        sb.setAttribute('data-cfasync', 'false');
        sb.src = sbSrc;
        document.body.appendChild(sb);
      }
    }
  }, [activeAd, demoAds, position]);

  if (demoAds) {
    const demo = DEMO_ADS[(demoIdx + (position === 'bottom' ? 1 : 0)) % DEMO_ADS.length];
    return (
      <div className="w-full rounded-xl bg-gradient-to-r from-slate-50 via-white to-emerald-50/60 border border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-2 py-0.5 rounded-md bg-slate-200/80 text-[10px] font-mono font-semibold text-slate-600 shrink-0">
            {demo.badge}
          </span>
          <div className="min-w-0">
            <span className="text-xs font-bold text-slate-900 mr-2">
              {demo.brand}
            </span>
            <span className="text-xs text-slate-600 truncate">
              {demo.headline}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {}}
          className="px-3 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-600/30 text-[11px] font-semibold text-emerald-700 shrink-0 cursor-pointer"
        >
          {demo.cta}
        </button>
      </div>
    );
  }

  if (!activeAd) return null;

  return (
    <div className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 overflow-hidden min-h-[58px]">
      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 shrink-0">
        Sponsored · {activeAd.adNetwork}
      </span>
      <div
        ref={scriptMountRef}
        className="flex-1 flex items-center justify-center min-h-[50px] overflow-hidden"
      />
    </div>
  );
};
