import { useState } from 'react';
import { API_BASE } from '../config';

export function useSearch(token, addLog) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery) return;
    try {
      const [resProducts, resOrders] = await Promise.all([
        fetch(`${API_BASE}/search?q=${encodeURIComponent(searchQuery)}&type=products`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE}/search?q=${encodeURIComponent(searchQuery)}&type=orders`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const dataProducts = resProducts.ok ? await resProducts.json() : { results: [], total: 0 };
      const dataOrders = resOrders.ok ? await resOrders.json() : { results: [], total: 0 };

      setSearchResults({
        products: dataProducts.results || [],
        orders: dataOrders.results || [],
        totalProducts: dataProducts.total || 0,
        totalOrders: dataOrders.total || 0,
        query: searchQuery
      });

      if (addLog) {
        addLog('info', `Fuzzy search completed. Found ${dataProducts.total || 0} products and ${dataOrders.total || 0} orders.`);
      }
    } catch (err) {
      if (addLog) addLog('danger', `Search connection error: ${err.message}`);
    }
  };

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    handleSearch
  };
}
