import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCart, addToCart as apiAdd, updateCartItem, removeCartItem, clearCart } from '../api';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);

  const fetchCart = useCallback(async () => {
    try {
      const data = await getCart();
      setItems(data.items || []);
      setTotalCount(data.totalCount || 0);
    } catch (e) {
      console.error('获取购物车失败:', e);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const add = async (productId, quantity = 1) => {
    await apiAdd(productId, quantity);
    await fetchCart();
  };

  const update = async (id, quantity) => {
    await updateCartItem(id, quantity);
    await fetchCart();
  };

  const remove = async (id) => {
    await removeCartItem(id);
    await fetchCart();
  };

  const clear = async () => {
    await clearCart();
    await fetchCart();
  };

  return (
    <CartContext.Provider value={{ items, totalCount, add, update, remove, clear, refresh: fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
