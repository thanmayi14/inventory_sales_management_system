import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");

  const initialForm = {
    product_name: "",
    category_id: "",
    supplier_id: "",
    sku: "",
    unit_price: "",
    stock_quantity: 0,
    reorder_level: 10,
    description: "",
    status: "Active",
  };

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    const fetchFormOptions = async () => {
      try {
        setFormError("");

        const [categoryResponse, supplierResponse] = await Promise.all([
          api.get("/categories"),
          api.get("/suppliers"),
        ]);

        const categoryRecords =
          categoryResponse.data.data ??
          categoryResponse.data.categories ??
          categoryResponse.data;

        const supplierRecords =
          supplierResponse.data.data ??
          supplierResponse.data.suppliers ??
          supplierResponse.data;

        setCategories(
          Array.isArray(categoryRecords) ? categoryRecords : []
        );

        setSuppliers(
          Array.isArray(supplierRecords) ? supplierRecords : []
        );
      } catch (err) {
        console.error("Form options API error:", err);

        setFormError(
          err.response?.data?.message ||
            "Failed to load categories and suppliers."
        );
      }
    };

    fetchFormOptions();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products");
      const records =
        response.data.data ??
        response.data.products ??
        response.data;

      setProducts(Array.isArray(records) ? records : []);
    } catch (err) {
      console.error("Products API error:", err);
      setError(
        err.response?.data?.message || "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter((product) =>
      [
        product.product_id,
        product.product_name,
        product.category_name,
        product.supplier_name,
        product.sku,
        product.unit_price,
        product.stock_quantity,
        product.reorder_level,
        product.description,
        product.status,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [products, search]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({ ...initialForm });
    setEditingId(null);
    setFormError("");
    setShowForm(false);
  };

  const handleAddProduct = () => {
    setFormData({ ...initialForm });
    setEditingId(null);
    setFormError("");
    setShowForm(true);
  };

  const handleEditProduct = (product) => {
    setFormData({
      product_name: product.product_name ?? "",
      category_id: product.category_id ?? "",
      supplier_id: product.supplier_id ?? "",
      sku: product.sku ?? "",
      unit_price: product.unit_price ?? "",
      stock_quantity: product.stock_quantity ?? 0,
      reorder_level: product.reorder_level ?? 10,
      description: product.description ?? "",
      status: product.status ?? "Active",
    });

    setEditingId(product.product_id);
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    const payload = {
      ...formData,
      category_id: Number(formData.category_id),
      supplier_id: Number(formData.supplier_id),
      unit_price: Number(formData.unit_price),
      stock_quantity: Number(formData.stock_quantity),
      reorder_level: Number(formData.reorder_level),
    };

    try {
      if (editingId !== null) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }

      await fetchProducts();
      resetForm();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Failed to save product. Please check your entries."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.product_name}"?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/products/${product.product_id}`);

      setProducts((prev) =>
        prev.filter(
          (item) => item.product_id !== product.product_id
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete product."
      );
    }
  };

  const columns = [
    { key: "product_id", label: "ID" },
    { key: "product_name", label: "Product Name" },
    { key: "category_name", label: "Category" },
    { key: "supplier_name", label: "Supplier" },
    { key: "sku", label: "SKU" },
    {
      key: "unit_price",
      label: "Price",
      render: (value) =>
        value == null
          ? "—"
          : `₹${Number(value).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
    },
    { key: "stock_quantity", label: "Stock Quantity" },
    { key: "reorder_level", label: "Reorder Level" },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <span
          className={`product-status ${
            value === "Active"
              ? "product-status-active"
              : "product-status-inactive"
          }`}
        >
          {value ?? "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, product) => (
        <div className="product-actions">
          <button
            type="button"
            className="product-edit-btn"
            onClick={() => handleEditProduct(product)}
          >
            Edit
          </button>
    
          <button
            type="button"
            className="product-delete-btn"
            onClick={() => handleDeleteProduct(product)}
          >
            Delete
          </button>
        </div>
      ),
    }
  ];

  return (
    <section className="page-container products-page">
      <div className="page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage products, pricing, suppliers, and stock levels.</p>
        </div>

        <button
          type="button"
          className="product-add-btn"
          onClick={handleAddProduct}
        >
          + Add Product
        </button>
      </div>

      {error && (
        <div className="page-error" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <form className="product-form" onSubmit={handleSubmit}>
          <h2>
            {editingId !== null ? "Edit Product" : "Add New Product"}
          </h2>

          {formError && (
            <div className="product-form-error" role="alert">
              {formError}
            </div>
          )}

          <div className="product-form-grid">
            <div className="product-form-group">
              <label htmlFor="product_name">Product Name *</label>
              <input
                id="product_name"
                name="product_name"
                value={formData.product_name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="product-form-group">
              <label htmlFor="category_id">Category *</label>
              <select
                id="category_id"
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option
                    key={category.category_id}
                    value={category.category_id}
                  >
                    {category.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="product-form-group">
              <label htmlFor="supplier_id">Supplier *</label>
              <select
                id="supplier_id"
                name="supplier_id"
                value={formData.supplier_id}
                onChange={handleInputChange}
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
            </div>

            <div className="product-form-group">
              <label htmlFor="sku">SKU *</label>
              <input
                id="sku"
                name="sku"
                value={formData.sku}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="product-form-group">
              <label htmlFor="unit_price">Unit Price (₹) *</label>
              <input
                id="unit_price"
                name="unit_price"
                type="number"
                min="0"
                step="0.01"
                value={formData.unit_price}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="product-form-group">
              <label htmlFor="stock_quantity">Stock Quantity *</label>
              <input
                id="stock_quantity"
                name="stock_quantity"
                type="number"
                min="0"
                step="1"
                value={formData.stock_quantity}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="product-form-group">
              <label htmlFor="reorder_level">Reorder Level *</label>
              <input
                id="reorder_level"
                name="reorder_level"
                type="number"
                min="0"
                step="1"
                value={formData.reorder_level}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="product-form-group">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                required
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="product-form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="product-form-actions">
            <button
              type="submit"
              className="product-save-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Product"
                  : "Save Product"}
            </button>

            <button
              type="button"
              className="product-cancel-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="product-search-toolbar">
        <div className="product-search">
          <span aria-hidden="true">⌕</span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product, category, supplier, SKU..."
            aria-label="Search products"
          />

          {search && (
            <button
              type="button"
              className="product-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {!loading && (
          <p className="product-search-count">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filteredProducts}
        loading={loading}
        rowKey="product_id"
        emptyMessage={
          search
            ? "No products match your search."
            : "No products found."
        }
      />
    </section>
  );
}

export default Products;