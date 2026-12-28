import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, CSSProperties } from 'react';
import { supabase } from './supabase'; 
import Home from './Home';
import './App.css';

type Page =
  | 'dashboard'
  | 'customers'
  | 'products'
  | 'orders'
  | 'financial'
  | 'branches'
  | 'profile'
  | 'settings';

type AuthMode = 'login' | 'signup' | 'forgot' | 'recovery';
type Row = Record<string, any>;

const C = {
  navy: '#17213c',
  purple: '#7656e8',
  green: '#00a98f',
  bg: '#f5f6fb',
  border: '#e8eaf1',
  text: '#20243a',
  muted: '#777d91',
};

const card: CSSProperties = {
  background: '#fff',
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  padding: 20,
  marginBottom: 18,
};

const inputStyle: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px 14px',
  border: `1px solid ${C.border}`,
  borderRadius: 10,
  fontSize: 14,
  marginTop: 7,
  marginBottom: 14,
  background: '#fff',
};

const primary: CSSProperties = {
  background: C.purple,
  color: '#fff',
  border: 0,
  borderRadius: 10,
  padding: '11px 17px',
  cursor: 'pointer',
  fontWeight: 700,
};

const secondary: CSSProperties = {
  background: '#fff',
  color: C.text,
  border: `1px solid ${C.border}`,
  borderRadius: 10,
  padding: '10px 14px',
  cursor: 'pointer',
  fontWeight: 600,
};

const linkStyle: CSSProperties = {
  border: 0,
  background: 'transparent',
  color: C.purple,
  cursor: 'pointer',
  fontWeight: 700,
  padding: 5,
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
        style={inputStyle}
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
const user = session?.user;
  const [loading, setLoading] = useState(true);
const [showHome, setShowHome] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [fullName, setFullName] = useState('');
const [accountType, setAccountType] = useState<'seller' | 'buyer'>('seller');
const [buyerFullName, setBuyerFullName] = useState('');
const [buyerPhone, setBuyerPhone] = useState('');
useEffect(() => {
  if (user?.id) {
    const savedName = user.user_metadata?.full_name || '';
    setFullName(savedName);
    setBuyerFullName(savedName);
    setBuyerPhone(user.user_metadata?.phone || '');
  }
}, [user?.id]);
const [buyerTab, setBuyerTab] = useState('خانه');
const [page, setPage] = useState<Page>('dashboard');
const [profileTab, setProfileTab] = useState('overview');
const [showGatewayForm, setShowGatewayForm] = useState(false);
const [gatewayName, setGatewayName] = useState('زرین‌پال');
const [gatewayStoreName, setGatewayStoreName] = useState('');
const [gatewayRequestStatus, setGatewayRequestStatus] = useState('');
const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
const [error, setError] = useState('');

  const [message, setMessage] = useState('');

  const [organization, setOrganization] = useState<Row | null>(null);

  const [businessName, setBusinessName] = useState('');
const [sellerPhone, setSellerPhone] = useState('');
const [sellerFullName, setSellerFullName] = useState('');
const [sellerNationalCode, setSellerNationalCode] = useState('');
const [sellerAddress, setSellerAddress] = useState('');
const [payoutIban, setPayoutIban] = useState('');
const [payoutHolder, setPayoutHolder] = useState('');
const [storeCategory, setStoreCategory] = useState('');
const [storeDescription, setStoreDescription] = useState('');
const [storeCity, setStoreCity] = useState('');
const [storeWebsite, setStoreWebsite] = useState('');
const [storeInstagram, setStoreInstagram] = useState('');
const [storeEmail, setStoreEmail] = useState('');
const [sellerVerificationStatus, setSellerVerificationStatus] = useState('not_submitted');
const [organizationRole, setOrganizationRole] = useState('');
const [verificationRequests, setVerificationRequests] = useState<Row[]>([]);
const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
 
const [avatarUrl, setAvatarUrl] = useState('');
const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [customers, setCustomers] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
const [buyerProducts, setBuyerProducts] = useState<Row[]>([]);
const [cart, setCart] = useState<Row[]>([]);
const [buyerOrders, setBuyerOrders] = useState<Row[]>([]);

useEffect(() => {
  if (!user?.id || user.user_metadata?.account_type !== 'buyer') return;

  const loadOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('id, product_name, quantity, total_amount, status, created_at')
      .eq('buyer_user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      showError(error);
      return;
    }

    setBuyerOrders(data || []);
  };

  loadOrders();
}, [user?.id, user?.user_metadata?.account_type]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [branches, setBranches] = useState<Row[]>([]);
const [invoices, setInvoices] = useState<Row[]>([]);
const [financialIncome, setFinancialIncome] = useState<Row[]>([]);
const [financialExpenses, setFinancialExpenses] = useState<Row[]>([]);

const [invoiceCustomer, setInvoiceCustomer] = useState('');
const [invoiceDescription, setInvoiceDescription] = useState('');
const [invoiceAmount, setInvoiceAmount] = useState('');

const [incomeTitle, setIncomeTitle] = useState('');
const [incomeAmount, setIncomeAmount] = useState('');

const [expenseTitle, setExpenseTitle] = useState('');
const [expenseAmount, setExpenseAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');

const [orderCustomerId, setOrderCustomerId] = useState('');
const [orderTotal, setOrderTotal] = useState('');
const [orderStatus, setOrderStatus] = useState('pending');
  const [branchName, setBranchName] = useState('');
  const [searchText, setSearchText] = useState('');



  const clearNotice = () => {
    setError('');
    setMessage('');
  };

  const showError = (reason: any) => {
    setError(reason?.message || 'خطایی رخ داد. دوباره تلاش کنید.');
    setMessage('');
  };

  const loadOrganization = useCallback(async (userId: string) => {
    const { data: membership, error: membershipError } = await supabase
      .from('nova_memberships')
      .select('organization_id, role, status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();

    if (membershipError) throw membershipError;

setOrganizationRole(membership?.role || '');

if (!membership?.organization_id) {
  setOrganization(null);
  setOrganizationRole('');
  return null;
}
    const { data, error: orgError } = await supabase
      .from('nova_organizations')
      .select('*')
      .eq('id', membership.organization_id)
      .maybeSingle();

    if (orgError) throw orgError;

    setOrganization(data || null);
    return data || null;
  }, []);
const loadVerificationRequests = useCallback(async () => {
  if (!organization?.id || !['owner', 'admin'].includes(organizationRole)) {
    setVerificationRequests([]);
    return;
  }

  const { data, error } = await supabase
    .from('seller_private_profiles')
    .select('user_id, owner_full_name, phone, address, verification_status, created_at, review_note')
    .eq('organization_id', organization.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  setVerificationRequests(data || []);
}, [organization?.id, organizationRole]);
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


      setBusinessName(profileData?.business_name || '');
setAvatarUrl(profileData?.avatar_url || '');
const { data: sellerPrivateData, error: sellerPrivateError } =
  await supabase
    .from('seller_private_profiles')
   .select('owner_full_name, national_code, phone, address, verification_status, payout_iban, payout_account_holder_name')
    .eq('user_id', userId)
    .maybeSingle();

if (sellerPrivateError) throw sellerPrivateError;

setSellerPhone(sellerPrivateData?.phone || '');
setSellerAddress(sellerPrivateData?.address || '');
setSellerFullName(sellerPrivateData?.owner_full_name || '');
setSellerNationalCode(sellerPrivateData?.national_code || '');
setSellerVerificationStatus(
  sellerPrivateData?.verification_status || 'not_submitted'
);
const { data: storeData, error: storeError } = await supabase
  .from('seller_store_profiles')
  .select('*')
  .eq('user_id', userId)
  .maybeSingle();

if (storeError) throw storeError;

setStoreCategory(storeData?.category || '');
setStoreDescription(storeData?.description || '');
setStoreCity(storeData?.city || '');
setStoreWebsite(storeData?.website || '');
setStoreInstagram(storeData?.instagram || '');
setStoreEmail(storeData?.contact_email || '');
      const org = await loadOrganization(userId);

      if (!org) {
        setCustomers([]);
        setProducts([]);
        setOrders([]);
        setBranches([]);
        return;
      }

      const [
  customerResult,
  productResult,
  orderResult,
  branchResult,
  invoiceResult,
  incomeResult,
  expenseResult,
] = await Promise.all([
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

  supabase.from('nova_invoices')
    .select('*')
    .eq('organization_id', org.id)
    .order('created_at', { ascending: false }),

  supabase.from('nova_financial_income')
    .select('*')
    .eq('organization_id', org.id)
    .order('created_at', { ascending: false }),

  supabase.from('nova_financial_expenses')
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

setInvoices(invoiceResult.error ? [] : invoiceResult.data || []);
setFinancialIncome(incomeResult.error ? [] : incomeResult.data || []);
setFinancialExpenses(expenseResult.error ? [] : expenseResult.data || []);
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }, [loadOrganization]);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      if (window.location.hash.includes('type=recovery')) {
        setAuthMode('recovery');
      }

      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (!mounted) return;

      if (sessionError) showError(sessionError);

      setSession(data.session);

      if (data.session && !window.location.hash.includes('type=recovery')) {
        await loadData(data.session.user.id);
      }

      if (mounted) setLoading(false);
    };

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession(nextSession);

        if (event === 'PASSWORD_RECOVERY') {
          setAuthMode('recovery');
        }

        if (event === 'SIGNED_IN' && nextSession) {
          loadData(nextSession.user.id);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadData]);
useEffect(() => {
  if (!organization?.id || !['owner', 'admin'].includes(organizationRole)) {
    setVerificationRequests([]);
    return;
  }

  loadVerificationRequests().catch(showError);
}, [organization?.id, organizationRole, loadVerificationRequests]);
  useEffect(() => {
    if (user?.user_metadata?.account_type !== 'buyer') {
      setBuyerProducts([]);
      return;
    }

    const loadBuyerProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, category, price, stock, organization_id')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) {
        showError(error);
        return;
      }

      setBuyerProducts(data || []);
    };

    loadBuyerProducts();
  }, [user?.id, user?.user_metadata?.account_type]);
  async function handleAuth(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    clearNotice();

    try {
      if (authMode === 'login') {
        const { error: authError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (authError) throw authError;
      } else if (authMode === 'signup') {
        if (password.length < 6) {
          throw new Error('رمز عبور باید حداقل ۶ کاراکتر باشد.');
        }

        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              account_type: accountType,
            },
          },
        });

        if (authError) throw authError;

        if (data.user && data.session) {
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: data.user.id,
              account_type: accountType,
              business_name: fullName.trim() || 'کسب‌وکار جدید',
            });

          if (profileError) throw profileError;
          setMessage('حساب کاربری ساخته شد.');
        } else {
          setMessage('ثبت‌نام انجام شد. ایمیل خود را برای تأیید بررسی کنید.');
        }
      } else if (authMode === 'forgot') {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: window.location.origin,
          });

        if (resetError) throw resetError;
        setMessage('لینک بازیابی رمز عبور ارسال شد.');
      } else if (authMode === 'recovery') {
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
          setShowHome(true);
        setPassword('');
        setNewPassword('');
        setMessage('رمز عبور تغییر کرد. اکنون وارد شوید.');
      }
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }
async function updateOrderStatus(record: Row, status: string) {
  if (!user?.id || !organization?.id) return;

  if (!['processing', 'shipped'].includes(status)) {
    showError('این وضعیت از این بخش قابل ثبت نیست.');
    return;
  }

  setBusy(true);
  clearNotice();

  try {
    const { error } = await supabase.rpc(
      'nova_update_order_status',
      {
        p_order_id: record.id,
        p_status: status,
      }
    );

    if (error) throw error;

    setMessage('وضعیت سفارش تغییر کرد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}
 async function addInvoice(event: FormEvent) {
  event.preventDefault();

  if (!organization?.id || !invoiceAmount || Number(invoiceAmount) <= 0) {
    showError('مبلغ معتبر فاکتور را وارد کنید.');
    return;
  }

  setBusy(true);
  clearNotice();

  try {
    const { error } = await supabase.from('nova_invoices').insert({
      organization_id: organization.id,
      invoice_number: `NOVA-${Date.now()}`,
      customer_name: invoiceCustomer.trim() || null,
      description: invoiceDescription.trim() || null,
      amount: Number(invoiceAmount),
      status: 'draft',
    });

    if (error) throw error;

    setInvoiceCustomer('');
    setInvoiceDescription('');
    setInvoiceAmount('');
    setMessage('فاکتور ثبت شد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}

async function addIncome(event: FormEvent) {
  event.preventDefault();

  if (!organization?.id || !incomeTitle.trim() || Number(incomeAmount) <= 0) {
    showError('عنوان و مبلغ معتبر درآمد را وارد کنید.');
    return;
  }

  setBusy(true);
  clearNotice();

  try {
    const { error } = await supabase.from('nova_financial_income').insert({
      organization_id: organization.id,
      title: incomeTitle.trim(),
      amount: Number(incomeAmount),
    });

    if (error) throw error;

    setIncomeTitle('');
    setIncomeAmount('');
    setMessage('درآمد ثبت شد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}

async function addExpense(event: FormEvent) {
  event.preventDefault();

  if (!organization?.id || !expenseTitle.trim() || Number(expenseAmount) <= 0) {
    showError('عنوان و مبلغ معتبر هزینه را وارد کنید.');
    return;
  }

  setBusy(true);
  clearNotice();

  try {
    const { error } = await supabase.from('nova_financial_expenses').insert({
      organization_id: organization.id,
      title: expenseTitle.trim(),
      amount: Number(expenseAmount),
    });

    if (error) throw error;

    setExpenseTitle('');
    setExpenseAmount('');
    setMessage('هزینه ثبت شد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}
async function logout() {
    setBusy(true);
    await supabase.auth.signOut();
    setSession(null);
    setOrganization(null);
    setCustomers([]);
    setProducts([]);
    setOrders([]);
    setBranches([]);
    setAuthMode('login');
    setBusy(false);
  }

  async function createOrganization(event: FormEvent) {
    event.preventDefault();

    if (!user?.id || !businessName.trim()) {
      setError('نام کسب‌وکار را وارد کنید.');
      return;
    }

    setBusy(true);
    clearNotice();

    try {
      const { data: org, error: orgError } = await supabase
        .from('nova_organizations')
        .insert({
          name: businessName.trim(),
          owner_user_id: user.id,
        })
        .select('*')
        .single();

      if (orgError) throw orgError;

      const { error: membershipError } = await supabase
        .from('nova_memberships')
        .insert({
          organization_id: org.id,
          user_id: user.id,
          role: 'owner',
          status: 'active',
        });

      if (membershipError) throw membershipError;

      setOrganization(org);
      setMessage('فضای کسب‌وکار با موفقیت ساخته شد.');
      await loadData(user.id);
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function addCustomer(event: FormEvent) {
    event.preventDefault();

    if (!user?.id || !organization?.id || !customerName.trim()) {
      setError('نام مشتری را وارد کنید.');
      return;
    }

    setBusy(true);
    clearNotice();

    try {
      const { error: insertError } = await supabase
        .from('customers')
        .insert({
          user_id: user.id,
          organization_id: organization.id,
          name: customerName.trim(),
          phone: customerPhone.trim() || null,
          email: customerEmail.trim() || null,
        });

      if (insertError) throw insertError;

      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setMessage('مشتری جدید اضافه شد.');
      await loadData(user.id);
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }

 async function addProduct(event: FormEvent) {
  event.preventDefault();

  if (!user?.id || !organization?.id || !productName.trim()) {
    showError('نام محصول را وارد کنید.');
    return;
  }

  const price = Number(productPrice);
  const stock = Number(productStock);

  if (
    productPrice.trim() === '' ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    showError('قیمت محصول باید بیشتر از صفر باشد.');
    return;
  }

  if (
    productStock.trim() === '' ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    showError('موجودی باید عدد صحیح و صفر یا بیشتر باشد.');
    return;
  }

  setBusy(true);
  clearNotice();

  try {
    const { error: insertError } = await supabase
      .from('products')
      .insert({
        user_id: user.id,
        organization_id: organization.id,
        name: productName.trim(),
        category: productCategory.trim() || null,
        price,
        stock,
        is_published: false,
      });

    if (insertError) throw insertError;

    setProductName('');
    setProductCategory('');
    setProductPrice('');
    setProductStock('');
    setMessage('محصول جدید با موفقیت ثبت شد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}
async function addOrder(event: FormEvent) {
  event.preventDefault();

  if (!user?.id || !organization?.id) {
    showError('اطلاعات حساب یا کسب‌وکار پیدا نشد.');
    return;
  }

  if (!orderCustomerId) {
    showError('لطفاً مشتری را انتخاب کنید.');
    return;
  }

  const amount = Number(orderTotal);

  if (!Number.isFinite(amount) || amount <= 0) {
    showError('مبلغ سفارش را درست وارد کنید.');
    return;
  }

  setBusy(true);
  clearNotice();

  try {
    const { error: insertError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        organization_id: organization.id,
        customer_id: orderCustomerId,
        total: amount,
        total_amount: amount,
        status: orderStatus,
      });

    if (insertError) throw insertError;

    setOrderCustomerId('');
    setOrderTotal('');
    setOrderStatus('pending');
  

    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}
  async function addBranch(event: FormEvent) {
    event.preventDefault();

    if (!user?.id || !organization?.id || !branchName.trim()) {
      setError('نام شعبه را وارد کنید.');
      return;
    }

    setBusy(true);
    clearNotice();

    try {
      const { error: insertError } = await supabase
        .from('nova_branches')
        .insert({
          organization_id: organization.id,
          name: branchName.trim(),
          code: `BR-${Date.now().toString().slice(-6)}`,
          is_active: true,
        });

      if (insertError) throw insertError;

      setBranchName('');
      setMessage('شعبه جدید اضافه شد.');
      await loadData(user.id);
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function deleteCustomer(record: Row) {
    if (!user?.id || !window.confirm('این مشتری حذف شود؟')) return; 
 if (!organization) {
    showError('سازمان یافت نشد');
    return;
  }

    setBusy(true);
    clearNotice();

    try {
      const { error: deleteError } = await supabase
        .from('customers')
        .delete()
        .eq('id', record.id)
        .eq('organization_id', organization.id);

      if (deleteError) throw deleteError;

      setMessage('مشتری حذف شد.');
      await loadData(user.id);
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(record: Row) {
    if (!user?.id || !window.confirm('این محصول حذف شود؟')) return;
  if (!organization) {
    showError('سازمان یافت نشد');
    return;
  }

    setBusy(true);
    clearNotice();

    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', record.id)
        .eq('organization_id', organization.id);

      if (deleteError) throw deleteError;

      setMessage('محصول حذف شد.');
      await loadData(user.id);
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }
async function deleteOrder(record: Row) {
  if (!user?.id || !organization?.id) return;

  if (!window.confirm('این سفارش حذف شود؟')) return;

  setBusy(true);
  clearNotice();

  try {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', record.id)
      .eq('organization_id', organization.id);

    if (error) throw error;

    setMessage('سفارش حذف شد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}
 async function uploadAvatar(file: File) {
  if (!user?.id) return;

  if (!file.type.startsWith('image/')) {
    showError('لطفاً یک فایل تصویری انتخاب کنید.');
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    showError('حجم تصویر باید کمتر از ۳ مگابایت باشد.');
    return;
  }

  setUploadingAvatar(true);
  clearNotice();

  try {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(path, file, {
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('profile-photos')
      .getPublicUrl(path);

    const url = data.publicUrl;

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        avatar_url: url,
      });

    if (profileError) throw profileError;

    setAvatarUrl(url);
    setMessage('تصویر پروفایل ذخیره شد.');
  } catch (reason) {
    showError(reason);
  } finally {
    setUploadingAvatar(false);
  }
}
async function saveSellerPassword(event: FormEvent) {
  event.preventDefault();
  clearNotice();

  if (newPassword.length < 8) {
    showError('رمز عبور باید حداقل ۸ کاراکتر باشد.');
    return;
  }

  if (newPassword !== confirmNewPassword) {
    showError('تکرار رمز عبور مطابقت ندارد.');
    return;
  }

  setBusy(true);
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;

    setMessage('رمز عبور با موفقیت تغییر کرد.');
    setNewPassword('');
    setConfirmNewPassword('');
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}

async function saveProfile(event: FormEvent) {
  event.preventDefault();

  if (!user?.id) return;

  setBusy(true);
  clearNotice();

  try {
    const { error: userUpdateError } = await supabase.auth.updateUser({
      data: { full_name: fullName.trim() },
    });

    if (userUpdateError) throw userUpdateError;

    const { error: saveError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        business_name: businessName.trim(),
        account_type: user.user_metadata?.account_type || 'seller',
        avatar_url: avatarUrl || null,
      });

    if (saveError) throw saveError;

    const { error: storeSaveError } = await supabase
      .from('seller_store_profiles')
      .upsert({
        user_id: user.id,
        store_name: businessName.trim() || null,
        category: storeCategory || null,
        description: storeDescription.trim() || null,
        website: storeWebsite.trim() || null,
        instagram: storeInstagram.trim() || null,
        city: storeCity.trim() || null,
        address: sellerAddress.trim() || null,
        contact_email: storeEmail.trim() || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (storeSaveError) throw storeSaveError;

    setMessage('اطلاعات پروفایل فروشنده ذخیره شد.');
    await loadData(user.id);
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}

async function saveBuyerProfile(event: FormEvent) {
  event.preventDefault();

  if (!user?.id) return;

  setBusy(true);
  clearNotice();

  try {
    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        full_name: buyerFullName.trim(),
        phone: buyerPhone.trim(),
      },
    });

    if (updateError) throw updateError;

    setMessage('اطلاعات پروفایل با موفقیت ذخیره شد.');
  } catch (reason) {
    showError(reason);
  } finally {
    setBusy(false);
  }
}
  async function toggleProduct(record: Row) {
    if (!user?.id || !organization?.id) return;

    setBusy(true);
    clearNotice();

    try {
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_published: !record.is_published })
        .eq('id', record.id)
        .eq('organization_id', organization.id);

      if (updateError) throw updateError;

      await loadData(user.id);
      setMessage('وضعیت محصول تغییر کرد.');
    } catch (reason) {
      showError(reason);
    } finally {
      setBusy(false);
    }
  }

  const filteredCustomers = useMemo(() => {
    const term = searchText.trim().toLowerCase();

    if (!term) return customers;

    return customers.filter(record =>
      [
        record.name,
        record.phone,
        record.email,
      ].some(value =>
        String(value || '').toLowerCase().includes(term)
      )
    );
  }, [customers, searchText]);

  const totalSales = useMemo(
    () =>
      orders.reduce(
        (sum, order) =>
          sum + Number(
            order.total_amount ??
            order.total ??
            order.amount ??
            0
          ),
        0
      ),
    [orders]
  );

  const totalStock = useMemo(
    () =>
      products.reduce(
        (sum, product) => sum + Number(product.stock || 0),
        0
      ),
    [products]
  );

  const pendingOrders = useMemo(
    () =>
      orders.filter(order =>
        ['pending', 'در انتظار', 'در انتظار پرداخت'].includes(
          String(order.status || '').toLowerCase()
        )
      ).length,
    [orders]
  );


function noticeArea() {
  return (
    <>
      {error && (
        <div
          style={{
            background: '#FEE2E2',
            color: '#991B1B',
            padding: 13,
            borderRadius: 10,
            marginBottom: 16,
            border: '1px solid #FECACA',
          }}
        >
          {error}
        </div>
      )}
      {message && (
        <div
          style={{
            background: '#eafaf5',
            color: '#08785f',
            padding: 13,
            borderRadius: 10,
            marginBottom: 16,
            border: '1px solid #c9f0e3',
          }}
        >
          {message}
        </div>
      )}
    </>
  );
}

  function pageTitle(title: string, description: string) {
    return (
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 25, color: C.navy }}>
          {title}
        </h1>
        <p style={{ color: C.muted, marginTop: 8, fontSize: 13 }}>
          {description}
        </p>
      </div>
    );
  }

  function statCard(
    title: string,
    value: string | number,
    description: string
  ) {
    return (
      <div
        style={{
          ...card,
          marginBottom: 0,
          minWidth: 0,
        }}
      >
        <div style={{ color: C.muted, fontSize: 13 }}>
          {title}
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: C.navy,
            marginTop: 12,
            overflowWrap: 'anywhere',
          }}
        >
          {value}
        </div>
        <div style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>
          {description}
        </div>
      </div>
    );
  }

  function emptyState(messageText: string) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: 35,
          color: C.muted,
          background: '#fafbfe',
          borderRadius: 12,
          border: `1px dashed ${C.border}`,
        }}
      >
        {messageText}
      </div>
    );
  }

  function authScreen() {
    const titles: Record<AuthMode, string> = {
      login: 'ورود به حساب',
      signup: 'ساخت حساب کاربری',
      forgot: 'بازیابی رمز عبور',
      recovery: 'تنظیم رمز عبور جدید',
    };

    return (
      <div
        dir="rtl"
        style={{
          minHeight: '100vh',
          background: C.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 18,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 440,
            background: '#fff',
            borderRadius: 22,
            padding: 28,
            boxSizing: 'border-box',
            boxShadow: '0 15px 50px rgba(23,33,60,0.08)',
            border: `1px solid ${C.border}`,
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 17,
                background: C.purple,
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 25,
                fontWeight: 900,
              }}
            >
              N
            </div>

            <h1
              style={{
                color: C.navy,
                fontSize: 25,
                margin: '14px 0 5px',
                letterSpacing: 1,
              }}
            >
              NOVA ELITE
            </h1>

            <div
              style={{
                color: C.muted,
                fontSize: 10,
                letterSpacing: 2,
                fontWeight: 700,
              }}
            >
              BUSINESS MANAGEMENT PLATFORM
            </div>
          </div>

          <h2
            style={{
              fontSize: 20,
              color: C.navy,
              marginBottom: 18,
            }}
          >
            {titles[authMode]}
          </h2>

          {noticeArea()}

          <form onSubmit={handleAuth}>
{authMode === 'signup' && (
  <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
    نوع حساب
    <select
      style={inputStyle}
      value={accountType}
      onChange={event =>
        setAccountType(event.target.value as 'seller' | 'buyer')
      }
    >
      <option value="seller">حساب فروشنده</option>
      <option value="buyer">حساب خریدار</option>
    </select>
  </label>
)}
            {authMode === 'signup' && (
              <Field
                label={accountType === 'buyer' ? 'نام و نام خانوادگی' : 'نام کسب‌وکار'}
value={fullName}
onChange={setFullName}
placeholder={accountType === 'buyer' ? 'نام کامل شما' : 'نام کسب‌وکار شما'}
              />

            )}

            {authMode !== 'recovery' && (
              <Field
                label="ایمیل"
                value={email}
                onChange={setEmail}
                type="email"
                placeholder="name@example.com"
              />
            )}

            {(authMode === 'login' || authMode === 'signup') && (
              <Field
                label="رمز عبور"
                value={password}
                onChange={setPassword}
                type="password"
                placeholder="رمز عبور"
              />
            )}

            {authMode === 'recovery' && (
              <Field
                label="رمز عبور جدید"
                value={newPassword}
                onChange={setNewPassword}
                type="password"
                placeholder="حداقل ۶ کاراکتر"
              />
            )}

            <button
              type="submit"
              disabled={busy}
              style={{
                ...primary,
                width: '100%',
                padding: 14,
                opacity: busy ? 0.6 : 1,
                marginTop: 5,
              }}
            >
              {busy ? 'لطفاً صبر کنید...' : titles[authMode]}
            </button>
          </form>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 9,
              marginTop: 20,
            }}
          >
            {authMode === 'login' && (
              <>
                <button
                  type="button"
                  style={linkStyle}
                  onClick={() => {
                    clearNotice();
                    setAuthMode('forgot');
                  }}
                >
                  رمز عبور را فراموش کرده‌اید؟
                </button>

                <button
                  type="button"
                  style={linkStyle}
                  onClick={() => {
                    clearNotice();
                    setAuthMode('signup');
                  }}
                >
                  ساخت حساب جدید
                </button>
              </>
            )}

            {authMode !== 'login' && authMode !== 'recovery' && (
              <button
                type="button"
                style={linkStyle}
                onClick={() => {
                  clearNotice();
                  setAuthMode('login');
                }}
              >
                بازگشت به صفحه ورود
              </button>
            )}

            {authMode === 'recovery' && (
              <button
                type="button"
                style={linkStyle}
                onClick={() => {
                  clearNotice();
                  setAuthMode('login');
                }}
              >
                بازگشت به ورود
              </button>
            )}
          </div>

          <div
            style={{
              textAlign: 'center',
              color: C.muted,
              fontSize: 11,
              marginTop: 25,
            }}
          >
            NOVA BUSINESS ELITE
          </div>
        </div>
      </div>
    );
  }
  if (loading) {
    return (
      <div
        dir="rtl"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: C.bg,
          color: C.navy,
          fontWeight: 700,
        }}
      >
        در حال بارگذاری NOVA BUSINESS ELITE...
      </div>
    );
  }

  if (!session && showHome) {
  return (
    <Home
      onLogin={() => {
        setShowHome(false);
        setAuthMode('login');
      }}
      onBuyerSignup={() => {
        setAccountType('buyer');
        setAuthMode('signup');
        setShowHome(false);
      }}
      onSellerSignup={() => {
        setAccountType('seller');
        setAuthMode('signup');
        setShowHome(false);
      }}
    />
  );
}

if (authMode === 'recovery') {
  return authScreen();
}

if (!session) {
  return authScreen();
}

if (user?.user_metadata?.account_type === 'buyer') {
  const buyerTabs = [
    { id: 'خانه', icon: '⌂' },
    { id: 'فروشگاه', icon: '▣' },
    { id: 'سبد خرید', icon: '🛒' },
    { id: 'سفارش‌های من', icon: '▤' },
    { id: 'پروفایل', icon: '◎' },
    { id: 'تنظیمات', icon: '⚙' },
  ];

  return (
    <div dir="rtl" style={{
      minHeight: '100vh',
      background: C.bg,
      color: C.text,
      fontFamily: 'Tahoma, Arial, sans-serif',
      display: 'flex',
      flexDirection: 'row-reverse',
    }}>
      <aside
  className={isMobileMenuOpen ? 'nova-sidebar nova-sidebar-open' : 'nova-sidebar'}
  style={{
        width: 225,
        flexShrink: 0,
        background: C.navy,
        color: '#fff',
        padding: 18,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}>
        <h2 style={{ padding: '10px 8px' }}>
          NOVA <span style={{ color: '#00d4aa' }}>SHOP</span>
        </h2>
        <p style={{ color: '#b8bfd2', fontSize: 11 }}>
          CUSTOMER PANEL
        </p>
        <div style={{
          padding: 12,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 10,
          margin: '15px 0',
          fontSize: 13,
        }}>
          حساب خریدار
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {buyerTabs.map(item => (
            <button
              key={item.id}
              onClick={() => {
  setBuyerTab(item.id);
  setIsMobileMenuOpen(false);
}}
              style={{
                border: 0,
                borderRadius: 9,
                padding: 13,
                textAlign: 'right',
                cursor: 'pointer',
                background: buyerTab === item.id ? C.purple : 'transparent',
                color: '#fff',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              <span style={{ marginLeft: 10 }}>{item.icon}</span>
              {item.id}
            </button>
          ))}
        </nav>

        <button
          onClick={logout}
          style={{ ...primary, marginTop: 'auto' }}
        >
          خروج از حساب
        </button>
      </aside>

      <main style={{
        flex: 1,
        minWidth: 0,
        padding: 22,
        boxSizing: 'border-box',
      }}>
        <div style={{
          ...card,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}>
          <div>
            <h2 style={{ color: C.navy }}>پنل خریدار</h2>
            <p style={{ color: C.muted }}>به NOVA SHOP خوش آمدید</p>
          </div>
          <span style={{ fontSize: 13 }}>{user.email}</span><button
  type="button"
  className="nova-menu-toggle"
  onClick={() => setIsMobileMenuOpen(open => !open)}
>
  ☰
</button>
        </div>

        <div style={{ ...card, minHeight: 300 }}>
          <h2 style={{ color: C.navy }}>{buyerTab}</h2>

          {buyerTab === 'خانه' && (
            <p>خوش آمدید! از منوی کناری فروشگاه و سفارش‌هایتان را مدیریت کنید.</p>
          )}
         {buyerTab === 'فروشگاه' && (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
    {buyerProducts.length === 0 ? (
      <p>هنوز محصولی برای فروش منتشر نشده است.</p>
    ) : (
      buyerProducts.map(product => (
        <div key={product.id} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
          <h3>{product.name}</h3>
          <p>{product.category || 'بدون دسته‌بندی'}</p>
          <strong style={{ color: C.green }}>{money(product.price)}</strong>
          <p>موجودی: {product.stock || 0}</p>
<button
  type="button"
  disabled={
    Number(product.stock || 0) <=
    cart.filter(item => item.id === product.id).length
  }
  onClick={() => {
    const stock = Number(product.stock || 0);
    const inCart = cart.filter(item => item.id === product.id).length;

    if (stock <= 0) {
      showError('این محصول موجود نیست.');
      return;
    }

    if (inCart >= stock) {
      showError('موجودی این محصول کافی نیست.');
      return;
    }

    setCart(prev => [...prev, product]);
  }}
  style={{
    ...primary,
    width: '100%',
    opacity:
      Number(product.stock || 0) <=
      cart.filter(item => item.id === product.id).length
        ? 0.5
        : 1,
    cursor:
      Number(product.stock || 0) <=
      cart.filter(item => item.id === product.id).length
        ? 'not-allowed'
        : 'pointer',
  }}
>
  {Number(product.stock || 0) <=
  cart.filter(item => item.id === product.id).length
    ? 'ناموجود'
    : 'افزودن به سبد خرید'}
</button>
        </div>
      ))
    )}
  </div>
)}

         
{buyerTab === 'سبد خرید' && (
  <div>
    <h2>سبد خرید من</h2>

    {cart.length === 0 ? (
      <div style={card}>
        <p>سبد خرید شما خالی است.</p>
        <button
          type="button"
          style={primary}
          onClick={() => setBuyerTab('فروشگاه')}
        >
          مشاهده فروشگاه
        </button>
      </div>
    ) : (
      <>
        {cart
          .filter((item, index) =>
            cart.findIndex(p => p.id === item.id) === index
          )
          .map(item => {
            const quantity = cart.filter(
              p => p.id === item.id
            ).length;

            const stock = Number(item.stock || 0);

            return (
              <div
                key={item.id}
                style={{
                  ...card,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 8px' }}>
                    {item.name}
                  </h3>

                  <p style={{ color: C.green, fontWeight: 700 }}>
                    قیمت واحد: {money(item.price)}
                  </p>

                  <p style={{ color: C.muted, fontSize: 12 }}>
                    موجودی فروشگاه: {stock}
                  </p>

                  <strong>
                    مبلغ این محصول: {money(Number(item.price) * quantity)}
                  </strong>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}>
                  <button
                    type="button"
                    style={secondary}
                    disabled={busy}
                    onClick={() =>
                      setCart(prev => {
                        const index = prev.findIndex(
                          p => p.id === item.id
                        );

                        if (index === -1) return prev;

                        return prev.filter((_, i) => i !== index);
                      })
                    }
                  >
                    −
                  </button>

                  <strong>{quantity}</strong>

                  <button
                    type="button"
                    style={secondary}
                    disabled={busy || quantity >= stock}
                    onClick={() => {
                      if (quantity >= stock) {
                        setError('موجودی این محصول کافی نیست.');
                        return;
                      }

                      setCart(prev => [...prev, item]);
                    }}
                  >
                    +
                  </button>

                  <button
                    type="button"
                    style={linkStyle}
                    disabled={busy}
                    onClick={() =>
                      setCart(prev =>
                        prev.filter(p => p.id !== item.id)
                      )
                    }
                  >
                    حذف
                  </button>
                </div>
              </div>
            );
          })}

        <div style={{
          ...card,
          border: `2px solid ${C.purple}`,
        }}>
          <h3>خلاصه سفارش</h3>

          <p>
            تعداد کل محصولات: {cart.length}
          </p>

          <h2 style={{ color: C.green }}>
            مبلغ نهایی: {money(
              cart.reduce(
                (sum, item) => sum + Number(item.price || 0),
                0
              )
            )}
          </h2>

          <button
            type="button"
            disabled={busy || cart.length === 0}
            onClick={async () => {
              if (!user?.id) {
                setError('ابتدا وارد حساب خریدار شوید.');
                return;
              }

              setBusy(true);
              clearNotice();

              try {
                const organizationIds = [
                  ...new Set(
                    cart
                      .map(item => item.organization_id)
                      .filter(Boolean)
                  )
                ];

                if (organizationIds.length !== 1) {
                  throw new Error(
                    'برای ثبت سفارش، محصولات یک فروشگاه را انتخاب کنید.'
                  );
                }

                const quantities = new Map<string, number>();

                for (const item of cart) {
                  quantities.set(
                    item.id,
                    (quantities.get(item.id) || 0) + 1
                  );
                }

                const items = Array.from(
                  quantities,
                  ([product_id, quantity]) => ({
                    product_id,
                    quantity,
                  })
                );

                const { error: checkoutError } =
                  await supabase.rpc('nova_checkout', {
                    p_organization_id: organizationIds[0],
                    p_items: items,
                  });

                if (checkoutError) throw checkoutError;

                setCart([]);

                const { data, error: refreshError } =
                  await supabase
                    .from('orders')
                    .select(
                      'id, product_name, quantity, total_amount, status, created_at'
                    )
                    .eq('buyer_user_id', user.id)
                    .order('created_at', {
                      ascending: false,
                    });

                if (refreshError) throw refreshError;

                setBuyerOrders(data || []);
                setMessage('سفارش شما با موفقیت ثبت شد.');
                setBuyerTab('سفارش‌های من');
              } catch (reason) {
                showError(reason);
              } finally {
                setBusy(false);
              }
            }}
            style={{ ...primary, width: '100%' }}
          >
            {busy ? 'در حال ثبت سفارش...' : 'ثبت نهایی سفارش'}
          </button>

          <p style={{
            color: C.muted,
            fontSize: 12,
            marginTop: 12,
          }}>
            پرداخت آنلاین فعلاً فعال نیست.
          </p>
        </div>
      </>
    )}
  </div>
)}

  {buyerTab === 'سفارش‌های من' && (
  <div>
    <h2>سفارش‌های من</h2>
    {buyerOrders.length === 0 ? (
      <p>هنوز سفارشی ثبت نکرده‌اید.</p>
    ) : (
      buyerOrders.map(order => (
        <div key={order.id} style={{ ...card, marginBottom: 12, padding: 16 }}>
          <strong>{order.product_name}</strong>
          <p>تعداد: {order.quantity}</p>
          <p>مبلغ: {money(order.total_amount)} تومان</p>
          <p>وضعیت: {order.status === 'pending' ? 'در انتظار بررسی' : order.status}</p>
        </div>
      ))
    )}
  </div>
)}
          {buyerTab === 'پروفایل' && (
  <div style={{ maxWidth: 850 }}>
    <div style={{
      ...card,
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      flexWrap: 'wrap',
    }}>
      <div style={{
        width: 100,
        height: 100,
        borderRadius: '50%',
        overflow: 'hidden',
        background: C.purple,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 25,
        fontWeight: 800,
      }}>
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="تصویر پروفایل"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          (buyerFullName || 'NOVA').slice(0, 2)
        )}
      </div>

      <div style={{ flex: 1 }}>
        <h2 style={{ margin: '0 0 8px', color: C.navy }}>
          {buyerFullName || 'پروفایل خریدار'}
        </h2>
        <p style={{ color: C.muted, fontSize: 13 }}>
          مدیریت اطلاعات حساب کاربری
        </p>

        <label style={{
          display: 'inline-block',
          padding: '10px 16px',
          background: C.purple,
          color: '#fff',
          borderRadius: 10,
          cursor: 'pointer',
        }}>
          {uploadingAvatar ? 'در حال بارگذاری...' : 'تغییر تصویر پروفایل'}
          <input
            type="file"
            accept="image/*"
            disabled={uploadingAvatar}
            style={{ display: 'none' }}
            onChange={event => {
              const file = event.target.files?.[0];
              if (file) uploadAvatar(file);
              event.target.value = '';
            }}
          />
        </label>
      </div>
    </div>

    <div style={card}>
      <h3 style={{ color: C.navy, marginTop: 0 }}>
        اطلاعات شخصی
      </h3>

      <form onSubmit={saveBuyerProfile}>
        <Field
          label="نام و نام خانوادگی"
          value={buyerFullName}
          onChange={setBuyerFullName}
          placeholder="نام کامل خود را وارد کنید"
        />

        <Field
          label="شماره تماس"
          value={buyerPhone}
          onChange={setBuyerPhone}
          placeholder="شماره موبایل"
          type="tel"
        />

        <Field
          label="ایمیل حساب"
          value={user.email || ''}
          onChange={() => {}}
          type="email"
        />

        <button type="submit" disabled={busy} style={primary}>
          {busy ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
        </button>
      </form>
    </div>

    <div style={card}>
      <h3 style={{ color: C.navy, marginTop: 0 }}>
        وضعیت حساب
      </h3>
      <p>نوع حساب: خریدار</p>
      <p>وضعیت: فعال</p>
    </div>
  </div>
)}
          {buyerTab === 'تنظیمات' && (
  <div style={{ display: 'grid', gap: 18 }}>
    <div style={card}>
      <h2 style={{ color: C.navy, marginTop: 0 }}>
        تنظیمات حساب
      </h2>
      <p style={{ color: C.muted, lineHeight: 2 }}>
        مدیریت اطلاعات، امنیت و دسترسی‌های حساب خریدار.
      </p>
      <p>نام حساب: {buyerFullName || 'ثبت نشده'}</p>
      <p>ایمیل: {user?.email || '—'}</p>
      <p>نوع حساب: خریدار</p>
      <button
        type="button"
        style={primary}
        onClick={() => setBuyerTab('پروفایل')}
      >
        ویرایش پروفایل
      </button>
    </div>

    <div style={card}>
      <h3 style={{ color: C.navy, marginTop: 0 }}>
        امنیت و رمز عبور
      </h3>
      <p style={{ color: C.muted, lineHeight: 2 }}>
        برای تغییر رمز عبور، لینک بازیابی به ایمیل حساب ارسال می‌شود.
      </p>
      <button
        type="button"
        disabled={busy || !user?.email}
        style={secondary}
        onClick={async () => {
          setBusy(true);
          clearNotice();
          try {
            const { error } =
              await supabase.auth.resetPasswordForEmail(user.email);
            if (error) throw error;
            setMessage('لینک بازیابی رمز عبور به ایمیل شما ارسال شد.');
          } catch (reason) {
            showError(reason);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'در حال ارسال...' : 'ارسال لینک بازیابی رمز'}
      </button>
    </div>

    <div style={card}>
      <h3 style={{ color: C.navy, marginTop: 0 }}>
        خروج از حساب
      </h3>
      <p style={{ color: C.muted }}>
        برای پایان دادن به نشست فعلی از حساب خارج شوید.
      </p>
      <button
        type="button"
        disabled={busy}
        style={{
          ...secondary,
          color: '#dc2626',
          borderColor: '#fecaca',
        }}
        onClick={logout}
      >
        خروج از حساب کاربری
      </button>
    </div>
  </div>
)}
        </div>
      </main>
    </div>
  );
}



  if (!organization) {
  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: C.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
      }}
    >
      <div style={{ ...card, width: '100%', maxWidth: 460 }}>
        <h1 style={{ color: C.navy }}>NOVA BUSINESS ELITE</h1>

        <p style={{ color: C.muted, lineHeight: 1.9 }}>
          برای شروع مدیریت کسب‌وکار، فضای کاری خود را ایجاد کنید.
        </p>

        {noticeArea()}

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div
            style={{
              width: 110,
              height: 110,
              borderRadius: '50%',
              overflow: 'hidden',
              margin: '0 auto 12px',
              background: '#7C5CFC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="تصویر پروفایل"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              'NOVA'
            )}
          </div>

          <label
            style={{
              display: 'inline-block',
              padding: '10px 18px',
              background: '#7C5CFC',
              color: 'white',
              borderRadius: 10,
              cursor: 'pointer',
            }}
          >
            {uploadingAvatar ? 'در حال بارگذاری...' : 'انتخاب عکس از گالری'}

            <input
              type="file"
              accept="image/*"
              disabled={uploadingAvatar}
              style={{ display: 'none' }}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadAvatar(file);
                event.target.value = '';
              }}
            />
          </label>
        </div>

      <form onSubmit={createOrganization}>
  <Field
    label="نام کسب‌وکار"
    value={businessName}
    onChange={setBusinessName}
    placeholder="مثلاً فروشگاه نووا"
/>

  <button
    type="submit"
    disabled={busy}
    style={{ ...primary, width: '100%' }}
  >
    {busy ? 'در حال ایجاد...' : 'ایجاد فضای کسب‌وکار'}
  </button>
</form>

        <button
          type="button"
          onClick={logout}
          style={{ ...linkStyle, marginTop: 15 }}
        >
          خروج از حساب
        </button>
      </div>
    </div>
  );
}
      

  const navigation: { id: Page; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'داشبورد', icon: '⌂' },
    { id: 'customers', label: 'مشتریان', icon: '♙' },
    { id: 'products', label: 'محصولات', icon: '▣' },
    { id: 'orders', label: 'سفارش‌ها', icon: '▤' },
    { id: 'financial', label: 'گزارش مالی', icon: '◈' },
    { id: 'branches', label: 'شعبه‌ها', icon: '⌖' },
    { id: 'profile', label: 'پروفایل', icon: '◎' },
    { id: 'settings', label: 'تنظیمات', icon: '⚙' },
  ];
  

   function sectionContent() {       if (page === 'dashboard') {
      return (
        <>
          {pageTitle(
            'داشبورد مدیریت',
            'نمای کلی عملکرد کسب‌وکار شما'
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
              gap: 14,
              marginBottom: 20,
            }}
          >
            {statCard('مشتریان', customers.length, 'تعداد مشتریان ثبت‌شده')}
            {statCard('محصولات', products.length, 'تعداد محصولات')}
            {statCard('سفارش‌ها', orders.length, 'تمام سفارش‌های ثبت‌شده')}
            {statCard('موجودی کالا', totalStock, 'مجموع موجودی محصولات')}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
            }}
          >
            {statCard('مجموع فروش', money(totalSales), 'بر اساس اطلاعات سفارش‌ها')}
            {statCard('سفارش‌های در انتظار', pendingOrders, 'سفارش‌های نیازمند بررسی')}
          </div>

          <div style={{ ...card, marginTop: 20 }}>
            <h3 style={{ color: C.navy, marginTop: 0 }}>
              فعالیت‌های اخیر
            </h3>

            {orders.length === 0 ? (
              emptyState('هنوز سفارشی ثبت نشده است.')
            ) : (
              orders.slice(0, 5).map(order => (
                <div
                  key={order.id}
                  style={{
                    padding: '12px 0',
                    borderBottom: `1px solid ${C.border}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <span>سفارش {String(order.id).slice(0, 8)}</span>
                  <strong>
                    {money(
                      order.total_amount ??
                      order.total ??
                      order.amount
                    )}
                  </strong>
                </div>
              ))
            )}
          </div>
        </>
      );
    }

    if (page === 'customers') {
      return (
        <>
          {pageTitle('مدیریت مشتریان', 'ثبت و مدیریت اطلاعات مشتریان')}

          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.navy }}>
              افزودن مشتری جدید
            </h3>

            <form onSubmit={addCustomer}>
              <Field
                label="نام مشتری"
                value={customerName}
                onChange={setCustomerName}
                placeholder="نام و نام خانوادگی"
              />

              <Field
                label="شماره تماس"
                value={customerPhone}
                onChange={setCustomerPhone}
                placeholder="شماره تلفن"
              />

              <Field
                label="ایمیل"
                value={customerEmail}
                onChange={setCustomerEmail}
                type="email"
                placeholder="ایمیل مشتری"
              />

              <button type="submit" disabled={busy} style={primary}>
                افزودن مشتری
              </button>
            </form>
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.navy }}>
              فهرست مشتریان
            </h3>

            <input
              style={inputStyle}
              value={searchText}
              onChange={event => setSearchText(event.target.value)}
              placeholder="جست‌وجو در نام، تلفن یا ایمیل..."
            />

            {filteredCustomers.length === 0 ? (
              emptyState('مشتری‌ای برای نمایش وجود ندارد.')
            ) : (
              filteredCustomers.map(record => (
                <div
                  key={record.id}
                  style={{
                    borderBottom: `1px solid ${C.border}`,
                    padding: '13px 0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <strong>{record.name}</strong>
                    <div style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>
                      {record.phone || 'بدون شماره'} · {record.email || 'بدون ایمیل'}
                    </div>
                  </div>

                  <button
                    type="button"
                    style={secondary}
                    onClick={() => deleteCustomer(record)}
                  >
                    حذف
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      );
    }

    if (page === 'products') {
      return (
        <>
          {pageTitle('مدیریت محصولات', 'ثبت، مشاهده و مدیریت محصولات')}

          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.navy }}>
              افزودن محصول
            </h3>

            <form onSubmit={addProduct}>
              <Field
                label="نام محصول"
                value={productName}
                onChange={setProductName}
                placeholder="نام محصول"
              />

              <Field
                label="دسته‌بندی"
                value={productCategory}
                onChange={setProductCategory}
                placeholder="دسته‌بندی محصول"
              />

              <Field
                label="قیمت به تومان"
                value={productPrice}
                onChange={setProductPrice}
                type="number"
                placeholder="مثلاً 250000"
              />

              <Field
                label="موجودی"
                value={productStock}
                onChange={setProductStock}
                type="number"
                placeholder="تعداد موجودی"
              />

              <button type="submit" disabled={busy} style={primary}>
                ثبت محصول
              </button>
            </form>
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.navy }}>
              فهرست محصولات
            </h3>

            {products.length === 0 ? (
              emptyState('هنوز محصولی ثبت نشده است.')
            ) : (
              products.map(record => (
                <div
                  key={record.id}
                  style={{
                    borderBottom: `1px solid ${C.border}`,
                    padding: '14px 0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <strong>{record.name}</strong>
                    <div style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>
                      {record.category || 'بدون دسته‌بندی'} · موجودی: {record.stock || 0}
                    </div>
                    <div style={{ color: C.green, fontWeight: 700, marginTop: 5 }}>
                      {money(record.price)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      style={secondary}
                      onClick={() => toggleProduct(record)}
                    >
                      {record.is_published ? 'غیرفعال‌کردن' : 'فعال‌کردن'}
                    </button>

                    <button
                      type="button"
                      style={secondary}
                      onClick={() => deleteProduct(record)}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      );
    }

    if (page === 'orders') {
      return (
        <>
          {pageTitle('مدیریت سفارش‌ها', 'مشاهده سفارش‌های ثبت‌شده')}

          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.navy }}>
              افزودن سفارش جدید
            </h3>

            <form onSubmit={addOrder}>
              <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
                انتخاب مشتری
                <select
                  style={inputStyle}
                  value={orderCustomerId}
                  onChange={event => setOrderCustomerId(event.target.value)}
                >
                  <option value="">یک مشتری انتخاب کنید</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>

              <Field
                label="مبلغ سفارش به تومان"
                value={orderTotal}
                onChange={setOrderTotal}
                type="number"
                placeholder="مثلاً 250000"
              />

              <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
                وضعیت سفارش
                <select
                  style={inputStyle}
                  value={orderStatus}
                  onChange={event => setOrderStatus(event.target.value)}
                >
                  <option value="pending">در انتظار</option>
                  <option value="paid">پرداخت‌شده</option>
                  <option value="completed">تکمیل‌شده</option>
                  <option value="cancelled">لغوشده</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={busy || customers.length === 0}
                style={primary}
              >
                ثبت سفارش
              </button>

              {customers.length === 0 && (
                <p>برای ثبت سفارش، ابتدا یک مشتری اضافه کنید.</p>
              )}
            </form>
          </div>

          <div style={card}>
            {orders.length === 0 ? (
              emptyState('هنوز سفارشی ثبت نشده است.')
            ) : (
              orders.map(order => (
                <div
                  key={order.id}
                  style={{
                    padding: 14,
                    borderBottom: `1px solid ${C.border}`,
                  }}
                >
                  <strong>
                    {order.product_name
                      ? `خرید اینترنتی: ${order.product_name}`
                      : `سفارش ${String(order.id).slice(0, 8)}`}
                  </strong>

                  {order.buyer_user_id && (
                    <div style={{ color: C.green, fontSize: 13, marginTop: 6 }}>
                      ثبت‌شده توسط خریدار سایت
                    </div>
                  )}

                  <div style={{ color: C.muted, fontSize: 13, marginTop: 7 }}>
                    تاریخ: {dateText(order.created_at)}
                  </div>

                  <div style={{ marginTop: 7, color: C.green, fontWeight: 700 }}>
                    {money(
                      order.total_amount ??
                      order.total ??
                      order.amount
                    )}
                  </div>

                  <div style={{ marginTop: 7, fontSize: 13 }}>
                    وضعیت سفارش:
                    <select
                      style={inputStyle}
                      value={order.status || 'pending'}
                      disabled={busy}
                      onChange={event =>
                        updateOrderStatus(order, event.target.value)
                      }
                    >
                      <option value="pending">در انتظار بررسی</option>
                      <option value="paid">پرداخت‌شده</option>
                      <option value="completed">تکمیل‌شده</option>
                      <option value="cancelled">لغوشده</option>
                    </select>

                    <div style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        style={secondary}
                        onClick={() => deleteOrder(order)}
                      >
                        حذف سفارش
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      );
    } 

    if (page === 'financial') {
      return (
        <>
          {pageTitle('مدیریت مالی', 'گزارش درآمد، هزینه و فاکتورها')}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 14,
            }}
          >
            {statCard(
              'مجموع فروش',
              money(totalSales),
              'بر اساس سفارش‌ها'
            )}
            {statCard(
              'تعداد فاکتورها',
              invoices.length,
              'فاکتورهای ثبت‌شده'
            )}
            {statCard(
              'تعداد درآمدها',
              financialIncome.length,
              'ثبت‌های درآمد'
            )}
            {statCard(
              'تعداد هزینه‌ها',
              financialExpenses.length,
              'ثبت‌های هزینه'
            )}
          </div>

          <div style={card}>
            <h3 style={{ color: C.navy }}>ثبت فاکتور جدید</h3>
            <form onSubmit={addInvoice}>
              <Field
                label="نام مشتری"
                value={invoiceCustomer}
                onChange={setInvoiceCustomer}
                placeholder="نام مشتری"
              />
              <Field
                label="شرح فاکتور"
                value={invoiceDescription}
                onChange={setInvoiceDescription}
                placeholder="شرح خدمات یا کالا"
              />
              <Field
                label="مبلغ به تومان"
                value={invoiceAmount}
                onChange={setInvoiceAmount}
                type="number"
                placeholder="مبلغ فاکتور"
              />
              <button type="submit" disabled={busy} style={primary}>
                ثبت فاکتور
              </button>
            </form>
          </div>

          <div style={card}>
            <h3 style={{ color: C.navy }}>ثبت درآمد</h3>
            <form onSubmit={addIncome}>
              <Field
                label="عنوان درآمد"
                value={incomeTitle}
                onChange={setIncomeTitle}
                placeholder="عنوان درآمد"
              />
              <Field
                label="مبلغ به تومان"
                value={incomeAmount}
                onChange={setIncomeAmount}
                type="number"
                placeholder="مبلغ درآمد"
              />
              <button type="submit" disabled={busy} style={primary}>
                ثبت درآمد
              </button>
            </form>
          </div>

          <div style={card}>
            <h3 style={{ color: C.navy }}>ثبت هزینه</h3>
            <form onSubmit={addExpense}>
              <Field
                label="عنوان هزینه"
                value={expenseTitle}
                onChange={setExpenseTitle}
                placeholder="عنوان هزینه"
              />
              <Field
                label="مبلغ به تومان"
                value={expenseAmount}
                onChange={setExpenseAmount}
                type="number"
                placeholder="مبلغ هزینه"
              />
              <button type="submit" disabled={busy} style={primary}>
                ثبت هزینه
              </button>
            </form>
          </div>

          <div style={card}>
            <h3 style={{ color: C.navy }}>فاکتورهای اخیر</h3>
            {invoices.length === 0
              ? emptyState('هنوز فاکتوری ثبت نشده است.')
              : invoices.map(invoice => (
                  <div
                    key={invoice.id}
                    style={{
                      padding: 12,
                      borderBottom: `1px solid ${C.border}`,
                    }}
                  >
                    <strong>{invoice.invoice_number}</strong>
                    <p>{invoice.customer_name || 'بدون نام مشتری'}</p>
                    <strong>{money(invoice.amount)}</strong>
                  </div>
                ))}
          </div>
        </>
      );
    }

    if (page === 'branches') {
      return (
        <>
          {pageTitle('مدیریت شعبه‌ها', 'مدیریت شعب و محل‌های فعالیت')}

          <div style={card}>
            <h3 style={{ color: C.navy }}>افزودن شعبه</h3>
            <form onSubmit={addBranch}>
              <Field
                label="نام شعبه"
                value={branchName}
                onChange={setBranchName}
                placeholder="مثلاً شعبه مرکزی"
              />
              <button type="submit" disabled={busy} style={primary}>
                ثبت شعبه
              </button>
            </form>
          </div>

          <div style={card}>
            <h3 style={{ color: C.navy }}>فهرست شعبه‌ها</h3>
            {branches.length === 0
              ? emptyState('هنوز شعبه‌ای ثبت نشده است.')
              : branches.map(branch => (
                  <div
                    key={branch.id}
                    style={{
                      padding: 13,
                      borderBottom: `1px solid ${C.border}`,
                    }}
                  >
                    <strong>{branch.name}</strong>
                    <p style={{ color: C.muted, fontSize: 12 }}>
                      کد شعبه: {branch.code || '—'}
                    </p>
                  </div>
                ))}
          </div>
        </>
      );
    }

    if (page === 'profile') {
      const tabs = [
        { id: 'overview', title: 'نمای کلی' },
        { id: 'personal', title: 'اطلاعات شخصی' },
        { id: 'store', title: 'اطلاعات فروشگاه' },
        { id: 'verification', title: 'احراز هویت' },
        { id: 'finance', title: 'امور مالی' },
        { id: 'security', title: 'امنیت حساب' },
      ];

      const panel: CSSProperties = {
        ...card,
        padding: 22,
      };

      return (
        <>
          {pageTitle('حساب فروشنده', 'مدیریت حرفه‌ای حساب و فروشگاه شما')}

          <div style={{
            ...card,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
          }}>
            <div style={{
              width: 90,
              height: 90,
              borderRadius: 22,
              overflow: 'hidden',
              background: C.purple,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 23,
              fontWeight: 800,
              flexShrink: 0,
            }}>
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="تصویر فروشگاه"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : 'NOVA'}
            </div>

            <div style={{ flex: 1, minWidth: 180 }}>
              <h2 style={{ margin: '0 0 8px', color: C.navy }}>
                {businessName || organization?.name || 'فروشگاه من'}
              </h2>
              <p style={{ margin: 0, color: C.muted, fontSize: 13 }}>
                پنل مدیریت حساب فروشنده
              </p>
              <p style={{
                color: '#16a34a',
                fontWeight: 700,
                fontSize: 12,
              }}>
                ● حساب کاربری فعال
              </p>
            </div>

            <label style={{
              ...primary,
              display: 'inline-block',
              cursor: 'pointer',
              fontSize: 12,
            }}>
              {uploadingAvatar ? 'در حال بارگذاری...' : 'تغییر تصویر'}
              <input
                type="file"
                accept="image/*"
                disabled={uploadingAvatar}
                style={{ display: 'none' }}
                onChange={event => {
                  const file = event.target.files?.[0];
                  if (file) uploadAvatar(file);
                  event.target.value = '';
                }}
              />
            </label>
          </div>

          <div style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 12,
            marginBottom: 12,
          }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProfileTab(tab.id)}
                style={{
                  ...secondary,
                  whiteSpace: 'nowrap',
                  background: profileTab === tab.id ? C.purple : '#fff',
                  color: profileTab === tab.id ? '#fff' : C.text,
                  borderColor: profileTab === tab.id ? C.purple : C.border,
                }}
              >
                {tab.title}
              </button>
            ))}
          </div>

         
          {profileTab === 'personal' && (
            <div style={panel}>
              <h3 style={{ color: C.navy, marginTop: 0 }}>
                اطلاعات شخصی صاحب حساب
              </h3>

              <form onSubmit={saveProfile}>
                <Field
                  label="نام و نام خانوادگی"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="نام کامل"
                />


                <Field
                  label="شماره تماس"
                  value={sellerPhone}
                  onChange={setSellerPhone}
                  placeholder="شماره موبایل"
                />

                <button type="submit" disabled={busy} style={primary}>
                  {busy ? 'در حال ذخیره...' : 'ذخیره اطلاعات شخصی'}
                </button>
              </form>
            </div>
          )}

                   {profileTab === 'store' && (
            <div style={panel}>
              <h3 style={{ color: C.navy, marginTop: 0 }}>
                تکمیل اطلاعات فروشگاه
              </h3>

              <form onSubmit={saveProfile}>
                <Field
                  label="نام فروشگاه یا کسب‌وکار"
                  value={businessName}
                  onChange={setBusinessName}
                  placeholder="نام فروشگاه"
                />

                <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
                  دسته‌بندی فروشگاه
                  <select
                    style={inputStyle}
                    value={storeCategory}
                    onChange={e => setStoreCategory(e.target.value)}
                  >
                    <option value="">انتخاب دسته‌بندی</option>
                    <option value="فروشگاه اینترنتی">فروشگاه اینترنتی</option>
                    <option value="پوشاک">پوشاک</option>
                    <option value="کالای دیجیتال">کالای دیجیتال</option>
                    <option value="لوازم خانه">لوازم خانه</option>
                    <option value="خدمات">خدمات</option>
                    <option value="سایر">سایر</option>
                  </select>
                </label>

                <Field
                  label="شهر"
                  value={storeCity}
                  onChange={setStoreCity}
                  placeholder="نام شهر"
                />

                <Field
                  label="نشانی فروشگاه"
                  value={sellerAddress}
                  onChange={setSellerAddress}
                  placeholder="استان، شهر، نشانی"
                />

                <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
                  توضیحات فروشگاه
                  <textarea
                    style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }}
                    value={storeDescription}
                    onChange={e => setStoreDescription(e.target.value)}
                    placeholder="درباره فروشگاه و محصولات خود بنویسید"
                  />
                </label>

                <Field
                  label="ایمیل تماس"
                  type="email"
                  value={storeEmail}
                  onChange={setStoreEmail}
                  placeholder="example@email.com"
                />

                <Field
                  label="وب‌سایت"
                  type="url"
                  value={storeWebsite}
                  onChange={setStoreWebsite}
                  placeholder="https://example.com"
                />

                <Field
                  label="صفحه اینستاگرام"
                  value={storeInstagram}
                  onChange={setStoreInstagram}
                  placeholder="@yourstore"
                />

                <p style={{ color: C.muted, fontSize: 12 }}>
                  اطلاعات تماس و فروشگاه برای تکمیل پروفایل کسب‌وکار استفاده می‌شود.
                </p>

                <button type="submit" disabled={busy} style={primary}>
                  {busy ? 'در حال ذخیره...' : 'ذخیره اطلاعات فروشگاه'}
                </button>
              </form>
            </div>
          )}
{profileTab === 'verification' && (
  <div style={{ display: 'grid', gap: 20 }}>
    <div style={panel}>
      <h2 style={{ color: C.navy, marginTop: 0 }}>
        احراز هویت فروشنده
      </h2>

      <p style={{ color: C.muted, lineHeight: 2 }}>
        وضعیت درخواست:
        {' '}
        <strong>
          {sellerVerificationStatus === 'approved'
            ? 'تأیید شده'
            : sellerVerificationStatus === 'rejected'
            ? 'نیازمند اصلاح'
            : sellerVerificationStatus === 'pending'
            ? 'در انتظار بررسی'
            : 'ثبت نشده'}
        </strong>
      </p>

            <form
        onSubmit={async event => {
          event.preventDefault();

          if (
            !sellerFullName.trim() ||
            !sellerNationalCode.trim() ||
            !sellerPhone.trim() ||
            !sellerAddress.trim()
          ) {
            showError('تمام اطلاعات هویتی و تماس را تکمیل کنید.');
            return;
          }

          setBusy(true);
          clearNotice();

          try {
            const { error: submitError } = await supabase.rpc(
              'nova_submit_seller_verification',
              {
                p_phone: sellerPhone.trim(),
                p_address: sellerAddress.trim(),
                p_full_name: sellerFullName.trim(),
                p_national_code: sellerNationalCode.trim(),
              }
            );

            if (submitError) throw submitError;

            setSellerVerificationStatus('pending');
            setMessage('درخواست احراز هویت ثبت شد و در انتظار بررسی است.');
            await loadData(user.id);
          } catch (reason) {
            showError(reason);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field
          label="نام و نام خانوادگی صاحب فروشگاه"
          value={sellerFullName}
          onChange={setSellerFullName}
          placeholder="نام کامل"
        />

        <Field
          label="کد ملی"
          value={sellerNationalCode}
          onChange={setSellerNationalCode}
          placeholder="۱۰ رقم"
        />

        <Field
          label="شماره تماس"
          value={sellerPhone}
          onChange={setSellerPhone}
          placeholder="شماره تماس معتبر"
        />

        <label style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>
          نشانی فروشگاه
          <textarea
            value={sellerAddress}
            onChange={event => setSellerAddress(event.target.value)}
            rows={3}
            style={{ ...inputStyle, resize: 'vertical' }}
            placeholder="استان، شهر و نشانی فروشگاه"
          />
        </label>

        <button
          type="submit"
          disabled={busy || !user?.id}
          style={{ ...primary, width: '100%' }}
        >
          {busy ? 'در حال ثبت...' : 'ثبت درخواست احراز هویت'}
        </button>
      </form>
    </div>
{sellerVerificationStatus === 'approved' && (
  <div style={panel}>
    <h3 style={{ color: C.navy, marginTop: 0 }}>
      اطلاعات حساب تسویه فروشنده
    </h3>

    <p style={{ color: C.muted, lineHeight: 2 }}>
      ثبت اطلاعات تسویه فقط پس از تأیید مدیر امکان‌پذیر است.
    </p>

    <form
      onSubmit={async event => {
        event.preventDefault();
        setBusy(true);
        clearNotice();

        try {
          const { error } = await supabase.rpc(
            'nova_save_seller_payout',
            {
              p_iban: payoutIban.trim().toUpperCase(),
              p_account_holder_name: payoutHolder.trim(),
            }
          );

          if (error) throw error;

          setMessage('اطلاعات حساب تسویه ذخیره شد.');
          await loadData(user.id);
        } catch (reason) {
          showError(reason);
        } finally {
          setBusy(false);
        }
      }}
    >
      <Field
        label="شماره شبا"
        value={payoutIban}
        onChange={setPayoutIban}
        placeholder="IR و ۲۴ رقم"
      />

      <Field
        label="نام صاحب حساب"
        value={payoutHolder}
        onChange={setPayoutHolder}
        placeholder="نام صاحب حساب بانکی"
      />

      <button
        type="submit"
        disabled={busy}
        style={primary}
      >
        {busy ? 'در حال ذخیره...' : 'ذخیره اطلاعات تسویه'}
      </button>
    </form>
  </div>
)}
    {['owner', 'admin'].includes(organizationRole) && (
      <div style={panel}>
        <h3 style={{ color: C.navy, marginTop: 0 }}>
          درخواست‌های احراز هویت اعضای سازمان
        </h3>

        {verificationRequests.length === 0 ? (
          <p style={{ color: C.muted }}>
            درخواستی برای بررسی وجود ندارد.
          </p>
        ) : (
          verificationRequests.map(request => (
            <div
              key={request.user_id}
              style={{
                border: `1px solid ${C.border}`,
                borderRadius: 14,
                padding: 16,
                marginBottom: 14,
              }}
            >
              <p>
                <strong>شناسه کاربر:</strong>
                <span style={{ direction: 'ltr', overflowWrap: 'anywhere' }}>
                  {' '}{request.user_id}
                </span>
              </p>

              <p><strong>شماره تماس:</strong> {request.phone || '—'}</p>
              <p><strong>نشانی:</strong> {request.address || '—'}</p>
              <p>
                <strong>وضعیت:</strong>
                {' '}
                {request.verification_status === 'approved'
                  ? 'تأیید شده'
                  : request.verification_status === 'rejected'
                  ? 'رد شده'
                  : 'در انتظار بررسی'}
              </p>

              {request.review_note && (
                <p style={{ color: C.muted }}>
                  یادداشت بررسی: {request.review_note}
                </p>
              )}

              <textarea
                value={reviewNotes[request.user_id] || ''}
                onChange={event =>
                  setReviewNotes(previous => ({
                    ...previous,
                    [request.user_id]: event.target.value,
                  }))
                }
                placeholder="یادداشت مدیر برای این درخواست"
                rows={2}
                style={{ ...inputStyle, resize: 'vertical' }}
              />

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={busy || request.verification_status === 'approved'}
                  style={primary}
                  onClick={async () => {
                    setBusy(true);
                    clearNotice();

                    try {
                      const { error: reviewError } = await supabase.rpc(
                        'nova_review_seller_verification',
                        {
                          p_user_id: request.user_id,
                          p_status: 'approved',
                          p_note: reviewNotes[request.user_id] || '',
                        }
                      );

                      if (reviewError) throw reviewError;

                      setMessage('درخواست با موفقیت تأیید شد.');
                      await loadVerificationRequests();
                    } catch (reason) {
                      showError(reason);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  تأیید درخواست
                </button>

                <button
                  type="button"
                  disabled={busy || request.verification_status === 'rejected'}
                  style={{
                    ...secondary,
                    color: '#b91c1c',
                    borderColor: '#fecaca',
                  }}
                  onClick={async () => {
                    const note = (reviewNotes[request.user_id] || '').trim();

                    if (!note) {
                      showError('برای رد درخواست، نوشتن دلیل الزامی است.');
                      return;
                    }

                    setBusy(true);
                    clearNotice();

                    try {
                      const { error: reviewError } = await supabase.rpc(
                        'nova_review_seller_verification',
                        {
                          p_user_id: request.user_id,
                          p_status: 'rejected',
                          p_note: note,
                        }
                      );

                      if (reviewError) throw reviewError;

                      setMessage('درخواست رد شد و یادداشت ثبت گردید.');
                      await loadVerificationRequests();
                    } catch (reason) {
                      showError(reason);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  رد درخواست
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    )}
  </div>
)}


         {profileTab === 'finance' && (
  <div style={{ ...panel, display: 'grid', gap: 18 }}>
    <h3 style={{ color: C.navy, margin: 0 }}>
      داشبورد مالی فروشنده
    </h3>
    <div style={{
      background: C.bg,
      padding: 18,
      borderRadius: 14,
      border: `1px solid ${C.border}`
    }}>
      <h3 style={{ color: C.navy, marginTop: 0 }}>
        مدیریت درگاه پرداخت
      </h3>
      <p style={{ color: C.muted, lineHeight: 2 }}>
        محل افزودن و تنظیم درگاه پرداخت فروشگاه.
        اتصال واقعی در مرحله راه‌اندازی فعال می‌شود.
      </p>
      <button
  type="button"
  style={primary}
  onClick={() => setShowGatewayForm(true)}
>
  + افزودن درگاه پرداخت
</button>

{showGatewayForm && (
  <div style={{
    marginTop: 16,
    padding: 18,
    background: '#fff',
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    display: 'grid',
    gap: 12
  }}>
    <h4 style={{ margin: 0, color: C.navy }}>
      درخواست راه‌اندازی درگاه پرداخت
    </h4>

    <label>شرکت ارائه‌دهنده درگاه</label>
    <select
      style={inputStyle}
      value={gatewayName}
      onChange={(e) => setGatewayName(e.target.value)}
    >
      <option value="زرین‌پال">زرین‌پال</option>
      <option value="زیبال">زیبال</option>
      <option value="آیدی‌پی">آیدی‌پی</option>
      <option value="سایر">سایر</option>
    </select>

    <label>نام فروشگاه</label>
    <input
      style={inputStyle}
      value={gatewayStoreName}
      onChange={(e) => setGatewayStoreName(e.target.value)}
      placeholder="نام فروشگاه را وارد کنید"
    />

    <div style={{
      background: C.bg,
      padding: 12,
      borderRadius: 10,
      lineHeight: 2,
      color: C.muted
    }}>
      پس از ثبت درخواست، مدیر سایت باید اطلاعات و شرایط اتصال را بررسی کند.
      اطلاعات محرمانه در این فرم دریافت نمی‌شود.
    </div>

    <button
      type="button"
      style={primary}
      onClick={() => {
        if (!gatewayStoreName.trim()) {
          setGatewayRequestStatus('لطفاً نام فروشگاه را وارد کنید.');
          return;
        }
        setGatewayRequestStatus(
          'فرم تکمیل شد؛ برای ارسال و ذخیره درخواست، اتصال سرور لازم است.'
        );
      }}
    >
      ثبت درخواست اتصال
    </button>

    {gatewayRequestStatus && (
      <p style={{ color: C.navy, lineHeight: 2 }}>
        {gatewayRequestStatus}
      </p>
    )}

    <button
      type="button"
      style={secondary}
      onClick={() => setShowGatewayForm(false)}
    >
      بستن
    </button>
  </div>
)}
    </div>
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))',
      gap: 12
    }}>
      <div style={{ background: C.bg, padding: 16, borderRadius: 12 }}>
        <b>مجموع درآمد</b>
        <h3>{money(financialIncome.reduce((s, x) => s + Number(x.amount || 0), 0))}</h3>
      </div>

      <div style={{ background: C.bg, padding: 16, borderRadius: 12 }}>
        <b>مجموع هزینه‌ها</b>
        <h3>{money(financialExpenses.reduce((s, x) => s + Number(x.amount || 0), 0))}</h3>
      </div>

      <div style={{ background: C.bg, padding: 16, borderRadius: 12 }}>
        <b>تعداد فاکتورها</b>
        <h3>{invoices.length.toLocaleString('fa-IR')}</h3>
      </div>
    </div>

    <h4>آخرین درآمدها</h4>
    {financialIncome.length === 0
      ? <p>هنوز درآمدی ثبت نشده است.</p>
      : financialIncome.slice(0, 5).map((item, index) => (
        <div key={item.id || index} style={{
          padding: 12,
          borderBottom: `1px solid ${C.border}`
        }}>
          {item.title || 'درآمد'} — {money(item.amount)}
        </div>
      ))
    }

    <h4>آخرین هزینه‌ها</h4>
    {financialExpenses.length === 0
      ? <p>هنوز هزینه‌ای ثبت نشده است.</p>
      : financialExpenses.slice(0, 5).map((item, index) => (
        <div key={item.id || index} style={{
          padding: 12,
          borderBottom: `1px solid ${C.border}`
        }}>
          {item.title || 'هزینه'} — {money(item.amount)}
        </div>
      ))
    }

    <div style={{
      background: C.bg,
      padding: 14,
      borderRadius: 12,
      lineHeight: 2
    }}>
      پرداخت آنلاین و تسویه‌حساب بانکی هنوز فعال نیست.
      اطلاعات مالی این بخش، گزارش درآمد و هزینه‌های ثبت‌شده است.
    </div>
  </div>
)}

          {profileTab === 'security' && (
  <div style={panel}>
    <h3 style={{ color: C.navy, marginTop: 0 }}>
      امنیت حساب کاربری
    </h3>
    <p>ایمیل حساب: {user?.email || '—'}</p>
    <p style={{ direction: 'ltr', overflowWrap: 'anywhere', fontSize: 12, color: C.muted }}>
      شناسه کاربر: {user?.id || '—'}
    </p>

    <h4>تغییر رمز عبور</h4>
    <form onSubmit={saveSellerPassword}>
      <Field
        label="رمز عبور جدید"
        value={newPassword}
        onChange={setNewPassword}
        type="password"
        placeholder="حداقل ۸ کاراکتر"
      />
      <Field
        label="تکرار رمز عبور جدید"
        value={confirmNewPassword}
        onChange={setConfirmNewPassword}
        type="password"
        placeholder="تکرار رمز جدید"
      />
      <button type="submit" disabled={busy} style={primary}>
        {busy ? 'در حال ذخیره...' : 'تغییر رمز عبور'}
      </button>
    </form>
  </div>
)}
        </>
      );
    }

                      return emptyState('بخش موردنظر پیدا نشد.');
  }
  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
        fontFamily: 'Tahoma, Arial, sans-serif',
      }}
    >
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <aside
          className={isMobileMenuOpen ? 'nova-sidebar nova-sidebar-open' : 'nova-sidebar'}
          style={{
            width: 245,
            flexShrink: 0,
            background: C.navy,
            color: '#fff',
            padding: 20,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <h2 style={{ margin: '10px 0 4px', letterSpacing: 1 }}>
            NOVA <span style={{ color: C.green }}>ELITE</span>
          </h2>

          <p style={{ color: '#b8bfd2', fontSize: 11 }}>
            BUSINESS MANAGEMENT
          </p>

          <div
            style={{
              padding: 13,
              background: 'rgba(255,255,255,0.08)',
              borderRadius: 12,
              margin: '18px 0',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              {organization.name}
            </div>
            <div style={{ fontSize: 11, color: '#b8bfd2', marginTop: 5 }}>
              پنل مدیریت کسب‌وکار
            </div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {navigation.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPage(item.id);
                  setIsMobileMenuOpen(false);
                }}
                style={{
                  border: 0,
                  borderRadius: 10,
                  padding: '13px 12px',
                  textAlign: 'right',
                  cursor: 'pointer',
                  background: page === item.id ? C.purple : 'transparent',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                <span style={{ marginLeft: 10 }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={logout}
            style={{ ...primary, marginTop: 'auto' }}
          >
            خروج از حساب
          </button>
        </aside>

        <main style={{ flex: 1, minWidth: 0, padding: 22 }}>
          <header
            style={{
              ...card,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <h2 style={{ margin: 0, color: C.navy }}>
                پنل مدیریت NOVA
              </h2>
              <p style={{ marginBottom: 0, color: C.muted, fontSize: 13 }}>
                مدیریت یکپارچه کسب‌وکار شما
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 12 }}>{user.email}</span>
              <button
                type="button"
                className="nova-menu-toggle"
                onClick={() => setIsMobileMenuOpen(open => !open)}
              >
                ☰
              </button>
            </div>
          </header>

          {noticeArea()}

          <section style={{ marginTop: 20 }}>
            {sectionContent()}
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;