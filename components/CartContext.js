import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    // ...removed log...
    setCart((prev) => {
      const found = prev.find((p) => p.id === product.id);
      if (found) {
        // ...removed log...
        return prev.map((p) =>
          p.id === product.id ? { ...p, cantidad: p.cantidad + 1 } : p
        );
      }
      // ...removed log...
      return [...prev, { ...product, cantidad: 1 }];
    });
  };

  const removeFromCart = (id) => {
    // ...removed log...
    setCart((prev) => prev.filter((p) => p.id !== id));
  };

  const clearCart = () => setCart([]);

  const increaseQty = (id) => {
    // ...removed log...
    setCart((prev) => prev.map(p => p.id === id ? { ...p, cantidad: (p.cantidad || 1) + 1 } : p));
  };

  const decreaseQty = (id) => {
    // ...removed log...
    setCart((prev) => prev.reduce((acc, p) => {
      if (p.id === id) {
        const newQty = (p.cantidad || 1) - 1;
        if (newQty > 0) acc.push({ ...p, cantidad: newQty });
        // if newQty <= 0 we remove the item
      } else {
        acc.push(p);
      }
      return acc;
    }, []));
  };

  const setQuantity = (id, qty) => {
    // ...removed log...
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map(p => p.id === id ? { ...p, cantidad: qty } : p));
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, increaseQty, decreaseQty, setQuantity }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
