import { useState } from 'react';
import { useCart } from '../store/cartContext';

export default function ProductDetail({ product, onBack }) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const handleAddCart = async () => {
    try {
      await add(product.id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      alert(err.message || '添加失败');
    }
  };

  const discount = product.original_price > product.price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0;

  return (
    <div className="animate-fadeIn" style={{ minHeight: '100vh', background: '#f5f5f5', paddingBottom: 80 }}>
      {/* 顶部图 */}
      <div style={{
        background: 'linear-gradient(135deg, #f8f8f8 0%, #e8e8e8 100%)',
        padding: '60px 0 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}>
        <button
          onClick={onBack}
          style={{
            position: 'absolute', top: 48, left: 16,
            width: 36, height: 36, borderRadius: 18,
            background: 'rgba(0,0,0,0.3)', color: '#fff',
            border: 'none', fontSize: 18, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          ←
        </button>
        <span style={{ fontSize: 100 }}>{product.image || '📦'}</span>
      </div>

      {/* 商品信息 */}
      <div style={{ background: '#fff', padding: '16px', borderRadius: '0 0 16px 16px' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <span className="tag tag-hot">自营</span>
          {discount > 0 && <span className="tag tag-sale">直降{discount}%</span>}
          <span style={{ fontSize: 11, color: '#999', background: '#f5f5f5', padding: '2px 8px', borderRadius: 4 }}>48小时发货</span>
        </div>
        <h1 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.5 }}>{product.name}</h1>

        {/* 价格区 */}
        <div style={{
          background: 'linear-gradient(90deg, #FFF0EB 0%, #FFF 100%)',
          padding: '12px',
          borderRadius: 8,
          margin: '12px 0',
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ color: '#FF5000', fontWeight: 700 }}>
              <span style={{ fontSize: 14 }}>¥</span>
              <span style={{ fontSize: 28 }}>{product.price}</span>
            </span>
            {product.original_price > product.price && (
              <span style={{ fontSize: 13, color: '#999', textDecoration: 'line-through' }}>
                ¥{product.original_price}
              </span>
            )}
            {discount > 0 && (
              <span style={{ fontSize: 12, color: '#fff', background: '#FF5000', padding: '2px 6px', borderRadius: 3 }}>
                {discount}% OFF
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
            已售 {product.sales} | 库存 {product.stock} | 评分 {'★'.repeat(Math.round(product.rating))} {product.rating}
          </div>
        </div>

        {/* 规格 */}
        {product.specs && (
          <div style={{ padding: '12px 0', borderTop: '1px solid #eee' }}>
            <span style={{ fontSize: 13, color: '#999' }}>规格：</span>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{product.specs}</span>
          </div>
        )}

        {/* 描述 */}
        <div style={{ padding: '12px 0', borderTop: '1px solid #eee' }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>商品描述</div>
          <p style={{ fontSize: 13, color: '#666', lineHeight: 1.8 }}>{product.description}</p>
        </div>

        {/* AI 推荐 */}
        <div style={{
          background: '#f0f7ff', padding: 12, borderRadius: 8,
          display: 'flex', alignItems: 'center', gap: 10, marginTop: 8
        }}>
          <span style={{ fontSize: 24 }}>🤖</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1677FF' }}>AI 智能推荐</div>
            <div style={{ fontSize: 12, color: '#666' }}>根据你的浏览喜好，该商品很受用户欢迎</div>
          </div>
        </div>
      </div>

      {/* 底部操作栏 */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 480, background: '#fff',
        padding: '12px 16px', borderTop: '1px solid #eee',
        display: 'flex', alignItems: 'center', gap: 12, zIndex: 50,
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            style={{
              width: 30, height: 30, borderRadius: 15,
              border: '1px solid #ddd', background: '#fff',
              fontSize: 16, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onClick={() => setQuantity(q => Math.max(1, q - 1))}
          >−</button>
          <span style={{ fontSize: 16, fontWeight: 600, minWidth: 24, textAlign: 'center' }}>{quantity}</span>
          <button
            style={{
              width: 30, height: 30, borderRadius: 15,
              border: '1px solid #ddd', background: '#fff',
              fontSize: 16, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
          >+</button>
        </div>
        <button
          className="btn-primary"
          style={{
            flex: 1, borderRadius: 24, padding: '12px 24px', fontSize: 15,
            background: added ? '#07C160' : undefined,
          }}
          onClick={handleAddCart}
        >
          {added ? '✓ 已加入购物车' : '🛒 加入购物车'}
        </button>
        <button className="btn-primary" style={{ flex: 1, borderRadius: 24, padding: '12px 24px', fontSize: 15 }}>
          立即购买
        </button>
      </div>
    </div>
  );
}
