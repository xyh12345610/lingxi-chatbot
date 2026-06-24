// 开发环境使用相对路径（Vite proxy 转发到 localhost:3000）
// 生产部署到 EdgeOne Pages 时，改为后端实际地址：
// const API_BASE = 'https://405fa1ef2ae441cabaaf530c2ff162b7.codebuddy.cloudstudio.run/api';
const API_BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || '请求失败');
  return data.data;
}

// 商品
export const getProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/products?${qs}`);
};
export const getProduct = (id) => request(`/products/${id}`);
export const getCategories = () => request('/products/categories');

// 购物车
export const getCart = (userId = 'guest') => request(`/cart?userId=${userId}`);
export const addToCart = (productId, quantity = 1) =>
  request('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
export const updateCartItem = (id, quantity) =>
  request(`/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) });
export const removeCartItem = (id) =>
  request(`/cart/${id}`, { method: 'DELETE' });
export const clearCart = () => request('/cart', { method: 'DELETE' });

// 聊天
export const getConversations = () => request('/conversations');
export const createConversation = () => request('/conversations', { method: 'POST' });
export const getConversation = (id) => request(`/conversations/${id}`);
export const deleteConversation = (id) => request(`/conversations/${id}`, { method: 'DELETE' });
export const sendMessage = (message, conversationId) =>
  request('/chat', { method: 'POST', body: JSON.stringify({ message, conversationId }) });
