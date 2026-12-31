import { TableSkeleton } from './Skeletons';
import { formatINR, exportToCSV } from '../utils/format';
import { DownloadIcon, EditIcon, PlusIcon, TrashIcon } from './Icons';

export default function InventoryManager({
  products,
  categories,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sortBy,
  onSortChange,
  lowStockOnly,
  onToggleLowStock,
  isLoading,
  error,
  onRetry,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onQuickRestock,
  restockingId,
}) {
  const handleExport = () => {
    exportToCSV(
      `stockflow-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'SKU', 'Name', 'Category', 'Unit Price (INR)', 'Stock Qty', 'Reorder Level', 'Stock Value (INR)', 'Status'],
      products.map((p) => {
        const status =
          p.stock_qty === 0
            ? 'Out of Stock'
            : p.stock_qty <= p.reorder_level
            ? 'Low Stock'
            : 'In Stock';
        return [
          p.id,
          p.sku,
          p.name,
          p.category,
          Number(p.price).toFixed(2),
          p.stock_qty,
          p.reorder_level,
          (Number(p.price) * Number(p.stock_qty)).toFixed(2),
          status,
        ];
      })
    );
  };

  const totalValuation = products.reduce(
    (sum, p) => sum + Number(p.price) * Number(p.stock_qty),
    0
  );

  return (
    <section className="panel">
      <div className="panel-head wrap-head">
        <div>
          <h2>
            Inventory Catalog <span className="count-pill">{isLoading ? '–' : products.length}</span>
          </h2>
          <p className="muted small">
            Manage SKUs, stock thresholds, pricing, and quick restocks · Filtered value:{' '}
            <strong className="mono">{formatINR(totalValuation)}</strong>
          </p>
        </div>

        <div className="toolbar-btns">
          <button
            type="button"
            className="btn-ghost btn-with-icon"
            onClick={handleExport}
            disabled={products.length === 0}
          >
            <DownloadIcon size={15} /> Export CSV
          </button>
          <button
            type="button"
            className="btn-primary inline btn-with-icon"
            onClick={onAddProduct}
          >
            <PlusIcon size={15} /> Add Product
          </button>
        </div>
      </div>

      <div className="inv-filters-row">
        <input
          type="text"
          className="filter-input"
          placeholder="Search SKU or product name..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />

        <div className="chip-group">
          <button
            type="button"
            className={`chip ${category === '' ? 'active' : ''}`}
            onClick={() => onCategoryChange('')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            className={`chip chip-warn ${lowStockOnly ? 'active' : ''}`}
            onClick={onToggleLowStock}
          >
            Low Stock
          </button>
        </div>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort inventory"
        >
          <option value="name_asc">Name (A–Z)</option>
          <option value="price_asc">Price: Low–High</option>
          <option value="price_desc">Price: High–Low</option>
          <option value="stock_asc">Stock: Lowest First</option>
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <div className="state-box error">
          <p className="state-title">Failed to load inventory</p>
          <p className="muted small">{error}</p>
          <button type="button" className="btn-ghost" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="state-box">
          <p className="state-title">No products match your filter</p>
          <p className="muted small">Add a new product or clear active filters.</p>
          <button type="button" className="btn-primary inline" onClick={onAddProduct}>
            Add Product
          </button>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product / SKU</th>
                <th>Category</th>
                <th className="num">Unit Price</th>
                <th className="num">Stock</th>
                <th className="num">Asset Value</th>
                <th>Status</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const isOut = p.stock_qty === 0;
                const isLow = !isOut && p.stock_qty <= p.reorder_level;
                const assetValue = Number(p.price) * Number(p.stock_qty);
                const isRestocking = restockingId === p.id;

                return (
                  <tr key={p.id}>
                    <td>
                      <div className="cell-primary">{p.name}</div>
                      <div className="cell-sub mono">{p.sku} · Reorder @{p.reorder_level}</div>
                    </td>
                    <td>
                      <span className="cat-tag">{p.category}</span>
                    </td>
                    <td className="num mono">{formatINR(p.price)}</td>
                    <td className="num mono">
                      <strong>{p.stock_qty}</strong>
                    </td>
                    <td className="num mono">{formatINR(assetValue)}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          isOut ? 'danger' : isLow ? 'warn' : 'ok'
                        }`}
                      >
                        <span className="dot" />
                        {isOut ? 'Out of stock' : isLow ? 'Low stock' : 'In stock'}
                      </span>
                    </td>
                    <td className="num">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-restock"
                          disabled={isRestocking}
                          onClick={() => onQuickRestock(p, 10)}
                          title="Add 10 units to stock"
                        >
                          {isRestocking ? '...' : '+10'}
                        </button>
                        <button
                          type="button"
                          className="btn-table-icon"
                          onClick={() => onEditProduct(p)}
                          aria-label={`Edit ${p.name}`}
                          title="Edit product"
                        >
                          <EditIcon size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-table-icon danger"
                          onClick={() => onDeleteProduct(p)}
                          aria-label={`Delete ${p.name}`}
                          title="Delete product"
                        >
                          <TrashIcon size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
