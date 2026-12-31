import { LowStockSkeleton } from './Skeletons';

export default function LowStockAlerts({
  alerts,
  isLoading,
  error,
  onRetry,
  lowStockOnly,
  onToggleLowStockFilter,
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>
          Low-Stock Alerts <span className="badge">{isLoading ? '–' : alerts.length}</span>
        </h2>
        {!isLoading && alerts.length > 0 && (
          <button
            type="button"
            className="btn-link"
            onClick={onToggleLowStockFilter}
          >
            {lowStockOnly ? 'Show all' : 'Filter grid'}
          </button>
        )}
      </div>

      {isLoading ? (
        <LowStockSkeleton count={3} />
      ) : error ? (
        <div className="state-box error compact">
          <p className="muted small">{error}</p>
          <button type="button" className="btn-ghost" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : alerts.length === 0 ? (
        <div className="state-box compact ok-box">
          <p className="small">All stock levels are above reorder thresholds.</p>
        </div>
      ) : (
        <div className="alert-list">
          {alerts.map((item) => (
            <div key={item.id} className="alert-item">
              <div className="alert-copy">
                <strong>{item.name}</strong>
                <div className="muted small tabular">
                  {item.sku} · Reorder at {item.reorder_level}
                </div>
              </div>
              <span className={`stock-pill ${item.stock_qty === 0 ? 'out' : 'low'}`}>
                {item.stock_qty === 0 ? 'Out' : `${item.stock_qty} left`}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
