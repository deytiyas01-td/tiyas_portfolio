import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Eye,
  Lock,
  LogOut,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { ContactSubmission } from '../../types/lab';

interface AdminPortalProps {
  onBackToLab: () => void;
}

export function AdminPortal({ onBackToLab }: AdminPortalProps) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem('tiyas_admin_token'));
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'message' | 'visit'>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchSubmissions = useCallback(async (activeToken: string) => {
    setLoading(true);
    setStatusMessage('');
    try {
      const res = await fetch('/api/admin/submissions', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem('tiyas_admin_token');
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setStatusMessage('Unable to fetch submissions from the backend.');
        return;
      }
      const data = await res.json();
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
    } catch {
      setStatusMessage('Backend server unreachable. Start it with `npm run server`.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchSubmissions(token);
    }
  }, [token, fetchSubmissions]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      sessionStorage.setItem('tiyas_admin_token', data.token);
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Backend server offline. Run `npm run server` with ADMIN_PASSWORD configured.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    sessionStorage.removeItem('tiyas_admin_token');
    setToken(null);
    setSubmissions([]);
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    if (!window.confirm('Delete this submission permanently?')) return;
    try {
      const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((s) => s.id !== id));
        if (selectedSubmission?.id === id) setSelectedSubmission(null);
      }
    } catch {
      setStatusMessage('Failed to delete submission.');
    }
  };

  const filtered = useMemo(() => {
    return submissions
      .filter((s) => {
        if (typeFilter === 'message') return s.entryType === 'message' || s.submissionSource === 'form+whatsapp-click-to-chat';
        if (typeFilter === 'visit') return s.entryType === 'visit' || s.submissionSource === 'name-gate-visit';
        return true;
      })
      .filter((s) =>
        searchQuery.trim()
          ? s.fullName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            s.email.toLowerCase().includes(searchQuery.trim().toLowerCase())
          : true
      )
      .filter((s) => (dateFilter ? s.date === dateFilter : true))
      .sort((a, b) => {
        const tA = new Date(a.createdAt).getTime();
        const tB = new Date(b.createdAt).getTime();
        return sortOrder === 'desc' ? tB - tA : tA - tB;
      });
  }, [submissions, typeFilter, searchQuery, dateFilter, sortOrder]);

  const totalMessages = useMemo(
    () => submissions.filter((s) => s.entryType === 'message' || s.submissionSource === 'form+whatsapp-click-to-chat').length,
    [submissions]
  );
  const totalVisitorsOnly = submissions.length - totalMessages;

  const exportCsv = () => {
    const headers = [
      'Serial Number',
      'Visitor Name',
      'Email',
      'Country Code',
      'Phone',
      'Designation',
      'Message',
      'Date',
      'Time',
      'Device Category',
      'Browser',
      'Operating System',
      'Device Model',
    ];
    const escape = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((s, idx) =>
      [
        idx + 1,
        s.fullName,
        s.email,
        s.countryCode,
        s.phone,
        s.designation,
        s.message,
        s.date,
        s.time,
        s.deviceCategory,
        s.browser,
        s.operatingSystem,
        s.deviceModel,
      ]
        .map((v) => escape(String(v)))
        .join(',')
    );
    const csv = [headers.map(escape).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiyas-lab-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="fixed inset-0 z-50 bg-[#020611] flex items-center justify-center p-4 overflow-y-auto">
        <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none" />
        <div className="relative w-full max-w-md p-8 border border-amber-400/50 bg-slate-950/90 backdrop-blur-xl neon-gold-glow space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 border border-amber-400/60 bg-amber-500/10 text-amber-300">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.25em] text-amber-300">
                  PROTECTED ROUTE
                </p>
                <h1 className="font-display text-xl font-bold tracking-[0.16em] text-white">
                  ADMIN ACCESS
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={onBackToLab}
              className="p-2 border border-slate-700 hover:border-cyan-400 text-slate-300 cursor-pointer"
              title="Return to TIYAS LAB"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            This portal is strictly separated from the public portfolio. Authenticate using the
            owner-configured server-side password (<code className="text-cyan-300">ADMIN_PASSWORD</code> env variable).
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-amber-300 mb-1.5">
                Administrator Password
              </label>
              <input
                type="password"
                name="tiyas-admin-secret"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Type administrator password..."
                className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-amber-400/40 focus:border-amber-300 focus:outline-none text-sm text-white"
              />
            </div>

            {authError && (
              <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-500/40 px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400 text-amber-100 font-display text-xs tracking-[0.2em] uppercase cursor-pointer disabled:opacity-50"
            >
              {loading ? 'VERIFYING...' : 'SIGN IN'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 flex items-center gap-2 text-[10px] font-mono-tech text-slate-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>No hardcoded frontend password. Secured with scrypt hashing &amp; rate limiting.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#020611] text-slate-100 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-cyan-500/30 bg-slate-950/90">
        <div>
          <p className="font-mono-tech text-[10px] tracking-[0.25em] text-amber-300 uppercase">
            TIYAS LAB // SECURE ADMINISTRATOR DASHBOARD
          </p>
          <h1 className="font-display text-xl font-bold tracking-[0.14em] text-white">
            VISITOR SUBMISSIONS
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 border border-cyan-400/60 bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-100 font-mono-tech text-xs uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onBackToLab}
            className="px-3.5 py-2 border border-slate-600 hover:border-cyan-400 text-slate-200 font-mono-tech text-xs uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Lab
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 border border-rose-500/60 bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 font-mono-tech text-xs uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </header>

      {/* Stats + Filters */}
      <div className="shrink-0 p-5 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 border border-cyan-400/40 bg-cyan-950/25">
            <p className="text-[10px] font-mono-tech text-cyan-300 uppercase">All Visitors</p>
            <p className="font-display text-xl font-bold text-white">{submissions.length}</p>
          </div>
          <div className="px-4 py-2 border border-emerald-400/40 bg-emerald-950/25">
            <p className="text-[10px] font-mono-tech text-emerald-300 uppercase">With Message</p>
            <p className="font-display text-xl font-bold text-white">{totalMessages}</p>
          </div>
          <div className="px-4 py-2 border border-amber-400/40 bg-amber-950/25">
            <p className="text-[10px] font-mono-tech text-amber-300 uppercase">Explored Only</p>
            <p className="font-display text-xl font-bold text-white">{totalVisitorsOnly}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {(['all', 'message', 'visit'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setTypeFilter(tab)}
              className={`px-3 py-1.5 text-[10px] font-mono-tech uppercase border cursor-pointer ${
                typeFilter === tab
                  ? 'border-cyan-300 bg-cyan-500/25 text-white'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'all' ? 'All' : tab === 'message' ? 'Messages' : 'Visitors Only'}
            </button>
          ))}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name..."
              className="pl-8 pr-3 py-2 bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:outline-none text-xs text-white"
            />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:outline-none text-xs text-white"
          />
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
            className="px-3 py-2 bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-mono-tech text-cyan-200 cursor-pointer"
          >
            Sort: {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
          </button>
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 overflow-auto holo-scroll p-5">
        {statusMessage && (
          <div className="mb-4 px-4 py-3 border border-amber-400/50 bg-amber-950/30 text-amber-200 text-xs">
            {statusMessage}
          </div>
        )}

        <div className="overflow-x-auto border border-slate-800">
          <table className="w-full text-left text-xs border-collapse min-w-[1200px]">
            <thead className="bg-slate-900 text-cyan-300 font-mono-tech uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3 border-b border-slate-800">#</th>
                <th className="p-3 border-b border-slate-800">Type</th>
                <th className="p-3 border-b border-slate-800">Visitor Name</th>
                <th className="p-3 border-b border-slate-800">Email</th>
                <th className="p-3 border-b border-slate-800">Code</th>
                <th className="p-3 border-b border-slate-800">Phone</th>
                <th className="p-3 border-b border-slate-800">Designation</th>
                <th className="p-3 border-b border-slate-800">Message</th>
                <th className="p-3 border-b border-slate-800">Date</th>
                <th className="p-3 border-b border-slate-800">Time</th>
                <th className="p-3 border-b border-slate-800">Device</th>
                <th className="p-3 border-b border-slate-800">Browser</th>
                <th className="p-3 border-b border-slate-800">OS</th>
                <th className="p-3 border-b border-slate-800">Device Model</th>
                <th className="p-3 border-b border-slate-800">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={15} className="p-8 text-center text-slate-400 font-mono-tech">
                    {loading ? 'Loading visitor records...' : 'No visitor records found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((s, idx) => {
                  const isMsg = s.entryType === 'message' || s.submissionSource === 'form+whatsapp-click-to-chat';
                  return (
                  <tr
                    key={s.id}
                    className="border-b border-slate-800/70 hover:bg-cyan-950/20 transition-colors"
                  >
                    <td className="p-3 font-mono-tech text-slate-400">{idx + 1}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 text-[9px] font-mono-tech uppercase border ${
                          isMsg
                            ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                            : 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {isMsg ? 'MESSAGE' : 'VISITED'}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-white">{s.fullName}</td>
                    <td className="p-3 text-cyan-200">{s.email}</td>
                    <td className="p-3 font-mono-tech">{s.countryCode}</td>
                    <td className="p-3 font-mono-tech">{s.phone}</td>
                    <td className="p-3 text-amber-200">{s.designation}</td>
                    <td className="p-3 max-w-[200px] truncate text-slate-300">{s.message}</td>
                    <td className="p-3 font-mono-tech whitespace-nowrap">{s.date}</td>
                    <td className="p-3 font-mono-tech whitespace-nowrap">{s.time}</td>
                    <td className="p-3">{s.deviceCategory}</td>
                    <td className="p-3">{s.browser}</td>
                    <td className="p-3">{s.operatingSystem}</td>
                    <td className="p-3 text-slate-400">{s.deviceModel}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSubmission(s)}
                          className="p-1.5 border border-cyan-500/40 hover:bg-cyan-500/20 text-cyan-300 cursor-pointer"
                          title="Open full message"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(s.id)}
                          className="p-1.5 border border-rose-500/40 hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                          title="Delete submission"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[11px] text-slate-400 font-mono-tech">
          Privacy notice: Timestamps are server-generated. Device metadata reflects only standard
          browser-disclosed headers/UA strings. Form submissions are distinct from WhatsApp delivery
          (visitors press Send manually in WhatsApp).
        </p>
      </div>

      {/* Full Message Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg p-6 border border-cyan-400/60 bg-slate-950 space-y-4 select-text">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tech text-[10px] text-cyan-300 uppercase">
                  {selectedSubmission.date} · {selectedSubmission.time}
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  {selectedSubmission.fullName}
                </h2>
                <p className="text-xs text-amber-300">{selectedSubmission.designation}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="p-1.5 border border-slate-700 hover:border-cyan-400 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs font-mono-tech text-slate-300 space-y-1">
              <p>Email: {selectedSubmission.email}</p>
              <p>
                Phone: {selectedSubmission.countryCode} {selectedSubmission.phone}
              </p>
              <p>
                Client: {selectedSubmission.deviceCategory} / {selectedSubmission.browser} /{' '}
                {selectedSubmission.operatingSystem}
              </p>
            </div>
            <div className="p-4 border border-slate-800 bg-slate-900/70 text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">
              {selectedSubmission.message}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
