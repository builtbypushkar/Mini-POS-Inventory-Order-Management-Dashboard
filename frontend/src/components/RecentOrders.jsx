export default function RecentOrders({
  orders,
  onViewInvoice,
  onCancelOrder,
  cancellingId,
}) {
  return (
    <div className="orders-list">
      {orders.length === 0 ? (
        <p className="muted small">No orders placed yet.</p>
      ) : (
        orders.map((order) => {
          const isCancelled = order.status === 'CANCELLED';
          const isCancelling = cancellingId === order.id;

          return (
            <div
              key={order.id}
              className={`order-row ${isCancelled ? 'cancelled' : ''}`}
            >
              <div>
                <div className="order-title">
                  <strong>#{order.id}</strong> · {order.customer_name}
                  <span
                    className={`order-pill ${
                      isCancelled ? 'cancelled' : 'completed'
                    }`}
                  >
                    {isCancelled ? 'CANCELLED' : 'PAID'}
                  </span>
                </div>
                <div className="muted small">
                  {new Date(order.created_at).toLocaleString()}
                </div>
              </div>

              <div className="order-actions">
                <span className={isCancelled ? 'strike' : ''}>
                  ₹{Number(order.total_amount).toFixed(2)}
                </span>
                <button onClick={() => onViewInvoice(order.id)}>Invoice</button>
                {!isCancelled && (
                  <button
                    className="btn-cancel"
                    disabled={isCancelling}
                    onClick={() => onCancelOrder(order.id)}
                  >
                    {isCancelling ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}