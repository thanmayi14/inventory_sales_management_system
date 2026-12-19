import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import api from "../../services/api";
import "./Profile.css";

function Profile() {
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState(
    user?.full_name || user?.name || ""
  );
  const [phone, setPhone] = useState(user?.phone || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      try {
        const response = await api.get("/auth/me");
        if (!active) return;

        const profile = response.data.user;

        setFullName(profile.full_name || "");
        setPhone(profile.phone || "");

        // Preserve any other user properties used by the app.
        setUser({ ...user, ...profile });
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load profile information."
          );
        }
      }
    }

    fetchProfile();

    return () => {
      active = false;
    };
    // Load the current user's profile on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await api.patch("/auth/profile", {
        full_name: fullName.trim(),
        phone: phone.trim() || null,
      });

      const updatedUser = response.data.user;

      setFullName(updatedUser.full_name || "");
      setPhone(updatedUser.phone || "");
      setUser({ ...user, ...updatedUser });

      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update profile. Please try again."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);

      await api.patch("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to change password. Please try again."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const displayName =
    user?.full_name || user?.name || user?.username || user?.email || "User";

  return (
    <section className="page-container profile-page">
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your account information and security.</p>
        </div>
      </div>

      {message && (
        <div className="profile-success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="profile-error" role="alert">
          {error}
        </div>
      )}

      <div className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2>{displayName}</h2>
            <p>{user?.role || "User"}</p>
          </div>
        </div>

        <h3>Account Information</h3>

        <div className="profile-field">
          <span>Email</span>
          <strong>{user?.email || "Not available"}</strong>
        </div>

        <div className="profile-field">
          <span>Role</span>
          <strong>{user?.role || "Not available"}</strong>
        </div>
      </div>

      <div className="profile-card">
        <h2>Edit Profile</h2>

        <form className="profile-form" onSubmit={handleSaveProfile}>
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="profileEmail">Email</label>
          <input
            id="profileEmail"
            type="email"
            value={user?.email || ""}
            readOnly
          />

          <label htmlFor="profilePhone">Phone</label>
          <input
            id="profilePhone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <button type="submit" disabled={savingProfile}>
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>

      <div className="profile-card">
        <h2>Change Password</h2>
        <p className="profile-description">
          Choose a strong password with at least 8 characters.
        </p>

        <form className="profile-form" onSubmit={handleChangePassword}>
          <label htmlFor="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <label htmlFor="newPassword">New Password</label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <label htmlFor="confirmPassword">Confirm New Password</label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={savingPassword}>
            {savingPassword ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile; 