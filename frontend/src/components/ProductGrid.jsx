export default function ProductGrid({ products, cart, onAddToCart }) {
  if (products.length === 0) {
    return <p className="muted">No matching products found.</p>;
  }

  return (
    <div className="product-grid">
      {products.map((p) => {
        const inCart = cart.find((item) => item.id === p.id)?.qty || 0;
        const isLow = p.stock_qty <= p.reorder_level;
        const isMaxed = p.stock_qty === 0 || inCart >= p.stock_qty;

        return (
          <div key={p.id} className="card">
            <span className="muted small">
              {p.sku} · {p.category}
            </span>
            <strong>{p.name}</strong>
            <span className="price">₹{Number(p.price).toFixed(2)}</span>
            <span className={`stock ${isLow ? 'low' : ''}`}>
              Stock: {p.stock_qty} {inCart > 0 ? `(${inCart} in cart)` : ''}
            </span>
            <button
              className="btn-add"
              disabled={isMaxed}
              onClick={() => onAddToCart(p)}
            >
              {p.stock_qty === 0
                ? 'Out of Stock'
                : inCart >= p.stock_qty
                ? 'Max Stock in Cart'
                : 'Add to Cart'}
            </button>
          </div>
        );
      })}
    </div>
  );
}