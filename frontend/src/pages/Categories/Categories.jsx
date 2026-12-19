import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Categories.css";

const emptyForm = {
  category_name: "",
  description: "",
  status: "Active",
};

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");
      const records =
        response.data.data ??
        response.data.categories ??
        response.data;

      setCategories(Array.isArray(records) ? records : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter((category) =>
      [
        category.category_id,
        category.category_name,
        category.description,
        category.status,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [categories, search]);

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.category_id);
    setForm({
      category_name: category.category_name ?? "",
      description: category.description ?? "",
      status: category.status ?? "Active",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.category_name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        category_name: form.category_name.trim(),
        description: form.description.trim() || null,
        status: form.status,
      };

      if (editingId !== null) {
        await api.put(`/categories/${editingId}`, payload);
        setSuccess("Category updated successfully.");
      } else {
        await api.post("/categories", payload);
        setSuccess("Category created successfully.");
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete category "${category.category_name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/categories/${category.category_id}`);
      setSuccess("Category deleted successfully.");
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete category."
      );
    }
  };

  const columns = [
    { key: "category_id", label: "ID" },
    { key: "category_name", label: "Category Name" },
    { key: "description", label: "Description" },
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
      render: (_value, category) => (
        <div className="category-actions">
          <button
            type="button"
            className="product-edit-btn"
            onClick={(event) => {
              event.stopPropagation();
              openEditForm(category);
            }}
          >
            Edit
          </button>

          <button
            type="button"
            className="product-delete-btn"
            onClick={(event) => {
              event.stopPropagation();
              handleDelete(category);
            }}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="page-container">
      <div className="page-heading">
        <div>
          <h1>Categories</h1>
          <p>Organize the categories used for your products.</p>
        </div>

        <button
          type="button"
          className="product-add-btn"
          onClick={openAddForm}
        >
          + Add Category
        </button>
      </div>

      {error && (
        <div className="page-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="category-success" role="status">
          {success}
        </div>
      )}

      {showForm && (
        <form className="category-form" onSubmit={handleSubmit}>
          <h2>
            {editingId !== null ? "Edit Category" : "Add Category"}
          </h2>

          <div className="category-form-grid">
            <label>
              Category Name
              <input
                name="category_name"
                value={form.category_name}
                onChange={handleChange}
                maxLength={100}
                required
                placeholder="Enter category name"
              />
            </label>

            <label>
              Status
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>

            <label className="category-description-field">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={255}
                rows={3}
                placeholder="Enter description (optional)"
              />
            </label>
          </div>

          <div className="category-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Category"
                  : "Save Category"}
            </button>

            <button
              type="button"
              className="category-cancel-btn"
              disabled={saving}
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setForm({ ...emptyForm });
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="category-search-toolbar">
        <div className="category-search">
          <span aria-hidden="true">⌕</span>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by category name, ID, description or status..."
            aria-label="Search categories"
          />

          {search && (
            <button
              type="button"
              className="category-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {!loading && (
          <p className="category-search-count">
            Showing {filteredCategories.length} of {categories.length} categories
          </p>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filteredCategories}
        loading={loading}
        rowKey="category_id"
        emptyMessage={
          search
            ? "No categories match your search."
            : "No categories found. Add your first category!"
        }
      />
    </section>
  );
}

export default Categories;