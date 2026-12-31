export default function CartPanel({
  cart,
  customerName,
  customerPhone,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onUpdateQty,
  onCheckout,
  isSubmitting,
  statusMsg,
}) {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );

  return (
    <section className="panel">
      <h2>Active Cart</h2>

      <div className="customer-inputs">
        <input
          type="text"
          placeholder="Customer Name (optional)"
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
        />
        <input
          type="text"
          placeholder="Phone (optional)"
          value={customerPhone}
          onChange={(e) => onCustomerPhoneChange(e.target.value)}
        />
      </div>

      <div className="cart-list">
        {cart.length === 0 ? (
          <p className="muted small">Cart is empty.</p>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="cart-item">
              <div>
                <strong>{item.name}</strong>
                <div className="muted small">
                  ₹{Number(item.price).toFixed(2)}
                </div>
              </div>
              <div className="qty-ctrl">
                <button onClick={() => onUpdateQty(item.id, -1)}>-</button>
                <span>{item.qty}</span>
                <button
                  disabled={item.qty >= item.stock_qty}
                  onClick={() => onUpdateQty(item.id, 1)}
                >
                  +
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="cart-summary">
        <div className="row">
          <span>Items</span>
          <span>{totalItems}</span>
        </div>
        <div className="row total">
          <span>Total</span>
          <span>₹{totalAmount.toFixed(2)}</span>
        </div>
        <button
          className="btn-primary"
          disabled={cart.length === 0 || isSubmitting}
          onClick={onCheckout}
        >
          {isSubmitting ? 'Processing...' : 'Complete Order'}
        </button>
        {statusMsg.text && (
          <p className={`status-msg ${statusMsg.isError ? 'err' : 'ok'}`}>
            {statusMsg.text}
          </p>
        )}
      </div>
    </section>
  );
}