import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import ProductGrid from './components/ProductGrid';
import CartPanel from './components/CartPanel';
import LowStockAlerts from './components/LowStockAlerts';
import RecentOrders from './components/RecentOrders';
import ConfirmModal from './components/ConfirmModal';
import ProductModal from './components/ProductModal';
import Toast from './components/Toast';
import {
  StatsSkeleton,
  TableSkeleton,
  AnalyticsSkeleton,
  InvoiceSkeleton,
} from './components/Skeletons';
import {
  StoreIcon,
  BoxesIcon,
  ReceiptIcon,
  ChartIcon,
  SearchIcon,
  RefreshIcon,
  SunIcon,
  MoonIcon,
  PlusIcon,
  GridIcon,
  ListIcon,
  BrandLogo,
  MenuIcon,
  CloseIcon,
} from './components/Icons';
import { formatCompactINR } from './utils/format';
import './App.css';

const InvoiceModal = lazy(() => import('./components/InvoiceModal'));
const InventoryManager = lazy(() => import('./components/InventoryManager'));
const AnalyticsView = lazy(() => import('./components/AnalyticsView'));

const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const CART_STORAGE_KEY = 'stockflow-cart-v1';
const THEME_STORAGE_KEY = 'stockflow-theme-v1';

const loadSavedCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const loadSavedTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const NAV_ITEMS = [
  { id: 'pos', label: 'POS Terminal', Icon: StoreIcon },
  { id: 'inventory', label: 'Inventory', Icon: BoxesIcon },
  { id: 'orders', label: 'Orders', Icon: ReceiptIcon },
  { id: 'analytics', label: 'Analytics', Icon: ChartIcon },
];

export default function App() {
  const searchInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('pos');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(loadSavedTheme);
  const [posViewMode, setPosViewMode] = useState('grid');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [cart, setCart] = useState(loadSavedCart);

  // Filters & search
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('name_asc');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Customer inputs
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Loading & error states for skeletons
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState('');
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');

  // Network/sync status
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Action states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [pendingCancelOrder, setPendingCancelOrder] = useState(null);
  const [restockingId, setRestockingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });
  const [toast, setToast] = useState({ text: '', isError: false });

  // Product CRUD modal states
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productSaving, setProductSaving] = useState(false);
  const [productFormError, setProductFormError] = useState('');
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Invoice lazy modal states
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Keyboard shortcuts: "/" or Ctrl/Cmd+K focuses search
  useEffect(() => {
    const onKeyDown = (e) => {
      const targetTag = e.target?.tagName?.toLowerCase();
      const isTyping =
        targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      } else if (
        e.key === '/' &&
        !isTyping &&
        !activeInvoice &&
        !pendingCancelOrder &&
        !productModalOpen &&
        !pendingDeleteProduct
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeInvoice, pendingCancelOrder, productModalOpen, pendingDeleteProduct, mobileMenuOpen]);

  const showToast = useCallback((text, isError = false) => {
    setToast({ text, isError });
  }, []);

  const fetchProducts = useCallback(
    async ({ signal } = {}) => {
      setProductsLoading(true);
      setProductsError('');
      try {
        const params = new URLSearchParams({
          search: search.trim(),
          category,
          sort: sortBy,
          lowStock: lowStockOnly ? 'true' : '',
        });
        const res = await fetch(`${API_BASE}/api/products?${params}`, { signal });
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setProducts(list);

        setCategories((prev) => {
          if (prev.length > 0) return prev;
          return [...new Set(list.map((item) => item.category).filter(Boolean))].sort();
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setProductsError(err.message || 'Unable to reach product catalog.');
        }
      } finally {
        if (!signal?.aborted) setProductsLoading(false);
      }
    },
    [search, category, sortBy, lowStockOnly]
  );

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/categories`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setCategories(data);
      }
    } catch {
      // Fallback handled by fetchProducts
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/summary`);
      if (!res.ok) return;
      const data = await res.json();
      setSummary(data);
    } catch {
      // Fallback computed from state
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const res = await fetch(`${API_BASE}/api/analytics`);
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      setAnalytics(await res.json());
    } catch (err) {
      setAnalyticsError(err.message || 'Unable to load analytics.');
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  const fetchAlerts = useCallback(async () => {
    setAlertsLoading(true);
    setAlertsError('');
    try {
      const res = await fetch(`${API_BASE}/api/alerts/low-stock`);
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      const data = await res.json();
      setAlerts(Array.isArray(data) ? data : []);
    } catch (err) {
      setAlertsError(err.message || 'Failed to load low-stock alerts.');
    } finally {
      setAlertsLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(
    async ({ signal } = {}) => {
      setOrdersLoading(true);
      setOrdersError('');
      try {
        const params = new URLSearchParams({
          status: orderStatusFilter,
          search: orderSearch.trim(),
          limit: '30',
        });
        const res = await fetch(`${API_BASE}/api/orders?${params}`, { signal });
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setOrdersError(err.message || 'Failed to load recent orders.');
        }
      } finally {
        if (!signal?.aborted) setOrdersLoading(false);
      }
    },
    [orderStatusFilter, orderSearch]
  );

  // Debounced product fetch
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchProducts({ signal: controller.signal });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchProducts]);

  // Debounced orders fetch
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchOrders({ signal: controller.signal });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchOrders]);

  // Initial load for alerts, categories, summary
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAlerts();
      fetchCategories();
      fetchSummary();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAlerts, fetchCategories, fetchSummary]);

  // Lazy load analytics when switching to the Analytics tab
  useEffect(() => {
    if (activeTab !== 'analytics') return;
    const timer = setTimeout(() => {
      fetchAnalytics();
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab, fetchAnalytics]);

  const refreshData = async (includeAnalytics = activeTab === 'analytics') => {
    const tasks = [
      fetchProducts(),
      fetchAlerts(),
      fetchOrders(),
      fetchCategories(),
      fetchSummary(),
    ];
    if (includeAnalytics) tasks.push(fetchAnalytics());
    await Promise.all(tasks);
  };

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await refreshData(activeTab === 'analytics');
    setIsRefreshing(false);
    showToast('All inventory data synced.');
  };

  // Cart actions
  const handleAddToCart = (product) => {
    setStatusMsg({ text: '', isError: false });
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock_qty) {
          showToast(`Max available stock (${product.stock_qty}) already in cart.`, true);
          return prev;
        }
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
        .map((item) => {
          if (item.id !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty > item.stock_qty) return item;
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setStatusMsg({ text: '', isError: false });
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setSortBy('name_asc');
    setLowStockOnly(false);
  };

  // Product CRUD handlers
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductFormError('');
    setProductModalOpen(true);
  };

  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductFormError('');
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (payload) => {
    setProductSaving(true);
    setProductFormError('');
    try {
      const isEditing = Boolean(editingProduct);
      const url = isEditing
        ? `${API_BASE}/api/products/${editingProduct.id}`
        : `${API_BASE}/api/products`;
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product.');

      setProductModalOpen(false);
      setEditingProduct(null);
      showToast(isEditing ? `Updated ${data.sku}.` : `Added ${data.sku} to inventory.`);
      await refreshData();
    } catch (err) {
      setProductFormError(err.message || 'Could not save product.');
    } finally {
      setProductSaving(false);
    }
  };

  const handleQuickRestock = async (product, delta = 10) => {
    setRestockingId(product.id);
    try {
      const res = await fetch(`${API_BASE}/api/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Restock failed.');

      // Sync cart max stock if item is in cart
      setCart((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, stock_qty: data.stock_qty } : item
        )
      );
      showToast(`Restocked ${product.name} (+${delta} units → ${data.stock_qty}).`);
      await refreshData();
    } catch (err) {
      showToast(err.message || 'Restock failed.', true);
    } finally {
      setRestockingId(null);
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!pendingDeleteProduct) return;
    const id = pendingDeleteProduct.id;
    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete product.');

      setCart((prev) => prev.filter((item) => item.id !== id));
      setPendingDeleteProduct(null);
      showToast(`Deleted ${pendingDeleteProduct.sku}.`);
      await refreshData();
    } catch (err) {
      showToast(err.message || 'Could not delete product.', true);
      setPendingDeleteProduct(null);
    } finally {
      setDeletingId(null);
    }
  };

  // Invoice & Orders
  const handleViewInvoice = async (orderId) => {
    setInvoiceLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/invoice`);
      if (!res.ok) throw new Error('Invoice could not be loaded.');
      setActiveInvoice(await res.json());
    } catch (err) {
      showToast(err.message || 'Failed to load invoice.', true);
    } finally {
      setInvoiceLoading(false);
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
      if (!res.ok) throw new Error(data.error || 'Checkout failed');

      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      const msg = `Order #${data.orderId} completed (${formatCompactINR(data.totalAmount)})`;
      setStatusMsg({ text: msg, isError: false });
      showToast(msg);

      await refreshData();
      handleViewInvoice(data.orderId);
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
      showToast(err.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCancelOrder = async () => {
    if (!pendingCancelOrder) return;
    const orderId = pendingCancelOrder.id;
    setCancellingId(orderId);
    setStatusMsg({ text: '', isError: false });

    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/cancel`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to cancel order');

      const msg = `Order #${orderId} cancelled and stock restored.`;
      setStatusMsg({ text: msg, isError: false });
      showToast(msg);
      setPendingCancelOrder(null);

      await refreshData();

      if (activeInvoice?.orderId === orderId) {
        setActiveInvoice((prev) => (prev ? { ...prev, status: 'CANCELLED' } : null));
      }
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
      showToast(err.message, true);
    } finally {
      setCancellingId(null);
    }
  };

  const computedSummary = summary || {
    totalProducts: products.length,
    totalUnits: products.reduce((sum, p) => sum + Number(p.stock_qty || 0), 0),
    inventoryValue: products.reduce(
      (sum, p) => sum + Number(p.price || 0) * Number(p.stock_qty || 0),
      0
    ),
    lowStockCount: alerts.length,
    outOfStockCount: products.filter((p) => p.stock_qty === 0).length,
    completedOrders: orders.filter((o) => o.status !== 'CANCELLED').length,
    revenue: orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0),
  };

  const hasActiveFilters = Boolean(search.trim() || category || lowStockOnly || sortBy !== 'name_asc');
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="shell">
      {/* Mobile Header Bar (<= 860px) */}
      <header className="mobile-header" aria-label="Mobile navigation bar">
        <button
          type="button"
          className="btn-hamburger"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="main-sidebar"
        >
          <MenuIcon size={20} />
        </button>

        <div className="brand mobile-brand">
          <div className="brand-mark small" aria-hidden="true">
            <BrandLogo size={30} />
          </div>
          <div className="brand-text">
            <strong>StockFlow</strong>
            <span>{activeNavMeta.label}</span>
          </div>
        </div>

        <button
          type="button"
          className="btn-icon-square"
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          aria-label="Toggle color theme"
        >
          {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
        </button>
      </header>

      {/* Backdrop scrim for mobile drawer */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation (fixed rail on desktop, slide-over drawer on mobile) */}
      <aside
        id="main-sidebar"
        className={`sidebar-nav ${mobileMenuOpen ? 'open' : ''}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand-row">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <BrandLogo size={36} />
            </div>
            <div className="brand-text">
              <strong>StockFlow</strong>
              <span>Inventory &amp; POS</span>
            </div>
          </div>
          <button
            type="button"
            className="btn-drawer-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => handleSelectTab(id)}
            >
              <span className="nav-icon"><Icon size={18} /></span>
              <span className="nav-copy">
                <strong>{label}</strong>
              </span>
              {id === 'analytics' && alerts.length > 0 && (
                <span className="nav-badge">{alerts.length}</span>
              )}
              {id === 'pos' && cartCount > 0 && (
                <span className="nav-badge accent">{cartCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn-theme"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <MoonIcon size={15} /> : <SunIcon size={15} />}
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="content-area">
        <header className="topbar">
          <div className="page-heading">
            <h1>{activeNavMeta.label}</h1>
          </div>

          <div className="topbar-controls">
            {(activeTab === 'pos' || activeTab === 'inventory') && (
              <div className="search-wrap">
                <span className="search-icon"><SearchIcon size={15} /></span>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search SKU or product..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && search) setSearch('');
                  }}
                  aria-label="Search products by name or SKU"
                />
                {search && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    &times;
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              className="btn-ghost btn-with-icon"
              onClick={handleRefreshAll}
              disabled={isRefreshing}
            >
              <RefreshIcon size={15} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync'}</span>
            </button>

            <button
              type="button"
              className="btn-primary inline btn-with-icon"
              onClick={openAddProductModal}
            >
              <PlusIcon size={15} />
              <span>Add SKU</span>
            </button>
          </div>
        </header>

        {/* Executive KPI Strip */}
        {summaryLoading && productsLoading && ordersLoading ? (
          <StatsSkeleton />
        ) : (
          <section className="stats-strip" aria-label="Key store metrics">
            <div className="stat-card">
              <span className="stat-label">Inventory Value</span>
              <strong className="stat-val mono">
                {formatCompactINR(computedSummary.inventoryValue)}
              </strong>
              <span className="muted small mono">
                {computedSummary.totalProducts} SKUs · {computedSummary.totalUnits} units
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Paid Revenue</span>
              <strong className="stat-val ok mono">
                {formatCompactINR(computedSummary.revenue)}
              </strong>
              <span className="muted small mono">
                {computedSummary.completedOrders} completed orders
              </span>
            </div>

            <button
              type="button"
              className={`stat-card stat-btn ${lowStockOnly ? 'active' : ''}`}
              onClick={() => {
                setLowStockOnly((prev) => !prev);
                if (activeTab !== 'pos' && activeTab !== 'inventory') {
                  setActiveTab('inventory');
                }
              }}
            >
              <span className="stat-label">Low Stock Alerts</span>
              <strong
                className={`stat-val mono ${
                  computedSummary.lowStockCount > 0 ? 'warn' : 'ok'
                }`}
              >
                {computedSummary.lowStockCount}
              </strong>
              <span className="muted small">
                {lowStockOnly ? 'Filtering low stock' : 'Click to filter SKUs'}
              </span>
            </button>

            <button
              type="button"
              className="stat-card stat-btn"
              onClick={() => setActiveTab('pos')}
            >
              <span className="stat-label">Active Cart</span>
              <strong className="stat-val accent mono">
                {formatCompactINR(cartTotal)}
              </strong>
              <span className="muted small mono">
                {cartCount} item{cartCount === 1 ? '' : 's'} queued
              </span>
            </button>
          </section>
        )}

        {/* Active View */}
        <main className="view-body">
          {activeTab === 'pos' && (
            <div className="pos-layout">
              <section className="panel">
                <div className="panel-head wrap-head">
                  <h2>
                    Store Catalog{' '}
                    <span className="count-pill">{productsLoading ? '–' : products.length}</span>
                  </h2>
                  <div className="toolbar-btns">
                    <div className="view-toggle" role="group" aria-label="View mode">
                      <button
                        type="button"
                        className={posViewMode === 'grid' ? 'active' : ''}
                        onClick={() => setPosViewMode('grid')}
                        aria-label="Grid view"
                      >
                        <GridIcon size={15} />
                      </button>
                      <button
                        type="button"
                        className={posViewMode === 'list' ? 'active' : ''}
                        onClick={() => setPosViewMode('list')}
                        aria-label="Table view"
                      >
                        <ListIcon size={15} />
                      </button>
                    </div>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      aria-label="Sort products"
                    >
                      <option value="name_asc">Name (A–Z)</option>
                      <option value="price_asc">Price: Low–High</option>
                      <option value="price_desc">Price: High–Low</option>
                      <option value="stock_asc">Stock: Lowest First</option>
                    </select>
                  </div>
                </div>

                <div className="filter-bar">
                  <div className="chip-group" role="group" aria-label="Filter by category">
                    <button
                      type="button"
                      className={`chip ${category === '' ? 'active' : ''}`}
                      onClick={() => setCategory('')}
                    >
                      All
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`chip ${category === cat ? 'active' : ''}`}
                        onClick={() => setCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`chip chip-warn ${lowStockOnly ? 'active' : ''}`}
                    onClick={() => setLowStockOnly((prev) => !prev)}
                  >
                    Low Stock Only
                  </button>
                </div>

                <ProductGrid
                  products={products}
                  cart={cart}
                  viewMode={posViewMode}
                  isLoading={productsLoading}
                  error={productsError}
                  hasActiveFilters={hasActiveFilters}
                  onResetFilters={handleResetFilters}
                  onRetry={() => fetchProducts()}
                  onAddToCart={handleAddToCart}
                  onUpdateQty={handleUpdateQty}
                />
              </section>

              <aside className="pos-sidebar">
                <CartPanel
                  cart={cart}
                  customerName={customerName}
                  customerPhone={customerPhone}
                  onCustomerNameChange={setCustomerName}
                  onCustomerPhoneChange={setCustomerPhone}
                  onUpdateQty={handleUpdateQty}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                  onCheckout={handleCheckout}
                  isSubmitting={isSubmitting}
                  statusMsg={statusMsg}
                />
                <LowStockAlerts
                  alerts={alerts}
                  isLoading={alertsLoading}
                  error={alertsError}
                  onRetry={fetchAlerts}
                  lowStockOnly={lowStockOnly}
                  onToggleLowStockFilter={() => setLowStockOnly((prev) => !prev)}
                />
              </aside>
            </div>
          )}

          {activeTab === 'inventory' && (
            <Suspense fallback={<TableSkeleton rows={6} />}>
              <InventoryManager
                products={products}
                categories={categories}
                search={search}
                onSearchChange={setSearch}
                category={category}
                onCategoryChange={setCategory}
                sortBy={sortBy}
                onSortChange={setSortBy}
                lowStockOnly={lowStockOnly}
                onToggleLowStock={() => setLowStockOnly((prev) => !prev)}
                isLoading={productsLoading}
                error={productsError}
                onRetry={() => fetchProducts()}
                onAddProduct={openAddProductModal}
                onEditProduct={openEditProductModal}
                onDeleteProduct={(p) => setPendingDeleteProduct(p)}
                onQuickRestock={handleQuickRestock}
                restockingId={restockingId}
              />
            </Suspense>
          )}

          {activeTab === 'orders' && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>
                    Orders &amp; Tax Invoices{' '}
                    <span className="count-pill">{ordersLoading ? '–' : orders.length}</span>
                  </h2>
                  <p className="muted small">
                    Full transaction ledger with atomic cancellation &amp; stock restoration
                  </p>
                </div>
              </div>
              <RecentOrders
                orders={orders}
                isLoading={ordersLoading}
                error={ordersError}
                onRetry={() => fetchOrders()}
                statusFilter={orderStatusFilter}
                onStatusFilterChange={setOrderStatusFilter}
                orderSearch={orderSearch}
                onOrderSearchChange={setOrderSearch}
                onViewInvoice={handleViewInvoice}
                onRequestCancel={(order) => setPendingCancelOrder(order)}
                cancellingId={cancellingId}
              />
            </section>
          )}

          {activeTab === 'analytics' && (
            <Suspense fallback={<AnalyticsSkeleton />}>
              <AnalyticsView
                analytics={analytics}
                alerts={alerts}
                isLoading={analyticsLoading}
                error={analyticsError}
                onRetry={fetchAnalytics}
                onQuickRestock={handleQuickRestock}
                restockingId={restockingId}
              />
            </Suspense>
          )}
        </main>
      </div>

      {/* Mobile floating cart bar */}
      {activeTab === 'pos' && cartCount > 0 && (
        <a href="#active-cart" className="mobile-cart-bar">
          <span>{cartCount} item{cartCount === 1 ? '' : 's'} in cart</span>
          <strong className="mono">{formatCompactINR(cartTotal)} &rarr;</strong>
        </a>
      )}

      {/* Lazy-loaded Invoice Preview */}
      {invoiceLoading && <InvoiceSkeleton />}
      {!invoiceLoading && activeInvoice && (
        <Suspense fallback={<InvoiceSkeleton />}>
          <InvoiceModal
            invoice={activeInvoice}
            onClose={() => setActiveInvoice(null)}
          />
        </Suspense>
      )}

      {/* Add / Edit Product Modal */}
      <ProductModal
        key={productModalOpen ? editingProduct?.id ?? 'new' : 'closed'}
        open={productModalOpen}
        product={editingProduct}
        categories={categories}
        isSaving={productSaving}
        error={productFormError}
        onSave={handleSaveProduct}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
      />

      {/* Cancel Order Confirmation */}
      <ConfirmModal
        open={Boolean(pendingCancelOrder)}
        title={`Cancel Order #${pendingCancelOrder?.id ?? ''}?`}
        description={`This will mark Order #${pendingCancelOrder?.id ?? ''} for ${pendingCancelOrder?.customer_name ?? 'this customer'} as cancelled and restore its stock quantities atomically.`}
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        isBusy={cancellingId === pendingCancelOrder?.id}
        onConfirm={handleConfirmCancelOrder}
        onCancel={() => setPendingCancelOrder(null)}
      />

      {/* Delete Product Confirmation */}
      <ConfirmModal
        open={Boolean(pendingDeleteProduct)}
        title={`Delete ${pendingDeleteProduct?.sku ?? ''}?`}
        description={`Permanently remove "${pendingDeleteProduct?.name ?? ''}" from the catalog. Products linked to existing orders are protected and cannot be deleted.`}
        confirmLabel="Delete Product"
        cancelLabel="Cancel"
        isBusy={deletingId === pendingDeleteProduct?.id}
        onConfirm={handleConfirmDeleteProduct}
        onCancel={() => setPendingDeleteProduct(null)}
      />

      <Toast
        toast={toast}
        onDismiss={() => setToast({ text: '', isError: false })}
      />
    </div>
  );
}
