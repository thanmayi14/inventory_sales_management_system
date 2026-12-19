import { useEffect, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Sales.css";
import { useMemo} from "react";

const emptyItem = {
  product_id: "",
  quantity: 1,
  selling_price: "",
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
function Sales() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [saleDate, setSaleDate] = useState(
getToday()  );
  const [items, setItems] = useState([{ ...emptyItem }]);

  const getRecords = (response) => {
    const body = response.data;
    const records = body.data ?? body.sales ?? body;
    return Array.isArray(records) ? records : [];
  };

  const fetchSales = async () => {
    const response = await api.get("/sales");
    setSales(getRecords(response));
  };

  const fetchReferenceData = async () => {
    const [customerResponse, productResponse] = await Promise.all([
      api.get("/customers"),
      api.get("/products"),
    ]);

    setCustomers(getRecords(customerResponse));
    setProducts(getRecords(productResponse));
  };

  useEffect(() => {
    const loadPage = async () => {
      try {
        setLoading(true);
        setError("");
        await Promise.all([fetchSales(), fetchReferenceData()]);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load sales, customers, or products."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, []);

  const updateItem = (index, field, value) => {
    setItems((previous) =>
      previous.map((item, i) => {
        if (i !== index) return item;

        if (field === "product_id") {
          const product = products.find(
            (p) => String(p.product_id) === String(value)
          );

          return {
            ...item,
            product_id: value,
            selling_price: product?.unit_price ?? "",
          };
        }

        return { ...item, [field]: value };
      })
    );
  };

  const addItem = () => {
    setItems((previous) => [...previous, { ...emptyItem }]);
  };

  const removeItem = (index) => {
    setItems((previous) =>
      previous.length === 1
        ? previous
        : previous.filter((_, i) => i !== index)
    );
  };

  const totalAmount = items.reduce(
    (total, item) =>
      total +
      Math.max(0, Number(item.quantity) || 0) *
        Math.max(0, Number(item.selling_price) || 0),
    0
  );

  const resetForm = () => {
    setCustomerId("");
    setSaleDate(getToday());
    setItems([{ ...emptyItem }]);
    setShowForm(false);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (!saleDate) {
  setError("Please select a sale date.");
  return;
}

if (
  !/^\d{4}-\d{2}-\d{2}$/.test(saleDate) ||
  Number.isNaN(Date.parse(`${saleDate}T00:00:00Z`)) ||
  new Date(`${saleDate}T00:00:00Z`).toISOString().slice(0, 10) !== saleDate
) {
  setError("Please enter a valid calendar date.");
  return;
}

if (saleDate > getToday()) {
  setError("Sale date cannot be in the future.");
  return;
}

    for (const item of items) {
      const product = products.find(
        (p) => String(p.product_id) === String(item.product_id)
      );

      if (!product) {
        setError("Please select a product for every sale item.");
        return;
      }

      if (
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        setError("Each quantity must be a whole number greater than zero.");
        return;
      }

      if (
        !Number.isFinite(Number(item.selling_price)) ||
        Number(item.selling_price) < 0
      ) {
        setError("Selling prices must be zero or greater.");
        return;
      }

      if (Number(item.quantity) > Number(product.stock_quantity)) {
        setError(
          `Insufficient stock for ${product.product_name}. Available: ${product.stock_quantity}.`
        );
        return;
      }
    }

    try {
      setSaving(true);

      await api.post("/sales", {
        customer_id: Number(customerId),
        sale_date: saleDate,
        items: items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
          selling_price: Number(item.selling_price),
        })),
      });

      await Promise.all([fetchSales(), fetchReferenceData()]);
      resetForm();
      setSuccess("Sale recorded successfully. Inventory has been updated.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to record sale. Please check the selected products and stock."
      );
    } finally {
      setSaving(false);
    }
  };
  const filteredSales = useMemo(() => {
  const query = search.trim().toLowerCase();

  if (!query) return sales;

  return sales.filter((sale) => {
    const saleId = String(sale.sale_id ?? "");
    const customerName = String(sale.customer_name ?? "").toLowerCase();
    const saleDate = sale.sale_date
      ? new Date(sale.sale_date).toLocaleDateString("en-IN").toLowerCase()
      : "";
    const rawDate = String(sale.sale_date ?? "").toLowerCase();
    const totalAmount = String(sale.total_amount ?? "").toLowerCase();
    const formattedAmount = money(sale.total_amount).toLowerCase();

    return (
      saleId.toLowerCase().includes(query) ||
      customerName.includes(query) ||
      saleDate.includes(query) ||
      rawDate.includes(query) ||
      totalAmount.includes(query) ||
      formattedAmount.includes(query)
    );
  });
}, [sales, search]);
  const columns = [
    { key: "sale_id", label: "Sale ID" },
    {
      key: "customer_name",
      label: "Customer",
      render: (value) => value || "—",
    },
    {
      key: "sale_date",
      label: "Sale Date",
      render: (value) =>
        value ? new Date(value).toLocaleDateString("en-IN") : "—",
    },
    {
      key: "total_amount",
      label: "Total Amount",
      render: (value) => money(value),
    },
  ];

  return (
    <section className="page-container sales-page">
      <div className="page-heading">
        <div>
          <h1>Sales</h1>
          <p>Record sales and track customer transactions.</p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="sale-add-btn"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowForm(true);
            }}
          >
            + New Sale
          </button>
        )}
      </div>

      {error && (
        <div className="sale-message sale-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="sale-message sale-success" role="status">
          {success}
        </div>
      )}

      {showForm && (
        <form className="sale-form" onSubmit={handleSubmit}>
          <h2>Record New Sale</h2>

          <div className="sale-form-grid">
            <div className="sale-field">
              <label htmlFor="sale-customer">Customer *</label>
              <select
                id="sale-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
              >
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option
                    key={customer.customer_id}
                    value={customer.customer_id}
                  >
                    {customer.customer_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sale-field">
              <label htmlFor="sale-date">Sale Date *</label>
              <input
  id="sale-date"
  type="date"
  value={saleDate}
  max={getToday()}
  onChange={(e) => setSaleDate(e.target.value)}
  required
/>
            </div>
          </div>

          <h3>Sale Items</h3>

          {items.map((item, index) => {
            const selectedProduct = products.find(
              (p) => String(p.product_id) === String(item.product_id)
            );

            return (
              <div className="sale-item" key={index}>
                <div className="sale-field">
                  <label htmlFor={`product-${index}`}>Product *</label>
                  <select
                    id={`product-${index}`}
                    value={item.product_id}
                    onChange={(e) =>
                      updateItem(index, "product_id", e.target.value)
                    }
                    required
                  >
                    <option value="">Select product</option>
                    {products.map((product) => (
                      <option
                        key={product.product_id}
                        value={product.product_id}
                        disabled={
                          Number(product.stock_quantity) <= 0 &&
                          String(product.product_id) !==
                            String(item.product_id)
                        }
                      >
                        {product.product_name}
                        {product.sku ? ` (${product.sku})` : ""}
                        {` — Stock: ${product.stock_quantity}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sale-field">
                  <label htmlFor={`quantity-${index}`}>Quantity *</label>
                  <input
                    id={`quantity-${index}`}
                    type="number"
                    min="1"
                    step="1"
                    max={selectedProduct?.stock_quantity ?? undefined}
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, "quantity", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="sale-field">
                  <label htmlFor={`price-${index}`}>Selling Price (₹) *</label>
                  <input
                    id={`price-${index}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.selling_price}
                    onChange={(e) =>
                      updateItem(index, "selling_price", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="sale-subtotal">
                  <span>Subtotal</span>
                  <strong>
                    {money(
                      Number(item.quantity) * Number(item.selling_price)
                    )}
                  </strong>
                </div>

                {items.length > 1 && (
                  <button
                    type="button"
                    className="sale-remove-btn"
                    onClick={() => removeItem(index)}
                  >
                    Remove
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            className="sale-secondary-btn"
            onClick={addItem}
          >
            + Add Product
          </button>

          <div className="sale-total">
            <span>Total Amount</span>
            <strong>{money(totalAmount)}</strong>
          </div>

          <div className="sale-form-actions">
            <button
              type="submit"
              className="sale-add-btn"
              disabled={saving || loading}
            >
              {saving ? "Recording Sale..." : "Complete Sale"}
            </button>

            <button
              type="button"
              className="sale-cancel-btn"
              disabled={saving}
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="sales-search-toolbar">
  <div className="sales-search">
    <span aria-hidden="true">⌕</span>

    <input
      type="search"
      placeholder="Search by sale ID, customer, date, or amount..."
      aria-label="Search sales"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />

    {search && (
      <button
        type="button"
        className="sales-search-clear"
        onClick={() => setSearch("")}
        aria-label="Clear search"
        title="Clear search"
      >
        ×
      </button>
    )}
  </div>

  <p className="sales-search-count">
    Showing {filteredSales.length} of {sales.length} sales
  </p>
</div>

<DataTable
  columns={columns}
  data={filteredSales}
  loading={loading}
  rowKey="sale_id"
  emptyMessage={
    search.trim()
      ? "No sales match your search."
      : "No sales records found."
  }
/>
    </section>
  );
}

export default Sales;