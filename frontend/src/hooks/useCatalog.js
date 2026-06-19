import { useState, useCallback } from 'react';
import { API_BASE } from '../config';

export function useCatalog(token, role, addLog) {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(1);

  // Fetch catalog products
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      } else {
        if (addLog) addLog('danger', 'Failed to fetch product catalog.');
      }
    } catch (err) {
      if (addLog) addLog('danger', `Network error fetching products: ${err.message}`);
    }
  }, [addLog]);

  // Fetch admin inventory
  const fetchInventory = useCallback(async () => {
    if (!token || role !== 'admin') return;
    try {
      const res = await fetch(`${API_BASE}/inventory`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setInventory(data);
      } else {
        if (addLog) addLog('danger', 'Failed to fetch inventory metrics.');
      }
    } catch (err) {
      if (addLog) addLog('danger', `Network error fetching inventory: ${err.message}`);
    }
  }, [token, role, addLog]);

  return {
    products,
    inventory,
    selectedProduct,
    setSelectedProduct,
    orderQuantity,
    setOrderQuantity,
    fetchProducts,
    fetchInventory
  };
}
