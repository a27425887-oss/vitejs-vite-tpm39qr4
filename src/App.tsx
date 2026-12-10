import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { supabase } from './supabase';
import './App.css';

type Row = Record<string, any>;

type Page =
  | 'داشبورد'
  | 'مشتریان'
  | 'محصولات'
  | 'سفارش‌ها'
  | 'گزارش مالی'
  | 'شعبه‌ها'
  | 'پروفایل'
  | 'تنظیمات';

const pages: { name: Page; icon: string }[] = [
  { name: 'داشبورد', icon: '⌂' },
  { name: 'مشتریان', icon: '♙' },
  { name: 'محصولات', icon: '▦' },
  { name: 'سفارش‌ها', icon: '▤' },
  { name: 'گزارش مالی', icon: '◫' },
  { name: 'شعبه‌ها', icon: '⌖' },
  { name: 'پروفایل', icon: '◉' },
  { name: 'تنظیمات', icon: '⚙' }
];

const baseInput: CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  margin: '6px 0',
  borderRadius: 10,
  border: '1px solid #35415c',
  background: '#10182a',
  color: '#fff',
  fontSize: 14,
  fontFamily: 'inherit',
  minWidth: 0
};

const primary: CSSProperties = {
  border: 0,
  borderRadius: 10,
  padding: '12px 18px',
  background: '#7657ed',
  color: '#fff',
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit'
};

const secondary: CSSProperties = {
  border: '1px solid #46516d',
  borderRadius: 10,
  padding: '10px 14px',
  background: '#202b42',
  color: '#e8eaff',
  cursor: 'pointer',
  fontFamily: 'inherit'
};

const panel: CSSProperties = {
  background: '#151e32',
  border: '1px solid #29344d',
  borderRadius: 16,
  padding: 18,
  marginBottom: 16,
  minWidth: 0
};

const labelStyle: CSSProperties = {
  display: 'block',
  color: '#aeb8ce',
  fontSize: 12,
  marginTop: 8
};

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = ''
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label style={labelStyle}>
      {label}
      <input
        style={baseInput}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
      />
    </label>
  );
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [orgId, setOrgId] = useState('');
  const [page, setPage] = useState<Page>('داشبورد');
  const [mode, setMode] = useState<'login' | 'forgot' | 'recovery'>('login');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [businessName, setBusinessName] = useState('NOVA BUSINESS ELITE');

  const [customers, setCustomers] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [branches, setBranches] = useState<Row[]>([]);
  const [search, setSearch] = useState('');

  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: ''
  });

  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    branch_id: ''
  });

  const [orderForm, setOrderForm] = useState({
    customer_id: '',
    total: '',
    status: 'pending',
    branch_id: ''
  });

  const [branchForm, setBranchForm] = useState({
    name: '',
    code: '',
    address: ''
  });

  const flash = (text: string) => setMessage(text);

  const loadOrganization = useCallback(async (userId: string) => {
    const membership = await supabase
      .from('nova_memberships')
      .select('organization_id,status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();

    if (membership.error) {
      flash('خطای دسترسی به عضویت سازمان: ' + membership.error.message);
      return '';
    }

    let id = membership.data?.organization_id as string | undefined;

    if (!id) {
      const owned = await supabase
        .from('nova_organizations')
        .select('id')
        .eq('owner_user_id', userId)
        .limit(1)
        .maybeSingle();

      if (owned.error) {
        flash('خطای دریافت سازمان: ' + owned.error.message);
        return '';
      }

      id = owned.data?.id;
    }

    if (!id) {
      flash('برای این حساب سازمان فعالی پیدا نشد. دسترسی عضویت یا حساب ورود را بررسی کن.');
      return '';
    }

    setOrgId(id);
    return id;
  }, []);

  const loadAll = useCallback(async (
    userId: string,
    organizationId: string
  ) => {
    const [c, p, o, b, profile] = await Promise.all([
      supabase
        .from('customers')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false }),

      supabase
        .from('products')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),

      supabase
        .from('orders')
        .select('*')
        .eq('organization_id', organizationId),

      supabase
        .from('nova_branches')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false }),

      supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
    ]);

    const errors = [
      c.error,
      p.error,
      o.error,
      b.error,
      profile.error
    ].filter(Boolean);

    if (c.error) {
      flash('خطا در دریافت مشتریان: ' + c.error.message);
    } else {
      setCustomers(c.data || []);
    }

    if (p.error) {
      flash('خطا در دریافت محصولات: ' + p.error.message);
    } else {
      setProducts(p.data || []);
    }

    if (o.error) {
      flash('خطا در دریافت سفارش‌ها: ' + o.error.message);
    } else {
      setOrders(o.data || []);
    }

    if (b.error) {
      flash('خطا در دریافت شعبه‌ها: ' + b.error.message);
    } else {
      setBranches(b.data || []);
    }

    if (profile.data?.business_name) {
      setBusinessName(profile.data.business_name);
    }

    if (!errors.length) setMessage('');
  }, []);

  const startSession = useCallback(async (u: any) => {
    setUser(u);
    const id = await loadOrganization(u.id);

    if (id) {
      await loadAll(u.id, id);
    }
  }, [loadOrganization, loadAll]);

  useEffect(() => {
    let alive = true;

    const recoveryLink = window.location.hash.includes('type=recovery');

    if (recoveryLink) {
      setMode('recovery');
    }

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!alive) return;

        if (event === 'PASSWORD_RECOVERY') {
          setMode('recovery');
          setUser(session?.user ?? null);
          setLoading(false);
        } else if (session?.user) {
          setUser(session.user);

          if (event === 'SIGNED_IN') {
            window.setTimeout(() => {
              if (alive) void startSession(session.user);
            }, 0);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setOrgId('');
          setCustomers([]);
          setProducts([]);
          setOrders([]);
          setBranches([]);
        }
      }
    );

    void (async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!alive) return;

      if (error) {
        flash('خطای دریافت نشست: ' + error.message);
      }

      if (data.session?.user) {
        setUser(data.session.user);

        if (!recoveryLink) {
          await startSession(data.session.user);
        }
      }

      if (alive) setLoading(false);
    })();

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [startSession]);

  async function login() {
    if (!email.trim() || !password) {
      return flash('ایمیل و رمز عبور را وارد کن.');
    }

    setBusy(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      flash('ورود ناموفق بود: ' + error.message);
    } else {
      await startSession(data.user);
    }

    setBusy(false);
  }

  async function sendRecovery() {
    if (!email.trim()) {
      return flash('ابتدا ایمیل حساب را وارد کن.');
    }

    setBusy(true);
    setMessage('');

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: window.location.origin }
    );

    flash(
      error
        ? 'ارسال ایمیل ناموفق بود: ' + error.message
        : 'لینک بازیابی ارسال شد. صندوق ورودی و Spam را بررسی کن.'
    );

    setBusy(false);
  }

  async function changePassword() {
    if (newPassword.length < 8) {
      return flash('رمز جدید باید حداقل ۸ کاراکتر باشد.');
    }

    setBusy(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    setBusy(false);

    if (error) {
      return flash('تغییر رمز ناموفق بود: ' + error.message);
    }

    setNewPassword('');
    await supabase.auth.signOut();

    window.history.replaceState(
      {},
      '',
      window.location.pathname
    );

    setMode('login');
    flash('رمز عبور تغییر کرد. اکنون وارد شو.');
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      flash('خروج ناموفق بود: ' + error.message);
    } else {
      setUser(null);
      setOrgId('');
      setPage('داشبورد');
      setMode('login');
    }
  }

  async function saveCustomer(e: FormEvent) {
    e.preventDefault();

    if (!customerForm.name.trim() || !orgId || !user) {
      return flash('نام مشتری یا سازمان کامل نیست.');
    }

    setBusy(true);

    const payload = {
      user_id: user.id,
      organization_id: orgId,
      name: customerForm.name.trim(),
      phone: customerForm.phone.trim() || null,
      email: customerForm.email.trim() || null
    };

    const { error } = await supabase
      .from('customers')
      .insert(payload);

    setBusy(false);

    if (error) {
      return flash('ثبت مشتری ناموفق بود: ' + error.message);
    }

    setCustomerForm({ name: '', phone: '', email: '' });
    flash('مشتری ثبت شد.');

    await loadAll(user.id, orgId);
  }

  async function saveProduct(e: FormEvent) {
    e.preventDefault();

    if (!productForm.name.trim() || !user) {
      return flash('نام محصول را وارد کن.');
    }

    const price = Number(productForm.price);
    const stock = Number(productForm.stock || 0);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return flash('قیمت و موجودی باید عدد معتبر و غیرمنفی باشند.');
    }

    setBusy(true);

    const payload: Row = {
      user_id: user.id,
      name: productForm.name.trim(),
      category: productForm.category.trim() || null,
      price,
      stock,
      branch_id: productForm.branch_id || null
    };

    const { error } = await supabase
      .from('products')
      .insert(payload);

    setBusy(false);

    if (error) {
      return flash('ثبت محصول ناموفق بود: ' + error.message);
    }

    setProductForm({
      name: '',
      category: '',
      price: '',
      stock: '',
      branch_id: ''
    });

    flash('محصول ثبت شد.');
    await loadAll(user.id, orgId);
  }

  async function saveOrder(e: FormEvent) {
    e.preventDefault();

    const total = Number(orderForm.total);

    if (
      !orderForm.customer_id ||
      !Number.isFinite(total) ||
      total < 0
    ) {
      return flash('مشتری و مبلغ معتبر را انتخاب کن.');
    }

    setBusy(true);

    const payload: Row = {
      user_id: user.id,
      organization_id: orgId,
      customer_id: orderForm.customer_id,
      total,
      status: orderForm.status,
      branch_id: orderForm.branch_id || null
    };

    const { error } = await supabase
      .from('orders')
      .insert(payload);

    setBusy(false);

    if (error) {
      return flash('ثبت سفارش ناموفق بود: ' + error.message);
    }

    setOrderForm({
      customer_id: '',
      total: '',
      status: 'pending',
      branch_id: ''
    });

    flash('سفارش ثبت شد.');
    await loadAll(user.id, orgId);
  }

  async function saveBranch(e: FormEvent) {
    e.preventDefault();

    if (!branchForm.name.trim() || !branchForm.code.trim()) {
      return flash('نام و کد شعبه الزامی است.');
    }

    setBusy(true);

    const { error } = await supabase
      .from('nova_branches')
      .insert({
        organization_id: orgId,
        name: branchForm.name.trim(),
        code: branchForm.code.trim(),
        address: branchForm.address.trim() || null,
        is_active: true
      });

    setBusy(false);

    if (error) {
      return flash('ثبت شعبه ناموفق بود: ' + error.message);
    }

    setBranchForm({ name: '', code: '', address: '' });
    flash('شعبه ثبت شد.');

    await loadAll(user.id, orgId);
  }

  async function removeRow(
    table: string,
    id: string,
    scope: 'org' | 'user'
  ) {
    if (!window.confirm('این مورد حذف شود؟')) return;

    let query: any = supabase
      .from(table)
      .delete()
      .eq('id', id);

    query = scope === 'org'
      ? query.eq('organization_id', orgId)
      : query.eq('user_id', user.id);

    const { error } = await query;

    if (error) {
      flash('حذف ناموفق بود: ' + error.message);
    } else {
      flash('مورد حذف شد.');
      await loadAll(user.id, orgId);
    }
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();

    if (!businessName.trim()) {
      return flash('نام کسب‌وکار را وارد کن.');
    }

    setBusy(true);

    const { error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          business_name: businessName.trim()
        },
        { onConflict: 'id' }
      );

    setBusy(false);

    flash(
      error
        ? 'ذخیره پروفایل ناموفق بود: ' + error.message
        : 'پروفایل ذخیره شد.'
    );
  }

  const revenue = useMemo(
    () => orders.reduce(
      (sum, item) => sum + Number(item.total || 0),
      0
    ),
    [orders]
  );

  const filteredCustomers = customers.filter(x =>
    `${x.name} ${x.phone || ''} ${x.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredProducts = products.filter(x =>
    `${x.name} ${x.category || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div
        dir="rtl"
        style={{
          padding: 40,
          color: '#fff',
          background: '#0b1020',
          minHeight: '100vh'
        }}
      >
        در حال بارگذاری NOVA...
      </div>
    );
  }

  if (mode === 'recovery') {
    return (
      <div dir="rtl" style={authPage}>
        <div style={authCard}>
          <h1 style={{ color: '#a48aff' }}>
            NOVA <span style={{ color: '#00d4aa' }}>ELITE</span>
          </h1>

          <h2>تعیین رمز عبور جدید</h2>
          <p>رمز جدید حداقل ۸ کاراکتر باشد.</p>

          <input
            style={baseInput}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="رمز عبور جدید"
          />

          <button
            style={{ ...primary, width: '100%', marginTop: 10 }}
            disabled={busy}
            onClick={changePassword}
          >
            {busy ? 'در حال ذخیره...' : 'ذخیره رمز جدید'}
          </button>

          {message && <p style={notice}>{message}</p>}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div dir="rtl" style={authPage}>
        <div style={authCard}>
          <h1 style={{ color: '#a48aff' }}>
            NOVA <span style={{ color: '#00d4aa' }}>ELITE</span>
          </h1>

          {mode === 'login' ? (
            <>
              <h2>ورود به حساب کاربری</h2>
              <p>برای ورود به پنل مدیریت اطلاعات خود را وارد کن.</p>

              <input
                style={baseInput}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ایمیل"
              />

              <input
                style={baseInput}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="رمز عبور"
              />

              <button
                style={{ ...primary, width: '100%', marginTop: 10 }}
                disabled={busy}
                onClick={login}
              >
                {busy ? 'در حال ورود...' : 'ورود'}
              </button>

              <button
                style={linkButton}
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
              <p>ایمیل حساب را وارد کن.</p>

              <input
                style={baseInput}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ایمیل حساب"
              />

              <button
                style={{ ...primary, width: '100%', marginTop: 10 }}
                disabled={busy}
                onClick={sendRecovery}
              >
                {busy ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
              </button>

              <button
                style={linkButton}
                onClick={() => {
                  setMode('login');
                  setMessage('');
                }}
              >
                بازگشت به ورود
              </button>
            </>
          )}

          {message && <p style={notice}>{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app" dir="rtl">
      <aside className="sidebar">
        <div className="brand">
          NOVA<span> ELITE</span>
        </div>

        <p className="side-label">منوی اصلی</p>

        {pages.map(item => (
          <button
            key={item.name}
            className={page === item.name ? 'nav active' : 'nav'}
            onClick={() => {
              setPage(item.name);
              setSearch('');
              setMessage('');
            }}
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </button>
        ))}

        <div className="sidebar-bottom">
          NOVA BUSINESS ELITE
          <button
            style={{ ...secondary, width: '100%', marginTop: 10 }}
            onClick={logout}
          >
            خروج از حساب
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">
              BUSINESS MANAGEMENT PLATFORM
            </span>
            <h2>{page}</h2>
          </div>

          <div className="profile">
            <span>{user.email}</span>
            <b>ن</b>
          </div>
        </header>

        {message && <div style={notice}>{message}</div>}

        {!orgId && (
          <section style={panel}>
            <h3>اتصال سازمان انجام نشد</h3>
            <p>
              پیام بالا را بررسی کن. اگر خطای دسترسی نمایش داده شده،
              باید سیاست‌های RLS دیتابیس اصلاح شوند.
            </p>

            <button
              style={secondary}
              onClick={async () => {
                const id = await loadOrganization(user.id);
                if (id) await loadAll(user.id, id);
              }}
            >
              تلاش دوباره
            </button>
          </section>
        )}

        {page === 'داشبورد' && (
          <>
            <section className="hero">
              <div>
                <span className="hero-tag