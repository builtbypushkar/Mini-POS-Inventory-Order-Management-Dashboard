import { useState, useEffect, useCallback } from 'react';
import ProductGrid from './components/ProductGrid';
import CartPanel from './components/CartPanel';
import LowStockAlerts from './components/LowStockAlerts';
import RecentOrders from './components/RecentOrders';
import InvoiceModal from './components/InvoiceModal';
import './App.css';

const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:5000').replace(/\/$/, '');

export default function App() {
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });
  const [activeInvoice, setActiveInvoice] = useState(null);

  // Fetch products (debounced 250ms + AbortController)
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ search: search.trim(), category });
        const res = await fetch(`${API_BASE}/api/products?${params}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') console.error(err);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category]);

  const fetchAlerts = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/alerts/low-stock`);
    const data = await res.json();
    setAlerts(Array.isArray(data) ? data : []);
  }, []);

  const fetchOrders = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/orders`);
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
  }, []);

  // Initial load for alerts & orders
  useEffect(() => {
    fetchAlerts();
    fetchOrders();
  }, [fetchAlerts, fetchOrders]);

  const handleAddToCart = (product) => {
    setStatusMsg({ text: '', isError: false });
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock_qty) return prev;
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const handleUpdateQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleViewInvoice = async (orderId) => {
    const res = await fetch(`${API_BASE}/api/orders/${orderId}/invoice`);
    if (res.ok) {
      setActiveInvoice(await res.json());
    }
  };

  const handleCheckout = async () => {
    setIsSubmitting(true);
    setStatusMsg({ text: '', isError: false });

    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          items: cart.map((i) => ({ productId: i.id, quantity: i.qty })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Checkout failed');
      }

      // Clear cart & customer inputs
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setStatusMsg({
        text: `Order #${data.orderId} completed (₹${data.totalAmount})`,
        isError: false,
      });

      // Refresh products, low-stock alerts, and recent orders in parallel
      const params = new URLSearchParams({ search: search.trim(), category });
      const [prodRes] = await Promise.all([
        fetch(`${API_BASE}/api/products?${params}`),
        fetchAlerts(),
        fetchOrders(),
      ]);
      setProducts(await prodRes.json());

      // Auto-open generated invoice
      handleViewInvoice(data.orderId);
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(`Cancel Order #${orderId} and restore stock?`)) return;

    setCancellingId(orderId);
    setStatusMsg({ text: '', isError: false });

    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/cancel`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to cancel order');
      }

      setStatusMsg({
        text: `Order #${orderId} cancelled and stock restored.`,
        isError: false,
      });

      // Refresh products, low-stock alerts, and recent orders in parallel
      const params = new URLSearchParams({ search: search.trim(), category });
      const [prodRes] = await Promise.all([
        fetch(`${API_BASE}/api/products?${params}`),
        fetchAlerts(),
        fetchOrders(),
      ]);
      setProducts(await prodRes.json());

      if (activeInvoice?.orderId === orderId) {
        setActiveInvoice((prev) => (prev ? { ...prev, status: 'CANCELLED' } : null));
      }
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setCancellingId(null);
    }
  };


  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Mini-POS <span>Inventory</span>
        </h1>
        <div className="filters">
          <input
            type="text"
            placeholder="Search product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
            <option value="Audio">Audio</option>
          </select>
        </div>
      </header>

      <main className="layout">
        <section className="panel">
          <h2>Products</h2>
          <ProductGrid
            products={products}
            cart={cart}
            onAddToCart={handleAddToCart}
          />

          <h2 className="section-gap">Recent Orders</h2>
          <RecentOrders orders={orders} onViewInvoice={handleViewInvoice} onCancelOrder={handleCancelOrder}
            cancellingId={cancellingId} />
        </section>

        <aside className="sidebar">
          <CartPanel
            cart={cart}
            customerName={customerName}
            customerPhone={customerPhone}
            onCustomerNameChange={setCustomerName}
            onCustomerPhoneChange={setCustomerPhone}
            onUpdateQty={handleUpdateQty}
            onCheckout={handleCheckout}
            isSubmitting={isSubmitting}
            statusMsg={statusMsg}
          />
          <LowStockAlerts alerts={alerts} />
        </aside>
      </main>

      <InvoiceModal
        invoice={activeInvoice}
        onClose={() => setActiveInvoice(null)}
      />
    </div>
  );
}