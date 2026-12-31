import { useEffect } from 'react';
import './InvoiceModal.css';

const formatINR = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function InvoiceModal({ invoice, onClose }) {
  useEffect(() => {
    if (!invoice) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [invoice, onClose]);

  if (!invoice) return null;

  const invoiceNo = `INV-${String(invoice.orderId).padStart(4, '0')}`;
  const status = invoice.status || 'COMPLETED';
  const grandTotal = Number(invoice.totalAmount) || 0;
  const gstAmount = Number((grandTotal - grandTotal / 1.18).toFixed(2));
  const taxableValue = Number((grandTotal - gstAmount).toFixed(2));

  const formattedDate = new Date(invoice.date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="inv-overlay" onClick={onClose}>
      <div className="inv-shell" onClick={(e) => e.stopPropagation()}>
        {/* Screen-only toolbar */}
        <div className="inv-toolbar">
          <span className="inv-toolbar-title">Invoice Preview · {invoiceNo}</span>
          <div className="inv-toolbar-actions">
            <button className="inv-btn-print" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button className="inv-btn-close" onClick={onClose} aria-label="Close">
              &times;
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <article className="inv-sheet">
          <div className="inv-top-accent" />

          <header className="inv-header">
            <div className="inv-brand">
              <h2>MINI-POS STORE</h2>
              <p>Electronics &amp; Accessories</p>
              <p>Mumbai, Maharashtra · GSTIN: 27ABCDE1234F1Z5</p>
            </div>
            <div className="inv-meta-right">
              <span className="inv-doc-type">TAX INVOICE</span>
              <div className="inv-number">{invoiceNo}</div>
              <span className={`inv-status ${status.toLowerCase()}`}>
                {status === 'COMPLETED' ? 'PAID' : status}
              </span>
            </div>
          </header>

          <section className="inv-info-grid">
            <div>
              <span className="inv-label">Billed To</span>
              <strong>{invoice.customerName}</strong>
              <p>{invoice.customerPhone || 'Walk-in Counter Sale'}</p>
            </div>
            <div className="inv-info-right">
              <span className="inv-label">Invoice Details</span>
              <p>
                <span>Date:</span> {formattedDate}
              </p>
              <p>
                <span>Order Ref:</span> #{invoice.orderId}
              </p>
            </div>
          </section>

          <table className="inv-table">
            <thead>
              <tr>
                <th className="col-idx">#</th>
                <th>Item &amp; SKU</th>
                <th className="num">Qty</th>
                <th className="num">Rate</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={item.sku}>
                  <td className="col-idx">{idx + 1}</td>
                  <td>
                    <div className="inv-item-name">{item.name}</div>
                    <div className="inv-item-sku">{item.sku}</div>
                  </td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">{formatINR(item.unitPrice)}</td>
                  <td className="num strong">{formatINR(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <section className="inv-summary">
            <div className="inv-totals">
              <div className="inv-total-row">
                <span>Taxable Value</span>
                <span>{formatINR(taxableValue)}</span>
              </div>
              <div className="inv-total-row">
                <span>GST (18% Incl.)</span>
                <span>{formatINR(gstAmount)}</span>
              </div>
              <div className="inv-total-row grand">
                <span>Grand Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>
          </section>

          <footer className="inv-footer">
            <p>Thank you for your business!</p>
            <span>Computer-generated invoice · No signature required.</span>
          </footer>
        </article>
      </div>
    </div>
  );
}