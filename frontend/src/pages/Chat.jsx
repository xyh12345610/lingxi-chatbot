import { useState, useEffect, useRef } from 'react';
import { sendMessage, getConversations, getConversation, createConversation, deleteConversation } from '../api';

const BOT_NAME = '灵犀';
const BOT_AVATAR = '🦊';

export default function Chat() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => { loadConversations(); }, []);

  useEffect(() => {
    if (activeConvId) loadMessages(activeConvId);
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const list = await getConversations();
      setConversations(list);
    } catch (e) { console.error(e); }
  };

  const loadMessages = async (id) => {
    try {
      const conv = await getConversation(id);
      setMessages(conv.messages || []);
    } catch (e) { console.error(e); }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');

    const userMsg = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);

    const loadingMsg = { id: 'loading', role: 'assistant', content: '...', loading: true };
    setMessages(prev => [...prev, loadingMsg]);
    setLoading(true);

    try {
      const data = await sendMessage(text, activeConvId);

      setMessages(prev => prev.filter(m => m.id !== 'loading').concat({
        id: Date.now().toString(),
        role: 'assistant',
        content: data.message,
      }));

      if (!activeConvId) {
        setActiveConvId(data.conversationId);
        loadConversations();
      }
    } catch (e) {
      setMessages(prev => prev.filter(m => m.id !== 'loading').concat({
        id: Date.now().toString(),
        role: 'assistant',
        content: '抱歉，服务暂时不可用，请稍后重试。' + (e.message ? ` (${e.message})` : ''),
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleSendQuick = async (q) => {
    if (loading) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: q }]);
    const loadingMsg = { id: 'loading-' + Date.now(), role: 'assistant', content: '...', loading: true };
    setMessages(prev => [...prev, loadingMsg]);
    setLoading(true);
    try {
      const data = await sendMessage(q, activeConvId);
      setMessages(prev => prev.filter(m => !m.loading).concat({
        id: Date.now().toString(), role: 'assistant', content: data.message,
      }));
      if (!activeConvId) { setActiveConvId(data.conversationId); loadConversations(); }
    } catch (e) {
      setMessages(prev => prev.filter(m => !m.loading).concat({
        id: Date.now().toString(), role: 'assistant',
        content: '抱歉，服务暂时不可用。',
      }));
    } finally { setLoading(false); }
  };

  const handleNewChat = async () => {
    setActiveConvId(null);
    setMessages([{
      id: 'welcome', role: 'assistant',
      content: `👋 你好！我是${BOT_NAME}，灵犀优选的AI客服助手～\n\n你可以向我咨询：\n• 📱 产品推荐与选购建议\n• 🔧 售后维修与故障排查\n• 📦 订单查询与物流追踪\n• 💰 支付方式与优惠活动\n• 🔄 退换货政策与流程\n\n有什么可以帮你的吗？😊`,
    }]);
    setShowSidebar(false);
  };

  const handleSelectConv = (id) => {
    setActiveConvId(id);
    setShowSidebar(false);
  };

  const handleDeleteConv = async (id, e) => {
    e.stopPropagation();
    if (!confirm('确定删除该对话？')) return;
    try {
      await deleteConversation(id);
      if (activeConvId === id) {
        setActiveConvId(null);
        setMessages([]);
      }
      loadConversations();
    } catch (err) { alert(err.message); }
  };

  // 简单 Markdown 渲染
  const renderContent = (text) => {
    const lines = text.split('\n');
    return lines.map((line, i) => {
      // 标题
      if (/^#{1,3}\s/.test(line)) {
        const level = line.match(/^(#{1,3})/)[1].length;
        const content = line.replace(/^#{1,3}\s/, '');
        const sizes = { 1: 18, 2: 16, 3: 14 };
        return <div key={i} style={{ fontSize: sizes[level], fontWeight: 700, margin: '8px 0 4px' }}>{content}</div>;
      }
      // 列表项
      if (/^[•\-\*]\s/.test(line) || /^\d+[\.\)]\s/.test(line)) {
        return <div key={i} style={{ paddingLeft: 12, margin: '2px 0' }}>{line}</div>;
      }
      // 粗体
      let content = line.replace(/\*\*(.+?)\*\*/g, (_, text) => `<strong>${text}</strong>`);
      return <div key={i} style={{ margin: '2px 0' }} dangerouslySetInnerHTML={{ __html: content }} />;
    });
  };

  const renderMessage = (msg) => {
    if (msg.loading) {
      return (
        <div className="chat-message-row assistant" key={msg.id}>
          <div className="chat-avatar bot-avatar">{BOT_AVATAR}</div>
          <div className="chat-bubble assistant loading-bubble">
            <div className="typing-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
      );
    }
    const isUser = msg.role === 'user';
    return (
      <div key={msg.id} className={`chat-message-row ${msg.role}`}>
        {!isUser && <div className="chat-avatar bot-avatar">{BOT_AVATAR}</div>}
        <div className={`chat-bubble ${msg.role}`}>
          <div className="bubble-content">
            {isUser ? msg.content : renderContent(msg.content)}
          </div>
        </div>
        {isUser && <div className="chat-avatar user-avatar">我</div>}
      </div>
    );
  };

  const quickQuestions = [
    '如何选择适合我的手机？',
    '退换货的期限是多久？',
    '有什么优惠活动吗？',
    '商品是正品吗？',
  ];

  const hasMessages = messages.length > 0;

  return (
    <div className="chat-container animate-fadeIn">
      {/* 顶部导航 */}
      <div className="chat-header">
        <button className="header-icon-btn" onClick={() => setShowSidebar(true)}>☰</button>
        <div className="chat-avatar bot-avatar" style={{ width: 36, height: 36, fontSize: 20 }}>{BOT_AVATAR}</div>
        <div className="header-info">
          <div className="header-title">{BOT_NAME} · AI 智能客服</div>
          <div className="header-status">
            <span className="status-dot"></span>
            在线 · 秒级响应
          </div>
        </div>
        <button className="header-new-btn" onClick={handleNewChat}>+ 新对话</button>
      </div>

      {/* 消息列表 */}
      <div className="chat-messages">
        {!hasMessages && (
          <div className="welcome-screen">
            <div className="welcome-avatar">{BOT_AVATAR}</div>
            <div className="welcome-title">你好！我是{BOT_NAME}</div>
            <div className="welcome-subtitle">灵犀优选的专属AI购物助手</div>
            <div className="welcome-features">
              <div className="feature-item">
                <span className="feature-icon">📱</span>
                <span>商品推荐</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🔧</span>
                <span>售后支持</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">📦</span>
                <span>订单查询</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🚚</span>
                <span>物流追踪</span>
              </div>
            </div>
            <div className="quick-questions-section">
              <div className="quick-label">💡 试试问我：</div>
              <div className="quick-questions-grid">
                {quickQuestions.map((q, i) => (
                  <button key={i} className="quick-question-chip" onClick={() => handleSendQuick(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {messages.map(renderMessage)}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区 */}
      <div className="chat-input-area">
        <div className="input-wrapper">
          <input
            placeholder="输入你的问题，灵犀来帮你..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button className="chat-send-btn" onClick={handleSend} disabled={loading || !input.trim()}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>

      {/* 侧边栏 - 历史对话 */}
      {showSidebar && (
        <div className="modal-overlay" onClick={() => setShowSidebar(false)}>
          <div className="modal-content sidebar-content" onClick={e => e.stopPropagation()}>
            <div className="sidebar-header">
              <div className="sidebar-title">📋 历史对话</div>
              <button onClick={handleNewChat} className="btn-primary" style={{ fontSize: 12, padding: '6px 14px' }}>
                + 新对话
              </button>
            </div>
            {conversations.length === 0 ? (
              <div className="sidebar-empty">
                <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
                <div>暂无历史对话</div>
                <div style={{ fontSize: 12, color: '#ccc', marginTop: 4 }}>开始一段新的对话吧</div>
              </div>
            ) : (
              conversations.map(conv => (
                <div key={conv.id} className={`sidebar-conv-item ${conv.id === activeConvId ? 'active' : ''}`}
                  onClick={() => handleSelectConv(conv.id)}>
                  <div className="conv-avatar">{BOT_AVATAR}</div>
                  <div className="conv-info">
                    <div className="conv-title">{conv.title || '新对话'}</div>
                    <div className="conv-meta">
                      <span className="conv-preview">{conv.lastMessage || '暂无消息'}</span>
                      <span className="conv-date">{new Date(conv.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button className="conv-delete-btn" onClick={(e) => handleDeleteConv(conv.id, e)} title="删除">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
