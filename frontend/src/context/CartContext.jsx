import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../utils/format';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const KEY = 'cart_v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);

  const add = (p, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i._id === p._id);
      const max = p.stock ?? 99;
      if (found) return prev.map((i) => (i._id === p._id ? { ...i, stock: max, quantity: Math.min(i.quantity + qty, max, 20) } : i));
      return [...prev, { _id: p._id, name: p.name, price: p.price, originalPrice: p.originalPrice, image: p.image, stock: max, quantity: Math.min(qty, max, 20) }];
    });
  };
  const setQty = (id, qty) =>
    setItems((prev) => prev.map((i) => (i._id === id ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock, 20)) } : i)));
  const remove = (id) => setItems((prev) => prev.filter((i) => i._id !== id));
  const clear = () => setItems([]);

  const totals = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const mrp = items.reduce((s, i) => s + (i.originalPrice || i.price) * i.quantity, 0);
    const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return { count, subtotal, mrp, discount: mrp - subtotal, shipping, total: subtotal + shipping };
  }, [items]);

  return <CartContext.Provider value={{ items, add, setQty, remove, clear, ...totals }}>{children}</CartContext.Provider>;
}
