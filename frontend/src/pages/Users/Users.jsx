import { useEffect, useState } from "react";
import api from "../../services/api";
import DataTable from "../../components/Table/DataTable";
import "./Users.css";

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
  role: "Employee",
  phone: "",
};

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/users");
      const records = response.data.users ?? response.data;
      setUsers(Array.isArray(records) ? records : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAddForm = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (user) => {
    setEditingUser(user);
    setForm({
      full_name: user.full_name || "",
      email: user.email || "",
      password: "",
      role: user.role || "Employee",
      phone: user.phone || "",
    });
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.user_id}`, {
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          role: form.role,
          phone: form.phone.trim() || null,
        });
        setMessage("User details updated successfully.");
      } else {
        await api.post("/users", {
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          phone: form.phone.trim() || null,
        });
        setMessage("User created successfully.");
      }

      setShowForm(false);
      setEditingUser(null);
      setForm(emptyForm);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save user.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (user) => {
    const nextStatus = user.status === "Active" ? "Inactive" : "Active";

    if (!window.confirm(`Change ${user.full_name}'s status to ${nextStatus}?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.patch(`/users/${user.user_id}/status`, {
        status: nextStatus,
      });
      setMessage(`${user.full_name} is now ${nextStatus}.`);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user status.");
    }
  };
  const filteredUsers = users.filter((user) => {
  const query = search.trim().toLowerCase();

  if (!query) return true;

  return [
    user.user_id,
    user.full_name,
    user.email,
    user.role,
    user.status,
    user.phone,
  ].some((value) =>
    String(value ?? "").toLowerCase().includes(query)
  );
});
  const columns = [
    { key: "user_id", label: "ID" },
    { key: "full_name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    {
      key: "status",
      label: "Status",
      render: (status) => (
        <span className={`user-status ${status === "Active" ? "active" : "inactive"}`}>
          {status || "Unknown"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, user) => (
        <div className="user-actions">
          <button
            type="button"
            className="user-btn user-btn-edit"
            onClick={(event) => {
              event.stopPropagation();
              openEditForm(user);
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className={`user-btn ${user.status === "Active" ? "user-btn-disable" : "user-btn-enable"}`}
            onClick={(event) => {
              event.stopPropagation();
              toggleStatus(user);
            }}
          >
            {user.status === "Active" ? "Deactivate" : "Activate"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="page-container users-page">
      <div className="page-heading users-heading">
        <div>
          <h1>Users</h1>
          <p>Create users, edit details, and manage account status.</p>
        </div>
        <button type="button" className="user-btn user-btn-add" onClick={openAddForm}>
          + Add User
        </button>
      </div>

      {error && <div className="page-error" role="alert">{error}</div>}
      {message && <div className="user-message" role="status">{message}</div>}

      {showForm && (
        <form className="user-form" onSubmit={handleSubmit}>
          <h2>{editingUser ? "Edit User" : "Add New User"}</h2>

          <div className="user-form-grid">
            <label>
              Full Name
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                maxLength={255}
              />
            </label>

            {!editingUser && (
              <label>
                Password
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </label>
            )}

            <label>
              Role
              <select name="role" value={form.role} onChange={handleChange} required>
                <option value="Employee">Employee</option>
                <option value="Admin">Admin</option>
              </select>
            </label>

            <label>
              Phone
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="user-form-actions">
            <button className="user-btn user-btn-add" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingUser ? "Save Changes" : "Create User"}
            </button>
            <button
              className="user-btn user-btn-cancel"
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingUser(null);
                setError("");
              }}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      
<div className="users-toolbar">
  <div className="users-search">
    <span aria-hidden="true">⌕</span>

    <input
      type="search"
      placeholder="Search by name, email, role, status..."
      aria-label="Search users"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />

    {search && (
      <button
        type="button"
        onClick={() => setSearch("")}
        aria-label="Clear search"
        title="Clear search"
      >
        ×
      </button>
    )}
  </div>

  {!loading && (
    <p className="users-count">
      Showing {filteredUsers.length} of {users.length} users
    </p>
  )}
</div>

<DataTable
  columns={columns}
  data={filteredUsers}
  loading={loading}
  rowKey="user_id"
  emptyMessage={
    search ? "No users match your search." : "No users found."
  }
/>

    </section>
  );
}

export default Users;