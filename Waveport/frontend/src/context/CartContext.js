import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('waveport_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('waveport_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (fish, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.fishId === fish._id);
      if (existing) {
        toast.success(`Updated ${fish.name} quantity`);
        return prev.map(item => item.fishId === fish._id
          ? { ...item, quantity: item.quantity + quantity }
          : item
        );
      }
      toast.success(`${fish.name} added to cart! 🐟`);
      return [...prev, {
        fishId: fish._id,
        fishName: fish.name,
        price: fish.price,
        quantity,
        unit: fish.unit,
        image: fish.images?.[0] || '',
        fishermanName: fish.fishermanName
      }];
    });
  };

  const removeFromCart = (fishId) => {
    setCart(prev => prev.filter(item => item.fishId !== fishId));
    toast('Item removed from cart');
  };

  const updateQuantity = (fishId, quantity) => {
    if (quantity <= 0) { removeFromCart(fishId); return; }
    setCart(prev => prev.map(item => item.fishId === fishId ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('waveport_cart');
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
