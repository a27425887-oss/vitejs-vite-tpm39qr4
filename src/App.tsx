
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import './App.css';

type Customer = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  created_at: string;
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [organizationId, setOrganizationId] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [active, setActive] = useState('داشبورد');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot' | 'recovery'>('login');

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setMode('recovery');
          setUser(session?.user ?? null);
          setLoading(false);
        } else if (session?.user) {
          setUser(session.user);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setOrganizationId('');
          setCustomers([]);
        }
      }
    );

    initialize();

    return () => listener.subscription.unsubscribe();
  }, []);

  async function initialize() {
    const recoveryLink = window.location.hash.includes('type=recovery');

    if (recoveryLink) {
      setMode('recovery');
    }

    const { data, error } = await supabase.auth.getSession();

    if (error) {
      setMessage('خطای دریافت نشست: ' + error.message);
    }

    if (data.session?.user) {
      setUser(data.session.user);
      if (!recoveryLink) {
        await loadOrganization(data.session.user.id);
      }
    }

    setLoading(false);
  }

  async function loadOrganization(userId: string) {
    const membership = await supabase
      .from('nova_memberships')
      .select('organization_id')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    let orgId = membership.data?.organization_id;

    if (!orgId) {
      const organization = await supabase
        .from('nova_organizations')
        .select('id')
        .eq('owner_user_id', userId)
        .limit(1)
        .maybeSingle();

      orgId = organization.data?.id;
    }

    if (!orgId) {
      setMessage('سازمان فعالی برای این حساب پیدا نشد.');
      return;
    }

    setOrganizationId(orgId);
    await loadCustomers(orgId);
  }

  async function loadCustomers(orgId = organizationId) {
    if (!orgId) return;

    const { data, error } = await supabase
      .from('customers')
      .select('id,name,phone,email,created_at')
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (error) {
      setMessage('خطا در دریافت مشتریان: ' + error.message);
      return;
    }

    setCustomers(data || []);
  }

  async function login() {
    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password
    });

    if (error) {
      setMessage('ورود ناموفق بود: ' + error.message);
      setLoading(false);
      return;
    }

    setUser(data.user);
    await loadOrganization(data.user.id);
    setLoading(false);
  }

  async function sendRecoveryEmail() {
    setMessage('');

    if (!loginEmail.trim()) {
      setMessage('ابتدا ایمیل حساب خود را وارد کن.');
      return;
    }

    setSaving(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      loginEmail.trim(),
      { redirectTo: window.location.origin }
    );

    setSaving(false);

    if (error) {
      setMessage('ارسال ایمیل ناموفق بود: ' + error.message);
      return;
    }

    setMessage('لینک بازیابی ارسال شد. صندوق ورودی و پوشه Spam را بررسی کن.');
  }

  async function changePassword() {
    if (newPassword.length < 8) {
      setMessage('رمز جدید باید حداقل ۸ کاراکتر باشد.');
      return;
    }

    setSaving(true);
    setMessage('');

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setSaving(false);

    if (error) {
      setMessage('تغییر رمز ناموفق بود: ' + error.message);
      return;
    }

    setNewPassword('');
    setMode('login');
    setMessage('رمز عبور با موفقیت تغییر کرد. اکنون می‌توانی وارد شوی.');

    await supabase.auth.signOut();
    window.history.replaceState({}, '', window.location.pathname);
  }

  async function addCustomer(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim() || !user || !organizationId) {
      setMessage('نام مشتری یا اطلاعات سازمان کامل نیست.');
      return;
    }

    setSaving(true);
    setMessage('');

    const { error } = await supabase.from('customers').insert({
      user_id: user.id,
      organization_id: organizationId,
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null
    });

    setSaving(false);

    if (error) {
      setMessage('ثبت مشتری ناموفق بود: ' + error.message);
      return;
    }

    setName('');
    setPhone('');
    setEmail('');
    setMessage('مشتری با موفقیت ثبت شد.');
    await loadCustomers();
  }

  async function deleteCustomer(id: string) {
    if (!window.confirm('این مشتری حذف شود؟')) return;

    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)
      .eq('organization_id', organizationId);

    if (error) {
      setMessage('حذف ناموفق بود: ' + error.message);
      return;
    }

    setMessage('مشتری حذف شد.');
    await loadCustomers();
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    setUser(null);
    setOrganizationId('');
    setCustomers([]);
    setMode('login');
    setActive('داشبورد');
  }

  if (loading) {
    return <div dir="rtl" style={{ padding: 40 }}>در حال بارگذاری NOVA...</div>;
  }

  if (mode === 'recovery') {
    return (
      <div dir="rtl" style={styles.loginPage}>
        <div style={styles.loginCard}>
          <h1 style={styles.logo}>NOVA <span>ELITE</span></h1>
          <h2>تعیین رمز عبور جدید</h2>
          <p>رمز عبور جدید خود را وارد کن.</p>
          <input
            style={styles.input}
            type="password"
            autoComplete="new-password"
            placeholder="رمز جدید، حداقل ۸ کاراکتر"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
          />
          <button
            style={styles.primary}
            disabled={saving}
            onClick={changePassword}
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره رمز جدید'}
          </button>
          {message && <p>{message}</p>}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div dir="rtl" style={styles.loginPage}>
        <div style={styles.loginCard}>
          <h1 style={styles.logo}>NOVA <span>ELITE</span></h1>

          {mode === 'login' ? (
            <>
              <h2>ورود به حساب کاربری</h2>
              <p>برای ورود به پنل مدیریت اطلاعات خود را وارد کن.</p>

              <input
                style={styles.input}
                type="email"
                placeholder="ایمیل"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
              />

              <input
                style={styles.input}
                type="password"
                autoComplete="current-password"
                placeholder="رمز عبور"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              <button
                style={styles.primary}
                disabled={saving}
                onClick={login}
              >
                ورود
              </button>

              <button
                style={styles.textButton}
                onClick={() => {
                  setMode('forgot');
                  setMessage('');
                }}
              >
                فراموشی رمز عبور؟
              </button>
            </>
          ) : (
            <>
              <h2>بازیابی رمز عبور</h2>
              <p>ایمیل حساب خود را وارد کن تا لینک بازیابی برایت ارسال شود.</p>

              <input
                style={styles.input}
                type="email"
                placeholder="ایمیل حساب کاربری"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
              />

              <button
                style={styles.primary}
                disabled={saving}
                onClick={sendRecoveryEmail}
              >
                {saving ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
              </button>

              <button
                style={styles.textButton}
                onClick={() => {
                  setMode('login');
                  setMessage('');
                }}
              >
                بازگشت به ورود
              </button>
            </>
          )}

          {message && <p style={styles.message}>{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app" dir="rtl">
      <aside className="sidebar">
        <div className="brand">NOVA<span> ELITE</span></div>
        <p className="side-label">منوی اصلی</p>

        {['داشبورد', 'مشتریان', 'محصولات', 'سفارش‌ها', 'گزارش مالی', 'شعبه‌ها', 'تنظیمات'].map(item => (
          <button
            key={item}
            className={active === item ? 'nav active' : 'nav'}
            onClick={() => setActive(item)}
          >
            <span>{item === 'مشتریان' ? '👥' : item === 'محصولات' ? '📦' : item === 'سفارش‌ها' ? '🧾' : item === 'داشبورد' ? '⌂' : '⚙️'}</span>
            <span>{item}</span>
          </button>
        ))}

        <div className="sidebar-bottom">
          NOVA BUSINESS ELITE
          <button style={styles.logout} onClick={logout}>خروج از حساب</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">BUSINESS MANAGEMENT PLATFORM</span>
            <h2>{active}</h2>
          </div>
          <div className="profile">
            <span>{user.email}</span>
            <b>ن</b>
          </div>
        </header>

        {message && <div style={styles.message}>{message}</div>}

        {active === 'داشبورد' && (
          <>
            <section className="hero">
              <div>
                <span className="hero-tag">SMART BUSINESS CONTROL</span>
                <h1>به NOVA BUSINESS ELITE خوش آمدید</h1>
                <p>مدیریت یکپارچه کسب‌وکار شما</p>
              </div>
              <div className="hero-symbol">N</div>
            </section>

            <div className="section-heading">
              <div><h3>نمای کلی مجموعه</h3><p>اطلاعات ثبت‌شده در سازمان</p></div>
            </div>

            <section className="stats">
              <div className="stat"><span>👥</span><p>مشتریان</p><strong>{customers.length}</strong><small>مشتریان ثبت‌شده</small></div>
              <div className="stat"><span>📦</span><p>محصولات</p><strong>—</strong><small>در انتظار اتصال</small></div>
              <div className="stat"><span>🧾</span><p>سفارش‌ها</p><strong>—</strong><small>در انتظار اتصال</small></div>
              <div className="stat"><span>💰</span><p>درآمد</p><strong>—</strong><small>در انتظار اتصال</small></div>
            </section>

            <section className="section-heading">
              <div><h3>مدیریت مشتریان</h3><p>ثبت و مشاهده اطلاعات مشتریان</p></div>
            </section>
            <button style={styles.primary} onClick={() => setActive('مشتریان')}>
              ورود به مدیریت مشتریان
            </button>
          </>
        )}

        {active === 'مشتریان' && (
          <>
            <section style={styles.panel}>
              <h3>ثبت مشتری جدید</h3>
              <form onSubmit={addCustomer}>
                <input style={styles.input} placeholder="نام و نام خانوادگی *" value={name} onChange={e => setName(e.target.value)} />
                <input style={styles.input} placeholder="شماره تماس" value={phone} onChange={e => setPhone(e.target.value)} />
                <input style={styles.input} type="email" placeholder="ایمیل مشتری" value={email} onChange={e => setEmail(e.target.value)} />
                <button style={styles.primary} type="submit" disabled={saving}>
                  {saving ? 'در حال ثبت...' : 'ثبت مشتری'}
                </button>
              </form>
            </section>

            <section style={styles.panel}>
              <div style={styles.listHeader}>
                <h3>فهرست مشتریان</h3>
                <button style={styles.secondary} onClick={() => loadCustomers()}>به‌روزرسانی</button>
              </div>

              <p>تعداد مشتریان: {customers.length}</p>

              {customers.length === 0 ? (
                <p>هنوز مشتری ثبت نشده است.</p>
              ) : customers.map(customer => (
                <div key={customer.id} style={styles.customer}>
                  <div>
                    <strong>{customer.name}</strong>
                    <p>{customer.phone || 'بدون شماره تماس'}</p>
                    <small>{customer.email || 'بدون ایمیل'}</small>
                  </div>
                  <button style={styles.delete} onClick={() => deleteCustomer(customer.id)}>حذف</button>
                </div>
              ))}
            </section>
          </>
        )}

        {active !== 'داشبورد' && active !== 'مشتریان' && (
          <section style={styles.panel}>
            <h2>{active}</h2>
            <p>این بخش در مرحله توسعه قرار دارد.</p>
            <button style={styles.secondary} onClick={() => setActive('داشبورد')}>
              بازگشت به داشبورد
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  loginPage: {
    minHeight: '100vh',
    background: '#0b1020',
    display: 'grid',
    placeItems: 'center',
    padding: 20,
    color: '#fff',
    fontFamily: 'Tahoma, sans-serif'
  },
  loginCard: {
    width: '100%',
    maxWidth: 420,
    background: '#151e32',
    border: '1px solid #29344d',
    borderRadius: 20,
    padding: 28
  },
  logo: { color: '#a48aff' },
  input: {
    width: '100%',
    padding: 14,
    margin: '8px 0',
    borderRadius: 10,
    border: '1px solid #35415c',
    background: '#10182a',
    color: '#fff',
    fontSize: 14
  },
  primary: {
    width: '100%',
    padding: 14,
    marginTop: 10,
    background: '#7657ed',
    color: '#fff',
    border: 0,
    borderRadius: 10,
    fontSize: 14,
    cursor: 'pointer'
  },
  secondary: {
    padding: '10px 15px',
    background: '#29344d',
    color: '#fff',
    border: 0,
    borderRadius: 9
  },
  textButton: {
    display: 'block',
    margin: '15px auto 0',
    padding: 10,
    color: '#bbaaff',
    background: 'transparent',
    border: 0,
    cursor: 'pointer'
  },
  panel: {
    background: '#151e32',
    border: '1px solid #29344d',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20
  },
  message: {
    background: '#202b42',
    color: '#d9d4ff',
    padding: 13,
    borderRadius: 10,
    marginTop: 15,
    lineHeight: 1.8
  },
  customer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderBottom: '1px solid #29344d'
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10
  },
  delete: {
    background: '#8b3347',
    color: '#fff',
    border: 0,
    borderRadius: 8,
    padding: '9px 13px'
  },
  logout: {
    display: 'block',
    marginTop: 12,
    padding: 9,
    border: '1px solid #4a5269',
    borderRadius: 8,
    background: 'transparent',
    color: '#c4cce0'
  }
};
