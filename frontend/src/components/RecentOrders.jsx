import { RecentOrdersSkeleton } from './Skeletons';
import { formatINR, exportToCSV } from '../utils/format';
import { DownloadIcon } from './Icons';

export default function RecentOrders({
  orders,
  isLoading,
  error,
  onRetry,
  statusFilter,
  onStatusFilterChange,
  orderSearch,
  onOrderSearchChange,
  onViewInvoice,
  onRequestCancel,
  cancellingId,
}) {
  const filters = [
    { key: '', label: 'All Orders' },
    { key: 'COMPLETED', label: 'Paid' },
    { key: 'CANCELLED', label: 'Cancelled' },
  ];

  const handleExport = () => {
    exportToCSV(
      `stockflow-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Customer', 'Status', 'Total (INR)', 'Created At'],
      orders.map((o) => [
        o.id,
        o.customer_name,
        o.status === 'CANCELLED' ? 'CANCELLED' : 'PAID',
        Number(o.total_amount).toFixed(2),
        new Date(o.created_at).toISOString(),
      ])
    );
  };

  return (
    <div className="orders-section">
      <div className="orders-toolbar">
        <div className="chip-group" role="group" aria-label="Filter orders by status">
          {filters.map((f) => (
            <button
              key={f.key || 'all'}
              type="button"
              className={`chip ${statusFilter === f.key ? 'active' : ''}`}
              onClick={() => onStatusFilterChange(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="toolbar-btns">
          <input
            type="text"
            className="orders-search"
            placeholder="Search #ID or customer..."
            value={orderSearch}
            onChange={(e) => onOrderSearchChange(e.target.value)}
          />
          <button
            type="button"
            className="btn-ghost btn-with-icon"
            onClick={handleExport}
            disabled={orders.length === 0}
          >
            <DownloadIcon size={15} /> CSV
          </button>
        </div>
      </div>

      {isLoading ? (
        <RecentOrdersSkeleton count={4} />
      ) : error ? (
        <div className="state-box error compact">
          <p className="muted small">{error}</p>
          <button type="button" className="btn-ghost" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="state-box compact">
          <p className="muted small">
            {statusFilter || orderSearch
              ? 'No orders match the current filter.'
              : 'No orders placed yet.'}
          </p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th className="num">Total</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isCancelled = order.status === 'CANCELLED';
                const isCancelling = cancellingId === order.id;

                return (
                  <tr key={order.id} className={isCancelled ? 'row-muted' : ''}>
                    <td className="mono">
                      <strong>#{order.id}</strong>
                    </td>
                    <td>{order.customer_name}</td>
                    <td className="muted small mono">
                      {new Date(order.created_at).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>
                      <span className={`status-badge ${isCancelled ? 'danger' : 'ok'}`}>
                        <span className="dot" />
                        {isCancelled ? 'Cancelled' : 'Paid'}
                      </span>
                    </td>
                    <td className={`num mono ${isCancelled ? 'strike' : ''}`}>
                      <strong>{formatINR(order.total_amount)}</strong>
                    </td>
                    <td className="num">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-ghost btn-xs"
                          onClick={() => onViewInvoice(order.id)}
                        >
                          Invoice
                        </button>
                        {!isCancelled && (
                          <button
                            type="button"
                            className="btn-cancel-sm"
                            disabled={isCancelling}
                            onClick={() => onRequestCancel(order)}
                          >
                            {isCancelling ? '...' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
