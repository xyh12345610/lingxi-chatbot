import { useCart } from '../store/cartContext';

export default function Cart() {
  const { items, totalCount, totalAmount, update, remove, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="animate-fadeIn" style={{ minHeight: '100vh' }}>
        <div style={{
          background: 'linear-gradient(135deg, #FF5000, #FF6A28)',
          padding: '48px 16px 20px', color: '#fff',
        }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>购物车</div>
        </div>
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: 80, textAlign: 'center',
        }}>
          <span style={{ fontSize: 64 }}>🛒</span>
          <p style={{ marginTop: 16, color: '#999', fontSize: 15 }}>购物车是空的</p>
          <p style={{ color: '#bbb', fontSize: 13, marginTop: 4 }}>快去选几件好物吧~</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn" style={{ minHeight: '100vh' }}>
      <div style={{
        background: 'linear-gradient(135deg, #FF5000, #FF6A28)',
        padding: '48px 16px 20px', color: '#fff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>购物车 ({totalCount})</div>
        </div>
        <button
          onClick={clear}
          style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff',
            padding: '6px 12px', borderRadius: 14, fontSize: 12, cursor: 'pointer',
          }}
        >
          清空
        </button>
      </div>

      {/* 商品列表 */}
      <div style={{ padding: '12px 16px' }}>
        {items.map(item => (
          <div key={item.id} style={{
            background: '#fff', borderRadius: 12, padding: 12,
            marginBottom: 10, display: 'flex', gap: 12, alignItems: 'center',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          }}>
            <div style={{
              width: 80, height: 80, borderRadius: 8,
              background: '#f5f5f5', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 40,
              flexShrink: 0,
            }}>
              {item.image || '📦'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, marginBottom: 4 }}
                className="product-name">
                {item.name}
              </div>
              <div style={{ fontSize: 11, color: '#999' }}>{item.category}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <span style={{ color: '#FF5000', fontWeight: 700, fontSize: 16 }}>¥{item.price}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    onClick={() => update(item.id, item.quantity - 1)}
                    style={{
                      width: 26, height: 26, borderRadius: 13,
                      border: '1px solid #ddd', background: '#fff',
                      fontSize: 14, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >−</button>
                  <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                  <button
                    onClick={() => update(item.id, item.quantity + 1)}
                    style={{
                      width: 26, height: 26, borderRadius: 13,
                      border: '1px solid #ddd', background: '#fff',
                      fontSize: 14, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >+</button>
                </div>
              </div>
            </div>
            <button
              onClick={() => remove(item.id)}
              style={{
                background: 'none', border: 'none', color: '#ccc',
                fontSize: 18, cursor: 'pointer', padding: 4, flexShrink: 0,
              }}
            >✕</button>
          </div>
        ))}
      </div>

      {/* 结算栏 */}
      <div style={{
        position: 'fixed', bottom: 60, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 480, background: '#fff',
        padding: '12px 16px', borderTop: '1px solid #eee',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        zIndex: 50,
      }}>
        <div>
          <span style={{ fontSize: 12, color: '#999' }}>合计：</span>
          <span style={{ color: '#FF5000', fontWeight: 700 }}>
            <span style={{ fontSize: 13 }}>¥</span>
            <span style={{ fontSize: 20 }}>{totalAmount}</span>
          </span>
        </div>
        <button className="btn-primary" style={{ borderRadius: 24, padding: '12px 32px', fontSize: 15 }}>
          去结算 ({totalCount})
        </button>
      </div>
    </div>
  );
}
