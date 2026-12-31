export function StatsSkeleton() {
  return (
    <div className="stats-strip" aria-busy="true" aria-label="Loading summary metrics">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="stat-card skeleton-card">
          <div className="skeleton sk-label" />
          <div className="skeleton sk-stat-val" />
          <div className="skeleton sk-sub" />
        </div>
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card skeleton-card">
          <div className="sk-row-between">
            <div className="skeleton sk-pill" />
            <div className="skeleton sk-tag" />
          </div>
          <div className="skeleton sk-title" />
          <div className="skeleton sk-title short" />
          <div className="sk-row-between sk-spacer">
            <div className="skeleton sk-price" />
            <div className="skeleton sk-stock" />
          </div>
          <div className="skeleton sk-bar" />
          <div className="skeleton sk-btn" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="table-skeleton" aria-busy="true" aria-label="Loading inventory table">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="table-sk-row">
          <div className="sk-col">
            <div className="skeleton sk-title" style={{ width: '65%' }} />
            <div className="skeleton sk-sub" style={{ width: '40%' }} />
          </div>
          <div className="skeleton sk-tag" />
          <div className="skeleton sk-amount" />
          <div className="skeleton sk-stock" />
          <div className="skeleton sk-chip-btn wide" />
        </div>
      ))}
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="analytics-grid" aria-busy="true" aria-label="Loading analytics">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="panel skeleton-card">
          <div className="skeleton sk-title" style={{ width: '48%', marginBottom: 8 }} />
          <div className="skeleton sk-sub" style={{ width: '70%', marginBottom: 18 }} />
          <div className="skeleton" style={{ height: 14, width: '100%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 14, width: '86%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 14, width: '62%' }} />
        </div>
      ))}
    </div>
  );
}

export function RecentOrdersSkeleton({ count = 4 }) {
  return (
    <div className="orders-list" aria-busy="true" aria-label="Loading recent orders">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="order-row skeleton-card">
          <div className="sk-col">
            <div className="skeleton sk-order-title" />
            <div className="skeleton sk-sub" />
          </div>
          <div className="sk-actions">
            <div className="skeleton sk-amount" />
            <div className="skeleton sk-chip-btn" />
            <div className="skeleton sk-chip-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LowStockSkeleton({ count = 3 }) {
  return (
    <div className="alert-list" aria-busy="true" aria-label="Loading low-stock alerts">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="alert-item skeleton-card">
          <div className="sk-col">
            <div className="skeleton sk-alert-title" />
            <div className="skeleton sk-sub" />
          </div>
          <div className="skeleton sk-tag" />
        </div>
      ))}
    </div>
  );
}

export function InvoiceSkeleton() {
  return (
    <div className="inv-overlay" aria-busy="true" aria-label="Loading invoice">
      <div className="inv-shell">
        <div className="inv-toolbar">
          <div className="skeleton sk-order-title" />
          <div className="sk-actions">
            <div className="skeleton sk-chip-btn wide" />
            <div className="skeleton sk-square-btn" />
          </div>
        </div>
        <div className="inv-sheet">
          <div className="inv-top-accent" />
          <div className="sk-row-between" style={{ marginBottom: 24 }}>
            <div className="sk-col" style={{ gap: 8 }}>
              <div className="skeleton light sk-title" style={{ width: 160 }} />
              <div className="skeleton light sk-sub" style={{ width: 210 }} />
            </div>
            <div className="sk-col" style={{ gap: 8, alignItems: 'flex-end' }}>
              <div className="skeleton light sk-tag" style={{ width: 80 }} />
              <div className="skeleton light sk-title" style={{ width: 110 }} />
            </div>
          </div>
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton light"
              style={{ height: 18, width: '100%', marginBottom: 14, borderRadius: 6 }}
            />
          ))}
          <div className="sk-row-between" style={{ marginTop: 24, justifyContent: 'flex-end' }}>
            <div className="skeleton light" style={{ height: 42, width: 220, borderRadius: 8 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
