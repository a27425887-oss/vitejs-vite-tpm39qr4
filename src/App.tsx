
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, CSSProperties } from 'react';
import { supabase } from './supabase';

type Page =
  | 'dashboard' | 'customers' | 'products' | 'orders'
  | 'financial' | 'branches' | 'store' | 'buyerOrders'
  | 'profile' | 'settings' | 'subscription';

type Row = Record<string, any>;
type AuthMode = 'login' | 'signup' | 'forgot' | 'recovery';

const S: Record<string, CSSProperties> = {
  app: { minHeight: '100vh', background: '#f4f6fb', color: '#20243a', fontFamily: 'Arial,sans-serif', direction: 'rtl' },
  header: { background: '#171b35', color: 'white', padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
  brand: { fontSize: 22, fontWeight: 900, letterSpacing: 1 },
  nav: { display: 'flex', gap: 8, padding: 12, overflowX: 'auto', background: 'white', borderBottom: '1px solid #e6e8f0' },
  content: { maxWidth: 1250, margin: 'auto', padding: 20 },
  card: { background: 'white', border: '1px solid #eaecf3', borderRadius: 16, padding: 18, marginBottom: 15, boxShadow: '0 4px 16px #20243a08' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 13 },
  input: { width: '100%', boxSizing: 'border-box', padding: 12, border: '1px solid #dfe2ec', borderRadius: 10, margin: '6px 0 13px', fontSize: 15 },
  label: { display: 'block', fontWeight: 700, fontSize: 13 },
  button: { border: 0, borderRadius: 10, padding: '11px 15px', background: '#7656e8', color: 'white', fontWeight: 700, cursor: 'pointer' },
  secondary: { border: '1px solid #e2e4ed', borderRadius: 10, padding: '10px 14px', background: 'white', color: '#333', cursor: 'pointer' },
  muted: { color: '#777d91', fontSize: 13 },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 520 },
  cell: { textAlign: 'right', padding: 12, borderBottom: '1px solid #edf0f5', whiteSpace: 'nowrap' },
};

const money = (v: any) =>
  Number(v || 0).toLocaleString('fa-IR') + ' تومان';

const dateText = (v: any) => {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('fa-IR');
};

function Field({
  label, value, onChange, type = 'text', placeholder = '',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label style={S.label}>
      {label}
      <input
        style={S.input}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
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
  const [accountType, setAccountType] = useState<'seller' | 'buyer'>('seller');

  const [page, setPage] = useState<Page>('dashboard');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [organization, setOrganization] = useState<Row | null>(null);
  const [profile, setProfile] = useState<Row>({});
  const [businessName, setBusinessName] = useState('');
  const [storePublic, setStorePublic] = useState(false);

  const [customers, setCustomers] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [branches, setBranches] = useState<Row[]>([]);
  const [publicProducts, setPublicProducts] = useState<Row[]>([]);
  const [sellerNames, setSellerNames] = useState<Record<string, string>>({});
  const [buyerOrders, setBuyerOrders] = useState<Row[]>([]);
  const [orderItems, setOrderItems] = useState<Row[]>([]);

  const [cart, setCart] = useState<Row[]>([]);
  const [storeFilter, setStoreFilter] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');

  const [branchName, setBranchName] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  const user = session?.user;
  const isBuyer = profile.account_type === 'buyer';

  const fail = (e: any) => {
    setError(e?.message || 'خطایی رخ داد. دوباره تلاش کنید.');
    setMessage('');
  };

  const clearNotice = () => {
    setError('');
    setMessage('');
  };

  const loadOrganization = useCallback(async (userId: string) => {
    const { data: membership, error: me } = await supabase
      .from('nova_memberships')
      .select('organization_id,role,status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();

    if (me) throw me;

    if (!membership?.organization_id) {
      setOrganization(null);
      return null;
    }

    const { data, error: oe } = await supabase
      .from('nova_organizations')
      .select('*')
      .eq('id', membership.organization_id)
      .maybeSingle();

    if (oe) throw oe;
    setOrganization(data || null);
    return data || null;
  }, []);

  const loadPublicProducts = useCallback(async () => {
    const { data, error: e } = await supabase
      .from('products')
      .select('*')
      .eq('is_published', true)
      .gt('stock', 0)
      .order('created_at', { ascending: false });

    if (e) throw e;

    const rows = data || [];
    setPublicProducts(rows);

    const ownerIds = [...new Set(rows.map(p => p.user_id).filter(Boolean))];

    if (ownerIds.length) {
      const { data: sellers, error: pe } = await supabase
        .from('profiles')
        .select('id,business_name')
        .in('id', ownerIds)
        .eq('is_store_public', true);

      if (pe) throw pe;

      const names: Record<string, string> = {};
      (sellers || []).forEach(s => {
        names[s.id] = s.business_name || 'فروشنده NOVA';
      });
      setSellerNames(names);
    } else {
      setSellerNames({});
    }
  }, []);

  const loadBuyerOrders = useCallback(async (userId: string) => {
    const { data, error: e } = await supabase
      .from('orders')
      .select('*')
      .eq('buyer_user_id', userId)
      .order('created_at', { ascending: false });

    if (e) throw e;
    setBuyerOrders(data || []);
  }, []);

  const loadData = useCallback(async (userId: string) => {
    setBusy(true);
    clearNotice();

    try {
      const { data: p, error: pe } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (pe) throw pe;

      const currentProfile = p || {};
      setProfile(currentProfile);
      setBusinessName(currentProfile.business_name || '');
      setStorePublic(Boolean(currentProfile.is_store_public));

      if (currentProfile.account_type === 'buyer') {
        setOrganization(null);
        await loadBuyerOrders(userId);
        await loadPublicProducts();
        setPage('store');
        return;
      }

      const org = await loadOrganization(userId);

      if (!org) {
        setCustomers([]);
        setProducts([]);
        setOrders([]);
        setBranches([]);
        return;
      }

      const [c, pr, o, b] = await Promise.all([
        supabase.from('customers').select('*')
          .eq('organization_id', org.id)
          .order('created_at', { ascending: false }),
        supabase.from('products').select('*')
          .eq('organization_id', org.id)
          .order('created_at', { ascending: false }),
        supabase.from('orders').select('*')
          .eq('organization_id', org.id)
          .order('created_at', { ascending: false }),
        supabase.from('nova_branches').select('*')
          .eq('organization_id', org.id)
          .order('created_at', { ascending: false }),
      ]);

      if (c.error) throw c.error;
      if (pr.error) throw pr.error;
      if (o.error) throw o.error;
      if (b.error) throw b.error;

      setCustomers(c.data || []);
      setProducts(pr.data || []);
      setOrders(o.data || []);
      setBranches(b.data || []);
      await loadPublicProducts();
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }, [loadOrganization, loadPublicProducts, loadBuyerOrders]);

  useEffect(() => {
    const recovery = window.location.hash.includes('type=recovery');
    if (recovery) setAuthMode('recovery');

    let mounted = true;

    supabase.auth.getSession().then(({ data, error: e }) => {
      if (!mounted) return;
      if (e) fail(e);
      setSession(data.session);
      if (data.session && !recovery) {
        loadData(data.session.user.id);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);

      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('recovery');
      }

      if (event === 'SIGNED_IN' && nextSession) {
        loadData(nextSession.user.id);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadData]);

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    clearNotice();

    try {
      if (authMode === 'login') {
        const { error: e1 } = await supabase.auth.signInWithPassword({ email, password });
        if (e1) throw e1;
      }

      if (authMode === 'signup') {
        if (password.length < 6) throw new Error('رمز عبور باید حداقل ۶ کاراکتر باشد.');

        const { data, error: e1 } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              account_type: accountType,
            },
          },
        });

        if (e1) throw e1;

        if (data.user && data.session) {
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user.id,
            account_type: accountType,
            business_name: accountType === 'seller' ? (fullName || 'کسب‌وکار جدید') : 'خریدار',
          });

          if (profileError) throw profileError;
          setMessage('حساب شما ساخته شد.');
        } else {
          setMessage('ثبت‌نام انجام شد. ایمیل خود را برای تأیید حساب بررسی کنید.');
        }
      }

      if (authMode === 'forgot') {
        const { error: e1 } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (e1) throw e1;
        setMessage('لینک بازیابی رمز عبور ارسال شد.');
      }

      if (authMode === 'recovery') {
        if (newPassword.length < 6) throw new Error('رمز جدید باید حداقل ۶ کاراکتر باشد.');
        const { error: e1 } = await supabase.auth.updateUser({ password: newPassword });
        if (e1) throw e1;
        await supabase.auth.signOut();
        window.history.replaceState(null, '', window.location.pathname);
        setAuthMode('login');
        setMessage('رمز عبور تغییر کرد. اکنون وارد شوید.');
      }
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setOrganization(null);
    setPage('dashboard');
    setCart([]);
  }

  async function createOrganization() {
    if (!user) return;
    setBusy(true);
    clearNotice();

    try {
      const name = businessName.trim() || 'کسب‌وکار NOVA';

      const { data: org, error: oe } = await supabase
        .from('nova_organizations')
        .insert({ name, owner_user_id: user.id })
        .select()
        .single();

      if (oe) throw oe;

      const { error: me } = await supabase
        .from('nova_memberships')
        .insert({
          organization_id: org.id,
          user_id: user.id,
          role: 'owner',
          status: 'active',
        });

      if (me) throw me;

      setMessage('فضای کسب‌وکار ساخته شد.');
      await loadData(user.id);
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function addCustomer(e: FormEvent) {
    e.preventDefault();
    if (!user || !organization) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: e1 } = await supabase.from('customers').insert({
        user_id: user.id,
        organization_id: organization.id,
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim() || null,
      });

      if (e1) throw e1;

      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      await loadData(user.id);
      setMessage('مشتری اضافه شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function addProduct(e: FormEvent) {
    e.preventDefault();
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
      const { error: e1 } = await supabase.from('products').insert({
        user_id: user.id,
        organization_id: organization.id,
        name: productName.trim(),
        category: productCategory.trim() || 'عمومی',
        price: Number(productPrice),
        stock: Number(productStock || 0),
        is_published: false,
      });

      if (e1) throw e1;

      setProductName('');
      setProductCategory('');
      setProductPrice('');
      setProductStock('');
      await loadData(user.id);
      setMessage('محصول ثبت شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function togglePublish(product: Row) {
    if (!user || !organization) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: e1 } = await supabase
        .from('products')
        .update({ is_published: !product.is_published })
        .eq('id', product.id)
        .eq('organization_id', organization.id);

      if (e1) throw e1;

      await loadData(user.id);
      setMessage(product.is_published ? 'محصول از فروشگاه برداشته شد.' : 'محصول منتشر شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function addBranch(e: FormEvent) {
    e.preventDefault();
    if (!organization) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: e1 } = await supabase.from('nova_branches').insert({
        organization_id: organization.id,
        name: branchName.trim(),
        code: 'BR-' + Date.now().toString().slice(-6),
        is_active: true,
      });

      if (e1) throw e1;

      setBranchName('');
      await loadData(user.id);
      setMessage('شعبه اضافه شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function deleteRow(tableName: string, row: Row) {
    if (!user || !organization) return;
    if (!window.confirm('از حذف این مورد مطمئن هستید؟')) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: e1 } = await supabase
        .from(tableName)
        .delete()
        .eq('id', row.id)
        .eq('organization_id', organization.id);

      if (e1) throw e1;

      await loadData(user.id);
      setMessage('مورد انتخاب‌شده حذف شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function updateOrderStatus(order: Row, status: string) {
    if (!user || !organization) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: e1 } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', order.id)
        .eq('organization_id', organization.id);

      if (e1) throw e1;

      await loadData(user.id);
      setMessage('وضعیت سفارش به‌روزرسانی شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (!user) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: e1 } = await supabase.from('profiles').upsert({
        id: user.id,
        business_name: businessName.trim(),
        account_type: profile.account_type || 'seller',
        is_store_public: storePublic,
      });

      if (e1) throw e1;

      await loadData(user.id);
      setMessage('پروفایل ذخیره شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function refreshStore() {
    setBusy(true);
    clearNotice();

    try {
      await loadPublicProducts();
      setMessage('فروشگاه به‌روزرسانی شد.');
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  function addToCart(product: Row) {
    if (Number(product.stock) < 1) {
      setError('این محصول موجود نیست.');
      return;
    }

    if (cart.length && cart[0].organization_id !== product.organization_id) {
      setError('برای هر سفارش فقط محصولات یک فروشنده را انتخاب کنید. ابتدا سبد فعلی را خالی کنید.');
      return;
    }

    setCart(old => {
      const existing = old.find(p => p.id === product.id);
      if (existing) {
        return old.map(p =>
          p.id === product.id
            ? { ...p, quantity: Math.min(Number(p.quantity) + 1, Number(product.stock)) }
            : p
        );
      }
      return [...old, { ...product, quantity: 1 }];
    });

    setMessage('محصول به سبد خرید اضافه شد.');
    setError('');
  }

  function changeQuantity(productId: string, amount: number) {
    setCart(old =>
      old
        .map(p => p.id === productId
          ? { ...p, quantity: Math.min(Number(p.stock), Math.max(0, Number(p.quantity) + amount)) }
          : p
        )
        .filter(p => p.quantity > 0)
    );
  }

  const cartTotal = useMemo(
    () => cart.reduce((sum, p) => sum + Number(p.price) * Number(p.quantity), 0),
    [cart]
  );

  async function checkout() {
    if (!user) {
      setMessage('برای ثبت سفارش ابتدا وارد حساب خریدار شوید.');
      setAuthMode('login');
      return;
    }

    if (!cart.length) {
      setError('سبد خرید خالی است.');
      return;
    }

    const organizationId = cart[0].organization_id;

    setBusy(true);
    clearNotice();

    try {
      const { data, error: e1 } = await supabase.rpc('nova_checkout', {
        p_organization_id: organizationId,
        p_items: cart.map(p => ({
          product_id: p.id,
          quantity: Number(p.quantity),
        })),
      });

      if (e1) throw e1;

      setCart([]);
      await loadBuyerOrders(user.id);
      setPage('buyerOrders');
      setMessage('سفارش با موفقیت ثبت شد. شناسه سفارش: ' + String(data));
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function loadOrderItems(orderId: string) {
    setSelectedOrder(orderId);
    setBusy(true);
    clearNotice();

    try {
      const { data, error: e1 } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId);

      if (e1) throw e1;
      setOrderItems(data || []);
    } catch (e: any) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  const totalSales = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    [orders]
  );

  const totalStock = useMemo(
    () => products.reduce((sum, p) => sum + Number(p.stock || 0), 0),
    [products]
  );

  const pendingOrders = orders.filter(o => o.status === 'pending').length;

  function stat(title: string, value: string, detail: string) {
    return (
      <div style={S.card}>
        <div style={S.muted}>{title}</div>
        <div style={{ fontSize: 25, fontWeight: 900, margin: '12px 0' }}>{value}</div>
        <div style={S.muted}>{detail}</div>
      </div>
    );
  }

  function table(
    headings: string[],
    rows: Row[],
    fields: string[],
    deleteTable?: string
  ) {
    return (
      <div style={S.tableWrap}>
        <table style={S.table}>
          <thead>
            <tr>
              {headings.map(h => <th key={h} style={S.cell}>{h}</th>)}
              {deleteTable && <th style={S.cell}>عملیات</th>}
            </tr>
          </thead>
          <tbody>
            {!rows.length ? (
              <tr>
                <td style={S.cell} colSpan={headings.length + (deleteTable ? 1 : 0)}>
                  هنوز موردی ثبت نشده است.
                </td>
              </tr>
            ) : rows.map(row => (
              <tr key={row.id}>
                {fields.map(field => (
                  <td key={field} style={S.cell}>
                    {field === 'created_at' ? dateText(row[field]) :
                      field === 'price' || field === 'total' || field === 'unit_price'
                        ? money(row[field])
                        : String(row[field] ?? '—')}
                  </td>
                ))}
                {deleteTable && (
                  <td style={S.cell}>
                    <button style={{ ...S.secondary, color: '#c33' }} onClick={() => deleteRow(deleteTable, row)}>
                      حذف
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (loading) {
    return <div style={{ ...S.app, padding: 40, textAlign: 'center' }}>در حال بارگذاری NOVA...</div>;
  }

  if (authMode === 'recovery' || !session) {
    const title =
      authMode === 'login' ? 'ورود به حساب' :
      authMode === 'signup' ? 'ساخت حساب جدید' :
      authMode === 'forgot' ? 'بازیابی رمز عبور' :
      'تعیین رمز عبور جدید';

    return (
      <main style={{ ...S.app, display: 'grid', placeItems: 'center', padding: 18 }}>
        <div style={{ ...S.card, width: '100%', maxWidth: 430, boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#7656e8' }}>NOVA</div>
            <div style={S.muted}>BUSINESS ELITE</div>
          </div>

          <h2>{title}</h2>

          {error && <p style={{ color: '#c33' }}>{error}</p>}
          {message && <p style={{ color: '#16834b' }}>{message}</p>}

          <form onSubmit={handleAuth}>
            {authMode === 'signup' && (
              <>
                <Field label="نام" value={fullName} onChange={setFullName} />
                <label style={S.label}>نوع حساب</label>
                <select
                  style={S.input}
                  value={accountType}
                  onChange={e => setAccountType(e.target.value as 'seller' | 'buyer')}
                >
                  <option value="seller">فروشنده</option>
                  <option value="buyer">خریدار</option>
                </select>
              </>
            )}

            {authMode !== 'recovery' && (
              <Field label="ایمیل" value={email} onChange={setEmail} type="email" />
            )}

            {(authMode === 'login' || authMode === 'signup') && (
              <Field label="رمز عبور" value={password} onChange={setPassword} type="password" />
            )}

            {authMode === 'recovery' && (
              <Field label="رمز عبور جدید" value={newPassword} onChange={setNewPassword} type="password" />
            )}

            <button disabled={busy} style={{ ...S.button, width: '100%', marginTop: 10 }}>
              {busy ? 'لطفاً صبر کنید...' :
                authMode === 'login' ? 'ورود' :
                authMode === 'signup' ? 'ثبت‌نام' :
                authMode === 'forgot' ? 'ارسال لینک بازیابی' :
                'ذخیره رمز جدید'}
            </button>
          </form>

          <div style={{ display: 'grid', gap: 9, marginTop: 18 }}>
            {authMode === 'login' && (
              <>
                <button style={S.secondary} onClick={() => { clearNotice(); setAuthMode('signup'); }}>
                  ساخت حساب جدید
                </button>
                <button style={S.secondary} onClick={() => { clearNotice(); setAuthMode('forgot'); }}>
                  رمز عبور را فراموش کرده‌ام
                </button>
              </>
            )}
            {authMode !== 'login' && authMode !== 'recovery' && (
              <button style={S.secondary} onClick={() => { clearNotice(); setAuthMode('login'); }}>
                بازگشت به ورود
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  const sellerMenu: { id: Page; label: string }[] = [
    { id: 'dashboard', label: 'داشبورد' },
    { id: 'customers', label: 'مشتریان' },
    { id: 'products', label: 'محصولات' },
    { id: 'orders', label: 'سفارش‌ها' },
    { id: 'financial', label: 'گزارش مالی' },
    { id: 'branches', label: 'شعبه‌ها' },
    { id: 'store', label: 'فروشگاه' },
    { id: 'subscription', label: 'اشتراک NOVA' },
    { id: 'profile', label: 'پروفایل' },
    { id: 'settings', label: 'تنظیمات' },
  ];

  const buyerMenu: { id: Page; label: string }[] = [
    { id: 'store', label: 'فروشگاه' },
    { id: 'buyerOrders', label: 'سفارش‌های من' },
    { id: 'profile', label: 'پروفایل' },
    { id: 'settings', label: 'تنظیمات' },
  ];

  const menu = isBuyer ? buyerMenu : sellerMenu;

  const filteredProducts = publicProducts.filter(p => {
    const q = storeFilter.trim().toLowerCase();
    return !q ||
      String(p.name || '').toLowerCase().includes(q) ||
      String(p.category || '').toLowerCase().includes(q) ||
      String(sellerNames[p.user_id] || '').toLowerCase().includes(q);
  });

  return (
    <div style={S.app}>
      <header style={S.header}>
        <div>
          <div style={S.brand}>NOVA BUSINESS ELITE</div>
          <div style={{ fontSize: 11, opacity: .7 }}>BUSINESS MANAGEMENT PLATFORM</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12 }}>{user?.email}</span>
          <span style={{ fontSize: 12, opacity: .8 }}>{isBuyer ? 'خریدار' : 'فروشنده'}</span>
          <button style={S.secondary} onClick={logout}>خروج</button>
        </div>
      </header>

      <nav style={S.nav}>
        {menu.map(item => (
          <button
            key={item.id}
            onClick={() => { clearNotice(); setPage(item.id); }}
            style={{
              ...S.secondary,
              background: page === item.id ? '#7656e8' : 'white',
              color: page === item.id ? 'white' : '#333',
              whiteSpace: 'nowrap',
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main style={S.content}>
        {error && <div style={{ ...S.card, color: '#b42318' }}>{error}</div>}
        {message && <div style={{ ...S.card, color: '#16834b' }}>{message}</div>}
        {busy && <div style={S.muted}>در حال انجام عملیات...</div>}

        {!isBuyer && !organization && (
          <section style={S.card}>
            <h2>راه‌اندازی فضای کسب‌وکار</h2>
            <p style={S.muted}>برای استفاده از پنل فروشنده ابتدا سازمان خود را ایجاد کنید.</p>
            <Field label="نام کسب‌وکار" value={businessName} onChange={setBusinessName} />
            <button style={S.button} onClick={createOrganization} disabled={busy}>
              ایجاد فضای کسب‌وکار
            </button>
          </section>
        )}

        {page === 'dashboard' && !isBuyer && (
          <>
            <section style={S.card}>
              <h2>خوش آمدید به NOVA BUSINESS ELITE</h2>
              <p style={S.muted}>مدیریت یکپارچه کسب‌وکار شما در یک محیط منظم.</p>
              <button style={S.secondary} onClick={() => loadData(user.id)}>به‌روزرسانی اطلاعات</button>
            </section>
            <div style={S.grid}>
              {stat('مشتریان', String(customers.length), 'مشتریان ثبت‌شده')}
              {stat('محصولات', String(products.length), 'محصولات کسب‌وکار')}
              {stat('موجودی', String(totalStock), 'مجموع تعداد موجودی')}
              {stat('سفارش‌ها', String(orders.length), 'تمام سفارش‌ها')}
              {stat('سفارش‌های در انتظار', String(pendingOrders), 'نیازمند بررسی')}
              {stat('مجموع فروش', money(totalSales), 'مجموع مبلغ سفارش‌ها')}
            </div>
          </>
        )}

        {page === 'dashboard' && isBuyer && (
          <section style={S.card}>
            <h2>پنل خریدار NOVA</h2>
            <p style={S.muted}>از فروشگاه محصولات را مشاهده کنید و سفارش‌های خود را پیگیری کنید.</p>
            <div style={S.grid}>
              {stat('سفارش‌های من', String(buyerOrders.length), 'سفارش‌های ثبت‌شده')}
              {stat('سبد خرید', String(cart.length), 'تعداد اقلام')}
              {stat('مبلغ سبد', money(cartTotal), 'مجموع قیمت اقلام')}
            </div>
            <button style={S.button} onClick={() => setPage('store')}>رفتن به فروشگاه</button>
          </section>
        )}

        {page === 'customers' && !isBuyer && (
          <section style={S.card}>
            <h2>مدیریت مشتریان</h2>
            <form onSubmit={addCustomer}>
              <div style={S.grid}>
                <Field label="نام مشتری" value={customerName} onChange={setCustomerName} />
                <Field label="شماره تماس" value={customerPhone} onChange={setCustomerPhone} />
                <Field label="ایمیل" value={customerEmail} onChange={setCustomerEmail} type="email" />
              </div>
              <button style={S.button} disabled={busy || !organization}>افزودن مشتری</button>
            </form>
            <hr />
            {table(['نام', 'تلفن', 'ایمیل'], customers, ['name', 'phone', 'email'], 'customers')}
          </section>
        )}

        {page === 'products' && !isBuyer && (
          <section style={S.card}>
            <h2>مدیریت محصولات</h2>
            <form onSubmit={addProduct}>
              <div style={S.grid}>
                <Field label="نام محصول" value={productName} onChange={setProductName} />
                <Field label="دسته‌بندی" value={productCategory} onChange={setProductCategory} />
                <Field label="قیمت به تومان" value={productPrice} onChange={setProductPrice} type="number" />
                <Field label="موجودی" value={productStock} onChange={setProductStock} type="number" />
              </div>
              <button style={S.button} disabled={busy || !organization}>ثبت محصول</button>
            </form>

            <hr />
            <h3>فهرست محصولات و انتشار</h3>
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {['نام', 'دسته‌بندی', 'قیمت', 'موجودی', 'وضعیت فروشگاه', 'عملیات'].map(x =>
                      <th key={x} style={S.cell}>{x}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td style={S.cell}>{p.name}</td>
                      <td style={S.cell}>{p.category || 'عمومی'}</td>
                      <td style={S.cell}>{money(p.price)}</td>
                      <td style={S.cell}>{p.stock}</td>
                      <td style={S.cell}>{p.is_published ? 'منتشرشده' : 'پیش‌نویس'}</td>
                      <td style={S.cell}>
                        <button style={S.secondary} onClick={() => togglePublish(p)}>
                          {p.is_published ? 'لغو انتشار' : 'انتشار'}
                        </button>
                        <button style={{ ...S.secondary, color: '#c33', marginRight: 5 }} onClick={() => deleteRow('products', p)}>
                          حذف
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!products.length && <tr><td style={S.cell} colSpan={6}>محصولی ثبت نشده است.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page === 'orders' && !isBuyer && (
          <section style={S.card}>
            <h2>مدیریت سفارش‌ها</h2>
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {['شناسه', 'مبلغ', 'وضعیت', 'تاریخ', 'جزئیات', 'تغییر وضعیت'].map(x =>
                      <th key={x} style={S.cell}>{x}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id}>
                      <td style={S.cell}>{String(o.id).slice(0, 8)}</td>
                      <td style={S.cell}>{money(o.total)}</td>
                      <td style={S.cell}>{o.status}</td>
                      <td style={S.cell}>{dateText(o.created_at)}</td>
                      <td style={S.cell}>
                        <button style={S.secondary} onClick={() => loadOrderItems(o.id)}>اقلام</button>
                      </td>
                      <td style={S.cell}>
                        <select
                          style={{ ...S.input, minWidth: 130, margin: 0 }}
                          value={o.status || 'pending'}
                          onChange={e => updateOrderStatus(o, e.target.value)}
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
                  {!orders.length && <tr><td style={S.cell} colSpan={6}>سفارشی وجود ندارد.</td></tr>}
                </tbody>
              </table>
            </div>
            {selectedOrder && (
              <div style={{ ...S.card, marginTop: 18 }}>
                <h3>اقلام سفارش {selectedOrder.slice(0, 8)}</h3>
                {table(['شناسه محصول', 'تعداد', 'قیمت واحد'], orderItems, ['product_id', 'quantity', 'unit_price'])}
              </div>
            )}
          </section>
        )}

        {page === 'financial' && !isBuyer && (
          <section style={S.card}>
            <h2>گزارش مالی</h2>
            <div style={S.grid}>
              {stat('مجموع مبلغ سفارش‌ها', money(totalSales), 'بر اساس سفارش‌های موجود')}
              {stat('تعداد سفارش‌ها', String(orders.length), 'تمام وضعیت‌ها')}
              {stat('میانگین سفارش', money(orders.length ? totalSales / orders.length : 0), 'مبلغ میانگین')}
              {stat('سفارش‌های تکمیل‌شده', String(orders.filter(o => o.status === 'completed').length), 'وضعیت تکمیل‌شده')}
            </div>
            <p style={S.muted}>این گزارش از داده‌های جدول سفارش‌ها محاسبه می‌شود و جایگزین حسابداری رسمی نیست.</p>
          </section>
        )}

        {page === 'branches' && !isBuyer && (
          <section style={S.card}>
            <h2>مدیریت شعبه‌ها</h2>
            <form onSubmit={addBranch}>
              <Field label="نام شعبه" value={branchName} onChange={setBranchName} />
              <button style={S.button} disabled={busy || !organization}>افزودن شعبه</button>
            </form>
            <hr />
            {table(['نام شعبه', 'کد', 'وضعیت'], branches, ['name', 'code', 'is_active'], 'nova_branches')}
          </section>
        )}

        {page === 'store' && (
          <>
            <section style={S.card}>
              <h2>فروشگاه NOVA</h2>
              <p style={S.muted}>محصولات منتشرشده فروشندگان را مشاهده کنید.</p>
              <Field label="جست‌وجوی محصول یا فروشنده" value={storeFilter} onChange={setStoreFilter} />
              <button style={S.secondary} onClick={refreshStore}>به‌روزرسانی فروشگاه</button>
            </section>

            <div style={S.grid}>
              {filteredProducts.map(p => (
                <div key={p.id} style={{ ...S.card, margin: 0 }}>
                  <h3>{p.name}</h3>
                  <p style={S.muted}>{p.category || 'عمومی'}</p>
                  <p style={S.muted}>فروشنده: {sellerNames[p.user_id] || 'فروشنده NOVA'}</p>
                  <strong>{money(p.price)}</strong>
                  <p style={S.muted}>موجودی: {Number(p.stock).toLocaleString('fa-IR')}</p>
                  <button style={S.button} onClick={() => addToCart(p)}>افزودن به سبد</button>
                </div>
              ))}
            </div>

            {!filteredProducts.length && (
              <section style={S.card}>محصول منتشرشده‌ای پیدا نشد.</section>
            )}

            <section style={S.card}>
              <h2>سبد خرید</h2>
              {!cart.length && <p style={S.muted}>سبد خرید خالی است.</p>}
              {cart.map(p => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 10, borderBottom: '1px solid #eee' }}>
                  <span>{p.name}</span>
                  <span>{money(p.price)}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button style={S.secondary} onClick={() => changeQuantity(p.id, -1)}>−</button>
                    <strong>{p.quantity}</strong>
                    <button style={S.secondary} onClick={() => changeQuantity(p.id, 1)}>+</button>
                  </div>
                </div>
              ))}
              <h3>مجموع: {money(cartTotal)}</h3>
              <button style={S.button} disabled={busy || !cart.length} onClick={checkout}>
                ثبت سفارش
              </button>
              <p style={S.muted}>ثبت سفارش به معنی پرداخت آنلاین نیست؛ پرداخت درگاه هنوز متصل نشده است.</p>
            </section>
          </>
        )}

        {page === 'buyerOrders' && isBuyer && (
          <section style={S.card}>
            <h2>سفارش‌های من</h2>
            <button style={S.secondary} onClick={() => loadBuyerOrders(user.id)}>به‌روزرسانی</button>
            <div style={{ ...S.tableWrap, marginTop: 15 }}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {['شناسه', 'مبلغ', 'وضعیت', 'تاریخ', 'جزئیات'].map(x =>
                      <th key={x} style={S.cell}>{x}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {buyerOrders.map(o => (
                    <tr key={o.id}>
                      <td style={S.cell}>{String(o.id).slice(0, 8)}</td>
                      <td style={S.cell}>{money(o.total)}</td>
                      <td style={S.cell}>{o.status}</td>
                      <td style={S.cell}>{dateText(o.created_at)}</td>
                      <td style={S.cell}>
                        <button style={S.secondary} onClick={() => loadOrderItems(o.id)}>مشاهده</button>
                      </td>
                    </tr>
                  ))}
                  {!buyerOrders.length && <tr><td style={S.cell} colSpan={5}>هنوز سفارشی ثبت نکرده‌اید.</td></tr>}
                </tbody>
              </table>
            </div>
            {selectedOrder && (
              <div style={{ ...S.card, marginTop: 18 }}>
                <h3>جزئیات سفارش</h3>
                {table(['شناسه محصول', 'تعداد', 'قیمت واحد'], orderItems, ['product_id', 'quantity', 'unit_price'])}
              </div>
            )}
          </section>
        )}

        {page === 'profile' && (
          <section style={S.card}>
            <h2>پروفایل</h2>
            <form onSubmit={saveProfile}>
              <Field
                label={isBuyer ? 'نام نمایشی' : 'نام کسب‌وکار'}
                value={businessName}
                onChange={setBusinessName}
              />
              <label style={S.label}>ایمیل حساب</label>
              <input style={S.input} value={user?.email || ''} readOnly />
              {!isBuyer && (
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '12px 0' }}>
                  <input
                    type="checkbox"
                    checked={storePublic}
                    onChange={e => setStorePublic(e.target.checked)}
                  />
                  نمایش فروشگاه من به‌صورت عمومی
                </label>
              )}
              <button style={S.button} disabled={busy}>ذخیره پروفایل</button>
            </form>
            <p style={S.muted}>نوع حساب: {profile.account_type || 'seller'}</p>
          </section>
        )}

        {page === 'subscription' && !isBuyer && (
          <section style={S.card}>
            <h2>اشتراک NOVA</h2>
            <p style={S.muted}>پلن‌های پایه، حرفه‌ای و سازمانی برای استفاده از امکانات نرم‌افزار.</p>
            <div style={S.grid}>
              {[
                ['پایه', 'مدیریت اولیه مشتریان و محصولات'],
                ['حرفه‌ای', 'گزارش‌ها و مدیریت پیشرفته'],
                ['سازمانی', 'مدیریت چندشعبه‌ای و تیمی'],
              ].map(([name, description]) => (
                <div key={name} style={S.card}>
                  <h3>{name}</h3>
                  <p style={S.muted}>{description}</p>
                  <button style={S.secondary} onClick={() => setMessage('برای فعال‌سازی این پلن، درگاه پرداخت و سیستم اشتراک باید راه‌اندازی شود.')}>
                    جزئیات پلن
                  </button>
                </div>
              ))}
            </div>
            <p style={S.muted}>پرداخت و تمدید اشتراک تا اتصال درگاه امن فعال نیست.</p>
          </section>
        )}

        {page === 'settings' && (
          <section style={S.card}>
            <h2>تنظیمات حساب</h2>
            <p>ایمیل: {user?.email}</p>
            <p>نوع حساب: {isBuyer ? 'خریدار' : 'فروشنده'}</p>
            <p>نام سازمان: {organization?.name || '—'}</p>
            <button style={S.secondary} onClick={() => loadData(user.id)}>همگام‌سازی اطلاعات</button>
            <button style={{ ...S.secondary, marginRight: 8 }} onClick={logout}>خروج از حساب</button>
          </section>
        )}

        <footer style={{ textAlign: 'center', padding: 25, color: '#8a8fa1', fontSize: 12 }}>
          NOVA BUSINESS ELITE · Business Management Platform
        </footer>
      </main>
    </div>
  );
}

export default App;
.sidebar nav {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
}

.sidebar nav button {
  width: 100%;
  text-align: right;
}
nav,
.nav,
.sidebar,
.sidebar-nav,
.menu,
.menu-list {
  flex-direction: column !important;
}

.sidebar nav,
.sidebar-nav,
.menu,
.menu-list {
  display: flex !important;
  align-items: stretch !important;
  width: 100% !important;
}

nav button,
.nav button,
.sidebar button,
.menu button {
  width: 100% !important;
  text-align: right !important;
}