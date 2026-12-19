import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Purchases.css";

const emptyForm = {
  supplier_id: "",
  purchase_date: new Date().toISOString().slice(0, 10),
  product_id: "",
  quantity: "1",
  cost_price: "",
};

function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState(emptyForm);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/purchases");
      const records =
        response.data.purchases ??
        response.data.data ??
        response.data;

      setPurchases(Array.isArray(records) ? records : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load purchase records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();

    const fetchOptions = async () => {
      try {
        const [supplierResponse, productResponse] = await Promise.all([
          api.get("/suppliers"),
          api.get("/products"),
        ]);

        const supplierRecords =
          supplierResponse.data.data ??
          supplierResponse.data.suppliers ??
          supplierResponse.data;

        const productRecords =
          productResponse.data.data ??
          productResponse.data.products ??
          productResponse.data;

        setSuppliers(Array.isArray(supplierRecords) ? supplierRecords : []);
        setProducts(Array.isArray(productRecords) ? productRecords : []);
      } catch (err) {
        setFormError(
          err.response?.data?.message ||
            "Failed to load suppliers and products."
        );
      }
    };

    fetchOptions();
  }, []);

  const filteredPurchases = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return purchases;

    return purchases.filter((purchase) =>
      [
        purchase.purchase_id,
        purchase.supplier_name,
        purchase.purchase_date
          ? new Date(purchase.purchase_date).toLocaleDateString("en-IN")
          : "",
        purchase.purchase_date,
        purchase.total_amount,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [purchases, search]);

  const selectedProduct = products.find(
    (product) => String(product.product_id) === formData.product_id
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "product_id") {
      const product = products.find(
        (item) => String(item.product_id) === value
      );

      if (product) {
        setFormData((previous) => ({
          ...previous,
          product_id: value,
          cost_price: product.cost_price ?? product.unit_cost ?? "",
        }));
      }
    }
  };

  const resetForm = () => {
    setFormData({
      ...emptyForm,
      purchase_date: new Date().toISOString().slice(0, 10),
    });
    setFormError("");
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const quantity = Number(formData.quantity);
    const costPrice = Number(formData.cost_price);

    if (!formData.supplier_id || !formData.product_id) {
      setFormError("Please select a supplier and a product.");
      return;
    }

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setFormError("Quantity must be a positive whole number.");
      return;
    }

    if (!Number.isFinite(costPrice) || costPrice < 0) {
      setFormError("Enter a valid non-negative cost price.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/purchases", {
        supplier_id: Number(formData.supplier_id),
        purchase_date: formData.purchase_date,
        items: [
          {
            product_id: Number(formData.product_id),
            quantity,
            cost_price: costPrice,
          },
        ],
      });

      await fetchPurchases();
      resetForm();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to create purchase."
      );
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "purchase_id", label: "Purchase ID" },
    {
      key: "supplier_name",
      label: "Supplier",
      render: (value) => value || "—",
    },
    {
      key: "purchase_date",
      label: "Purchase Date",
      render: (value) =>
        value ? new Date(value).toLocaleDateString("en-IN") : "—",
    },
    {
      key: "total_amount",
      label: "Total Amount",
      render: (value) =>
        value == null
          ? "—"
          : `₹${Number(value).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
    },
  ];

  return (
    <section className="page-container purchases-page">
      <div className="page-heading purchases-heading">
        <div>
          <h1>Purchases</h1>
          <p>Manage purchases and supplier transactions.</p>
        </div>

        <button
          type="button"
          className="purchase-add-btn"
          onClick={() => {
            setFormError("");
            setShowForm(true);
          }}
        >
          + Add Purchase
        </button>
      </div>

      {error && <div className="page-error" role="alert">{error}</div>}

      {showForm && (
        <form className="purchase-form" onSubmit={handleSubmit}>
          <h2>Record Purchase</h2>

          {formError && (
            <div className="purchase-form-error" role="alert">
              {formError}
            </div>
          )}

          <div className="purchase-form-grid">
            <label>
              Supplier *
              <select
                name="supplier_id"
                value={formData.supplier_id}
                onChange={handleChange}
                required
              >
                <option value="">Select supplier</option>
                {suppliers.map((supplier) => (
                  <option
                    key={supplier.supplier_id}
                    value={supplier.supplier_id}
                  >
                    {supplier.supplier_name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Purchase Date *
              <input
                type="date"
                name="purchase_date"
                value={formData.purchase_date}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Product *
              <select
                name="product_id"
                value={formData.product_id}
                onChange={handleChange}
                required
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option
                    key={product.product_id}
                    value={product.product_id}
                  >
                    {product.product_name} ({product.sku})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantity *
              <input
                type="number"
                name="quantity"
                min="1"
                step="1"
                value={formData.quantity}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Cost Price per Unit (₹) *
              <input
                type="number"
                name="cost_price"
                min="0"
                step="0.01"
                value={formData.cost_price}
                onChange={handleChange}
                required
              />
            </label>

            <div className="purchase-total-preview">
              <span>Purchase Total</span>
              <strong>
                ₹{(
                  Math.max(0, Number(formData.quantity) || 0) *
                  Math.max(0, Number(formData.cost_price) || 0)
                ).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </strong>
              {selectedProduct && (
                <small>Current stock: {selectedProduct.stock_quantity}</small>
              )}
            </div>
          </div>

          <div className="purchase-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Purchase"}
            </button>
            <button type="button" onClick={resetForm} disabled={saving}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="purchases-toolbar">
        <div className="purchases-search">
          <span className="purchases-search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search purchase ID, supplier, date or amount..."
            aria-label="Search purchase records"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              className="purchases-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <p className="purchases-count">
          {loading
            ? "Loading purchases..."
            : `Showing ${filteredPurchases.length} of ${purchases.length} purchases`}
        </p>
      </div>

      <div className="purchases-table-card">
        <DataTable
          columns={columns}
          data={filteredPurchases}
          loading={loading}
          rowKey="purchase_id"
          emptyMessage={
            search
              ? "No purchases match your search."
              : "No purchase records found."
          }
        />
      </div>
    </section>
  );
}

export default Purchases;