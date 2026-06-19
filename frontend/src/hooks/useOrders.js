import { useState, useEffect } from 'react';
import { API_BASE } from '../config';

export function useOrders(token, addLog, fetchProducts) {
  const [trackedOrders, setTrackedOrders] = useState(() => {
    const cached = localStorage.getItem('edop_tracked_orders');
    return cached ? JSON.parse(cached) : [];
  });

  // Sync tracked orders to local storage
  useEffect(() => {
    localStorage.setItem('edop_tracked_orders', JSON.stringify(trackedOrders));
  }, [trackedOrders]);

  // Poll order status transitions
  useEffect(() => {
    const activeOrders = trackedOrders.filter(o => o.status !== 'Fulfilled' && o.status !== 'Failed');
    if (activeOrders.length === 0) return;

    const interval = setInterval(async () => {
      let updated = false;
      const newOrders = await Promise.all(
        trackedOrders.map(async (order) => {
          if (order.status === 'Fulfilled' || order.status === 'Failed') {
            return order;
          }
          try {
            const res = await fetch(`${API_BASE}/orders/${order.id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              const latest = await res.json();
              if (latest.status !== order.status) {
                updated = true;
                const statusTag = latest.status === 'Fulfilled' ? 'success' : latest.status === 'Failed' ? 'danger' : 'warning';
                if (addLog) {
                  addLog(statusTag, `Order #${order.id.slice(0, 8)} status transition: ${order.status} ➔ ${latest.status}`);
                }
                return { ...order, status: latest.status };
              }
            }
          } catch (err) {
            console.error('Error polling order:', err);
          }
          return order;
        })
      );

      if (updated) {
        setTrackedOrders(newOrders);
        if (fetchProducts) fetchProducts();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [trackedOrders, token, addLog, fetchProducts]);

  const handlePlaceOrder = async (selectedProduct, orderQuantity, onOrderSuccess) => {
    if (!token) {
      if (addLog) addLog('warning', 'Please login to place an order.');
      return;
    }
    if (!selectedProduct) return;

    const idempotencyToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    if (addLog) {
      addLog('info', `Initiating order placement for ${selectedProduct.name} x ${orderQuantity}...`);
    }

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantity: orderQuantity,
          idempotencyToken
        })
      });
      const data = await res.json();
      if (res.ok) {
        const newOrder = {
          id: data.orderId,
          productName: selectedProduct.name,
          quantity: orderQuantity,
          totalPrice: data.totalPrice || (selectedProduct.price * orderQuantity).toFixed(2),
          status: data.status,
          time: new Date().toLocaleTimeString()
        };
        setTrackedOrders(prev => [newOrder, ...prev]);
        if (addLog) {
          addLog('info', `Order submitted. Queueing events for Order ID #${data.orderId.slice(0, 8)}`);
        }
        if (onOrderSuccess) onOrderSuccess();
      } else {
        if (addLog) addLog('danger', `Order placement failed: ${data.message || data.error}`);
        alert(`Order Failed: ${data.message || data.error}`);
      }
    } catch (err) {
      if (addLog) addLog('danger', `Network error during checkout: ${err.message}`);
    }
  };

  return {
    trackedOrders,
    setTrackedOrders,
    handlePlaceOrder
  };
}
