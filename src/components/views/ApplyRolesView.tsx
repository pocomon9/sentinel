import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, MapPin, Shield, Users } from 'lucide-react';
import { PlatformRoleApplication, UserProfile } from '../../types/sentinel';

interface ApplyRolesViewProps {
  userProfile: UserProfile;
  isSignedIn: boolean;
  onRequireAuth: () => void;
  apiBase?: string;
}

const PLATFORM_ROLES = [
  {
    num: 1,
    title: 'Core Management Team',
    department: 'Core Management Team',
    desc: 'Coordinates overall platform operations, organisational planning, team management and strategic execution.',
  },
  {
    num: 2,
    title: 'Regional Leader',
    department: 'Regional Leadership',
    desc: 'Represents Sentinel in a particular state, country or region, builds local networks and coordinates regional activities.',
  },
  {
    num: 3,
    title: 'Community Relations Manager',
    department: 'Community Relations',
    desc: 'Connects independent communities with Sentinel, supports Community Leaders and manages relationships between communities.',
  },
  {
    num: 4,
    title: 'Technical Team',
    department: 'Technical Team',
    desc: 'Develops and maintains the website, backend, database, APIs, infrastructure, security and technical services.',
  },
  {
    num: 5,
    title: 'Project Manager',
    department: 'Project Management',
    desc: 'Plans projects, assigns responsibilities, coordinates teams and monitors project progress.',
  },
  {
    num: 6,
    title: 'Event & Hackathon Manager',
    department: 'Events & Hackathons',
    desc: 'Organises hackathons, competitions, workshops, innovation programmes and other events.',
  },
  {
    num: 7,
    title: 'Partnership & Outreach Manager',
    department: 'Partnerships & Outreach',
    desc: 'Establishes relationships with colleges, startups, companies, organisations and external partners.',
  },
  {
    num: 8,
    title: 'Community Promoter',
    department: 'Promotion & Media',
    desc: 'Promotes Sentinel across social media, attracts new members, shares opportunities and expands the network.',
  },
  {
    num: 9,
    title: 'Media Manager',
    department: 'Promotion & Media',
    desc: 'Creates promotional graphics, videos, announcements, social media content and manages brand communication.',
  },
  {
    num: 10,
    title: 'Ambassador',
    department: 'Ambassadors',
    desc: 'Represents Sentinel in colleges, institutions and local networks, encourages participation and supports expansion.',
  },
  {
    num: 11,
    title: 'Research & Innovation Team',
    department: 'Research & Innovation',
    desc: 'Researches emerging technologies, startup ideas, AI, Web3 and new opportunities while developing innovative initiatives.',
  },
];

export const ApplyRolesView: React.FC<ApplyRolesViewProps> = ({
  userProfile,
  isSignedIn,
  onRequireAuth,
  apiBase,
}) => {
  const [selectedRole, setSelectedRole] = useState(PLATFORM_ROLES[0].title);
  const [communitySize, setCommunitySize] = useState('');
  const [name, setName] = useState(userProfile.displayName || '');
  const [email, setEmail] = useState(userProfile.email || '');
  const [phone, setPhone] = useState(userProfile.phone || '');
  const [whatCanProvide, setWhatCanProvide] = useState('');
  const [expectations, setExpectations] = useState('');
  const [country, setCountry] = useState(userProfile.country || '');
  const [stateName, setStateName] = useState(userProfile.state || '');
  const [city, setCity] = useState(userProfile.city || '');
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<PlatformRoleApplication | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (!name.trim() || !email.trim() || !phone.trim() || !whatCanProvide.trim() || !country.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    const app: PlatformRoleApplication = {
      id: `ROLE-${Date.now().toString(36).toUpperCase()}`,
      roleTitle: selectedRole,
      communitySize: communitySize.trim() || '0 / No community yet',
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      whatCanProvide: whatCanProvide.trim(),
      expectations: expectations.trim() || 'Growth & contribution',
      country: country.trim(),
      state: stateName.trim(),
      city: city.trim(),
      applicantHandle: userProfile.handle,
      submittedAt: new Date().toISOString(),
      status: 'PENDING_REVIEW',
    };
    try {
      if (apiBase) {
        await fetch(`${apiBase.replace(/\/$/, '')}/api/role-apply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(app),
        });
      }
      setSubmittedApp(app);
      setWhatCanProvide('');
      setExpectations('');
    } catch {
      setError('Could not submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-semibold text-emerald-700 mb-2">
              <Award className="w-3.5 h-3.5" />
              SENTINEL PLATFORM ROLES · 11 OPEN TRACKS
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Apply for Sentinel Platform Roles
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Select a role below and submit your application. Multiple members can be appointed based on skills, experience, and contribution.
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>
              <strong>Platform Owner:</strong> Reserved position (not open)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PLATFORM_ROLES.map((r) => {
            const active = selectedRole === r.title;
            return (
              <button
                key={r.num}
                type="button"
                onClick={() => setSelectedRole(r.title)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-emerald-50/80 border-emerald-500 ring-1 ring-emerald-500/40'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold text-emerald-700">
                    ROLE #{r.num} · {r.department}
                  </span>
                  {active && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">
                      Selected
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-slate-900">{r.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Application Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Role Application Form — <span className="text-emerald-700">{selectedRole}</span>
            </h3>
            <p className="text-xs text-slate-500">
              Login required to submit. Tell us about your community, skills, and location.
            </p>
          </div>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
            >
              Sign In to Apply
            </button>
          )}
        </div>

        {submittedApp && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                Application Received ({submittedApp.id}) for {submittedApp.roleTitle}!
              </div>
              <div className="text-emerald-800 mt-0.5">
                Our Core Management Team will review your profile and contact you at{' '}
                <strong>{submittedApp.email}</strong> / <strong>{submittedApp.phone}</strong>.
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Applying For Role *</span>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              {PLATFORM_ROLES.map((r) => (
                <option key={r.num} value={r.title}>
                  {r.num}. {r.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              Community Size (Members Count, or &quot;No community&quot;) *
            </span>
            <input
              type="text"
              value={communitySize}
              onChange={(e) => setCommunitySize(e.target.value)}
              placeholder="e.g. 250 members or No community"
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Full Name *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Your full name"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Email Address *</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Phone / WhatsApp / Telegram Number *</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="+91 ..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </label>

          <div className="grid grid-cols-3 gap-2">
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600" /> Country *
              </span>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                placeholder="India"
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">State</span>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Karnataka"
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">City</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </label>
          </div>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-slate-700">What You Can Provide (Skills, Network, Contribution) *</span>
          <textarea
            rows={3}
            value={whatCanProvide}
            onChange={(e) => setWhatCanProvide(e.target.value)}
            required
            placeholder="Describe your skills, past leadership, community reach, or what you can build/manage..."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-slate-700">Your Expectations</span>
          <textarea
            rows={2}
            value={expectations}
            onChange={(e) => setExpectations(e.target.value)}
            placeholder="What do you expect from Sentinel in this role?"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Shield className="w-4 h-4" />
          {submitting ? 'Submitting Application...' : 'Submit Role Application'}
        </button>
      </form>
    </div>
  );
};
