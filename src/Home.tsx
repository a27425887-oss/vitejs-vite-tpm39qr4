
import { useEffect, useState } from 'react';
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

const features = [
  ['◈', 'مدیریت هوشمند', 'مشتریان، سفارش‌ها و محصولات را یکجا مدیریت کنید.'],
  ['↗', 'رشد کسب‌وکار', 'عملکرد فروش و گزارش‌های کسب‌وکار را بررسی کنید.'],
  ['◇', 'فروشگاه آنلاین', 'محصولات خود را به مشتریان معرفی کنید.']
];

export default function Home({
  onLogin,
  onBuyerSignup,
  onSellerSignup
}: HomeProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('همه');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setLoadError('');

      const { data, error } = await supabase
        .from('products')
        .select('id, name, category, price, stock')
        .eq('is_published', true)
        .gt('stock', 0)
        .order('created_at', { ascending: false });

      if (!active) return;

      if (error) {
        setLoadError('دریافت محصولات با مشکل روبه‌رو شد.');
        setProducts([]);
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const categories = [
    'همه',
    ...Array.from(
      new Set(
        products
          .map(product => product.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    )
  ];

  const visibleProducts = products.filter(product =>
    selectedCategory === 'همه' ||
    product.category?.trim() === selectedCategory
  );

  return (
    <div dir="rtl" className="nova-home">
      <style>{`
        .nova-home {
          background:#f8f9fc;
          color:#182039;
          font-family:inherit;
          min-height:100vh;
          overflow:hidden;
        }
        .nova-home * {box-sizing:border-box}
        .nova-wrap {width:min(1160px,92%);margin:auto}
        .nova-header {
          min-height:76px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:16px;
          border-bottom:1px solid #eceef4;
        }
        .nova-logo {
          font-size:25px;
          font-weight:900;
          letter-spacing:2px;
          color:#7654e8;
        }
        .nova-nav {display:flex;align-items:center;gap:25px}
        .nova-nav a {
          color:#596078;
          text-decoration:none;
          font-size:14px;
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
          font-weight:800;
          font-size:13px;
        }
        .nova-hero h1 {
          font-size:clamp(34px,5vw,57px);
          line-height:1.35;
          margin:15px 0;
        }
        .nova-hero h1 span {color:#7654e8}
        .nova-hero p {
          color:#747b90;
          line-height:2;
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
          height:180px;
          display:grid;
          place-items:center;
          background:linear-gradient(135deg,#f0ecff,#e5faf5);
          color:#7654e8;
          font-size:42px;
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
          font-weight:800;
          font-size:14px;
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
        @media(max-width:800px) {
          .nova-nav {display:none}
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
        @media(max-width:420px) {
          .nova-grid {gap:10px}
          .nova-product-image {height:135px}
          .nova-product-info {padding:11px}
          .nova-product-info h3 {font-size:14px}
          .nova-hero h1 {font-size:34px}
          .nova-btn {padding:11px 13px}
        }
      `}</style>

      <header className="nova-wrap nova-header">
        <div className="nova-logo">NOVA.</div>

        <nav className="nova-nav">
          <a href="#home">خانه</a>
          <a href="#products">محصولات</a>
          <a href="#features">امکانات</a>
          <a href="#plans">شروع فعالیت</a>
        </nav>

        <button className="nova-btn nova-outline" onClick={onLogin}>
          ورود
        </button>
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
              فضایی یکپارچه برای کشف فروشگاه‌ها، خرید محصولات و مدیریت حرفه‌ای
              کسب‌وکار شما.
            </p>

            <div className="nova-actions">
              <button
                className="nova-btn nova-primary"
                onClick={onBuyerSignup}
              >
                ثبت‌نام به‌عنوان خریدار
              </button>

              <button
                className="nova-btn nova-outline"
                onClick={onSellerSignup}
              >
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
                محصولات منتشرشده فروشندگان را مشاهده کنید.
              </div>
            </div>
          </div>

          <div style={{
            display:'flex',
            gap:10,
            flexWrap:'wrap',
            marginBottom:25
          }}>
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
            <div className="nova-empty">
              در حال دریافت محصولات فروشگاه...
            </div>
          ) : loadError ? (
            <div className="nova-empty">
              <p>{loadError}</p>
              <button
                className="nova-btn nova-outline"
                onClick={() => window.location.reload()}
              >
                تلاش دوباره
              </button>
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="nova-empty">
              هنوز محصول منتشرشده‌ای در این دسته‌بندی وجود ندارد.
            </div>
          ) : (
            <div className="nova-grid">
              {visibleProducts.map(product => (
                <article className="nova-product" key={product.id}>
                  <div className="nova-product-image">◈</div>

                  <div className="nova-product-info">
                    <small>
                      {product.category || 'بدون دسته‌بندی'}
                    </small>

                    <h3>{product.name}</h3>

                    <div className="nova-price">
                      {Number(product.price).toLocaleString('fa-IR')} تومان
                    </div>

                    <div className="nova-stock">
                      موجودی: {Number(product.stock).toLocaleString('fa-IR')}
                    </div>

                    <button
                      type="button"
                      className="nova-btn nova-primary"
                      style={{width:'100%',marginTop:14}}
                      onClick={onLogin}
                    >
                      ورود برای خرید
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
            {features.map(([icon, title, description]) => (
              <article className="nova-feature" key={title}>
                <div className="nova-feature-icon">{icon}</div>
                <h3>{title}</h3>
                <p>{description}</p>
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
                style={{background:'white',color:'#7654e8'}}
                onClick={onBuyerSignup}
              >
                ثبت‌نام خریدار
              </button>

              <button
                className="nova-btn"
                style={{
                  background:'#ffffff20',
                  color:'white',
                  border:'1px solid #ffffff70'
                }}
                onClick={onSellerSignup}
              >
                ثبت‌نام فروشنده
              </button>
            </div>
          </div>
        </section>
      </main>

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
