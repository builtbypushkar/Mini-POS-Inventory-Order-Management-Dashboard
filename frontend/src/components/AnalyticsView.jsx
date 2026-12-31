import { formatINR, formatCompactINR } from '../utils/format';
import { AnalyticsSkeleton } from './Skeletons';
import { AlertIcon } from './Icons';

export default function AnalyticsView({
  analytics,
  alerts,
  isLoading,
  error,
  onRetry,
  onQuickRestock,
  restockingId,
}) {
  if (isLoading) {
    return <AnalyticsSkeleton />;
  }

  if (error) {
    return (
      <section className="panel">
        <div className="state-box error">
          <p className="state-title">Could not load analytics</p>
          <p className="muted small">{error}</p>
          <button type="button" className="btn-ghost" onClick={onRetry}>
            Retry
          </button>
        </div>
      </section>
    );
  }

  const categories = analytics?.categories || [];
  const health = analytics?.health || { inStock: 0, lowStock: 0, outOfStock: 0 };
  const topSellers = analytics?.topSellers || [];

  const totalHealth = Math.max(health.inStock + health.lowStock + health.outOfStock, 1);
  const maxCatValue = Math.max(...categories.map((c) => c.inventoryValue), 1);

  return (
    <div className="analytics-grid">
      {/* Stock Health Card */}
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Stock Health Distribution</h2>
            <p className="muted small">Live SKU health relative to reorder thresholds</p>
          </div>
        </div>

        <div className="health-bar" role="img" aria-label="Stock health breakdown">
          <div
            className="health-seg ok"
            style={{ width: `${(health.inStock / totalHealth) * 100}%` }}
            title={`In stock: ${health.inStock}`}
          />
          <div
            className="health-seg warn"
            style={{ width: `${(health.lowStock / totalHealth) * 100}%` }}
            title={`Low stock: ${health.lowStock}`}
          />
          <div
            className="health-seg danger"
            style={{ width: `${(health.outOfStock / totalHealth) * 100}%` }}
            title={`Out of stock: ${health.outOfStock}`}
          />
        </div>

        <div className="health-legend">
          <div className="legend-item">
            <span className="legend-dot ok" />
            <span className="muted">In Stock</span>
            <strong className="mono">{health.inStock}</strong>
          </div>
          <div className="legend-item">
            <span className="legend-dot warn" />
            <span className="muted">Low Stock</span>
            <strong className="mono">{health.lowStock}</strong>
          </div>
          <div className="legend-item">
            <span className="legend-dot danger" />
            <span className="muted">Out of Stock</span>
            <strong className="mono">{health.outOfStock}</strong>
          </div>
        </div>
      </section>

      {/* Category Inventory Value */}
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Inventory Value by Category</h2>
            <p className="muted small">On-hand stock valuation (unit price &times; qty)</p>
          </div>
        </div>

        {categories.length === 0 ? (
          <p className="muted small">No category data available yet.</p>
        ) : (
          <div className="bar-list">
            {categories.map((cat) => (
              <div key={cat.category} className="bar-row">
                <div className="bar-row-top">
                  <strong>{cat.category}</strong>
                  <span className="mono small">
                    {formatCompactINR(cat.inventoryValue)} · {cat.totalUnits} units ({cat.skuCount} SKUs)
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(cat.inventoryValue / maxCatValue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Selling Products */}
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Top Selling Products</h2>
            <p className="muted small">Ranked by gross sales from completed orders</p>
          </div>
        </div>

        {topSellers.length === 0 ? (
          <div className="state-box compact">
            <p className="muted small">Complete an order in the POS view to see top sellers.</p>
          </div>
        ) : (
          <div className="leaderboard">
            {topSellers.map((item, idx) => (
              <div key={item.id} className="leader-row">
                <span className="leader-rank mono">#{idx + 1}</span>
                <div className="leader-copy">
                  <strong>{item.name}</strong>
                  <span className="muted small mono">
                    {item.sku} · {item.category}
                  </span>
                </div>
                <div className="leader-val">
                  <strong className="mono">{formatINR(item.grossSales)}</strong>
                  <span className="muted small mono">{item.unitsSold} sold</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Actionable Restock Queue */}
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="title-with-icon">
              <AlertIcon size={17} /> Restock Queue{' '}
              <span className="badge">{alerts.length}</span>
            </h2>
            <p className="muted small">One-click replenish for SKUs at or below reorder level</p>
          </div>
        </div>

        {alerts.length === 0 ? (
          <div className="state-box compact ok-box">
            <p className="small">All inventory SKUs are above reorder thresholds.</p>
          </div>
        ) : (
          <div className="alert-list">
            {alerts.map((item) => (
              <div key={item.id} className="alert-item">
                <div className="alert-copy">
                  <strong>{item.name}</strong>
                  <div className="muted small mono">
                    {item.sku} · {item.stock_qty} left (reorder @{item.reorder_level})
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-restock"
                  disabled={restockingId === item.id}
                  onClick={() => onQuickRestock(item, 10)}
                >
                  {restockingId === item.id ? 'Adding...' : '+10 Restock'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
