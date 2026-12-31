export default function LowStockAlerts({ alerts }) {
  return (
    <section className="panel">
      <h2>
        Low-Stock Alerts <span className="badge">{alerts.length}</span>
      </h2>

      <div className="alert-list">
        {alerts.length === 0 ? (
          <p className="muted small">All stock levels healthy.</p>
        ) : (
          alerts.map((item) => (
            <div key={item.id} className="alert-item">
              <div>
                <strong>{item.name}</strong>
                <div className="muted small">
                  {item.sku} · Reorder at {item.reorder_level}
                </div>
              </div>
              <span className="stock low">{item.stock_qty} left</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}