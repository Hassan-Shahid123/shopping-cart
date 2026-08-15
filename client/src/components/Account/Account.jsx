import { useState, useContext } from "react";
import { Link } from "react-router";
import Navbar from "../Navbar/Navbar";
import { AuthContext } from "../AuthContext";
import api from "../../api";
import styles from "./Account.module.css";

export default function Account() {
  const { user, updateUser } = useContext(AuthContext);

  const [name, setName] = useState(user?.name || "");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMsg("");
    setProfileError("");
    setSavingProfile(true);

    try {
      const data = await api("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      updateUser(data.user);
      setProfileMsg("Profile updated");
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordError("");
    setSavingPassword(true);

    try {
      await api("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setPasswordMsg("Password updated");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <>
      <Navbar highlight="account" />
      <main className={styles.wrapper}>
        <section className={styles.card}>
          <h2 className={styles.title}>Account</h2>
          <p className={styles.email}>{user.email}</p>

          <form className={styles.form} onSubmit={handleProfileSubmit}>
            <h3 className={styles.sectionTitle}>Profile</h3>
            {profileMsg && <p className={styles.success}>{profileMsg}</p>}
            {profileError && <p className={styles.error}>{profileError}</p>}
            <label className={styles.label}>
              Name
              <input
                type="text"
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <button
              type="submit"
              className={styles.button}
              disabled={savingProfile}
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>

          <form className={styles.form} onSubmit={handlePasswordSubmit}>
            <h3 className={styles.sectionTitle}>Change Password</h3>
            {passwordMsg && <p className={styles.success}>{passwordMsg}</p>}
            {passwordError && <p className={styles.error}>{passwordError}</p>}
            <label className={styles.label}>
              Current Password
              <input
                type="password"
                className={styles.input}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </label>
            <label className={styles.label}>
              New Password
              <input
                type="password"
                className={styles.input}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength="6"
                required
              />
            </label>
            <button
              type="submit"
              className={styles.button}
              disabled={savingPassword}
            >
              {savingPassword ? "Updating..." : "Change Password"}
            </button>
          </form>

          {user.role === "admin" && (
            <section className={styles.form}>
              <h3 className={styles.sectionTitle}>Admin</h3>
              <Link to="/admin/products" className={styles.buttonLink}>
                Manage Products
              </Link>
            </section>
          )}
        </section>
      </main>
    </>
  );
}
