import { useEffect, useMemo, useRef, useState } from "react";
import { Download, MoreVertical, Plus, Shield, UserRound } from "lucide-react";
import {
  createAdmin,
  deleteAdmin,
  exportAdminUsers,
  fetchAdminRoles,
  fetchAdminSummary,
  fetchAdminUsers,
  updateAdmin,
  updateAdminStatus,
} from "../../../API/adminSettingsApi.js";
import "./adminusers.css";

function mapAdmin(admin) {
  return {
    id: String(admin.adminId),
    roleId: admin.roleId,
    name: admin.adminName || "",
    email: admin.email || "",
    role: admin.role || "",
    status: String(admin.status || "").toLowerCase().replace(/^./, (letter) => letter.toUpperCase()),
    emailVerified: Boolean(admin.emailVerified),
  };
}

function getErrorMessage(error) {
  return error?.message || "The admin users request failed. Please try again.";
}

export default function AdminUsers({ onSelectUser }) {
  const [role, setRole] = useState("All Roles");
  const [summaryFilter, setSummaryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [userSummary, setUserSummary] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [rolesError, setRolesError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState({ name: "", email: "", role: "", password: "" });
  const [formError, setFormError] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (openMenu === null) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("touchstart", closeOnOutsideClick);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("touchstart", closeOnOutsideClick);
    };
  }, [openMenu]);

  const availableRoles = useMemo(() => {
    const activeRoles = roles.filter((item) => item.status?.toUpperCase() === "ACTIVE");
    const selectedRole = users.find((user) => user.id === editingUserId)?.role;
    if (selectedRole && !activeRoles.some((item) => item.roleName === selectedRole)) {
      return [...activeRoles, { roleId: "", roleName: selectedRole }];
    }
    return activeRoles;
  }, [editingUserId, roles, users]);
  const impossibleAdminFilter = summaryFilter === "admins"
    && role !== "All Roles"
    && role !== "Admin";
  const pageCount = Math.max(1, impossibleAdminFilter ? 1 : totalPages);
  const currentPage = Math.min(page, pageCount);
  const visibleTotalElements = impossibleAdminFilter ? 0 : totalElements;
  const pageUsers = impossibleAdminFilter
    ? []
    : summaryFilter === "admins"
    ? users.filter((user) => user.role === "Admin")
    : users;

  useEffect(() => {
    let active = true;
    fetchAdminRoles()
      .then((response) => {
        if (!Array.isArray(response)) throw new Error("The roles response was not a list.");
        if (active) setRoles(response);
      })
      .catch((error) => {
        if (active) setRolesError(getErrorMessage(error));
      });

    fetchAdminSummary()
      .then((response) => {
        if (active) setUserSummary(response);
      })
      .catch((error) => {
        if (active) setSummaryError(getErrorMessage(error));
      });

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  useEffect(() => {
    const currentRequestId = ++requestId.current;
    const roleFilter = summaryFilter === "admins" && role === "All Roles" ? "Admin" : role;
    if (impossibleAdminFilter) return undefined;

    fetchAdminUsers({
      role: roleFilter === "All Roles" ? undefined : roleFilter,
      status: summaryFilter === "active"
        ? "ACTIVE"
        : summaryFilter === "inactive" ? "INACTIVE" : undefined,
      keyword: search.trim() || undefined,
      page: page - 1,
      size: pageSize,
    })
      .then((response) => {
        if (!Array.isArray(response?.admins)) {
          throw new Error("The admin users response did not contain an admins list.");
        }
        if (currentRequestId !== requestId.current) return;
        const nextPageCount = Math.max(1, Number(response.totalPages) || 1);
        setUsers(response.admins.map(mapAdmin));
        setTotalElements(Number(response.totalElements) || 0);
        setTotalPages(nextPageCount);
        if (page > nextPageCount) {
          setLoading(true);
          setPage(nextPageCount);
        }
      })
      .catch((error) => {
        if (currentRequestId === requestId.current) {
          setUsers([]);
          setTotalElements(0);
          setTotalPages(1);
          setLoadError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (currentRequestId === requestId.current) setLoading(false);
      });

    return undefined;
  }, [impossibleAdminFilter, page, pageSize, refreshVersion, role, search, summaryFilter]);

  const openAddUser = () => {
    setEditingUserId(null);
    const defaultRole = availableRoles[0]?.roleName || "";
    setUserForm({ name: "", email: "", role: defaultRole, password: "" });
    setFormError("");
    setOpenMenu(null);
    setIsUserModalOpen(true);
  };

  const openEditUser = (user) => {
    setEditingUserId(user.id);
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "",
    });
    setFormError("");
    setOpenMenu(null);
    setIsUserModalOpen(true);
  };

  const saveUser = async (event) => {
    event.preventDefault();
    if (!userForm.role) {
      setFormError("Select an active admin role.");
      return;
    }
    if (!editingUserId && userForm.password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }
    const selectedRole = availableRoles.find((item) => item.roleName === userForm.role);
    if (!editingUserId && !selectedRole?.roleId) {
      setFormError("The selected role is not active. Choose an active role.");
      return;
    }
    const currentUser = users.find((user) => user.id === editingUserId);
    const request = {
      adminName: userForm.name.trim(),
      email: userForm.email.trim().toLowerCase(),
    };
    if (!editingUserId || currentUser?.role !== userForm.role) {
      request.role = userForm.role;
      if (selectedRole?.roleId) request.roleId = Number(selectedRole.roleId);
    }
    if (!editingUserId) {
      request.password = userForm.password;
      request.status = "ACTIVE";
      request.emailVerified = false;
    }

    setFormSubmitting(true);
    setFormError("");
    try {
      if (editingUserId) await updateAdmin(editingUserId, request);
      else await createAdmin(request);
      setEditingUserId(null);
      setIsUserModalOpen(false);
      setLoading(true);
      setLoadError("");
      setRefreshVersion((version) => version + 1);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setFormSubmitting(false);
    }
  };

  const deleteUser = async (id) => {
    setOpenMenu(null);
    const user = users.find((item) => item.id === id);
    if (!user || !window.confirm(`Delete admin user ${user.name}?`)) return;
    try {
      await deleteAdmin(id);
      if (users.length === 1 && page > 1) setPage((current) => current - 1);
      setLoading(true);
      setLoadError("");
      setRefreshVersion((version) => version + 1);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    }
  };

  const toggleBlocked = async (user) => {
    setOpenMenu(null);
    const nextStatus = user.status === "Blocked" ? "ACTIVE" : "BLOCKED";
    try {
      await updateAdminStatus(user.id, nextStatus);
      setLoading(true);
      setLoadError("");
      setRefreshVersion((version) => version + 1);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    }
  };

  const exportUsers = async () => {
    if (impossibleAdminFilter) {
      setLoadError("No admin users match the selected filters.");
      return;
    }
    try {
      const csv = await exportAdminUsers({
        role: role === "All Roles"
          ? summaryFilter === "admins" ? "Admin" : undefined
          : role,
        status: summaryFilter === "active"
          ? "ACTIVE"
          : summaryFilter === "inactive" ? "INACTIVE" : undefined,
        keyword: search.trim() || undefined,
      });
      const url = URL.createObjectURL(csv);
      const link = document.createElement("a");
      link.href = url;
      link.download = "admins.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    }
  };
  const updateListFilter = (callback) => {
    setLoading(true);
    setLoadError("");
    callback();
  };

  return (
    <main className="admin-users-page">
      <header className="admin-users-header">
        <div>
          <h1>Admin Users</h1>
          <p>Manage staff accounts, credentials, and access logs.</p>
        </div>
        <button className="add-admin-user" type="button" onClick={openAddUser}>
          <Plus size={20} aria-hidden="true" />
          <span>Add New User</span>
        </button>
      </header>

      <section className="admin-user-summary" aria-label="Admin user summary">
        <button
          type="button"
          className={`admin-user-summary-card${summaryFilter === "all" ? " active" : ""}`}
          aria-pressed={summaryFilter === "all"}
          onClick={() => updateListFilter(() => { setSummaryFilter("all"); setPage(1); })}
        >
          <span className="summary-icon"><UserRound size={20} aria-hidden="true" /></span>
          <div><p>Total Users</p><strong>{userSummary?.totalUsers ?? "—"}</strong><small><span>From admin users data</span></small></div>
        </button>
        <button
          type="button"
          className={`admin-user-summary-card${summaryFilter === "active" ? " active" : ""}`}
          aria-pressed={summaryFilter === "active"}
          onClick={() => updateListFilter(() => { setSummaryFilter("active"); setPage(1); })}
        >
          <span className="summary-icon"><UserRound size={20} aria-hidden="true" /></span>
          <div><p>Active Users</p><strong>{userSummary?.activeUsers ?? "—"}</strong><small><span>Current active accounts</span></small></div>
        </button>
        <button
          type="button"
          className={`admin-user-summary-card${summaryFilter === "inactive" ? " active" : ""}`}
          aria-pressed={summaryFilter === "inactive"}
          onClick={() => updateListFilter(() => { setSummaryFilter("inactive"); setPage(1); })}
        >
          <span className="summary-icon"><UserRound size={20} aria-hidden="true" /></span>
          <div><p>Inactive Users</p><strong>{userSummary?.inactiveUsers ?? "—"}</strong><small><span>Current inactive accounts</span></small></div>
        </button>
        <button
          type="button"
          className={`admin-user-summary-card${summaryFilter === "admins" ? " active" : ""}`}
          aria-pressed={summaryFilter === "admins"}
          onClick={() => updateListFilter(() => { setSummaryFilter("admins"); setPage(1); })}
        >
          <span className="summary-icon"><Shield size={20} aria-hidden="true" /></span>
          <div><p>Admins</p><strong>{userSummary?.admins ?? "—"}</strong><small><span>Users with Admin role</span></small></div>
        </button>
      </section>

      {(loadError || rolesError || summaryError) && (
        <p className="admin-users-storage-error" role="alert">
          {loadError || rolesError || summaryError}
        </p>
      )}

      <section className="admin-users-table-card" aria-label="Admin user list">
        <div className="admin-users-toolbar">
          <div className="admin-users-toolbar-filters">
            <label className="role-filter">
              <span className="sr-only">Filter by role</span>
              <select value={role} onChange={(event) => updateListFilter(() => { setRole(event.target.value); setPage(1); })}>
                <option>All Roles</option>
                {roles.map((item) => <option key={item.roleId} value={item.roleName}>{item.roleName}</option>)}
              </select>
            </label>
            <label className="admin-users-search">
              <span className="sr-only">Search admin users</span>
              <input
                type="search"
                placeholder="Search users..."
                value={search}
                onChange={(event) => updateListFilter(() => { setSearch(event.target.value); setPage(1); })}
              />
            </label>
          </div>
          <span className="toolbar-divider" aria-hidden="true" />
          <button className="export-admin-users" type="button" onClick={exportUsers}>
            <Download size={18} aria-hidden="true" />
            <span>Export</span>
          </button>
        </div>

        <div className="admin-users-table-scroll">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageUsers.map((user) => (
                <tr
                  key={user.id}
                  className="admin-user-row"
                  tabIndex={0}
                  aria-label={`Open roles and permissions for ${user.name}`}
                  onClick={(event) => {
                    if (event.target.closest(".admin-user-actions")) return;
                    onSelectUser?.(user);
                  }}
                  onKeyDown={(event) => {
                    if (!["Enter", " "].includes(event.key) || event.target !== event.currentTarget) return;
                    event.preventDefault();
                    onSelectUser?.(user);
                  }}
                >
                  <td>
                    <span className="admin-user-select">
                      <span className="admin-user-avatar"><UserRound size={19} aria-hidden="true" /></span>
                      <span><strong>{user.name}</strong><small>ID: {user.id}</small></span>
                    </span>
                  </td>
                  <td>{user.email}</td>
                  <td><span className={`role-pill role-${user.role.toLowerCase()}`}>{user.role}</span></td>
                  <td><span className={`status-pill status-${user.status.toLowerCase()}`}>{user.status}</span></td>
                  <td className="admin-user-actions">
                    <div className="admin-user-menu-wrap" ref={openMenu === user.id ? menuRef : null}>
                      <button
                        className="admin-user-menu-button"
                        type="button"
                        aria-label={`More actions for ${user.name}`}
                        aria-expanded={openMenu === user.id}
                        onClick={() => setOpenMenu(openMenu === user.id ? null : user.id)}
                      >
                        <MoreVertical size={17} aria-hidden="true" />
                      </button>
                      {openMenu === user.id && (
                        <div className="admin-user-menu">
                          <button type="button" onClick={() => openEditUser(user)}>Edit</button>
                          <button type="button" onClick={() => deleteUser(user.id)}>Delete</button>
                          <button type="button" onClick={() => toggleBlocked(user.id)}>
                            {user.status === "Blocked" ? "Unblock" : "Block"}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && !loadError && !pageUsers.length && (
                <tr><td className="empty-admin-users" colSpan="5">No users match the selected filters.</td></tr>
              )}
              {loading && (
                <tr><td className="empty-admin-users" colSpan="5">Loading admin users…</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="admin-users-pagination">
          <p>
            Showing {visibleTotalElements ? (currentPage - 1) * pageSize + 1 : 0} - {Math.min(currentPage * pageSize, visibleTotalElements)} of {visibleTotalElements} users
          </p>
          <div className="admin-users-pages">
            <button aria-label="Previous page" type="button" disabled={currentPage === 1} onClick={() => updateListFilter(() => setPage(Math.max(1, currentPage - 1)))}>‹</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button
                className={currentPage === number ? "active" : ""}
                key={number}
                type="button"
                aria-current={currentPage === number ? "page" : undefined}
                onClick={() => updateListFilter(() => setPage(number))}
              >
                {number}
              </button>
            ))}
            <button aria-label="Next page" type="button" disabled={currentPage === pageCount} onClick={() => updateListFilter(() => setPage(Math.min(pageCount, currentPage + 1)))}>›</button>
          </div>
        </footer>
      </section>

      {isUserModalOpen && (
        <div className="admin-user-modal-backdrop" role="presentation" onMouseDown={() => setIsUserModalOpen(false)}>
          <section className="admin-user-modal" role="dialog" aria-modal="true" aria-labelledby="add-admin-user-title" onMouseDown={(event) => event.stopPropagation()}>
            <form onSubmit={saveUser}>
              <h2 id="add-admin-user-title">{editingUserId ? "Edit User" : "Add New User"}</h2>
              <label>Name<input required type="text" placeholder="Full name" value={userForm.name} onChange={(event) => setUserForm((current) => ({ ...current, name: event.target.value }))} /></label>
              <label>Email<input required type="email" placeholder="Email address" value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} /></label>
              <label>
                Role
                <select
                  value={userForm.role}
                  required
                  onChange={(event) => setUserForm((current) => ({ ...current, role: event.target.value }))}
                >
                  <option value="">Select role</option>
                  {availableRoles.map((item) => <option key={item.roleId || item.roleName} value={item.roleName}>{item.roleName}</option>)}
                </select>
              </label>
              {!editingUserId && (
                <label>
                  Password
                  <input
                    required
                    minLength={8}
                    type="password"
                    autoComplete="new-password"
                    value={userForm.password}
                    onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))}
                  />
                </label>
              )}
              {formError && <p className="admin-users-form-error" role="alert">{formError}</p>}
              <div className="admin-user-modal-actions">
                <button type="button" disabled={formSubmitting} onClick={() => setIsUserModalOpen(false)}>Cancel</button>
                <button type="submit" disabled={formSubmitting}>{formSubmitting ? "Saving…" : editingUserId ? "Save Changes" : "Add User"}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
