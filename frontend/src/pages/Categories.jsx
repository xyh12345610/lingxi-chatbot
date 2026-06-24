import { useState, useEffect } from 'react';
import { getProducts, getCategories } from '../api';
import { useCart } from '../store/cartContext';

const CATEGORY_ICONS = {
  '手机': '📱', '电脑': '💻', '平板': '📋', '穿戴': '⌚',
  '音频': '🎧', '影像': '📷', '配件': '🔌'
};

export default function Categories({ onProductClick }) {
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();

  useEffect(() => {
    (async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
        if (cats.length > 0) setActiveCategory(cats[0].category);
      } catch (e) { console.error(e); }
    })();
  }, []);

  useEffect(() => {
    if (!activeCategory) return;
    (async () => {
      try {
        setLoading(true);
        const data = await getProducts({ category: activeCategory, limit: 50 });
        setProducts(data.products || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [activeCategory]);

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #FF5000, #FF6A28)',
        padding: '48px 16px 20px',
        color: '#fff',
      }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>商品分类</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
          共 {categories.reduce((s, c) => s + c.count, 0)} 件商品
        </div>
      </div>

      {/* 分类标签 */}
      <div style={{
        background: '#fff', padding: '12px 16px',
        position: 'sticky', top: 0, zIndex: 10,
        borderBottom: '1px solid #eee'
      }}>
        <div className="category-tabs">
          {categories.map(cat => (
            <button
              key={cat.category}
              className={`category-tab ${activeCategory === cat.category ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.category)}
            >
              {CATEGORY_ICONS[cat.category] || '📦'} {cat.category} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* 商品列表 */}
      <div style={{ padding: '12px 16px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 220, borderRadius: 12 }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
            <div style={{ fontSize: 48 }}>📦</div>
            <p>该分类暂无商品</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {products.map(product => (
              <div key={product.id} className="product-card" onClick={() => onProductClick(product)}>
                <div className="product-image">{product.image || '📦'}</div>
                <div className="product-info">
                  <div className="product-name">{product.name}</div>
                  <div className="product-price">
                    <span className="unit">¥</span>{product.price}
                    {product.original_price > product.price && (
                      <span className="original">¥{product.original_price}</span>
                    )}
                  </div>
                  <button className="btn-cart" style={{ width: '100%', marginTop: 6 }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      try { await add(product.id); } catch (err) { alert(err.message); }
                    }}>
                    🛒 加入购物车
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}
