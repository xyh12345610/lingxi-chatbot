import { useState, useEffect } from 'react';
import { getProducts } from '../api';
import { useCart } from '../store/cartContext';

const BANNERS = [
  { text: '🔥 618年中大促', sub: '数码家电 爆款直降', color: '#FF5000', emoji: '🎉' },
  { text: '📱 新机首发', sub: '旗舰机型 限量抢购', color: '#1677FF', emoji: '🚀' },
  { text: '💻 办公焕新季', sub: '笔记本最高省2000', color: '#722ED1', emoji: '✨' },
];

export default function Home({ onProductClick }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [search, setSearch] = useState('');
  const { add } = useCart();
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex(i => (i + 1) % BANNERS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [search]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = { limit: 50 };
      if (search) params.search = search;
      const data = await getProducts(params);
      setProducts(data.products || []);
    } catch (e) {
      console.error('加载商品失败:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCart = async (e, product) => {
    e.stopPropagation();
    try {
      await add(product.id);
      setAddedId(product.id);
      setTimeout(() => setAddedId(null), 1000);
    } catch (err) {
      alert(err.message || '添加失败');
    }
  };

  return (
    <div>
      {/* 顶部搜索 */}
      <div style={{
        background: 'linear-gradient(135deg, #FF5000 0%, #FF6A28 100%)',
        padding: '48px 16px 16px',
      }}>
        <div className="search-bar" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}>
          <span className="search-icon">🔍</span>
          <input
            placeholder="搜索电子产品、手机、电脑..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', color: '#999' }}>✕</button>
          )}
        </div>
      </div>

      {/* 轮播 Banner */}
      <div style={{ margin: '12px 16px', borderRadius: 12, overflow: 'hidden', position: 'relative', height: 120 }}>
        <div
          style={{
            height: '100%',
            background: BANNERS[bannerIndex].color,
            display: 'flex',
            alignItems: 'center',
            padding: '0 24px',
            transition: 'background 0.5s',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <span style={{ fontSize: 48, position: 'absolute', right: 20, opacity: 0.3 }}>{BANNERS[bannerIndex].emoji}</span>
          <div style={{ color: '#fff', zIndex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{BANNERS[bannerIndex].text}</div>
            <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>{BANNERS[bannerIndex].sub}</div>
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
          {BANNERS.map((_, i) => (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: 3,
              background: i === bannerIndex ? '#fff' : 'rgba(255,255,255,0.5)',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>
      </div>

      {/* 快捷入口 */}
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '0 16px 12px' }}>
        {[
          { icon: '🔥', label: '热销榜' },
          { icon: '🆕', label: '新品首发' },
          { icon: '💰', label: '特价秒杀' },
          { icon: '📱', label: '手机馆' },
          { icon: '💻', label: '电脑馆' },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              {item.icon}
            </div>
            <span style={{ fontSize: 11, color: '#666' }}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* 商品列表 */}
      <div style={{ padding: '0 16px' }}>
        <div className="section-title" style={{ marginBottom: 12 }}>
          <span>🔥</span> 为你推荐
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 240, borderRadius: 12 }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <p>暂无匹配商品</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {products.map(product => (
              <div key={product.id} className="product-card" onClick={() => onProductClick(product)}>
                <div className="product-image">{product.image || '📦'}</div>
                <div className="product-info">
                  <div className="product-name">{product.name}</div>
                  <div>
                    <span className="tag tag-hot" style={{ fontSize: 10 }}>已售{product.sales > 1000 ? `${(product.sales/1000).toFixed(1)}k` : product.sales}</span>
                    <span style={{ marginLeft: 4, fontSize: 11, color: '#FF8C00' }}>
                      {'★'.repeat(Math.round(product.rating))}
                    </span>
                  </div>
                  <div className="product-price">
                    <span className="unit">¥</span>
                    {product.price}
                    {product.original_price > product.price && (
                      <span className="original">¥{product.original_price}</span>
                    )}
                  </div>
                  <button
                    className={`btn-cart`}
                    style={{
                      width: '100%',
                      marginTop: 8,
                      background: addedId === product.id ? '#07C160' : 'var(--secondary)',
                      color: addedId === product.id ? '#fff' : '#333',
                    }}
                    onClick={e => handleAddCart(e, product)}
                  >
                    {addedId === product.id ? '✓ 已加入' : '🛒 加入购物车'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ height: 20 }} />
    </div>
  );
}
