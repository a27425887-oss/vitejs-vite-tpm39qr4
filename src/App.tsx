
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { supabase } from './supabase';
import './App.css';

type Row = Record<string, any>;
type Page = 'dashboard' | 'customers' | 'products' | 'orders' | 'financial' | 'branches' | 'profile' | 'settings';
type AuthMode = 'login' | 'signup' | 'forgot' | 'recovery';

const colors = {
  navy: '#17213c',
  purple: '#7656e8',
  green: '#00a98f',
  bg: '#f5f6fb',
  border: '#e8eaf1',
  text: '#20243a',
  muted: '#777d91',
};

const card: React.CSSProperties = {
  background: '#fff',
  border: `1px solid ${colors.border}`,
  borderRadius: 16,
  padding: 20,
  marginBottom: 18,
};

const input: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px 14px',
  border: `1px solid ${colors.border}`,
  borderRadius: 10,
  fontSize: 14,
  marginTop: 7,
  marginBottom: 14,
  background: '#fff',
};

const primaryButton: React.CSSProperties = {
  background: colors.purple,
  color: '#fff',
  border: 0,
  borderRadius: 10,
  padding: '11px 17px',
  cursor: 'pointer',
  fontWeight: 700,
};

const secondaryButton: React.CSSProperties = {
  background: '#fff',
  color: colors.text,
  border: `1px solid ${colors.border}`,
  borderRadius: 10,
  padding: '10px 14px',
  cursor: 'pointer',
  fontWeight: 600,
};

const money = (value: unknown) =>
  `${Number(value || 0).toLocaleString('fa-IR')} تومان`;

const dateText = (value: unknown) => {
  if (!value) return '—';
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('fa-IR');
};

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
      {label}
      <input
        style={input}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  );
}

function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const [page, setPage] = useState<Page>('dashboard');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [organization, setOrganization] = useState<Row | null>(null);
  const [profile, setProfile] = useState<Row>({});
  const [businessName, setBusinessName] = useState('');

  const [customers, setCustomers] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [branches, setBranches] = useState<Row[]>([]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');

  const [branchName, setBranchName] = useState('');

  const user = session?.user;

  const notifyError = (reason: any) => {
    setError(reason?.message || 'خطایی رخ داد. دوباره تلاش کنید.');
    setMessage('');
  };

  const clearNotice = () => {
    setError('');
    setMessage('');
  };

  const loadOrganization = useCallback(async (userId: string) => {
    const { data: membership, error: membershipError } = await supabase
      .from('nova_memberships')
      .select('organization_id,role,status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();

    if (membershipError) throw membershipError;

    if (!membership?.organization_id) {
      setOrganization(null);
      return null;
    }

    const { data, error: organizationError } = await supabase
      .from('nova_organizations')
      .select('*')
      .eq('id', membership.organization_id)
      .maybeSingle();

    if (organizationError) throw organizationError;

    setOrganization(data || null);
    return data || null;
  }, []);

  const loadData = useCallback(async (userId: string) => {
    setBusy(true);
    clearNotice();

    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) throw profileError;

      setProfile(profileData || {});
      setBusinessName(profileData?.business_name || '');

      const org = await loadOrganization(userId);

      if (!org) {
        setCustomers([]);
        setProducts([]);
        setOrders([]);
        setBranches([]);
        return;
      }

      const [customerResult, productResult, orderResult, branchResult] =
        await Promise.all([
          supabase.from('customers')
            .select('*')
            .eq('organization_id', org.id)
            .order('created_at', { ascending: false }),

          supabase.from('products')
            .select('*')
            .eq('organization_id', org.id)
            .order('created_at', { ascending: false }),

          supabase.from('orders')
            .select('*')
            .eq('organization_id', org.id)
            .order('created_at', { ascending: false }),

          supabase.from('nova_branches')
            .select('*')
            .eq('organization_id', org.id)
            .order('created_at', { ascending: false }),
        ]);

      if (customerResult.error) throw customerResult.error;
      if (productResult.error) throw productResult.error;
      if (orderResult.error) throw orderResult.error;
      if (branchResult.error) throw branchResult.error;

      setCustomers(customerResult.data || []);
      setProducts(productResult.data || []);
      setOrders(orderResult.data || []);
      setBranches(branchResult.data || []);
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }, [loadOrganization]);

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const isRecovery = window.location.hash.includes('type=recovery');

      if (isRecovery) setAuthMode('recovery');

      const { data, error: sessionError } = await supabase.auth.getSession();

      if (!mounted) return;

      if (sessionError) notifyError(sessionError);

      setSession(data.session);

      if (data.session && !isRecovery) {
        await loadData(data.session.user.id);
      }

      setLoading(false);
    };

    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession(nextSession);

        if (event === 'PASSWORD_RECOVERY') {
          setAuthMode('recovery');
        }

        if (event === 'SIGNED_IN' && nextSession) {
          setAuthMode('login');
          loadData(nextSession.user.id);
        }
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadData]);

  async function handleAuth(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    clearNotice();

    try {
      if (authMode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
      }

      if (authMode === 'signup') {
        if (password.length < 6) {
          throw new Error('رمز عبور باید حداقل ۶ کاراکتر باشد.');
        }

        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), account_type: 'seller' },
          },
        });

        if (authError) throw authError;

        if (data.user && data.session) {
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user.id,
            account_type: 'seller',
            business_name: fullName.trim() || 'کسب‌وکار جدید',
          });

          if (profileError) throw profileError;
          setMessage('حساب کاربری ساخته شد.');
        } else {
          setMessage('ثبت‌نام انجام شد. ایمیل خود را برای تأیید حساب بررسی کنید.');
        }
      }

      if (authMode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: window.location.origin }
        );

        if (resetError) throw resetError;
        setMessage('لینک بازیابی رمز عبور ارسال شد.');
      }

      if (authMode === 'recovery') {
        if (newPassword.length < 6) {
          throw new Error('رمز جدید باید حداقل ۶ کاراکتر باشد.');
        }

        const { error: updateError } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (updateError) throw updateError;

        await supabase.auth.signOut();
        window.history.replaceState(null, '', window.location.pathname);
        setAuthMode('login');
        setPassword('');
        setNewPassword('');
        setMessage('رمز عبور تغییر کرد. اکنون وارد شوید.');
      }
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setOrganization(null);
    setCustomers([]);
    setProducts([]);
    setOrders([]);
    setBranches([]);
    setPage('dashboard');
    setAuthMode('login');
  }

  async function createOrganization() {
    if (!user) return;

    setBusy(true);
    clearNotice();

    try {
      const { data: org, error: organizationError } = await supabase
        .from('nova_organizations')
        .insert({
          name: businessName.trim() || 'کسب‌وکار NOVA',
          owner_user_id: user.id,
        })
        .select()
        .single();

      if (organizationError) throw organizationError;

      const { error: membershipError } = await supabase
        .from('nova_memberships')
        .insert({
          organization_id: org.id,
          user_id: user.id,
          role: 'owner',
          status: 'active',
        });

      if (membershipError) throw membershipError;

      await loadData(user.id);
      setMessage('فضای کسب‌وکار با موفقیت ایجاد شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function addCustomer(event: FormEvent) {
    event.preventDefault();
    if (!user || !organization) return;

    if (!customerName.trim()) {
      setError('نام مشتری را وارد کنید.');
      return;
    }

    setBusy(true);
    clearNotice();

    try {
      const { error: insertError } = await supabase.from('customers').insert({
        user_id: user.id,
        organization_id: organization.id,
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim() || null,
      });

      if (insertError) throw insertError;

      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      await loadData(user.id);
      setMessage('مشتری جدید ثبت شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function addProduct(event: FormEvent) {
    event.preventDefault();
    if (!user || !organization) return;

    if (!productName.trim()) {
      setError('نام محصول را وارد کنید.');
      return;
    }

    if (Number(productPrice) < 0 || Number(productStock) < 0) {
      setError('قیمت و موجودی نمی‌توانند منفی باشند.');
      return;
    }

    setBusy(true);
    clearNotice();

    try {
      const { error: insertError } = await supabase.from('products').insert({
        user_id: user.id,
        organization_id: organization.id,
        name: productName.trim(),
        category: productCategory.trim() || 'عمومی',
        price: Number(productPrice || 0),
        stock: Number(productStock || 0),
        is_published: false,
      });

      if (insertError) throw insertError;

      setProductName('');
      setProductCategory('');
      setProductPrice('');
      setProductStock('');
      await loadData(user.id);
      setMessage('محصول ثبت شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function addBranch(event: FormEvent) {
    event.preventDefault();
    if (!organization || !user) return;

    if (!branchName.trim()) {
      setError('نام شعبه را وارد کنید.');
      return;
    }

    setBusy(true);
    clearNotice();

    try {
      const { error: insertError } = await supabase.from('nova_branches').insert({
        organization_id: organization.id,
        name: branchName.trim(),
        code: `BR-${Date.now().toString().slice(-6)}`,
        is_active: true,
      });

      if (insertError) throw insertError;

      setBranchName('');
      await loadData(user.id);
      setMessage('شعبه جدید ثبت شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function deleteRecord(tableName: string, record: Row) {
    if (!user || !organization) return;

    if (!window.confirm('آیا از حذف این مورد مطمئن هستید؟')) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .eq('id', record.id)
        .eq('organization_id', organization.id);

      if (deleteError) throw deleteError;

      await loadData(user.id);
      setMessage('مورد انتخاب‌شده حذف شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function toggleProduct(product: Row) {
    if (!user || !organization) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_published: !product.is_published })
        .eq('id', product.id)
        .eq('organization_id', organization.id);

      if (updateError) throw updateError;

      await loadData(user.id);
      setMessage('وضعیت انتشار محصول تغییر کرد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function updateOrderStatus(order: Row, status: string) {
    if (!user || !organization) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', order.id)
        .eq('organization_id', organization.id);

      if (updateError) throw updateError;

      await loadData(user.id);
      setMessage('وضعیت سفارش به‌روزرسانی شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!user) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: saveError } = await supabase.from('profiles').upsert({
        id: user.id,
        business_name: businessName.trim(),
        account_type: profile.account_type || 'seller',
      });

      if (saveError) throw saveError;

      await loadData(user.id);
      setMessage('پروفایل ذخیره شد.');
    } catch (reason) {
      notifyError(reason);
    } finally {
      setBusy(false);
    }
  }

  const totalSales = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.total || 0), 0),
    [orders]
  );

  const totalStock = useMemo(
    () => products.reduce((sum, product) => sum + Number(product.stock || 0), 0),
    [products]
  );

  const pendingOrders = orders.filter(
    order => order.status === 'pending' || !order.status
  ).length;

  function stat(title: string, value: string, description: string) {
    return (
      <div
        key={title}
        style={{
          ...card,
          margin: 0,
          borderTop: `3px solid ${colors.purple}`,
        }}
      >
        <div style={{ color: colors.muted, fontSize: 13 }}>{title}</div>
        <div style={{ fontSize: 25, fontWeight: 900, margin: '12px 0' }}>
          {value}
        </div>
        <div style={{ color: colors.muted, fontSize: 12 }}>{description}</div>
      </div>
    );
  }

  function dataTable(
    headings: string[],
    rows: Row[],
    fields: string[],
    tableName?: string
  ) {
    return (
      <div style={{ overflowX: 'auto', marginTop: 15 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 520 }}>
          <thead>
            <tr>
              {headings.map(heading => (
                <th
                  key={heading}
                  style={{
                    textAlign: 'right',
                    padding: 12,
                    background: '#f7f7fb',
                    borderBottom: `1px solid ${colors.border}`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {heading}
                </th>
              ))}
              {tableName && <th style={{ padding: 12 }}>عملیات</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id}>
                {fields.map(field => (
                  <td
                    key={field}
                    style={{
                      padding: 12,
                      borderBottom: `1px solid ${colors.border}`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {field === 'price' || field === 'total'
                      ? money(row[field])
                      : field === 'created_at'
                        ? dateText(row[field])
                        : String(row[field] ?? '—')}
                  </td>
                ))}
                {tableName && (
                  <td style={{ padding: 10, whiteSpace: 'nowrap' }}>
                    <button
                      style={{ ...secondaryButton, color: '#c0392b' }}
                      onClick={() => deleteRecord(tableName, row)}
                    >
                      حذف
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td
                  colSpan={headings.length + (tableName ? 1 : 0)}
                  style={{ padding: 20, textAlign: 'center', color: colors.muted }}
                >
                  اطلاعاتی برای نمایش وجود ندارد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: colors.bg,
        color: colors.navy,
        direction: 'rtl',
      }}>
        در حال بارگذاری NOVA BUSINESS ELITE...
      </div>
    );
  }

  if (!session) {
    const authTitles: Record<AuthMode, string> = {
      login: 'ورود به حساب کاربری',
      signup: 'ایجاد حساب جدید',
      forgot: 'بازیابی رمز عبور',
      recovery: 'انتخاب رمز عبور جدید',
    };

    return (
      <main style={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${colors.navy}, #34305d)`,
        display: 'grid',
        placeItems: 'center',
        padding: 18,
        direction: 'rtl',
        fontFamily: 'Vazirmatn, Arial, sans-serif',
      }}>
        <section style={{
          ...card,
          width: '100%',
          maxWidth: 430,
          boxSizing: 'border-box',
          padding: 28,
        }}>
          <div style={{ textAlign: 'center', marginBottom: 25 }}>
            <div style={{ fontSize: 25, fontWeight: 900, color: colors.navy }}>
              NOVA <span style={{ color: colors.purple }}>BUSINESS</span>
            </div>
            <div style={{ color: colors.muted, fontSize: 11, letterSpacing: 2 }}>
              ELITE BUSINESS MANAGEMENT
            </div>
          </div>

          <h2 style={{ textAlign: 'center', fontSize: 20 }}>
            {authTitles[authMode]}
          </h2>

          {error && (
            <p style={{ color: '#b42318', background: '#fff0ef', padding: 12, borderRadius: 9 }}>
              {error}
            </p>
          )}

          {message && (
            <p style={{ color: '#16834b', background: '#edfff5', padding: 12, borderRadius: 9 }}>
              {message}
            </p>
          )}

          <form onSubmit={handleAuth}>
            {authMode === 'signup' && (
              <Field
                label="نام شما یا نام کسب‌وکار"
                value={fullName}
                onChange={setFullName}
              />
            )}

            {(authMode === 'login' || authMode === 'signup' || authMode === 'forgot') && (
              <Field
                label="ایمیل"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="name@example.com"
              />
            )}

            {(authMode === 'login' || authMode === 'signup') && (
              <Field
                label="رمز عبور"
                type="password"
                value={password}
                onChange={setPassword}
              />
            )}

            {authMode === 'recovery' && (
              <Field
                label="رمز عبور جدید"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
              />
            )}

            <button
              type="submit"
              disabled={busy}
              style={{ ...primaryButton, width: '100%', padding: 13 }}
            >
              {busy ? 'لطفاً صبر کنید...' :
                authMode === 'login' ? 'ورود' :
                authMode === 'signup' ? 'ثبت‌نام' :
                authMode === 'forgot' ? 'ارسال لینک بازیابی' :
                'ذخیره رمز جدید'}
            </button>
          </form>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            marginTop: 20,
            textAlign: 'center',
            fontSize: 13,
          }}>
            {authMode === 'login' && (
              <>
                <button style={linkButton} onClick={() => { clearNotice(); setAuthMode('signup'); }}>
                  حساب ندارید؟ ثبت‌نام کنید
                </button>
                <button style={linkButton} onClick={() => { clearNotice(); setAuthMode('forgot'); }}>
                  رمز عبور را فراموش کرده‌اید؟
                </button>
              </>
            )}
            {authMode !== 'login' && (
              <button style={linkButton} onClick={() => { clearNotice(); setAuthMode('login'); }}>
                بازگشت به ورود
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  const menu: { id: Page; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'داشبورد', icon: '⌂' },
    { id: 'customers', label: 'مشتریان', icon: '♙' },
    { id: 'products', label: 'محصولات', icon: '▦' },
    { id: 'orders', label: 'سفارش‌ها', icon: '▤' },
    { id: 'financial', label: 'گزارش مالی', icon: '◫' },
    { id: 'branches', label: 'شعبه‌ها', icon: '⌖' },
    { id: 'profile', label: 'پروفایل', icon: '◎' },
    { id: 'settings', label: 'تنظیمات', icon: '⚙' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: colors.bg,
      color: colors.text,
      direction: 'rtl',
      fontFamily: 'Vazirmatn, Arial, sans-serif',
    }}>
      <header style={{
        background: colors.navy,
        color: '#fff',
        padding: '17px 22px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 21 }}>
            NOVA BUSINESS ELITE
          </div>
          <div style={{ fontSize: 10, opacity: 0.7, letterSpacing: 2 }}>
            BUSINESS MANAGEMENT PLATFORM
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12 }}>{user?.email}</span>
          <button style={secondaryButton} onClick={logout}>خروج</button>
        </div>
      </header>

      <div style={{
        display: 'flex',
        minHeight: 'calc(100vh - 75px)',
        alignItems: 'stretch',
      }}>
        <aside style={{
          width: 205,
          minWidth: 150,
          background: '#fff',
          borderLeft: `1px solid ${colors.border}`,
          padding: 12,
        }}>
          <div style={{ fontWeight: 800, padding: '15px 10px', color: colors.purple }}>
            منوی اصلی
          </div>
          {menu.map(item => (
            <button
              key={item.id}
              onClick={() => { clearNotice(); setPage(item.id); }}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'right',
                border: 0,
                borderRadius: 9,
                padding: '12px 10px',
                marginBottom: 5,
                cursor: 'pointer',
                background: page === item.id ? '#f0edff' : 'transparent',
                color: page === item.id ? colors.purple : colors.text,
                fontWeight: page === item.id ? 800 : 500,
              }}
            >
              <span style={{ marginLeft: 9 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </aside>

        <main style={{
          flex: 1,
          minWidth: 0,
          padding: 20,
          maxWidth: 1450,
          margin: '0 auto',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 18,
          }}>
            <div>
              <h1 style={{ fontSize: 22, margin: 0 }}>
                {menu.find(item => item.id === page)?.label}
              </h1>
              <p style={{ color: colors.muted, fontSize: 12, margin: '5px 0' }}>
                مدیریت هوشمند و یکپارچه کسب‌وکار
              </p>
            </div>
            <button
              style={secondaryButton}
              disabled={busy}
              onClick={() => loadData(user.id)}
            >
              ↻ به‌روزرسانی
            </button>
          </div>

          {error && (
            <div style={{ ...card, color: '#b42318', background: '#fff5f4' }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{ ...card, color: '#16834b', background: '#effcf5' }}>
              {message}
            </div>
          )}

          {busy && (
            <div style={{ color: colors.muted, marginBottom: 12, fontSize: 13 }}>
              در حال انجام عملیات...
            </div>
          )}

          {!organization && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>راه‌اندازی فضای کسب‌وکار</h2>
              <p style={{ color: colors.muted, fontSize: 13 }}>
                برای شروع، نام کسب‌وکار خود را وارد کنید و فضای مدیریت را بسازید.
              </p>
              <Field
                label="نام کسب‌وکار"
                value={businessName}
                onChange={setBusinessName}
                placeholder="مثلاً شرکت نووا"
              />
              <button
                style={primaryButton}
                disabled={busy}
                onClick={createOrganization}
              >
                ایجاد فضای کسب‌وکار
              </button>
            </section>
          )}

          {page === 'dashboard' && organization && (
            <>
              <section style={{
                ...card,
                background: `linear-gradient(110deg, ${colors.navy}, #39336a)`,
                color: '#fff',
                padding: 26,
              }}>
                <h2 style={{ marginTop: 0 }}>به NOVA BUSINESS ELITE خوش آمدید</h2>
                <p style={{ opacity: 0.8, fontSize: 13 }}>
                  فضای یکپارچه مدیریت مشتریان، محصولات و سفارش‌های شما.
                </p>
                <strong>{organization.name}</strong>
              </section>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
                gap: 14,
              }}>
                {stat('مشتریان', String(customers.length), 'مشتریان ثبت‌شده')}
                {stat('محصولات', String(products.length), 'محصولات کسب‌وکار')}
                {stat('موجودی کل', String(totalStock), 'تعداد کالاهای موجود')}
                {stat('سفارش‌ها', String(orders.length), 'تمام سفارش‌ها')}
                {stat('در انتظار بررسی', String(pendingOrders), 'سفارش‌های باز')}
                {stat('مجموع فروش', money(totalSales), 'بر اساس سفارش‌ها')}
              </div>
            </>
          )}

          {page === 'customers' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>مدیریت مشتریان</h2>
              <form onSubmit={addCustomer}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))',
                  gap: 12,
                }}>
                  <Field label="نام مشتری" value={customerName} onChange={setCustomerName} />
                  <Field label="شماره تماس" value={customerPhone} onChange={setCustomerPhone} />
                  <Field label="ایمیل" type="email" value={customerEmail} onChange={setCustomerEmail} />
                </div>
                <button style={primaryButton} disabled={busy || !organization}>
                  افزودن مشتری
                </button>
              </form>
              {dataTable(
                ['نام مشتری', 'شماره تماس', 'ایمیل'],
                customers,
                ['name', 'phone', 'email'],
                'customers'
              )}
            </section>
          )}

          {page === 'products' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>مدیریت محصولات</h2>
              <form onSubmit={addProduct}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
                  gap: 12,
                }}>
                  <Field label="نام محصول" value={productName} onChange={setProductName} />
                  <Field label="دسته‌بندی" value={productCategory} onChange={setProductCategory} />
                  <Field label="قیمت به تومان" type="number" value={productPrice} onChange={setProductPrice} />
                  <Field label="موجودی" type="number" value={productStock} onChange={setProductStock} />
                </div>
                <button style={primaryButton} disabled={busy || !organization}>
                  ثبت محصول
                </button>
              </form>

              <div style={{ overflowX: 'auto', marginTop: 20 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650 }}>
                  <thead>
                    <tr>
                      {['نام', 'دسته‌بندی', 'قیمت', 'موجودی', 'وضعیت', 'عملیات'].map(title => (
                        <th key={title} style={{ textAlign: 'right', padding: 12, background: '#f7f7fb' }}>
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td style={{ padding: 11 }}>{product.name}</td>
                        <td style={{ padding: 11 }}>{product.category || 'عمومی'}</td>
                        <td style={{ padding: 11 }}>{money(product.price)}</td>
                        <td style={{ padding: 11 }}>{product.stock}</td>
                        <td style={{ padding: 11 }}>
                          {product.is_published ? 'منتشرشده' : 'پیش‌نویس'}
                        </td>
                        <td style={{ padding: 11, whiteSpace: 'nowrap' }}>
                          <button style={secondaryButton} onClick={() => toggleProduct(product)}>
                            {product.is_published ? 'لغو انتشار' : 'انتشار'}
                          </button>
                          <button
                            style={{ ...secondaryButton, color: '#c0392b', marginRight: 5 }}
                            onClick={() => deleteRecord('products', product)}
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!products.length && (
                      <tr>
                        <td colSpan={6} style={{ padding: 20, textAlign: 'center' }}>
                          هنوز محصولی ثبت نشده است.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'orders' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>مدیریت سفارش‌ها</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650 }}>
                  <thead>
                    <tr>
                      {['شناسه', 'مبلغ', 'تاریخ', 'وضعیت', 'تغییر وضعیت'].map(title => (
                        <th key={title} style={{ textAlign: 'right', padding: 12, background: '#f7f7fb' }}>
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td style={{ padding: 11 }}>{String(order.id).slice(0, 8)}</td>
                        <td style={{ padding: 11 }}>{money(order.total)}</td>
                        <td style={{ padding: 11 }}>{dateText(order.created_at)}</td>
                        <td style={{ padding: 11 }}>{order.status || 'pending'}</td>
                        <td style={{ padding: 11 }}>
                          <select
                            style={{ ...input, minWidth: 140, margin: 0 }}
                            value={order.status || 'pending'}
                            onChange={event => updateOrderStatus(order, event.target.value)}
                          >
                            <option value="pending">در انتظار</option>
                            <option value="processing">در حال پردازش</option>
                            <option value="shipped">ارسال‌شده</option>
                            <option value="completed">تکمیل‌شده</option>
                            <option value="cancelled">لغوشده</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {!orders.length && (
                      <tr>
                        <td colSpan={5} style={{ padding: 20, textAlign: 'center' }}>
                          سفارشی ثبت نشده است.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'financial' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>گزارش مالی</h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
                gap: 14,
              }}>
                {stat('مجموع سفارش‌ها', money(totalSales), 'مجموع مبلغ سفارش‌های ثبت‌شده')}
                {stat('تعداد سفارش‌ها', String(orders.length), 'تمام وضعیت‌ها')}
                {stat('میانگین سفارش', money(orders.length ? totalSales / orders.length : 0), 'میانگین مبلغ سفارش')}
                {stat('سفارش تکمیل‌شده', String(orders.filter(o => o.status === 'completed').length), 'سفارش‌های تکمیل‌شده')}
              </div>
              <p style={{ color: colors.muted, fontSize: 12, marginTop: 18 }}>
                این گزارش بر اساس اطلاعات موجود در جدول سفارش‌ها محاسبه می‌شود و جایگزین حسابداری رسمی نیست.
              </p>
            </section>
          )}

          {page === 'branches' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>مدیریت شعبه‌ها</h2>
              <form onSubmit={addBranch}>
                <Field label="نام شعبه جدید" value={branchName} onChange={setBranchName} />
                <button style={primaryButton} disabled={busy || !organization}>
                  افزودن شعبه
                </button>
              </form>
              {dataTable(
                ['نام شعبه', 'کد شعبه', 'وضعیت'],
                branches,
                ['name', 'code', 'is_active'],
                'nova_branches'
              )}
            </section>
          )}

          {page === 'profile' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>پروفایل کسب‌وکار</h2>
              <form onSubmit={saveProfile}>
                <Field
                  label="نام کسب‌وکار"
                  value={businessName}
                  onChange={setBusinessName}
                />
                <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
                  ایمیل حساب
                  <input style={input} value={user?.email || ''} readOnly />
                </label>
                <button style={primaryButton} disabled={busy}>
                  ذخیره تغییرات
                </button>
              </form>
              <p style={{ color: colors.muted, fontSize: 12 }}>
                نوع حساب: {profile.account_type || 'seller'}
              </p>
            </section>
          )}

          {page === 'settings' && (
            <section style={card}>
              <h2 style={{ marginTop: 0 }}>تنظیمات حساب</h2>
              <p>ایمیل: {user?.email}</p>
              <p>نام کسب‌وکار: {organization?.name || 'هنوز ایجاد نشده'}</p>
              <p>شناسه حساب: {user?.id}</p>
              <button style={secondaryButton} onClick={() => loadData(user.id)}>
                همگام‌سازی اطلاعات
              </button>
              <button
                style={{ ...secondaryButton, color: '#c0392b', marginRight: 8 }}
                onClick={logout}
              >
                خروج از حساب
              </button>
            </section>
          )}

          <footer style={{
            textAlign: 'center',
            color: colors.muted,
            fontSize: 11,
            padding: 25,
          }}>
            NOVA BUSINESS ELITE · Business Management Platform
          </footer>
        </main>
      </div>
    </div>
  );
}

const linkButton: React.CSSProperties = {
  border: 0,
  background: 'transparent',
  color: colors.purple,
  cursor: 'pointer',
  fontWeight: 700,
  padding: 5,
};

export default App;
