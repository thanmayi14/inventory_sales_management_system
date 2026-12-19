import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Customers.css";

const emptyForm = {
  customer_name: "",
  email: "",
  phone: "",
  address: "",
};

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ ...emptyForm });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers");
      const records =
        response.data.data ??
        response.data.customers ??
        response.data;

      setCustomers(Array.isArray(records) ? records : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) =>
      [
        customer.customer_id,
        customer.customer_name,
        customer.email,
        customer.phone,
        customer.address,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [customers, search]);

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setEditingCustomer(null);
    setShowForm(false);
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddCustomer = () => {
    setError("");
    setEditingCustomer(null);
    setFormData({ ...emptyForm });
    setShowForm(true);
  };

  const handleEditCustomer = (customer) => {
    setError("");
    setEditingCustomer(customer);
    setFormData({
      customer_name: customer.customer_name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customer_name.trim()) {
      setError("Customer name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        customer_name: formData.customer_name.trim(),
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
      };

      if (editingCustomer) {
        await api.put(
          `/customers/${editingCustomer.customer_id}`,
          payload
        );
      } else {
        await api.post("/customers", payload);
      }

      await fetchCustomers();
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save customer. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.customer_name}?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/customers/${customer.customer_id}`);

      setCustomers((prev) =>
        prev.filter(
          (item) => item.customer_id !== customer.customer_id
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete customer."
      );
    }
  };

  const columns = [
    { key: "customer_id", label: "ID" },
    { key: "customer_name", label: "Customer Name" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address" },
    {
      key: "actions",
      label: "Actions",
      render: (_, customer) => (
        <div className="customer-actions">
          <button
            type="button"
            className="customer-edit-btn"
            onClick={() => handleEditCustomer(customer)}
          >
            Edit
          </button>

          <button
            type="button"
            className="customer-delete-btn"
            onClick={() => handleDeleteCustomer(customer)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="page-container customers-page">
      <div className="page-heading">
        <div>
          <h1>Customers</h1>
          <p>Manage your registered customers.</p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="customer-add-btn"
            onClick={handleAddCustomer}
          >
            + Add Customer
          </button>
        )}
      </div>

      {error && (
        <div className="page-error" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <form className="customer-form" onSubmit={handleSubmit}>
          <h2>
            {editingCustomer ? "Edit Customer" : "Add New Customer"}
          </h2>

          <div className="customer-form-grid">
            <div className="customer-form-group">
              <label htmlFor="customer_name">Customer Name *</label>
              <input
                id="customer_name"
                name="customer_name"
                type="text"
                value={formData.customer_name}
                onChange={handleInputChange}
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="customer-form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter email address"
              />
            </div>

            <div className="customer-form-group">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="customer-form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Enter customer address"
              />
            </div>
          </div>

          <div className="customer-form-actions">
            <button
              type="submit"
              className="customer-save-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingCustomer
                  ? "Update Customer"
                  : "Save Customer"}
            </button>

            <button
              type="button"
              className="customer-cancel-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="customer-search-toolbar">
        <div className="customer-search">
          <span aria-hidden="true">⌕</span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, phone, email..."
            aria-label="Search customers"
          />

          {search && (
            <button
              type="button"
              className="customer-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {!loading && (
          <p className="customer-search-count">
            Showing {filteredCustomers.length} of {customers.length} customers
          </p>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filteredCustomers}
        loading={loading}
        rowKey="customer_id"
        emptyMessage={
          search
            ? "No customers match your search."
            : "No customers found."
        }
      />
    </section>
  );
}

export default Customers;