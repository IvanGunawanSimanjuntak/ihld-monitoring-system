import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell,
  AreaChart, Area,
} from 'recharts';
import { supabase } from './supabase';
import Login from './Login';
import './App.css';

const ORDERS_TABLE = 'orders_ihld';

const STATUS_ORDER = ['Pending', 'OGP', 'Done', 'Drop', 'NF'];

const STATUS_COLOR = {
  Done: '#10b981',
  OGP: '#f59e0b',
  Pending: '#9ca3af',
  Drop: '#ef4444',
  NF: '#3b82f6',
};

/* --- Inline icons (kept dependency-free) --- */
const IconClipboard = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="4" width="12" height="17" rx="2" />
    <path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
    <path d="M9 11h6M9 15h6" />
  </svg>
);

const IconCheck = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.3 2.3L15.5 10" />
  </svg>
);

const IconBolt = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
  </svg>
);

const IconRefresh = () => (
  <svg className="icon-refresh" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

const IconInbox = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h4l2 3h4l2-3h4" />
    <path d="M5.5 6h13l2 6v7a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-7l2-6Z" />
  </svg>
);

const IconAlert = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 9v4" />
    <path d="M10.3 3.9 2.8 17a1.8 1.8 0 0 0 1.55 2.7h15.3A1.8 1.8 0 0 0 21.2 17L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z" />
    <path d="M12 16.2h.01" />
  </svg>
);

const IconLogout = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </svg>
);

function SkeletonScreen() {
  return (
    <div className="skeleton-screen">
      <div className="skeleton-topbar">
        <div className="skeleton" style={{ width: 180, height: 20 }} />
      </div>
      <div className="skeleton-main">
        <div className="skeleton" style={{ width: 240, height: 22, marginBottom: 10 }} />
        <div className="skeleton" style={{ width: 360, height: 14 }} />
        <div className="skeleton-stats">
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
        <div className="skeleton-grid">
          <div className="skeleton skeleton-panel" />
          <div className="skeleton skeleton-panel" />
        </div>
      </div>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Cek sesi login saat pertama kali dibuka, lalu pantau perubahan login/logout
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    setLoggingOut(false);
  };

  const fetchData = async ({ isRefresh = false } = {}) => {
    if (isRefresh) setRefreshing(true);
    try {
      const { data, error: fetchError } = await supabase
        .from(ORDERS_TABLE)
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setOrders(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error('Gagal mengambil data:', err);
      setError(`Gagal memuat data terbaru: ${err.message || 'terjadi kesalahan'}. Coba segarkan ulang.`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (session) fetchData();
  }, [session]);

  const statusCount = { Pending: 0, OGP: 0, Done: 0, Drop: 0, NF: 0 };
  orders.forEach((order) => {
    if (statusCount[order.status] !== undefined) {
      statusCount[order.status]++;
    }
  });

  const chartData = STATUS_ORDER.map((key) => ({
    name: key,
    Jumlah: statusCount[key],
  }));

  const attentionCount = statusCount.Pending + statusCount.Drop;

  const getBarColor = (status) => STATUS_COLOR[status] || 'var(--telkom-red)';

  const formatDate = (value) => {
    if (!value) return '\u2014';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '\u2014';
    return date.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  // Tren 7 hari terakhir — jumlah order masuk per hari
  const trendData = (() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      days.push(d);
    }
    const counts = days.map((d) => ({
      key: d.toDateString(),
      label: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      Jumlah: 0,
    }));
    orders.forEach((order) => {
      if (!order.created_at) return;
      const od = new Date(order.created_at);
      if (Number.isNaN(od.getTime())) return;
      od.setHours(0, 0, 0, 0);
      const match = counts.find((c) => c.key === od.toDateString());
      if (match) match.Jumlah++;
    });
    return counts;
  })();

  if (authLoading) return <SkeletonScreen />;
  if (!session) return <Login />;
  if (loading) return <SkeletonScreen />;

  return (
    <div className="app-layout">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="topbar-logo">
          <div className="logo-mark">T</div>
          <div className="topbar-titles">
            <h1>Telkom IHLD Monitoring</h1>
            <span className="topbar-eyebrow">Operations Dashboard</span>
          </div>
        </div>
        <div className="topbar-profile">
          <span className="profile-role">{session.user?.email ?? 'Administrator'}</span>
          <div className="profile-avatar" aria-hidden="true">
            {(session.user?.email ?? 'A').charAt(0).toUpperCase()}
          </div>
          <button
            className="btn-logout"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-busy={loggingOut}
          >
            <IconLogout />
            <span>{loggingOut ? 'Keluar\u2026' : 'Keluar'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        <div className="page-header">
          <div>
            <h2 className="page-title">Overview Pekerjaan</h2>
            <p className="page-subtitle">Pantau status order dan pergerakan tiket secara real-time dari Telegram.</p>
          </div>
          <button
            className={`btn-refresh${refreshing ? ' is-loading' : ''}`}
            onClick={() => fetchData({ isRefresh: true })}
            disabled={refreshing}
            aria-busy={refreshing}
          >
            <IconRefresh /> {refreshing ? 'Menyegarkan\u2026' : 'Segarkan Data'}
          </button>
        </div>

        {error && (
          <div style={{
            marginBottom: 20, padding: '12px 16px', borderRadius: 10,
            background: 'var(--status-drop-bg)', color: 'var(--status-drop-fg)',
            fontSize: '0.85rem', fontWeight: 500,
          }}>
            {error}
          </div>
        )}

        {/* Highlight Stats */}
        <section className="stats-container">
          <div className="stat-card stat-card--total">
            <div className="stat-icon bg-gray"><IconClipboard /></div>
            <div className="stat-data">
              <p className="stat-label">Total Order</p>
              <h3 className="stat-value">{orders.length.toLocaleString('id-ID')}</h3>
            </div>
          </div>

          <div className="stat-card stat-card--done">
            <div className="stat-icon bg-green"><IconCheck /></div>
            <div className="stat-data">
              <p className="stat-label">Selesai (Done)</p>
              <h3 className="stat-value text-green">{statusCount.Done.toLocaleString('id-ID')}</h3>
            </div>
          </div>

          <div className="stat-card stat-card--ogp">
            <div className="stat-icon bg-yellow"><IconBolt /></div>
            <div className="stat-data">
              <p className="stat-label">Proses (OGP)</p>
              <h3 className="stat-value text-yellow">{statusCount.OGP.toLocaleString('id-ID')}</h3>
            </div>
          </div>

          <div className="stat-card stat-card--attention">
            <div className="stat-icon bg-red"><IconAlert /></div>
            <div className="stat-data">
              <p className="stat-label">Perlu Perhatian</p>
              <h3 className="stat-value text-red">{attentionCount.toLocaleString('id-ID')}</h3>
            </div>
          </div>
        </section>

        {/* Split Content: Chart & Table */}
        <section className="dashboard-grid">
          {/* Chart Section */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title-row">
                <span className="panel-dot panel-dot--red" />
                <h3 className="panel-title">Distribusi Status Pekerjaan</h3>
              </div>
              <span className="panel-meta">{orders.length} order</span>
            </div>
            <div className="panel-body chart-wrapper">
              {orders.length === 0 ? (
                <div className="chart-empty">Belum ada data untuk ditampilkan.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      cursor={{ fill: '#f3f4f6' }}
                      contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', boxShadow: '0 8px 20px -6px rgba(17,24,39,0.15)' }}
                    />
                    <Bar dataKey="Jumlah" radius={[4, 4, 0, 0]} maxBarSize={48}>
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={getBarColor(entry.name)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Table Section */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title-row">
                <span className="panel-dot panel-dot--dark" />
                <h3 className="panel-title">Log Order Terbaru</h3>
              </div>
              <span className="panel-meta">{Math.min(orders.length, 7)} dari {orders.length}</span>
            </div>
            <div className="panel-body table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID IHLD</th>
                    <th>Nama LOP</th>
                    <th>Status</th>
                    <th>Waktu Masuk</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="empty-state">
                        <div className="empty-state-inner">
                          <div className="empty-state-icon"><IconInbox /></div>
                          <span className="empty-state-title">Data belum tersedia</span>
                          <span className="empty-state-sub">Order baru akan muncul otomatis setelah diinput via Telegram.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    orders.slice(0, 7).map((order, idx) => {
                      const statusKey = (order.status || '').toLowerCase();
                      return (
                        <tr key={order.id ?? idx}>
                          <td className="fw-600 id-text">{order.id_ihld ?? '\u2014'}</td>
                          <td className="lop-text">{order.lop_name ?? '\u2014'}</td>
                          <td>
                            <span className={`status-badge badge-${statusKey || 'pending'}`}>
                              <span className="dot" />
                              {order.status ?? 'Pending'}
                            </span>
                          </td>
                          <td className="time-text">{formatDate(order.created_at)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Trend Section */}
        <section className="panel trend-panel">
          <div className="panel-header">
            <div className="panel-title-row">
              <span className="panel-dot panel-dot--amber" />
              <h3 className="panel-title">Tren Order Masuk (7 Hari Terakhir)</h3>
            </div>
            <span className="panel-meta">Harian</span>
          </div>
          <div className="panel-body trend-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ED1C24" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#ED1C24" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} width={30} />
                <Tooltip
                  cursor={{ stroke: '#ED1C24', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', boxShadow: '0 8px 20px -6px rgba(17,24,39,0.15)' }}
                />
                <Area type="monotone" dataKey="Jumlah" stroke="#ED1C24" strokeWidth={2.5} fill="url(#trendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;