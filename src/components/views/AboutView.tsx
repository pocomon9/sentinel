import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Crown,
  Gift,
  Layers,
  ShieldCheck,
  Swords,
  Users,
} from 'lucide-react';

const Mesh3DCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes = Array.from({ length: 18 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
      };
    });

    let angleY = 0;
    let angleX = 0.35;
    let rafId = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      angleY += 0.006;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.z * cosY + n.x * sinY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + n.y * sinX;
        const scale = 2.4 / (3.4 - z2);
        return {
          sx: w / 2 + x1 * scale * (w * 0.24),
          sy: h / 2 + y2 * scale * (h * 0.26),
          z: z2,
          scale,
        };
      });

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 105) {
            const alpha = (1 - dist / 105) * 0.45;
            ctx.strokeStyle = `rgba(52, 211, 153, ${alpha.toFixed(2)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
        }
      }

      projected
        .slice()
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const r = Math.max(2.5, 4.5 * p.scale);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r * 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = p.z > 0 ? '#34d399' : '#059669';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          ctx.fill();
        });

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={340}
      height={200}
      className="w-full h-44 rounded-xl bg-slate-950/70 border border-emerald-500/20"
    />
  );
};

const LAYERS_3D = [
  {
    id: 'layer-1',
    tag: 'LAYER 01 · IDENTITY',
    title: 'Browser Node & Sentinel ID',
    detail: 'Each member gets a unique SNT ID & sharable Networkathon code.',
    accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/40',
  },
  {
    id: 'layer-2',
    tag: 'LAYER 02 · COORDINATION',
    title: 'Communities & Hackathon Teams',
    detail: 'Join 1 verified community and multiple Hackathon Teams with Leader role controls.',
    accent: 'from-sky-500/20 to-emerald-500/10 border-sky-500/40',
  },
  {
    id: 'layer-3',
    tag: 'LAYER 03 · COMPETITION',
    title: 'Community Wars & Daily Streak',
    detail: 'Daily +50/+100/+5 points, streak milestones, and rank-matched 1v1 Wars.',
    accent: 'from-violet-500/20 to-emerald-500/10 border-violet-500/40',
  },
  {
    id: 'layer-4',
    tag: 'LAYER 04 · REWARDS',
    title: 'Rewards Gateway & Annual Drops',
    detail: 'Top communities unlock annual secret rewards and hackathon hosting.',
    accent: 'from-amber-500/20 to-emerald-500/10 border-amber-500/40',
  },
];

export const AboutView: React.FC = () => {
  const [activeLayer, setActiveLayer] = useState(0);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero & Interactive 3D Isometric Network Architecture */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center overflow-hidden shadow-xs">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-600/15 border border-emerald-600/35 text-[11px] font-mono text-emerald-700">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Sentinel 3D Architecture &amp; Guide</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            About Sentinel — How the Network Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Sentinel is a browser-native decentralized community and edge
            network. Users collaborate inside structured communities, join
            multiple Hackathon Teams, compete in Community Wars &amp; Networkathon,
            and earn rewards together.
          </p>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
            <div className="text-[10px] font-mono font-bold text-emerald-700">
              {LAYERS_3D[activeLayer].tag}
            </div>
            <div className="text-sm font-bold text-slate-900">
              {LAYERS_3D[activeLayer].title}
            </div>
            <p className="text-xs text-slate-600">
              {LAYERS_3D[activeLayer].detail}
            </p>
          </div>
        </div>

        {/* Interactive 3D Mesh + Stacked Perspective Layers */}
        <div
          className="relative py-5 px-4 flex flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 border border-slate-800 shadow-inner"
          style={{ perspective: '1000px' }}
        >
          <Mesh3DCanvas />
          <div
            className="w-full max-w-xs space-y-2.5 transition-transform duration-500"
            style={{
              transform: 'rotateX(16deg) rotateY(-14deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {LAYERS_3D.map((layer, idx) => {
              const isSelected = activeLayer === idx;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayer(idx)}
                  onMouseEnter={() => setActiveLayer(idx)}
                  style={{
                    transform: isSelected
                      ? 'translateZ(22px) scale(1.03)'
                      : 'translateZ(0px)',
                  }}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border bg-gradient-to-r backdrop-blur-md transition-all duration-300 cursor-pointer ${
                    layer.accent
                  } ${
                    isSelected
                      ? 'shadow-[0_12px_28px_-6px_rgba(16,185,129,0.45)] ring-1 ring-emerald-400/60'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-emerald-300">
                      {layer.tag}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {layer.title}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-4 text-[10px] font-mono text-emerald-300/70">
            Click or hover any 3D layer to inspect
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>1-Community Rule &amp; Multi-Team Membership</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-900">
              One Community per Person:
            </strong>{' '}
            Every user belongs to only <strong>1 community</strong> at a time to
            keep loyalty and Community Wars fair.
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-900">Multiple Global Teams:</strong>{' '}
            Join multiple teams (<em>Growth &amp; Outreach</em>,{' '}
            <em>Media Team</em>, <em>Technical Team</em>, <em>Design Team</em>,{' '}
            <em>Security Team</em>) to learn and earn.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Crown className="w-4 h-4 text-amber-600" />
            <span>Community Role Hierarchy</span>
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
            <li>
              <strong className="text-slate-900">1. Regional Leader:</strong>{' '}
              Oversees regional communities, events, and major Community Wars.
            </li>
            <li>
              <strong className="text-slate-900">2. Community Leader:</strong>{' '}
              Leads the community, starts rank-matched Wars, and manages channels.
            </li>
            <li>
              <strong className="text-slate-900">3. Community Promoter:</strong>{' '}
              Drives member growth, Networkathon support codes, and onboarding.
            </li>
            <li>
              <strong className="text-slate-900">4. Community Media Manager:</strong>{' '}
              Publishes social updates, announcements, and campaign media.
            </li>
            <li>
              <strong className="text-slate-900">5. Member:</strong> Joins 1
              community + multiple teams, earns daily points, and competes.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Gift className="w-4 h-4 text-emerald-600" />
            <span>Networkathon, Daily Codes &amp; Rewards</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            During <strong className="text-slate-900">Networkathon</strong>,
            registered users can click{' '}
            <strong className="text-emerald-700">Claim Daily Points</strong>{' '}
            once per day to support another member:
          </p>
          <ul className="text-xs text-slate-600 space-y-1">
            <li>
              • <strong className="text-slate-900">Registered users only</strong>{' '}
              earn <strong className="text-emerald-700">+50 points</strong> per
              support code (1 code/day).
            </li>
            <li>
              • Sign in with your <strong className="text-slate-900">Name &amp; Email</strong>{' '}
              to unlock support code points and rewards.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Swords className="w-4 h-4 text-rose-600" />
            <span>Community Wars &amp; Secret Annual Rewards</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Community Owners challenge other communities by rank to fight for
            War Points. Member Networkathon points boost Community Points —
            top-ranked communities win{' '}
            <strong className="text-emerald-700">Secret Annual Rewards</strong>{' '}
            and can{' '}
            <strong className="text-emerald-700">
              arrange Hackathon Events
            </strong>
            .
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Security &amp; Transparency · Pure Browser Frontend on GitHub Pages
        </span>
        <span className="flex items-center gap-1.5 font-mono text-slate-500">
          <Layers className="w-3.5 h-3.5" />
          Sentinel v2.0
        </span>
      </div>
    </div>
  );
};
