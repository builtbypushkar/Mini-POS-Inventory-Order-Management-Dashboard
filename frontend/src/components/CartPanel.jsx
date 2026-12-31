import { formatINR, splitGST } from '../utils/format';

export default function CartPanel({
  cart,
  customerName,
  customerPhone,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
  isSubmitting,
  statusMsg,
}) {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const grossAmount = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );
  const { taxableValue, gstAmount, grandTotal } = splitGST(grossAmount);

  return (
    <section className="panel cart-panel" id="active-cart">
      <div className="panel-head">
        <h2>
          Active Cart{' '}
          <span className="count-pill">{totalItems}</span>
        </h2>
        {cart.length > 0 && (
          <button
            type="button"
            className="btn-link"
            onClick={onClearCart}
            disabled={isSubmitting}
          >
            Clear
          </button>
        )}
      </div>

      <div className="customer-inputs">
        <div className="field">
          <label htmlFor="cust-name">Customer</label>
          <input
            id="cust-name"
            type="text"
            placeholder="Walk-in Customer"
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="cust-phone">Phone</label>
          <input
            id="cust-phone"
            type="tel"
            placeholder="Optional"
            value={customerPhone}
            onChange={(e) => onCustomerPhoneChange(e.target.value)}
          />
        </div>
      </div>

      <div className="cart-list">
        {cart.length === 0 ? (
          <div className="cart-empty">
            <p className="state-title">Cart is empty</p>
            <p className="muted small">Select products from the grid to start an order.</p>
          </div>
        ) : (
          cart.map((item) => {
            const lineTotal = Number(item.price) * item.qty;
            return (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <strong>{item.name}</strong>
                  <div className="muted small tabular">
                    {formatINR(item.price)} &times; {item.qty} ={' '}
                    <span className="cart-line-total">{formatINR(lineTotal)}</span>
                  </div>
                </div>
                <div className="qty-ctrl">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, -1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    &minus;
                  </button>
                  <span className="tabular">{item.qty}</span>
                  <button
                    type="button"
                    disabled={item.qty >= item.stock_qty}
                    onClick={() => onUpdateQty(item.id, 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="btn-remove-item"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    &times;
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="cart-summary">
        <div className="row tabular">
          <span>Taxable Value</span>
          <span>{formatINR(taxableValue)}</span>
        </div>
        <div className="row tabular">
          <span>GST (18% incl.)</span>
          <span>{formatINR(gstAmount)}</span>
        </div>
        <div className="row total tabular">
          <span>Total</span>
          <span>{formatINR(grandTotal)}</span>
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={cart.length === 0 || isSubmitting}
          onClick={onCheckout}
        >
          {isSubmitting
            ? 'Processing order...'
            : cart.length === 0
            ? 'Complete Order'
            : `Complete Order · ${formatINR(grandTotal)}`}
        </button>
        {statusMsg?.text && (
          <p className={`status-msg ${statusMsg.isError ? 'err' : 'ok'}`}>
            {statusMsg.text}
          </p>
        )}
      </div>
    </section>
  );
}
