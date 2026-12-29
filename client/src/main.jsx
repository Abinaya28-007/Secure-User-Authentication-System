import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

async function api(url, body) {
  const res = await fetch('/api' + url, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({
    error: 'Server not reachable',
  }));

  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

const screens = {
  login: ['Welcome back', ['email', 'password']],
  register: ['Create your account', ['name', 'email', 'password']],
  verify: ['Verify your email', ['otp']],
  device: ['Verify new device', ['otp']],
  forgot: ['Forgot password?', ['email']],
  reset: ['Create new password', ['otp', 'password']],
};

const screenMeta = {
  login: {
    label: 'Sign in',
    desc: 'Enter your credentials to access your SecureX account.',
    cta: 'Sign in',
    icon: 'lock',
  },
  register: {
    label: 'Registration',
    desc: 'Create your SecureX account to get started.',
    cta: 'Create account',
    icon: 'userPlus',
  },
  verify: {
    label: 'Email verification',
    desc: 'Enter the 6-digit verification code sent to your email address.',
    cta: 'Verify email',
    icon: 'mailCheck',
  },
  device: {
    label: 'Device verification',
    desc: 'We noticed a new sign-in. Enter the 6-digit code to approve this device.',
    cta: 'Verify device',
    icon: 'smartphone',
  },
  forgot: {
    label: 'Account recovery',
    desc: 'Enter your registered email address to receive a password reset code.',
    cta: 'Send reset code',
    icon: 'key',
  },
  reset: {
    label: 'Reset password',
    desc: 'Enter the 6-digit code from your email and choose a new password.',
    cta: 'Update password',
    icon: 'shieldCheck',
  },
};

function Icon({ name, size = 18, className = '' }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: `sx-icon ${className}`.trim(),
    'aria-hidden': true,
  };

  switch (name) {
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'shieldCheck':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...props}>
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...props}>
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case 'mailCheck':
      return (
        <svg {...props}>
          <path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          <path d="m16 19 2 2 4-4" />
        </svg>
      );
    case 'user':
      return (
        <svg {...props}>
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case 'userPlus':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" x2="19" y1="8" y2="14" />
          <line x1="22" x2="16" y1="11" y2="11" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'key':
      return (
        <svg {...props}>
          <circle cx="7.5" cy="15.5" r="5.5" />
          <path d="m21 2-9.6 9.6" />
          <path d="m15.5 7.5 3 3L22 7l-3-3" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'eyeOff':
      return (
        <svg {...props}>
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
    case 'arrowLeft':
      return (
        <svg {...props}>
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case 'checkCircle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'alertCircle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      );
    case 'activity':
      return (
        <svg {...props}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'monitor':
      return (
        <svg {...props}>
          <rect width="20" height="14" x="2" y="3" rx="2" />
          <line x1="8" x2="16" y1="21" y2="21" />
          <line x1="12" x2="12" y1="17" y2="21" />
        </svg>
      );
    case 'smartphone':
      return (
        <svg {...props}>
          <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
          <path d="M12 18h.01" />
        </svg>
      );
    case 'layout':
      return (
        <svg {...props}>
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      );
    case 'logOut':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" x2="9" y1="12" y2="12" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...props}>
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="18" y2="18" />
        </svg>
      );
    case 'x':
      return (
        <svg {...props}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M8 16H3v5" />
        </svg>
      );
    case 'fingerprint':
      return (
        <svg {...props}>
          <path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4" />
          <path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2" />
          <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
          <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
          <path d="M8.65 22c.21-.66.45-1.32.57-2" />
          <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
          <path d="M2 16h.01" />
          <path d="M21.8 16c.2-2 .131-5.354 0-6" />
          <path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2" />
        </svg>
      );
    default:
      return null;
  }
}

function BrandLogo() {
  return (
    <span className="sx-brand">
      <span className="sx-brand-mark">
        <Icon name="shieldCheck" size={20} />
      </span>
      <span className="sx-brand-text">
        Secure<span>X</span>
      </span>
    </span>
  );
}

function OtpInput({ value = '', onChange }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const updateAt = (nextArr) => {
    const joined = nextArr.join('').replace(/\D/g, '').slice(0, 6);
    onChange(joined);
  };

  const handleChange = (index, raw) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      updateAt(next);
      return;
    }

    const next = [...digits];
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6 - index).split('');
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      updateAt(next);
      const focusIdx = Math.min(index + chars.length, 5);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    next[index] = cleaned;
    updateAt(next);
    if (index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      updateAt(next);
      inputsRef.current[index - 1]?.focus();
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputsRef.current[index + 1]?.focus();
      e.preventDefault();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, 5);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="sx-otp-grid" role="group" aria-label="6-digit verification code">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { inputsRef.current[i] = el; }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          required={i === 0 || value.length < 6}
          aria-label={`Digit ${i + 1}`}
          className={`sx-otp-box ${digit ? 'filled' : ''}`}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
}

function getDeviceLabel(agent = '') {
  if (/Tablet|iPad/i.test(agent)) return { label: 'Tablet', icon: 'smartphone' };
  if (/Mobile|Android|iPhone/i.test(agent)) return { label: 'Mobile', icon: 'smartphone' };
  return { label: 'Desktop', icon: 'monitor' };
}

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
}

function App() {
  const [page, setPage] = useState('login');
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('error');
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const load = () => api('/me').then(setUser);

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const go = (p) => {
    setPage(p);
    setForm({});
    setMsg('');
    setMsgType('error');
    setShowPassword(false);
  };

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      const { message, otpRequired } = await api('/auth/' + page, form);

      if (otpRequired) {
        setPage('device');
        setMsg(message || 'Verification code sent to your email.');
        setMsgType('success');
      } else if (page === 'login' || page === 'device') {
        await load();
        setForm({});
        setMsg('');
        setActiveTab('overview');
      } else if (page === 'register') {
        setPage('verify');
        setMsg(message || 'OTP sent to your registered email.');
        setMsgType('success');
      } else if (page === 'forgot') {
        setPage('reset');
        setMsg(message || 'If the account exists, an OTP has been sent.');
        setMsgType('success');
      } else {
        setForm({});
        setPage('login');
        setMsg(message || 'Password updated successfully.');
        setMsgType('success');
      }
    } catch (err) {
      setMsg(err.message);
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setLoading(true);
    try {
      await api('/logout', {});
      setUser(null);
      setUsers([]);
      setUsersLoaded(false);
      setUserSearch('');
      setActiveTab('overview');
      setSidebarOpen(false);
      go('login');
    } catch (err) {
      setMsg(err.message);
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  }

  async function loadAdminUsers() {
    setUsersLoading(true);
    setMsg('');
    try {
      const list = await api('/admin/users');
      setUsers(Array.isArray(list) ? list : []);
      setUsersLoaded(true);
    } catch (err) {
      setMsg(err.message);
      setMsgType('error');
    } finally {
      setUsersLoading(false);
    }
  }

  const navigateTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setMsg('');
    if (tab === 'users' && user?.role === 'admin' && !usersLoaded && !usersLoading) {
      loadAdminUsers();
    }
  };

  /* ======================================================================
     AUTHENTICATED DASHBOARD VIEW
     ====================================================================== */
  if (user) {
    const initial = (user.name || user.email || 'U')[0].toUpperCase();
    const history = Array.isArray(user.history) ? user.history : [];
    const latestEvent = history[0] || null;
    const filteredUsers = users.filter((u) => {
      const q = userSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        (u.email || '').toLowerCase().includes(q) ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q)
      );
    });

    const tabTitles = {
      overview: 'Security Overview',
      profile: 'Account & Profile',
      activity: 'Login Activity',
      users: 'User Management',
    };

    const renderProfileCard = () => (
      <article className="sx-card">
        <div className="sx-card-head">
          <div>
            <h2>Account details</h2>
            <p>Your registered identity and access role.</p>
          </div>
          <span className="sx-badge sx-badge-success">
            <Icon name="check" size={13} /> Verified
          </span>
        </div>

        <div className="sx-profile-banner">
          <div className="sx-avatar sx-avatar-lg">{initial}</div>
          <div className="sx-profile-banner-info">
            <h3>{user.name || 'User'}</h3>
            <p>{user.email}</p>
          </div>
        </div>

        <div className="sx-detail-list">
          <div className="sx-detail-row">
            <span>Full name</span>
            <strong>{user.name || '—'}</strong>
          </div>
          <div className="sx-detail-row">
            <span>Email address</span>
            <strong>{user.email}</strong>
          </div>
          <div className="sx-detail-row">
            <span>Account role</span>
            <span className={`sx-badge ${user.role === 'admin' ? 'sx-badge-violet' : 'sx-badge-indigo'}`}>
              {user.role || 'user'}
            </span>
          </div>
          <div className="sx-detail-row">
            <span>Session status</span>
            <span className="sx-badge sx-badge-success">
              <span className="sx-dot" /> Active
            </span>
          </div>
        </div>

        <div className="sx-security-callout">
          <div className="sx-callout-icon">
            <Icon name="shield" size={16} />
          </div>
          <div>
            <strong>Security reminder</strong>
            <p>Never share your password or one-time verification code (OTP) with anyone.</p>
          </div>
        </div>
      </article>
    );

    const renderActivityCard = (limit) => {
      const items = typeof limit === 'number' ? history.slice(0, limit) : history;
      return (
        <article className="sx-card">
          <div className="sx-card-head">
            <div>
              <h2>{limit ? 'Recent login activity' : 'Full login history'}</h2>
              <p>Recorded sign-in and verification events on your account.</p>
            </div>
            <span className="sx-badge sx-badge-neutral">
              {history.length} {history.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {items.length ? (
            <div className="sx-activity-list">
              {items.map((h, i) => {
                const device = getDeviceLabel(h.agent);
                return (
                  <div className="sx-activity-item" key={i}>
                    <div className="sx-activity-icon">
                      <Icon name={device.icon} size={17} />
                    </div>
                    <div className="sx-activity-body">
                      <strong>{h.event}</strong>
                      <div className="sx-activity-meta">
                        <span>{formatDate(h.at)}</span>
                      </div>
                    </div>
                    <span className="sx-badge sx-badge-indigo">
                      {device.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="sx-empty-state">
              <div className="sx-empty-icon">
                <Icon name="clock" size={22} />
              </div>
              <h3>No activity recorded yet</h3>
              <p>Your login and device verification events will appear here automatically.</p>
            </div>
          )}

          {limit && history.length > limit && (
            <div style={{ marginTop: 16, textAlign: 'right' }}>
              <button
                type="button"
                className="sx-btn sx-btn-secondary sx-btn-sm"
                onClick={() => navigateTab('activity')}
              >
                View all {history.length} records
                <Icon name="arrowRight" size={14} />
              </button>
            </div>
          )}
        </article>
      );
    };

    const renderAdminCard = () => (
      <article className="sx-card">
        <div className="sx-card-head">
          <div>
            <h2>User management</h2>
            <p>Directory of registered accounts retrieved from the server.</p>
          </div>
          <button
            type="button"
            className="sx-btn sx-btn-primary sx-btn-sm"
            onClick={loadAdminUsers}
            disabled={usersLoading}
          >
            {usersLoading ? (
              <span className="sx-spinner" />
            ) : (
              <Icon name="refresh" size={14} />
            )}
            {usersLoaded ? 'Refresh users' : 'Show all users'}
          </button>
        </div>

        {usersLoaded && users.length > 0 && (
          <div className="sx-table-toolbar">
            <div className="sx-search-wrap">
              <span className="sx-input-icon">
                <Icon name="search" size={15} />
              </span>
              <input
                type="text"
                className="sx-input"
                placeholder="Filter by email or role..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                aria-label="Filter users"
              />
            </div>
            <span className="sx-badge sx-badge-neutral">
              {filteredUsers.length} of {users.length} users
            </span>
          </div>
        )}

        {usersLoaded ? (
          filteredUsers.length > 0 ? (
            <div className="sx-table-wrap">
              <table className="sx-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Email address</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const uInitial = (u.name || u.email || 'U')[0].toUpperCase();
                    return (
                      <tr key={u.email}>
                        <td>
                          <div className="sx-table-user">
                            <span className="sx-avatar sx-avatar-sm">{uInitial}</span>
                            <strong>{u.name || u.email?.split('@')[0] || 'User'}</strong>
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`sx-badge ${u.role === 'admin' ? 'sx-badge-violet' : 'sx-badge-indigo'}`}>
                            {u.role || 'user'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="sx-empty-state">
              <div className="sx-empty-icon">
                <Icon name="users" size={22} />
              </div>
              <h3>No matching users</h3>
              <p>Try clearing the filter or refreshing the user directory.</p>
            </div>
          )
        ) : (
          <div className="sx-empty-state">
            <div className="sx-empty-icon">
              <Icon name="users" size={22} />
            </div>
            <h3>User directory not loaded</h3>
            <p>Click “Show all users” to retrieve registered accounts from the server.</p>
          </div>
        )}
      </article>
    );

    return (
      <div className="sx-dash-shell">
        <div
          className={`sx-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        <aside className={`sx-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sx-sidebar-head">
            <a href="#overview" onClick={(e) => { e.preventDefault(); navigateTab('overview'); }}>
              <BrandLogo />
            </a>
            <button
              type="button"
              className="sx-sidebar-close"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <Icon name="x" size={18} />
            </button>
          </div>

          <nav className="sx-sidebar-nav" aria-label="Dashboard navigation">
            <span className="sx-nav-section-label">Workspace</span>

            <button
              type="button"
              className={`sx-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => navigateTab('overview')}
            >
              <Icon name="layout" size={17} />
              Overview
            </button>

            <button
              type="button"
              className={`sx-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => navigateTab('profile')}
            >
              <Icon name="user" size={17} />
              Account & Profile
            </button>

            <button
              type="button"
              className={`sx-nav-item ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => navigateTab('activity')}
            >
              <Icon name="activity" size={17} />
              Login Activity
              {history.length > 0 && (
                <span className="sx-nav-count">{history.length}</span>
              )}
            </button>

            {user.role === 'admin' && (
              <>
                <span className="sx-nav-section-label spaced">Administration</span>
                <button
                  type="button"
                  className={`sx-nav-item ${activeTab === 'users' ? 'active' : ''}`}
                  onClick={() => navigateTab('users')}
                >
                  <Icon name="users" size={17} />
                  User Management
                </button>
              </>
            )}
          </nav>

          <div className="sx-sidebar-footer">
            <div className="sx-user-mini">
              <div className="sx-avatar">{initial}</div>
              <div className="sx-user-mini-info">
                <strong>{user.name || 'User'}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            <button
              type="button"
              className="sx-btn sx-btn-secondary sx-btn-sm sx-btn-full"
              onClick={logout}
              disabled={loading}
            >
              <Icon name="logOut" size={15} />
              {loading ? 'Signing out...' : 'Log out'}
            </button>
          </div>
        </aside>

        <div className="sx-dash-main">
          <header className="sx-topbar">
            <div className="sx-topbar-left">
              <button
                type="button"
                className="sx-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
              >
                <Icon name="menu" size={19} />
              </button>
              <span className="sx-topbar-title">{tabTitles[activeTab]}</span>
            </div>

            <div className="sx-topbar-right">
              <span className="sx-badge sx-badge-success">
                <span className="sx-dot" />
                Secure session
              </span>
              <button
                type="button"
                className="sx-btn sx-btn-secondary sx-btn-sm"
                onClick={logout}
                disabled={loading}
              >
                <Icon name="logOut" size={14} />
                Log out
              </button>
            </div>
          </header>

          <main className="sx-dash-content">
            <section className="sx-page-header">
              <div>
                <span className="sx-eyebrow">
                  {activeTab === 'users' ? 'Admin Console' : 'Security Dashboard'}
                </span>
                <h1>
                  {activeTab === 'overview' && `Welcome back, ${user.name || 'User'}`}
                  {activeTab === 'profile' && 'Account & Profile'}
                  {activeTab === 'activity' && 'Login Activity & Devices'}
                  {activeTab === 'users' && 'User Management'}
                </h1>
                <p>
                  {activeTab === 'overview' && 'Monitor your account security, access role, and recent authentication activity.'}
                  {activeTab === 'profile' && 'Review your verified account details and active session status.'}
                  {activeTab === 'activity' && 'Audit every recorded sign-in and device verification event.'}
                  {activeTab === 'users' && 'View registered accounts and assigned role permissions.'}
                </p>
              </div>
              <span className="sx-badge sx-badge-indigo">
                <Icon name="shieldCheck" size={14} />
                Account verified
              </span>
            </section>

            {msg && (
              <div className={`sx-alert ${msgType === 'success' ? 'sx-alert-success' : 'sx-alert-error'}`} role="status">
                <Icon name={msgType === 'success' ? 'checkCircle' : 'alertCircle'} size={17} />
                <span>{msg}</span>
              </div>
            )}

            {activeTab === 'overview' && (
              <>
                <section className="sx-stats-grid" aria-label="Account summary">
                  <article className="sx-stat-card">
                    <div className="sx-stat-meta">
                      <span>Account status</span>
                      <strong>Verified</strong>
                      <small>Active protected account</small>
                    </div>
                    <div className="sx-stat-icon emerald">
                      <Icon name="shieldCheck" size={21} />
                    </div>
                  </article>

                  <article className="sx-stat-card">
                    <div className="sx-stat-meta">
                      <span>Login activity</span>
                      <strong>{history.length}</strong>
                      <small>
                        {latestEvent
                          ? `Latest: ${latestEvent.event}`
                          : 'Recorded activity events'}
                      </small>
                    </div>
                    <div className="sx-stat-icon indigo">
                      <Icon name="activity" size={21} />
                    </div>
                  </article>

                  <article className="sx-stat-card">
                    <div className="sx-stat-meta">
                      <span>Account role</span>
                      <strong>{user.role || 'User'}</strong>
                      <small>Assigned access level</small>
                    </div>
                    <div className="sx-stat-icon violet">
                      <Icon name="key" size={21} />
                    </div>
                  </article>
                </section>

                <section className="sx-content-grid">
                  {renderProfileCard()}
                  {renderActivityCard(6)}
                </section>

                {user.role === 'admin' && renderAdminCard()}
              </>
            )}

            {activeTab === 'profile' && (
              <section style={{ maxWidth: 640 }}>
                {renderProfileCard()}
              </section>
            )}

            {activeTab === 'activity' && renderActivityCard()}

            {activeTab === 'users' && user.role === 'admin' && renderAdminCard()}
          </main>
        </div>
      </div>
    );
  }

  /* ======================================================================
     UNAUTHENTICATED CENTERED LOGIN / AUTH VIEW
     ====================================================================== */
  const [title, fields] = screens[page];
  const meta = screenMeta[page];
  const isOtpPage = page === 'verify' || page === 'device' || page === 'reset';

  return (
    <div className="sx-auth-shell">
      <main className="sx-auth-panel">
        <div className="sx-auth-brand-row">
          <a href="#login" onClick={(e) => { e.preventDefault(); go('login'); }}>
            <BrandLogo />
          </a>
        </div>

        <div className="sx-auth-card" key={page}>
          <div className="sx-auth-header">
            <h2>{title}</h2>
            <p>{meta.desc}</p>
            {isOtpPage && form.email && (
              <span className="sx-email-highlight">
                <Icon name="mail" size={13} />
                {form.email}
              </span>
            )}
          </div>

          <form onSubmit={submit} className="sx-form">
            {fields.map((f) => {
              if (f === 'otp') {
                return (
                  <div className="sx-field" key={page + f}>
                    <label className="sx-label">Verification code</label>
                    <OtpInput
                      value={form.otp || ''}
                      onChange={(val) => setForm({ ...form, otp: val })}
                    />
                    <span className="sx-otp-hint">
                      Enter or paste the 6-digit code from your registered email.
                    </span>
                  </div>
                );
              }

              const fieldLabel =
                f === 'name' ? 'Full name' :
                f === 'email' ? 'Email address' : 'Password';

              const fieldIcon =
                f === 'name' ? 'user' :
                f === 'email' ? 'mail' : 'lock';

              const fieldPlaceholder =
                f === 'name' ? 'Enter your full name' :
                f === 'email' ? 'name@example.com' :
                page === 'reset' ? 'Create a new password' : 'Enter your password';

              return (
                <div className="sx-field" key={page + f}>
                  <div className="sx-field-label-row">
                    <label className="sx-label" htmlFor={`sx-input-${f}`}>
                      {fieldLabel}
                    </label>
                    {page === 'login' && f === 'password' && (
                      <button
                        type="button"
                        className="sx-link-btn"
                        onClick={() => go('forgot')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  <div className="sx-input-wrap">
                    <span className="sx-input-icon">
                      <Icon name={fieldIcon} size={17} />
                    </span>
                    <input
                      id={`sx-input-${f}`}
                      required
                      className={`sx-input ${f === 'password' ? 'has-suffix' : ''}`}
                      type={
                        f === 'password'
                          ? (showPassword ? 'text' : 'password')
                          : f === 'email' ? 'email' : 'text'
                      }
                      autoComplete={
                        f === 'password'
                          ? (page === 'login' ? 'current-password' : 'new-password')
                          : f
                      }
                      placeholder={fieldPlaceholder}
                      value={form[f] || ''}
                      onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                    />
                    {f === 'password' && (
                      <button
                        type="button"
                        className="sx-input-toggle"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="submit"
              className="sx-btn sx-btn-primary sx-btn-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="sx-spinner" />
                  Please wait...
                </>
              ) : (
                <>
                  {meta.cta}
                  <Icon name="arrowRight" size={16} />
                </>
              )}
            </button>
          </form>

          {msg && (
            <div
              className={`sx-alert sx-form-alert ${msgType === 'success' ? 'sx-alert-success' : 'sx-alert-error'}`}
              role="status"
            >
              <Icon name={msgType === 'success' ? 'checkCircle' : 'alertCircle'} size={17} />
              <span>{msg}</span>
            </div>
          )}

          <div className="sx-auth-switch">
            {page === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button type="button" className="sx-link-btn" onClick={() => go('register')}>
                  Create account
                </button>
              </>
            ) : page === 'register' ? (
              <>
                Already have an account?{' '}
                <button type="button" className="sx-link-btn" onClick={() => go('login')}>
                  Sign in
                </button>
              </>
            ) : (
              <button
                type="button"
                className="sx-link-btn"
                onClick={() => go('login')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Icon name="arrowLeft" size={14} />
                Back to sign in
              </button>
            )}
          </div>

          <div className="sx-auth-note">
            <Icon name="shield" size={13} />
            <span>Never share your password or OTP with anyone</span>
          </div>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
