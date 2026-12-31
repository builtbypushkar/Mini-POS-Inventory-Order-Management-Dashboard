import { ProductGridSkeleton, TableSkeleton } from './Skeletons';
import { formatINR } from '../utils/format';

export default function ProductGrid({
  products,
  cart,
  viewMode = 'grid',
  isLoading,
  error,
  hasActiveFilters,
  onResetFilters,
  onRetry,
  onAddToCart,
  onUpdateQty,
}) {
  if (isLoading) {
    return viewMode === 'list' ? <TableSkeleton rows={6} /> : <ProductGridSkeleton count={6} />;
  }

  if (error) {
    return (
      <div className="state-box error">
        <p className="state-title">Could not load products</p>
        <p className="muted small">{error}</p>
        <button type="button" className="btn-ghost" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="state-box">
        <p className="state-title">No matching products found</p>
        <p className="muted small">
          {hasActiveFilters
            ? 'Try adjusting your search query, category, or stock filter.'
            : 'No products are available in the catalog yet.'}
        </p>
        {hasActiveFilters && (
          <button type="button" className="btn-ghost" onClick={onResetFilters}>
            Reset filters
          </button>
        )}
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product / SKU</th>
              <th>Category</th>
              <th className="num">Price</th>
              <th>Stock</th>
              <th className="num">Cart</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const inCart = cart.find((item) => item.id === p.id)?.qty || 0;
              const isOut = p.stock_qty === 0;
              const isLow = !isOut && p.stock_qty <= p.reorder_level;
              const isMaxed = isOut || inCart >= p.stock_qty;

              return (
                <tr key={p.id}>
                  <td>
                    <div className="cell-primary">{p.name}</div>
                    <div className="cell-sub mono">{p.sku}</div>
                  </td>
                  <td>
                    <span className="cat-tag">{p.category}</span>
                  </td>
                  <td className="num mono">
                    <strong>{formatINR(p.price)}</strong>
                  </td>
                  <td>
                    <span className={`status-badge ${isOut ? 'danger' : isLow ? 'warn' : 'ok'}`}>
                      <span className="dot" />
                      {isOut ? 'Out' : isLow ? `Low · ${p.stock_qty}` : `${p.stock_qty} in stock`}
                    </span>
                  </td>
                  <td className="num">
                    {inCart > 0 ? (
                      <div className="inline-stepper">
                        <button type="button" onClick={() => onUpdateQty(p.id, -1)}>
                          &minus;
                        </button>
                        <span className="mono">{inCart}</span>
                        <button
                          type="button"
                          disabled={isMaxed}
                          onClick={() => onUpdateQty(p.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn-add-sm"
                        disabled={isMaxed}
                        onClick={() => onAddToCart(p)}
                      >
                        {isOut ? 'Unavailable' : 'Add'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((p) => {
        const inCart = cart.find((item) => item.id === p.id)?.qty || 0;
        const isOut = p.stock_qty === 0;
        const isLow = !isOut && p.stock_qty <= p.reorder_level;
        const isMaxed = isOut || inCart >= p.stock_qty;
        const capacity = Math.max(p.reorder_level * 3, p.stock_qty, 1);
        const fillPct = Math.min(100, Math.round((p.stock_qty / capacity) * 100));

        return (
          <article
            key={p.id}
            className={`card ${inCart > 0 ? 'in-cart' : ''} ${isOut ? 'is-out' : ''}`}
          >
            <div className="card-meta">
              <span className="sku-pill mono">{p.sku}</span>
              <span className="cat-tag">{p.category}</span>
            </div>

            <h3 className="card-title">{p.name}</h3>

            <div className="card-price-row">
              <span className="price mono">{formatINR(p.price)}</span>
              <span className={`status-badge ${isOut ? 'danger' : isLow ? 'warn' : 'ok'}`}>
                <span className="dot" />
                {isOut ? 'Out' : isLow ? `Low · ${p.stock_qty}` : `${p.stock_qty} left`}
              </span>
            </div>

            <div
              className="stock-meter"
              aria-label={`Stock level: ${p.stock_qty} remaining`}
            >
              <div
                className={`stock-meter-fill ${isOut ? 'danger' : isLow ? 'warn' : 'ok'}`}
                style={{ width: `${fillPct}%` }}
              />
            </div>

            {inCart > 0 ? (
              <div className="card-stepper" role="group" aria-label={`Quantity for ${p.name}`}>
                <button
                  type="button"
                  onClick={() => onUpdateQty(p.id, -1)}
                  aria-label={`Remove one ${p.name}`}
                >
                  &minus;
                </button>
                <span className="stepper-count mono">
                  {inCart} in cart{isMaxed ? ' (max)' : ''}
                </span>
                <button
                  type="button"
                  disabled={isMaxed}
                  onClick={() => onUpdateQty(p.id, 1)}
                  aria-label={`Add one more ${p.name}`}
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-add"
                disabled={isMaxed}
                onClick={() => onAddToCart(p)}
              >
                {isOut ? 'Out of Stock' : 'Add to Cart'}
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
