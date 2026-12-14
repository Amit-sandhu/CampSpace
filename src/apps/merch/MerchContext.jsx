import { createContext, useContext, useMemo, useState } from 'react';
const MerchContext = createContext(null);
export function MerchProvider({ children }) {
  const [cart, setCart] = useState([]);
  const addToCart = (product) =>
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...current, { ...product, quantity: 1 }];
    });
  const changeQuantity = (id, quantity) =>
    setCart((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, Math.min(99, quantity)) }
          : item,
      ),
    );
  const removeFromCart = (id) =>
    setCart((current) => current.filter((item) => item.id !== id));
  const clearCart = () => setCart([]);
  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );
  return (
    <MerchContext.Provider
      value={{
        cart,
        addToCart,
        changeQuantity,
        removeFromCart,
        clearCart,
        total,
      }}
    >
      {children}
    </MerchContext.Provider>
  );
}
export function useMerch() {
  const value = useContext(MerchContext);
  if (!value) throw new Error('useMerch must be used inside MerchProvider');
  return value;
}
