import { useState, useEffect } from 'react';

const EMPTY_FORM = {
  sku: '',
  name: '',
  category: '',
  price: '',
  stock_qty: '',
  reorder_level: '5',
};

const buildInitialForm = (product) =>
  product
    ? {
        sku: product.sku || '',
        name: product.name || '',
        category: product.category || '',
        price: String(product.price ?? ''),
        stock_qty: String(product.stock_qty ?? '0'),
        reorder_level: String(product.reorder_level ?? '5'),
      }
    : EMPTY_FORM;

export default function ProductModal({
  open,
  product,
  categories,
  isSaving,
  error,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => buildInitialForm(product));

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isSaving, onClose]);

  if (!open) return null;

  const isEditing = Boolean(product);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      sku: form.sku.trim().toUpperCase(),
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock_qty: parseInt(form.stock_qty, 10),
      reorder_level: parseInt(form.reorder_level || '5', 10),
    });
  };

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={() => !isSaving && onClose()}
    >
      <div className="modal-card form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="product-modal-title">
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h3>
            <p className="muted small">
              {isEditing
                ? `Updating catalog record for ${product.sku}`
                : 'Add a SKU to your live e-commerce inventory.'}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="pf-sku">SKU Code *</label>
              <input
                id="pf-sku"
                type="text"
                className="mono"
                placeholder="ELEC-104"
                value={form.sku}
                onChange={update('sku')}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="pf-category">Category *</label>
              <input
                id="pf-category"
                type="text"
                list="category-suggestions"
                placeholder="Electronics"
                value={form.category}
                onChange={update('category')}
                required
              />
              <datalist id="category-suggestions">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="field">
            <label htmlFor="pf-name">Product Name *</label>
            <input
              id="pf-name"
              type="text"
              placeholder="e.g. 4K Webcam Pro"
              value={form.name}
              onChange={update('name')}
              required
            />
          </div>

          <div className="form-grid three">
            <div className="field">
              <label htmlFor="pf-price">Unit Price (₹) *</label>
              <input
                id="pf-price"
                type="number"
                step="0.01"
                min="0"
                placeholder="1499.00"
                value={form.price}
                onChange={update('price')}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="pf-stock">Stock Qty *</label>
              <input
                id="pf-stock"
                type="number"
                min="0"
                step="1"
                placeholder="25"
                value={form.stock_qty}
                onChange={update('stock_qty')}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="pf-reorder">Reorder At *</label>
              <input
                id="pf-reorder"
                type="number"
                min="0"
                step="1"
                placeholder="5"
                value={form.reorder_level}
                onChange={update('reorder_level')}
                required
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="confirm-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary inline" disabled={isSaving}>
              {isSaving
                ? 'Saving...'
                : isEditing
                ? 'Save Changes'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
