import * as React from "react";

export interface IUser {
  Id: number;
  Title: string;
  Role: string;
}

interface IUserManagementProps {
  users: IUser[];
  loadingUsers: boolean;
  newEmail: string;
  newRole: string;
  editedRoles: Record<string, string>;
  setNewEmail: React.Dispatch<React.SetStateAction<string>>;
  setNewRole: React.Dispatch<React.SetStateAction<string>>;
  setEditedRoles: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onAddUser: () => Promise<void>;
  onUpdateUserRole: (email: string) => Promise<void>;
  onDeleteUser: (email: string) => Promise<void>;
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    border: "1px solid #e5e7eb",
    padding: 16,
    borderRadius: 16,
    background: "#ffffff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
    display: "flex",
    flexDirection: "column",
    gap: 16
  },
  header: {
    marginTop: 0,
    marginBottom: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#111827"
  },
  subtext: {
    margin: 0,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.5
  },
  controls: {
    display: "grid",
    gridTemplateColumns: "minmax(220px, 1.5fr) minmax(160px, 1fr) auto",
    gap: 10,
    alignItems: "end"
  },
  controlGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 6
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "#374151"
  },
  input: {
    border: "1px solid #d1d5db",
    borderRadius: 10,
    padding: "10px 12px",
    fontSize: 14,
    outline: "none",
    background: "#fff",
    color: "#111827",
    width: "100%",
    boxSizing: "border-box"
  },
  actions: {
    display: "flex",
    gap: 8,
    alignItems: "end",
    flexWrap: "wrap"
  },
  button: {
    border: "1px solid #d1d5db",
    background: "#111827",
    color: "#ffffff",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  dangerButton: {
    border: "1px solid #fecaca",
    background: "#fff",
    color: "#b91c1c",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  helperRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  helperText: {
    fontSize: 13,
    color: "#6b7280",
    fontWeight: 600
  },
  empty: {
    margin: 0,
    color: "#6b7280"
  },
  userCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    background: "#fafafa"
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 10
  },
  title: {
    fontWeight: 700,
    color: "#111827",
    fontSize: 15,
    lineHeight: 1.4
  },
  roleBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#374151"
  },
  customerBadge: {
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    color: "#1d4ed8"
  },
  staffBadge: {
    background: "#ecfeff",
    border: "1px solid #a5f3fc",
    color: "#0f766e"
  },
  managerBadge: {
    background: "#f5f3ff",
    border: "1px solid #ddd6fe",
    color: "#7c3aed"
  },
  rowControls: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    alignItems: "center"
  },
  select: {
    minWidth: 150,
    border: "1px solid #d1d5db",
    borderRadius: 10,
    padding: "10px 12px",
    fontSize: 14,
    outline: "none",
    background: "#fff",
    color: "#111827",
    boxSizing: "border-box"
  }
};

const getRoleBadgeStyle = (role: string): React.CSSProperties => {
  const normalized = String(role || "").trim();

  if (normalized === "Customer") {
    return {
      ...styles.roleBadge,
      ...styles.customerBadge
    };
  }

  if (normalized === "Staff") {
    return {
      ...styles.roleBadge,
      ...styles.staffBadge
    };
  }

  if (normalized === "Manager") {
    return {
      ...styles.roleBadge,
      ...styles.managerBadge
    };
  }

  return styles.roleBadge;
};

const UserManagement: React.FC<IUserManagementProps> = ({
  users,
  loadingUsers,
  newEmail,
  newRole,
  editedRoles,
  setNewEmail,
  setNewRole,
  setEditedRoles,
  onAddUser,
  onUpdateUserRole,
  onDeleteUser
}) => {
  return (
    <div style={styles.wrapper}>
      <h3 style={styles.header}>User Management</h3>
      <p style={styles.subtext}>
        Add users, change Marketplace roles, and remove users using the same
        clean management flow.
      </p>

      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <label htmlFor="user-management-email" style={styles.label}>
            User Email
          </label>
          <input
            id="user-management-email"
            style={styles.input}
            placeholder="user@marketplacedevcs.onmicrosoft.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
        </div>

        <div style={styles.controlGroup}>
          <label htmlFor="user-management-role" style={styles.label}>
            Role
          </label>
          <select
            id="user-management-role"
            style={styles.input}
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
          >
            <option>Customer</option>
            <option>Staff</option>
            <option>Manager</option>
          </select>
        </div>

        <div style={styles.actions}>
          <button type="button" style={styles.button} onClick={() => void onAddUser()}>
            Add User
          </button>
        </div>
      </div>

      <div style={styles.helperRow}>
        <span style={styles.helperText}>
          {loadingUsers
            ? "Loading users..."
            : `${users.length} user${users.length === 1 ? "" : "s"} found`}
        </span>
      </div>

      {loadingUsers ? (
        <p style={styles.empty}>Loading...</p>
      ) : users.length === 0 ? (
        <p style={styles.empty}>No users found.</p>
      ) : (
        users.map((u) => (
          <div key={u.Id} style={styles.userCard}>
            <div style={styles.topRow}>
              <div style={styles.title}>{u.Title}</div>
              <span style={getRoleBadgeStyle(u.Role)}>{u.Role}</span>
            </div>

            <div style={styles.rowControls}>
              <select
                style={styles.select}
                value={editedRoles[u.Title] || u.Role}
                onChange={(e) =>
                  setEditedRoles((prev) => ({
                    ...prev,
                    [u.Title]: e.target.value
                  }))
                }
              >
                <option>Customer</option>
                <option>Staff</option>
                <option>Manager</option>
              </select>

              <button
                type="button"
                style={styles.button}
                onClick={() => void onUpdateUserRole(u.Title)}
              >
                Update
              </button>

              <button
                type="button"
                style={styles.dangerButton}
                onClick={() => void onDeleteUser(u.Title)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default UserManagement;