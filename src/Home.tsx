
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';

type HomeProps = {
  onLogin: () => void;
  onBuyerSignup: () => void;
  onSellerSignup: () => void;
};

type Product = {
  id: string;
  name: string;
  category: string | null;
  price: number | string;
  stock: number;
};

type SortMode = 'newest' | 'price-low' | 'price-high' | 'name';

const features = [
  {
    icon: '◈',
    title: 'مدیریت هوشمند',
    description: 'مشتریان، سفارش‌ها و محصولات را در یک فضای یکپارچه مدیریت کنید.'
  },
  {
    icon: '↗',
    title: 'رشد کسب‌وکار',
    description: 'عملکرد فروش و فعالیت‌های کسب‌وکار خود را بررسی کنید.'
  },
  {
    icon: '◇',
    title: 'فروشگاه آنلاین',
    description: 'محصولات خود را به مشتریان معرفی و فروش آنلاین را مدیریت کنید.'
  }
];

const formatPrice = (price: number | string) =>
  Number(price || 0).toLocaleString('fa-IR');

export default function Home({
  onLogin,
  onBuyerSignup,
  onSellerSignup
}: HomeProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('همه');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('newest');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    const { data, error } = await supabase
      .from('products')
      .select('id, name, category, price, stock')
      .eq('is_published', true)
      .gt('stock', 0)
      .order('created_at', { ascending: false });

    if (error) {
      setLoadError('دریافت محصولات با مشکل روبه‌رو شد. دوباره تلاش کنید.');
      setProducts([]);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const categories = useMemo(
    () => [
      'همه',
      ...Array.from(
        new Set(
          products
            .map(product => product.category?.trim())
            .filter((category): category is string => Boolean(category))
        )
      )
    ],
    [products]
  );

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    const filtered = products.filter(product => {
      const matchesCategory =
        selectedCategory === 'همه' ||
        product.category?.trim() === selectedCategory;

      const matchesSearch =
        !normalizedSearch ||
        product.name.toLocaleLowerCase().includes(normalizedSearch) ||
        (product.category || '').toLocaleLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-low') {
        return Number(a.price) - Number(b.price);
      }

      if (sort === 'price-high') {
        return Number(b.price) - Number(a.price);
      }

      if (sort === 'name') {
        return a.name.localeCompare(b.name, 'fa');
      }

      return 0;
    });
  }, [products, selectedCategory, search, sort]);

  return (
    <div dir="rtl" className="nova-home">
      <style>{`
        .nova-home {
          min-height:100vh;
          background:#f7f8fc;
          color:#19213a;
          font-family:inherit;
          overflow:hidden;
        }
        .nova-home * {box-sizing:border-box}
        .nova-wrap {width:min(1160px,92%);margin:auto}
        .nova-header {
          min-height:78px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:18px;
          border-bottom:1px solid #e9ebf2;
          position:relative;
        }
        .nova-logo {
          font-size:27px;
          font-weight:900;
          letter-spacing:2px;
          color:#7654e8;
        }
        .nova-nav {display:flex;align-items:center;gap:27px}
        .nova-nav a {
          color:#60677d;
          text-decoration:none;
          font-size:14px;
          font-weight:600;
        }
        .nova-nav a:hover {color:#7654e8}
        .nova-btn {
          border:0;
          border-radius:12px;
          padding:12px 19px;
          font-weight:700;
          cursor:pointer;
          font-size:14px;
          font-family:inherit;
          transition:.2s;
        }
        .nova-btn:hover {transform:translateY(-2px)}
        .nova-primary {background:#7654e8;color:white}
        .nova-outline {
          background:white;
          color:#7654e8;
          border:1px solid #ded7fb;
        }
        .nova-hero {
          display:grid;
          grid-template-columns:1.05fr .95fr;
          align-items:center;
          gap:45px;
          padding:75px 0 65px;
        }
        .nova-kicker {
          color:#7654e8;
          font-weight:900;
          font-size:13px;
          letter-spacing:1px;
        }
        .nova-hero h1 {
          font-size:clamp(34px,5vw,57px);
          line-height:1.4;
          margin:15px 0;
        }
        .nova-hero h1 span {color:#7654e8}
        .nova-hero p {
          color:#747b90;
          line-height:2.1;
          font-size:16px;
          max-width:520px;
        }
        .nova-actions {
          display:flex;
          gap:12px;
          flex-wrap:wrap;
          margin-top:25px;
        }
        .nova-hero-img {
          width:100%;
          height:370px;
          object-fit:cover;
          border-radius:28px;
          box-shadow:0 25px 65px #25244b20;
        }
        .nova-section {padding:55px 0}
        .nova-section-head {
          display:flex;
          justify-content:space-between;
          align-items:end;
          gap:15px;
          margin-bottom:25px;
        }
        .nova-section h2 {font-size:27px;margin:0 0 8px}
        .nova-muted {
          color:#858ba0;
          font-size:14px;
          line-height:1.9;
        }
        .nova-toolbar {
          display:grid;
          grid-template-columns:minmax(0,1fr) 190px;
          gap:12px;
          margin-bottom:20px;
        }
        .nova-search,.nova-sort {
          width:100%;
          min-width:0;
          border:1px solid #e5e6ef;
          border-radius:12px;
          background:white;
          padding:13px 15px;
          color:#20243a;
          font:inherit;
          outline:none;
        }
        .nova-search:focus,.nova-sort:focus {
          border-color:#7654e8;
          box-shadow:0 0 0 3px #7654e818;
        }
        .nova-categories {
          display:flex;
          gap:9px;
          flex-wrap:wrap;
          margin-bottom:24px;
        }
        .nova-grid {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:18px;
        }
        .nova-product {
          background:white;
          border:1px solid #eceef4;
          border-radius:19px;
          overflow:hidden;
          transition:.2s;
        }
        .nova-product:hover {
          transform:translateY(-4px);
          box-shadow:0 14px 35px #1c234010;
        }
        .nova-product-image {
          height:175px;
          display:grid;
          place-items:center;
          background:linear-gradient(135deg,#f0ecff,#e5faf5);
          color:#7654e8;
          font-size:48px;
        }
        .nova-product-info {padding:16px}
        .nova-product-info small {color:#8b8fa1}
        .nova-product-info h3 {
          font-size:16px;
          margin:9px 0;
          overflow-wrap:anywhere;
        }
        .nova-price {
          color:#7654e8;
          font-weight:900;
          font-size:15px;
        }
        .nova-stock {
          color:#777d91;
          font-size:12px;
          margin-top:9px;
        }
        .nova-empty {
          background:white;
          border:1px dashed #dcd9ed;
          border-radius:18px;
          padding:35px 18px;
          text-align:center;
          color:#777d91;
          line-height:2;
        }
        .nova-features {
          display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:18px;
        }
        .nova-feature {
          padding:25px;
          background:white;
          border:1px solid #eceef4;
          border-radius:18px;
        }
        .nova-feature-icon {
          width:45px;
          height:45px;
          display:grid;
          place-items:center;
          border-radius:14px;
          background:#f0ecff;
          color:#7654e8;
          font-size:23px;
          font-weight:900;
        }
        .nova-feature h3 {font-size:17px;margin:17px 0 8px}
        .nova-feature p {
          font-size:14px;
          color:#81879a;
          line-height:1.9;
          margin:0;
        }
        .nova-cta {
          background:linear-gradient(120deg,#29234d,#7654e8);
          color:white;
          padding:38px;
          border-radius:24px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:20px;
          margin:35px 0 65px;
        }
        .nova-cta h2 {margin:0 0 10px;font-size:25px}
        .nova-cta p {margin:0;color:#e0dcf5;line-height:1.8}
        .nova-footer {
          border-top:1px solid #eceef4;
          padding:28px 0;
          color:#858ba0;
          font-size:13px;
        }
        .nova-modal-backdrop {
          position:fixed;
          inset:0;
          z-index:20;
          background:#11162999;
          display:grid;
          place-items:center;
          padding:18px;
        }
        .nova-modal {
          width:min(440px,100%);
          background:white;
          border-radius:22px;
          padding:25px;
          box-shadow:0 25px 80px #11162940;
        }
        .nova-modal-top {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
        }
        .nova-close {
          border:0;
          background:#f1effa;
          color:#7654e8;
          border-radius:10px;
          padding:8px 12px;
          font-size:18px;
          cursor:pointer;
        }
        .nova-mobile-toggle {display:none}
        @media(max-width:800px) {
          .nova-nav {display:none}
          .nova-mobile-toggle {display:block}
          .nova-mobile-nav {
            position:absolute;
            top:70px;
            right:0;
            left:0;
            z-index:10;
            padding:15px;
            border:1px solid #eceef4;
            border-radius:15px;
            background:white;
            box-shadow:0 12px 30px #1c234018;
            display:grid;
            gap:14px;
          }
          .nova-mobile-nav a {
            color:#596078;
            text-decoration:none;
            padding:8px;
          }
          .nova-hero {
            grid-template-columns:1fr;
            padding:45px 0;
          }
          .nova-hero-img {height:260px}
          .nova-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
          .nova-features {grid-template-columns:1fr}
          .nova-cta {
            align-items:flex-start;
            flex-direction:column;
          }
        }
        @media(max-width:480px) {
          .nova-toolbar {grid-template-columns:1fr}
          .nova-grid {gap:10px}
          .nova-product-image {height:130px}
          .nova-product-info {padding:11px}
          .nova-product-info h3 {font-size:14px}
          .nova-hero h1 {font-size:34px}
          .nova-btn {padding:11px 13px}
          .nova-cta {padding:24px}
        }
      `}</style>

      <header className="nova-wrap nova-header">
        <div className="nova-logo">NOVA.</div>

        <nav className="nova-nav">
          <a href="#home">خانه</a>
          <a href="#products">فروشگاه</a>
          <a href="#features">امکانات</a>
          <a href="#plans">شروع فعالیت</a>
        </nav>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="nova-btn nova-outline nova-mobile-toggle"
            onClick={() => setMobileMenu(value => !value)}
            aria-label="باز کردن منو"
          >
            ☰
          </button>
          <button className="nova-btn nova-outline" onClick={onLogin}>
            ورود
          </button>
        </div>

        {mobileMenu && (
          <nav className="nova-mobile-nav">
            <a href="#home" onClick={() => setMobileMenu(false)}>خانه</a>
            <a href="#products" onClick={() => setMobileMenu(false)}>فروشگاه</a>
            <a href="#features" onClick={() => setMobileMenu(false)}>امکانات</a>
            <a href="#plans" onClick={() => setMobileMenu(false)}>شروع فعالیت</a>
          </nav>
        )}
      </header>

      <main>
        <section id="home" className="nova-wrap nova-hero">
          <div>
            <div className="nova-kicker">NOVA BUSINESS ELITE</div>
            <h1>
              تجارت هوشمند،
              <br />
              <span>آینده‌ای متفاوت</span>
            </h1>
            <p>
              فضایی یکپارچه برای کشف فروشگاه‌ها، مشاهده محصولات و مدیریت حرفه‌ای
              کسب‌وکار شما.
            </p>

            <div className="nova-actions">
              <button className="nova-btn nova-primary" onClick={onBuyerSignup}>
                ثبت‌نام به‌عنوان خریدار
              </button>
              <button className="nova-btn nova-outline" onClick={onSellerSignup}>
                شروع فروشندگی
              </button>
            </div>
          </div>

          <img
            className="nova-hero-img"
            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1100"
            alt="فضای کاری مدرن"
          />
        </section>

        <section id="products" className="nova-wrap nova-section">
          <div className="nova-section-head">
            <div>
              <h2>فروشگاه NOVA</h2>
              <div className="nova-muted">
                محصولات منتشرشده فروشندگان را جست‌وجو و بررسی کنید.
              </div>
            </div>
            <button
              className="nova-btn nova-outline"
              onClick={() => void loadProducts()}
              disabled={loading}
            >
              {loading ? 'در حال دریافت...' : 'به‌روزرسانی'}
            </button>
          </div>

          <div className="nova-toolbar">
            <input
              className="nova-search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="جست‌وجوی نام محصول یا دسته‌بندی..."
              aria-label="جست‌وجوی محصولات"
            />

            <select
              className="nova-sort"
              value={sort}
              onChange={event => setSort(event.target.value as SortMode)}
              aria-label="مرتب‌سازی محصولات"
            >
              <option value="newest">جدیدترین محصولات</option>
              <option value="price-low">ارزان‌ترین</option>
              <option value="price-high">گران‌ترین</option>
              <option value="name">مرتب‌سازی نام</option>
            </select>
          </div>

          <div className="nova-categories">
            {categories.map(category => (
              <button
                key={category}
                className={`nova-btn ${
                  selectedCategory === category
                    ? 'nova-primary'
                    : 'nova-outline'
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="nova-empty">در حال دریافت محصولات فروشگاه...</div>
          ) : loadError ? (
            <div className="nova-empty">
              <p>{loadError}</p>
              <button
                className="nova-btn nova-outline"
                onClick={() => void loadProducts()}
              >
                تلاش دوباره
              </button>
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="nova-empty">
              محصولی با این مشخصات پیدا نشد.
              <div style={{ marginTop: 12 }}>
                <button
                  className="nova-btn nova-outline"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('همه');
                  }}
                >
                  پاک‌کردن فیلترها
                </button>
              </div>
            </div>
          ) : (
            <div className="nova-grid">
              {visibleProducts.map(product => (
                <article className="nova-product" key={product.id}>
                  <div className="nova-product-image">◈</div>

                  <div className="nova-product-info">
                    <small>{product.category || 'بدون دسته‌بندی'}</small>
                    <h3>{product.name}</h3>

                    <div className="nova-price">
                      {formatPrice(product.price)} تومان
                    </div>

                    <div className="nova-stock">
                      موجودی: {Number(product.stock).toLocaleString('fa-IR')}
                    </div>

                    <button
                      type="button"
                      className="nova-btn nova-primary"
                      style={{ width: '100%', marginTop: 14 }}
                      onClick={() => setSelectedProduct(product)}
                    >
                      مشاهده جزئیات
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="features" className="nova-wrap nova-section">
          <div className="nova-section-head">
            <div>
              <h2>همه‌چیز برای رشد شما</h2>
              <div className="nova-muted">
                ابزارهای ضروری در یک فضای ساده و حرفه‌ای
              </div>
            </div>
          </div>

          <div className="nova-features">
            {features.map(feature => (
              <article className="nova-feature" key={feature.title}>
                <div className="nova-feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="plans" className="nova-wrap">
          <div className="nova-cta">
            <div>
              <h2>آماده شروع هستید؟</h2>
              <p>
                حساب خریدار بسازید یا کسب‌وکار خود را به NOVA بیاورید.
              </p>
            </div>

            <div className="nova-actions">
              <button
                className="nova-btn"
                style={{ background: 'white', color: '#7654e8' }}
                onClick={onBuyerSignup}
              >
                ثبت‌نام خریدار
              </button>

              <button
                className="nova-btn"
                style={{
                  background: '#ffffff20',
                  color: 'white',
                  border: '1px solid #ffffff70'
                }}
                onClick={onSellerSignup}
              >
                ثبت‌نام فروشنده
              </button>
            </div>
          </div>
        </section>
      </main>

      {selectedProduct && (
        <div
          className="nova-modal-backdrop"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className="nova-modal"
            role="dialog"
            aria-modal="true"
            aria-label="جزئیات محصول"
            onClick={event => event.stopPropagation()}
          >
            <div className="nova-modal-top">
              <h2 style={{ margin: 0 }}>جزئیات محصول</h2>
              <button
                className="nova-close"
                onClick={() => setSelectedProduct(null)}
                aria-label="بستن"
              >
                ×
              </button>
            </div>

            <div className="nova-product-image" style={{ borderRadius: 15, marginTop: 20 }}>
              ◈
            </div>

            <h3>{selectedProduct.name}</h3>
            <p className="nova-muted">
              دسته‌بندی: {selectedProduct.category || 'بدون دسته‌بندی'}
            </p>
            <p className="nova-price">
              {formatPrice(selectedProduct.price)} تومان
            </p>
            <p className="nova-stock">
              موجودی: {Number(selectedProduct.stock).toLocaleString('fa-IR')}
            </p>

            <button
              className="nova-btn nova-primary"
              style={{ width: '100%', marginTop: 15 }}
              onClick={() => {
                setSelectedProduct(null);
                onBuyerSignup();
              }}
            >
              ثبت‌نام و خرید محصول
            </button>

            <p className="nova-muted" style={{ marginTop: 12, textAlign: 'center' }}>
              برای ثبت سفارش باید وارد حساب خریدار شوید.
            </p>
          </section>
        </div>
      )}

      <footer className="nova-footer">
        <div className="nova-wrap">
          <strong className="nova-logo">NOVA.</strong>
          <p>
            © NOVA BUSINESS ELITE — تجارت هوشمند و مدیریت یکپارچه کسب‌وکار
          </p>
        </div>
      </footer>
    </div>
  );
}
