import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Suppliers.css";

const emptyForm = {
  supplier_name: "",
  contact_person: "",
  email: "",
  phone: "",
  address: "",
  status: "Active",
};

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/suppliers");
      const records =
        response.data.data ??
        response.data.suppliers ??
        response.data;

      setSuppliers(Array.isArray(records) ? records : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load suppliers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const filteredSuppliers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return suppliers;

    return suppliers.filter((supplier) =>
      [
        supplier.supplier_id,
        supplier.supplier_name,
        supplier.contact_person,
        supplier.email,
        supplier.phone,
        supplier.address,
        supplier.status,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [suppliers, search]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = () => {
    setEditingSupplier(null);
    setFormData({ ...emptyForm });
    setError("");
    setShowForm(true);
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      supplier_name: supplier.supplier_name || "",
      contact_person: supplier.contact_person || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      status: supplier.status || "Active",
    });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.supplier_name.trim()) {
      setError("Supplier name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        supplier_name: formData.supplier_name.trim(),
        contact_person: formData.contact_person.trim() || null,
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        status: formData.status,
      };

      if (editingSupplier) {
        await api.put(`/suppliers/${editingSupplier.supplier_id}`, payload);
      } else {
        await api.post("/suppliers", payload);
      }

      await fetchSuppliers();
      setShowForm(false);
      setEditingSupplier(null);
      setFormData({ ...emptyForm });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save supplier.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (supplier) => {
    if (!window.confirm(`Delete supplier "${supplier.supplier_name}"?`)) {
      return;
    }

    try {
      setError("");
      await api.delete(`/suppliers/${supplier.supplier_id}`);
      setSuppliers((prev) =>
        prev.filter((item) => item.supplier_id !== supplier.supplier_id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete supplier.");
    }
  };

  const columns = [
    { key: "supplier_id", label: "ID" },
    { key: "supplier_name", label: "Supplier Name" },
    { key: "contact_person", label: "Contact Person" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address" },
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
      render: (_, supplier) => (
        <div className="supplier-actions">
          <button
            type="button"
            className="supplier-edit-btn"
            onClick={() => handleEdit(supplier)}
          >
            Edit
          </button>
          <button
            type="button"
            className="supplier-delete-btn"
            onClick={() => handleDelete(supplier)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="page-container suppliers-page">
      <div className="page-heading">
        <div>
          <h1>Suppliers</h1>
          <p>Manage your registered suppliers.</p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="supplier-add-btn"
            onClick={handleAdd}
          >
            + Add Supplier
          </button>
        )}
      </div>

      {error && (
        <div className="supplier-form-error" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <form className="supplier-form" onSubmit={handleSubmit}>
          <h2>{editingSupplier ? "Edit Supplier" : "Add New Supplier"}</h2>

          <div className="supplier-form-grid">
            <div className="supplier-form-group">
              <label htmlFor="supplier_name">Supplier Name *</label>
              <input
                id="supplier_name"
                name="supplier_name"
                value={formData.supplier_name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="supplier-form-group">
              <label htmlFor="contact_person">Contact Person</label>
              <input
                id="contact_person"
                name="contact_person"
                value={formData.contact_person}
                onChange={handleInputChange}
              />
            </div>

            <div className="supplier-form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>

            <div className="supplier-form-group">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>

            <div className="supplier-form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
              />
            </div>

            <div className="supplier-form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="supplier-form-actions">
            <button
              className="supplier-save-btn"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingSupplier
                  ? "Update Supplier"
                  : "Save Supplier"}
            </button>

            <button
              className="supplier-cancel-btn"
              type="button"
              disabled={saving}
              onClick={() => {
                setShowForm(false);
                setEditingSupplier(null);
                setFormData({ ...emptyForm });
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="supplier-search-toolbar">
        <div className="supplier-search">
          <span aria-hidden="true">⌕</span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, contact, phone, email..."
            aria-label="Search suppliers"
          />

          {search && (
            <button
              type="button"
              className="supplier-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {!loading && (
          <p className="supplier-search-count">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </p>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filteredSuppliers}
        loading={loading}
        rowKey="supplier_id"
        emptyMessage={
          search
            ? "No suppliers match your search."
            : "No suppliers found."
        }
      />
    </section>
  );
}

export default Suppliers;