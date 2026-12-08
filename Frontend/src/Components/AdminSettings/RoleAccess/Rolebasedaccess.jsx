import { Fragment, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  assignAdminRolePermissions,
  createAdmin,
  createAdminRole,
  deleteAdmin,
  deleteAdminRole,
  fetchAdminPermissions,
  fetchAdminRoles,
  fetchAdminRolePermissions,
  fetchAdminUsers,
  updateAdminStatus,
} from "../../../API/adminSettingsApi.js";
import "./Rolebasedaccess.css";

const permissionActionTokens = {
  view: ["view", "read", "list", "get"],
  create: ["create", "add"],
  edit: ["edit", "update", "modify"],
  delete: ["delete", "remove"],
};
const allPermissionActionTokens = Object.values(permissionActionTokens).flat();

function normalizePermissionText(value) {
  return String(value || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getPermissionId(permission) {
  const permissionId = Number(permission?.permissionId);
  if (!Number.isSafeInteger(permissionId) || permissionId <= 0) {
    throw new Error("The permissions response contains an invalid permission ID.");
  }
  return permissionId;
}

function getApiErrorMessage(error, fallback) {
  const responseMessage = error?.response?.data;
  if (typeof responseMessage === "string" && responseMessage.trim()) {
    return responseMessage;
  }
  return error?.message || fallback;
}

function mapRole(role) {
  const roleId = Number(role?.roleId);
  if (!Number.isSafeInteger(roleId) || roleId <= 0 || !role?.roleName) {
    throw new Error("The roles response contains an invalid role.");
  }
  if (!Array.isArray(role.permissions)) {
    throw new Error(`The ${role.roleName} role response did not contain a permissions list.`);
  }
  return {
    id: roleId,
    name: role.roleName,
    status: role.status || "UNKNOWN",
    permissions: role.permissions.map(getPermissionId),
  };
}

function mapAdmin(admin) {
  const id = Number(admin?.adminId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The administrators response contains an invalid admin ID.");
  }
  const roleId = admin.roleId == null ? null : Number(admin.roleId);
  if (roleId !== null && (!Number.isSafeInteger(roleId) || roleId <= 0)) {
    throw new Error("The administrators response contains an invalid role ID.");
  }
  return {
    id,
    name: admin.adminName || "",
    email: admin.email || "",
    role: admin.role || "",
    roleId,
    status: String(admin.status || "UNKNOWN").toUpperCase(),
    active: String(admin.status || "").toUpperCase() === "ACTIVE",
  };
}

async function fetchAllAdmins() {
  const pageSize = 100;
  const firstPage = await fetchAdminUsers({ page: 0, size: pageSize });
  if (!Array.isArray(firstPage?.admins)) {
    throw new Error("The administrators response did not contain an admins list.");
  }
  const reportedTotalPages = Number(firstPage.totalPages);
  if (!Number.isSafeInteger(reportedTotalPages) || reportedTotalPages < 0) {
    throw new Error("The administrators response contains an invalid page count.");
  }
  const totalPages = Math.max(1, reportedTotalPages);
  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      fetchAdminUsers({ page: index + 1, size: pageSize }),
    ),
  );
  const pages = [firstPage, ...remainingPages];
  if (pages.some((page) => !Array.isArray(page?.admins))) {
    throw new Error("A paginated administrators response did not contain an admins list.");
  }
  return pages.flatMap((page) => page.admins.map(mapAdmin));
}

function getPermissionAction(permission) {
  const words = normalizePermissionText(
    `${permission.permissionKey || ""} ${permission.permissionName || ""}`,
  ).split(" ");
  const matches = Object.entries(permissionActionTokens)
    .filter(([, tokens]) => tokens.some((token) => words.includes(token)))
    .map(([action]) => action);
  return matches.length === 1 ? matches[0] : null;
}

function getPermissionFeatureName(permission) {
  const actionWords = new Set(allPermissionActionTokens);
  const words = normalizePermissionText(permission.permissionName)
    .split(" ")
    .filter((word) => !actionWords.has(word));
  const labelWords = words.length
    ? words
    : normalizePermissionText(permission.permissionKey)
      .split(" ")
      .filter((word) => !actionWords.has(word));
  return labelWords
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ") || permission.permissionName || permission.permissionKey;
}

function groupApiPermissions(permissions) {
  const groups = new Map();
  const additionalPermissions = [];

  permissions.forEach((permission) => {
    const permissionId = getPermissionId(permission);
    const moduleName = String(permission.moduleName || "Other").trim() || "Other";
    if (!groups.has(moduleName)) groups.set(moduleName, { module: moduleName, features: [] });
    const group = groups.get(moduleName);
    const action = getPermissionAction(permission);

    if (!action) {
      additionalPermissions.push({ ...permission, permissionId, moduleName });
      return;
    }

    const featureName = getPermissionFeatureName(permission);
    let feature = group.features.find(
      (item) => item.name.toLowerCase() === featureName.toLowerCase(),
    );
    if (!feature) {
      feature = { name: featureName, actions: {} };
      group.features.push(feature);
    }

    if (feature.actions[action]) {
      additionalPermissions.push({ ...permission, permissionId, moduleName });
      return;
    }
    feature.actions[action] = { ...permission, permissionId };
  });

  return {
    groups: Array.from(groups.values()).filter((group) => group.features.length),
    additionalPermissions,
  };
}

function SelectedUserPermissions({ selectedUser, onBack }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(false);
  const roleId = Number(selectedUser.roleId);
  const hasValidRoleId = Number.isSafeInteger(roleId) && roleId > 0;
  const [roleName, setRoleName] = useState(selectedUser.role || "Unassigned");
  const [permissionCatalog, setPermissionCatalog] = useState([]);
  const [assignedPermissionIds, setAssignedPermissionIds] = useState([]);
  const [savedPermissionIds, setSavedPermissionIds] = useState([]);
  const [loading, setLoading] = useState(hasValidRoleId);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const roleIdError = hasValidRoleId
    ? ""
    : "This admin user does not have a valid backend role ID.";
  const visibleLoadError = roleIdError || loadError;
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const query = search.trim().toLowerCase();
  const { groups: apiGroups, additionalPermissions } = useMemo(
    () => groupApiPermissions(permissionCatalog),
    [permissionCatalog],
  );
  const visibleGroups = apiGroups
    .map((group) => {
      const moduleMatches = group.module.toLowerCase().includes(query);
      const features = group.features.filter((feature) =>
        !query || moduleMatches || feature.name.toLowerCase().includes(query),
      );
      return features.length ? { ...group, features } : null;
    })
    .filter(Boolean);
  const visibleAdditionalPermissions = additionalPermissions.filter((permission) =>
    !query
    || permission.moduleName.toLowerCase().includes(query)
    || String(permission.permissionName || "").toLowerCase().includes(query)
    || String(permission.permissionKey || "").toLowerCase().includes(query),
  );
  const [expandedGroups, setExpandedGroups] = useState(() => new Set());

  useEffect(() => {
    let active = true;
    if (!hasValidRoleId) {
      return () => {
        active = false;
      };
    }

    Promise.all([
      fetchAdminPermissions(),
      fetchAdminRolePermissions(roleId),
    ])
      .then(([catalog, rolePermissions]) => {
        if (!Array.isArray(catalog)) {
          throw new Error("The permissions response was not a list.");
        }
        if (!Array.isArray(rolePermissions?.permissions)) {
          throw new Error("The role permissions response did not contain a permissions list.");
        }
        if (catalog.some((permission) => (
          !permission?.permissionName
          || !permission?.permissionKey
          || !permission?.moduleName
        ))) {
          throw new Error("The permissions response contains incomplete permission details.");
        }
        const catalogIds = catalog.map(getPermissionId);
        const catalogIdSet = new Set(catalogIds);
        const assignedIds = rolePermissions.permissions.map(getPermissionId);
        if (assignedIds.some((permissionId) => !catalogIdSet.has(permissionId))) {
          throw new Error("The role has permissions missing from the permissions catalog.");
        }
        if (!active) return;
        setPermissionCatalog(catalog);
        setAssignedPermissionIds(assignedIds);
        setSavedPermissionIds(assignedIds);
        setRoleName(rolePermissions.roleName || selectedUser.role || "Unassigned");
      })
      .catch((error) => {
        if (active) {
          setLoadError(getApiErrorMessage(error, "Unable to load role permissions."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasValidRoleId, roleId, selectedUser.role]);

  const togglePermission = (permissionIds) => {
    setAssignedPermissionIds((current) => {
      const next = new Set(current);
      const shouldRemove = permissionIds.every((permissionId) => next.has(permissionId));
      permissionIds.forEach((permissionId) => {
        if (shouldRemove) next.delete(permissionId);
        else next.add(permissionId);
      });
      return Array.from(next);
    });
    setEditing(true);
    setActionError("");
    setActionMessage("");
  };

  const savePermissions = async () => {
    setSaving(true);
    setActionError("");
    setActionMessage("");
    try {
      const response = await assignAdminRolePermissions({
        roleId,
        permissionIds: assignedPermissionIds,
      });
      if (!Array.isArray(response?.permissions)) {
        throw new Error("The save response did not contain the updated permissions.");
      }
      const savedIds = response.permissions.map(getPermissionId);
      setAssignedPermissionIds(savedIds);
      setSavedPermissionIds(savedIds);
      setRoleName(response.roleName || roleName);
      setEditing(false);
      setActionMessage("Role permissions saved.");
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to save role permissions."));
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setAssignedPermissionIds(savedPermissionIds);
    setEditing(false);
    setActionError("");
    setActionMessage("");
  };

  const deleteRole = async () => {
    if (!window.confirm(`Delete the ${roleName} role?`)) return;
    setDeleting(true);
    setActionError("");
    setActionMessage("");
    try {
      await deleteAdminRole(roleId);
      onBack();
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to delete this role."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="rba-selected-page">
      <button className="rba-back-link" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Admin Users
      </button>
      <header className="rba-selected-heading">
        <div>
          <h1>Roles &amp; Permissions</h1>
          <p>Manage role-based access control (RBAC).</p>
        </div>
      </header>

      <section className="rba-selected-role" aria-label="Selected user role">
        <span className="rba-selected-role-icon"><ShieldCheck size={24} aria-hidden="true" /></span>
        <div className="rba-selected-role-info">
          <strong>{roleName}</strong>
          <span>{selectedUser.name}{selectedUser.email ? ` · ${selectedUser.email}` : ""}</span>
        </div>
        <div className="rba-selected-role-actions">
          {editing && (
            <button
              type="button"
              className="rba-btn rba-btn-outline"
              onClick={cancelEditing}
              disabled={saving || deleting}
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            className="rba-btn rba-btn-primary"
            onClick={() => editing ? savePermissions() : setEditing(true)}
            disabled={loading || Boolean(visibleLoadError) || saving || deleting}
          >
            <Pencil size={15} aria-hidden="true" />
            {saving ? "Saving..." : editing ? "Save Role" : "Edit Role"}
          </button>
          <button
            type="button"
            className="rba-btn rba-btn-danger"
            onClick={deleteRole}
            disabled={loading || Boolean(visibleLoadError) || saving || deleting}
          >
            <Trash2 size={15} aria-hidden="true" />
            {deleting ? "Deleting..." : "Delete Role"}
          </button>
        </div>
      </section>

      <section className="rba-selected-permissions" aria-label="Role permissions">
        {visibleLoadError && <p className="rba-notice" role="alert">{visibleLoadError}</p>}
        {actionError && <p className="rba-notice" role="alert">{actionError}</p>}
        {actionMessage && <p className="rba-success" role="status">{actionMessage}</p>}
        <div className="rba-selected-permissions-heading">
          <div>
            <h2>Permissions</h2>
            <p>Permissions assigned to the {roleName} role.</p>
          </div>
          <label className="rba-selected-search">
            <Search size={16} aria-hidden="true" />
            <span className="rba-sr-only">Search permissions</span>
            <input
              type="search"
              placeholder="Search permissions..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        <div className="rba-selected-table-scroll">
          <table className="rba-selected-table">
            <thead>
              <tr>
                <th scope="col">Module/Feature</th>
                <th scope="col">View</th>
                <th scope="col">Create</th>
                <th scope="col">Edit</th>
                <th scope="col">Delete</th>
              </tr>
            </thead>
            <tbody>
              {visibleGroups.map((group) => {
                const isExpanded = query || expandedGroups.has(group.module);
                return (
                  <Fragment key={group.module}>
                    <tr className="rba-selected-module">
                      <th scope="row">
                        <button
                          type="button"
                          aria-expanded={Boolean(isExpanded)}
                          onClick={() => setExpandedGroups((current) => {
                            const next = new Set(current);
                            if (next.has(group.module)) next.delete(group.module);
                            else next.add(group.module);
                            return next;
                          })}
                        >
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                          {group.module}
                        </button>
                      </th>
                      <td colSpan="4" />
                    </tr>
                    {isExpanded && group.features.map((feature) => (
                      <tr className="rba-selected-feature" key={feature.name}>
                        <td>{feature.name}</td>
                        {["view", "create", "edit", "delete"].map((action) => (
                          <td key={action}>
                            <input
                              type="checkbox"
                              aria-label={`${action} ${feature.name}`}
                              checked={Boolean(
                                feature.actions[action]
                                && assignedPermissionIds.includes(feature.actions[action].permissionId),
                              )}
                              disabled={
                                !editing || loading || saving || deleting || !feature.actions[action]
                              }
                              onChange={() => togglePermission([feature.actions[action].permissionId])}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
              {loading && (
                <tr><td className="rba-empty" colSpan="5">Loading role permissions...</td></tr>
              )}
              {!loading && !visibleLoadError && !visibleGroups.length && (
                <tr>
                  <td className="rba-empty" colSpan="5">
                    {permissionCatalog.length
                      ? "No permissions map to the View/Create/Edit/Delete matrix."
                      : "No permissions are configured in the backend."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {!loading && !visibleLoadError && visibleAdditionalPermissions.length > 0 && (
          <div className="rba-selected-additional">
            <h3>Additional permissions</h3>
            <p>These backend permissions do not map to a View/Create/Edit/Delete action.</p>
            <div className="rba-selected-table-scroll">
              <table className="rba-selected-table rba-selected-additional-table">
                <thead>
                  <tr>
                    <th scope="col">Module / Permission</th>
                    <th scope="col">Assigned</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAdditionalPermissions.map((permission) => (
                    <tr key={permission.permissionId}>
                      <td>
                        <strong>{permission.moduleName}</strong>
                        {" / "}
                        {permission.permissionName || permission.permissionKey}
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Assign ${permission.permissionName || permission.permissionKey}`}
                          checked={assignedPermissionIds.includes(permission.permissionId)}
                          disabled={!editing || loading || saving || deleting}
                          onChange={() => togglePermission([permission.permissionId])}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="rba-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="rba-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="rba-modal-head">
          <h2>{title}</h2>
          <button type="button" className="rba-icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export default function RoleBasedAccess({ onLogout, selectedUser, onBack }) {
  const [roles, setRoles] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [permissionCatalog, setPermissionCatalog] = useState([]);
  const [activeTab, setActiveTab] = useState("roles");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [roleName, setRoleName] = useState("");
  const [rolePermissions, setRolePermissions] = useState([]);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminRoleId, setAdminRoleId] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeRole, setNoticeRole] = useState("status");
  const [loading, setLoading] = useState(!selectedUser);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyRoleId, setBusyRoleId] = useState(null);
  const [busyAdminId, setBusyAdminId] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const modules = useMemo(
    () => Array.from(new Set(permissionCatalog.map((permission) => permission.moduleName))),
    [permissionCatalog],
  );
  const permissionsByModule = useMemo(() => {
    const grouped = new Map(modules.map((module) => [module, []]));
    permissionCatalog.forEach((permission) => {
      grouped.get(permission.moduleName).push(getPermissionId(permission));
    });
    return grouped;
  }, [modules, permissionCatalog]);

  useEffect(() => {
    if (selectedUser) return undefined;
    let active = true;

    Promise.all([
      fetchAdminRoles(),
      fetchAdminPermissions(),
      fetchAllAdmins(),
    ])
      .then(([roleResponse, permissionResponse, adminResponse]) => {
        if (!Array.isArray(roleResponse)) {
          throw new Error("The roles response was not a list.");
        }
        if (!Array.isArray(permissionResponse)) {
          throw new Error("The permissions response was not a list.");
        }
        if (permissionResponse.some((permission) => (
          !permission?.permissionName
          || !permission?.permissionKey
          || !permission?.moduleName
        ))) {
          throw new Error("The permissions response contains incomplete permission details.");
        }
        permissionResponse.forEach(getPermissionId);
        const permissionIds = new Set(permissionResponse.map(getPermissionId));
        const nextRoles = roleResponse.map(mapRole);
        if (nextRoles.some((role) => role.permissions.some((id) => !permissionIds.has(id)))) {
          throw new Error("A role contains permissions missing from the permissions catalog.");
        }
        if (!active) return;
        setRoles(nextRoles);
        setPermissionCatalog(permissionResponse);
        setAdmins(adminResponse);
      })
      .catch((error) => {
        if (active) {
          setLoadError(getApiErrorMessage(error, "Unable to load role access data."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedUser]);

  const filteredRoles = useMemo(
    () => roles.filter((role) => role.name.toLowerCase().includes(search.trim().toLowerCase())),
    [roles, search],
  );
  const filteredAdmins = useMemo(
    () => admins.filter((admin) =>
      `${admin.name} ${admin.email} ${admin.role}`.toLowerCase().includes(search.trim().toLowerCase()),
    ),
    [admins, search],
  );

  if (selectedUser) {
    return <SelectedUserPermissions key={selectedUser.id} selectedUser={selectedUser} onBack={onBack} />;
  }

  const showNotice = (message, role = "alert") => {
    setNotice(message);
    setNoticeRole(role);
  };

  const toggleModulePermissions = async (role, module) => {
    const modulePermissionIds = permissionsByModule.get(module) || [];
    if (!modulePermissionIds.length) return;

    const moduleIdSet = new Set(modulePermissionIds);
    const assigned = new Set(role.permissions);
    const hasAllPermissions = modulePermissionIds.every((id) => assigned.has(id));
    const nextPermissionIds = hasAllPermissions
      ? role.permissions.filter((id) => !moduleIdSet.has(id))
      : Array.from(new Set([...role.permissions, ...modulePermissionIds]));

    setBusyRoleId(role.id);
    showNotice("");
    try {
      const response = await assignAdminRolePermissions({
        roleId: role.id,
        permissionIds: nextPermissionIds,
      });
      if (!Array.isArray(response?.permissions)) {
        throw new Error("The role permissions response did not contain a permissions list.");
      }
      const savedIds = response.permissions.map(getPermissionId);
      const catalogIds = new Set(permissionCatalog.map(getPermissionId));
      if (savedIds.some((id) => !catalogIds.has(id))) {
        throw new Error("The updated role contains permissions missing from the permissions catalog.");
      }
      setRoles((current) => current.map((item) => (
        item.id === role.id ? { ...item, permissions: savedIds } : item
      )));
      showNotice(`Permissions updated for ${role.name}.`, "status");
    } catch (error) {
      showNotice(getApiErrorMessage(error, "Unable to update role permissions."));
    } finally {
      setBusyRoleId(null);
    }
  };

  const createRole = async (event) => {
    event.preventDefault();
    const normalizedName = roleName.trim();
    if (!normalizedName) {
      showNotice("Enter a role name.");
      return;
    }
    if (roles.some((role) => role.name.toLowerCase() === normalizedName.toLowerCase())) {
      showNotice("A role with that name already exists.");
      return;
    }
    const permissionIds = Array.from(new Set(
      rolePermissions.flatMap((module) => permissionsByModule.get(module) || []),
    ));

    setSaving(true);
    showNotice("");
    try {
      const response = await createAdminRole({
        roleName: normalizedName,
        status: "ACTIVE",
        permissionIds,
      });
      const createdRole = mapRole(response);
      setRoles((current) => [...current, createdRole]);
      setRoleName("");
      setRolePermissions([]);
      setModal("");
      showNotice(`Role ${createdRole.name} created.`, "status");
    } catch (error) {
      showNotice(getApiErrorMessage(error, "Unable to create the role."));
    } finally {
      setSaving(false);
    }
  };

  const createAdminAccount = async (event) => {
    event.preventDefault();
    const normalizedEmail = adminEmail.trim().toLowerCase();
    if (!adminName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      showNotice("Enter a name and a valid email address.");
      return;
    }
    if (adminPassword.length < 8) {
      showNotice("Password must contain at least 8 characters.");
      return;
    }
    if (admins.some((admin) => admin.email.toLowerCase() === normalizedEmail)) {
      showNotice("An administrator with that email already exists.");
      return;
    }
    const selectedRole = roles.find((role) => role.id === Number(adminRoleId));
    if (!selectedRole) {
      showNotice("Select an available role for the administrator.");
      return;
    }

    setSaving(true);
    showNotice("");
    try {
      const response = await createAdmin({
        adminName: adminName.trim(),
        email: normalizedEmail,
        password: adminPassword,
        emailVerified: false,
        role: selectedRole.name,
        roleId: selectedRole.id,
        status: "ACTIVE",
      });
      setAdmins((current) => [...current, mapAdmin(response)]);
      setAdminName("");
      setAdminEmail("");
      setAdminPassword("");
      setAdminRoleId("");
      setModal("");
      showNotice(`Administrator ${normalizedEmail} created.`, "status");
    } catch (error) {
      showNotice(getApiErrorMessage(error, "Unable to create the administrator."));
    } finally {
      setSaving(false);
    }
  };

  const toggleAdmin = async (admin) => {
    setBusyAdminId(admin.id);
    showNotice("");
    const status = admin.active ? "INACTIVE" : "ACTIVE";
    try {
      await updateAdminStatus(admin.id, status);
      setAdmins((current) => current.map((item) => (
        item.id === admin.id
          ? { ...item, status, active: status === "ACTIVE" }
          : item
      )));
      showNotice(`${admin.name} ${status === "ACTIVE" ? "activated" : "deactivated"}.`, "status");
    } catch (error) {
      showNotice(getApiErrorMessage(error, "Unable to update administrator status."));
    } finally {
      setBusyAdminId(null);
    }
  };

  const removeAdmin = async (admin) => {
    if (!window.confirm(`Remove ${admin.name || admin.email} from administrators?`)) return;
    setBusyAdminId(admin.id);
    showNotice("");
    try {
      await deleteAdmin(admin.id);
      setAdmins((current) => current.filter((item) => item.id !== admin.id));
      showNotice(`Administrator ${admin.email} removed.`, "status");
    } catch (error) {
      showNotice(getApiErrorMessage(error, "Unable to remove the administrator."));
    } finally {
      setBusyAdminId(null);
    }
  };

  return (
    <main className="rba-app">
      <header className="rba-topbar">
        <div className="rba-breadcrumb"><span>Admin Portal</span><b>/</b><strong>Role Access</strong></div>
        <div className="rba-top-actions">
          <label className="rba-search rba-global-search">
            <Search size={15} aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles and admins" />
          </label>
          <div className="rba-pop-wrap">
            <button type="button" className="rba-icon-btn rba-bell" onClick={() => setNotificationsOpen((open) => !open)} aria-label="Notifications" aria-expanded={notificationsOpen}>
              <Bell size={18} />
            </button>
            {notificationsOpen && <div className="rba-popover"><b>Notifications</b><p>No notification feed is available.</p></div>}
          </div>
          <span className="rba-profile"><span className="rba-profile-avatar"><UserRound size={18} /></span><b>Admin</b></span>
          <button type="button" className="rba-icon-btn" onClick={onLogout} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
        </div>
      </header>

      <div className="rba-heading-row">
        <div><h1>Role Access</h1><p>Manage administrator roles and permissions.</p></div>
        <div className="rba-heading-actions">
          <button type="button" className="rba-btn rba-btn-outline" disabled={loading || Boolean(loadError)} onClick={() => { showNotice(""); setModal("admin"); }}><UserRound size={15} /> Invite Admin</button>
          <button type="button" className="rba-btn rba-btn-primary" disabled={loading || Boolean(loadError)} onClick={() => { showNotice(""); setModal("role"); }}><Plus size={16} /> Create Role</button>
        </div>
      </div>

      <section className="rba-stats" aria-label="Access statistics">
        {[
          ["Roles", roles.length],
          ["Administrators", admins.length],
          ["Active admins", admins.filter((admin) => admin.active).length],
          ["Modules", modules.length],
        ].map(([label, value]) => (
          <article className="rba-stat" key={label}>
            <span className="rba-stat-icon mint"><ShieldCheck size={18} /></span>
            <div><small>{label}</small><strong>{value}</strong></div>
          </article>
        ))}
      </section>

      <nav className="rba-tabs" aria-label="Access management views">
        {[["roles", "Roles & Permissions"], ["admins", "Admin Users"], ["audit", "Audit Log"]].map(([id, label]) => (
          <button type="button" key={id} className={activeTab === id ? "active" : ""} aria-current={activeTab === id ? "page" : undefined} onClick={() => setActiveTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      {loadError && <p className="rba-notice" role="alert">{loadError}</p>}
      {notice && <p className="rba-notice" role={noticeRole}>{notice}</p>}

      {activeTab === "roles" && (
        <section className="rba-panel">
          <div className="rba-panel-head"><h2>Role permissions</h2><p>Select a module to grant or remove all its backend permissions.</p></div>
          <div className="rba-table-scroll">
            <table className="rba-table rba-permission-table">
              <thead><tr><th>Role</th><th>Status</th>{modules.map((module) => <th key={module}>{module}</th>)}</tr></thead>
              <tbody>
                {filteredRoles.map((role) => (
                  <tr key={role.id}>
                    <td><strong>{role.name}</strong></td>
                    <td>{role.status}</td>
                    {modules.map((module) => {
                      const moduleIds = permissionsByModule.get(module) || [];
                      const assigned = new Set(role.permissions);
                      const assignedCount = moduleIds.filter((id) => assigned.has(id)).length;
                      const allAssigned = moduleIds.length > 0 && assignedCount === moduleIds.length;
                      const partiallyAssigned = assignedCount > 0 && !allAssigned;
                      return (
                        <td key={module}>
                          <button
                            type="button"
                            className={`rba-permission ${allAssigned ? "granted" : partiallyAssigned ? "partial" : "denied"}`}
                            aria-label={`${allAssigned ? "Revoke" : "Grant"} all ${module} permissions for ${role.name}`}
                            aria-pressed={allAssigned}
                            disabled={loading || busyRoleId === role.id || !moduleIds.length}
                            onClick={() => toggleModulePermissions(role, module)}
                          >
                            {allAssigned ? "✓" : partiallyAssigned ? "◐" : "—"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {loading && <tr><td colSpan={modules.length + 2} className="rba-empty">Loading roles and permissions...</td></tr>}
                {!loading && !loadError && !filteredRoles.length && <tr><td colSpan={modules.length + 2} className="rba-empty">No matching roles.</td></tr>}
              </tbody>
            </table>
          </div>
          {!modules.length && !loading && <p className="rba-empty">No permissions are configured in the backend.</p>}
          <p className="rba-hint">Module toggles update the role’s actual permission IDs in the backend.</p>
        </section>
      )}

      {activeTab === "admins" && (
        <section className="rba-panel rba-admin-panel">
          <div className="rba-panel-head"><h2>Administrator accounts</h2><button type="button" className="rba-btn rba-btn-primary" onClick={() => { setNotice(""); setModal("admin"); }}><Plus size={14} /> Invite Admin</button></div>
          <div className="rba-table-scroll">
            <table className="rba-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredAdmins.map((admin) => (
                  <tr key={admin.id}>
                    <td>{admin.name}</td><td className="rba-muted">{admin.email}</td><td>{admin.role}</td>
                    <td><span className={`rba-status${admin.active ? "" : " inactive"}`}><i />{admin.status}</span></td>
                    <td className="rba-admin-actions">
                      <button type="button" disabled={busyAdminId === admin.id} onClick={() => toggleAdmin(admin)}>{admin.active ? "Deactivate" : "Activate"}</button>
                      <button type="button" disabled={busyAdminId === admin.id} onClick={() => removeAdmin(admin)}>Remove</button>
                    </td>
                  </tr>
                ))}
                {loading && <tr><td colSpan="5" className="rba-empty">Loading administrators...</td></tr>}
                {!loading && !loadError && !filteredAdmins.length && <tr><td colSpan="5" className="rba-empty">No matching administrators.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "audit" && (
        <section className="rba-panel">
          <div className="rba-panel-head"><h2>Recent activity</h2></div>
          <p className="rba-empty">The backend does not provide a Role Access audit endpoint.</p>
        </section>
      )}

      {modal === "role" && (
        <Modal title="Create role" onClose={() => setModal("")}>
          <form className="rba-form" onSubmit={createRole}>
            <label>Role name<input autoFocus maxLength={100} value={roleName} onChange={(event) => setRoleName(event.target.value)} required /></label>
            <fieldset>
              <legend>Permissions</legend>
              {modules.map((module) => (
                <label className="rba-checkbox" key={module}>
                  <input
                    type="checkbox"
                    checked={rolePermissions.includes(module)}
                    onChange={(event) => setRolePermissions((current) => (
                      event.target.checked
                        ? [...current, module]
                        : current.filter((value) => value !== module)
                    ))}
                  />
                  {module}
                </label>
              ))}
              {!modules.length && <p className="rba-empty">No backend permissions are available.</p>}
            </fieldset>
            {notice && <p className="rba-notice" role={noticeRole}>{notice}</p>}
            <button type="submit" className="rba-btn rba-btn-primary" disabled={saving || !modules.length}>
              {saving ? "Creating..." : "Create role"}
            </button>
          </form>
        </Modal>
      )}

      {modal === "admin" && (
        <Modal title="Invite administrator" onClose={() => setModal("")}>
          <form className="rba-form" onSubmit={createAdminAccount}>
            <label>Full name<input autoFocus maxLength={100} value={adminName} onChange={(event) => setAdminName(event.target.value)} required /></label>
            <label>Email address<input type="email" maxLength={254} value={adminEmail} onChange={(event) => setAdminEmail(event.target.value)} required /></label>
            <label>Password<input type="password" minLength={8} value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} required /></label>
            <label>
              Role
              <select value={adminRoleId} onChange={(event) => setAdminRoleId(event.target.value)} required>
                <option value="">Select a role</option>
                {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
              </select>
            </label>
            {notice && <p className="rba-notice" role={noticeRole}>{notice}</p>}
            <button type="submit" className="rba-btn rba-btn-primary" disabled={saving || !roles.length}>
              {saving ? "Inviting..." : "Add administrator"}
            </button>
          </form>
        </Modal>
      )}
    </main>
  );
}
