export default function Profile({ onNavigate }) {
  const menuGroups = [
    {
      title: '我的订单',
      items: [
        { icon: '📦', label: '全部订单', badge: '' },
        { icon: '💰', label: '待付款', badge: '' },
        { icon: '🚚', label: '待发货', badge: '' },
        { icon: '📬', label: '待收货', badge: '' },
        { icon: '⭐', label: '待评价', badge: '' },
      ]
    },
    {
      title: '我的服务',
      items: [
        { icon: '📍', label: '收货地址' },
        { icon: '💳', label: '我的钱包' },
        { icon: '🎫', label: '优惠券', badge: '3张' },
        { icon: '🎁', label: '我的积分', badge: '1280' },
        { icon: '❤️', label: '我的收藏' },
      ]
    },
    {
      title: '其他',
      items: [
        { icon: '🛒', label: '购物车', onClick: () => onNavigate('cart') },
        { icon: '💬', label: '联系客服', onClick: () => onNavigate('chat') },
        { icon: '⚙️', label: '设置' },
        { icon: '❓', label: '帮助中心' },
      ]
    }
  ];

  return (
    <div className="animate-fadeIn">
      {/* 头部 */}
      <div style={{
        background: 'linear-gradient(135deg, #FF5000, #FF6A28)',
        padding: '48px 16px 24px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 32,
            background: 'rgba(255,255,255,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, border: '3px solid rgba(255,255,255,0.5)',
          }}>👤</div>
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>数码爱好者</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>普通会员 · 累计消费 ¥12,580</div>
          </div>
        </div>

        {/* 数据概览 */}
        <div style={{
          display: 'flex', justifyContent: 'space-around',
          background: 'rgba(255,255,255,0.15)', borderRadius: 12,
          padding: '14px 0', marginTop: 16,
        }}>
          {[
            { num: '12', label: '订单' },
            { num: '5', label: '收藏' },
            { num: '3', label: '优惠券' },
            { num: '1280', label: '积分' },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', color: '#fff' }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{item.num}</div>
              <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 菜单 */}
      {menuGroups.map((group, gi) => (
        <div key={gi} style={{ margin: '12px 16px' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 8, paddingLeft: 4 }}>
            {group.title}
          </div>
          <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden' }}>
            {/* 订单 - 横向排列 */}
            {group.title === '我的订单' ? (
              <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 0' }}>
                {group.items.map((item, i) => (
                  <div key={i} style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    gap: 6, cursor: 'pointer', padding: '4px 8px',
                  }}>
                    <span style={{ fontSize: 24 }}>{item.icon}</span>
                    <span style={{ fontSize: 11, color: '#333' }}>{item.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              group.items.map((item, i) => (
                <div key={i} onClick={item.onClick} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 16px', cursor: 'pointer',
                  borderBottom: i < group.items.length - 1 ? '1px solid #f5f5f5' : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{item.icon}</span>
                    <span style={{ fontSize: 14 }}>{item.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {item.badge && (
                      <span style={{ fontSize: 11, color: '#FF5000', background: '#FFF0EB', padding: '2px 8px', borderRadius: 10 }}>
                        {item.badge}
                      </span>
                    )}
                    <span style={{ color: '#ccc' }}>›</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ))}

      <div style={{ height: 30 }} />
    </div>
  );
}
