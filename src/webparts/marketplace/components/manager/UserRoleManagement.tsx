import * as React from "react";
import { RoleService } from "../../services/RoleService";

type RoleType = "Customer" | "Staff" | "Manager" | "Unknown";

const TENANT_DOMAINS = ["marketplacedevcs.onmicrosoft.com"];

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
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.5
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
  inputError: {
    border: "1px solid #dc2626",
    background: "#fef2f2"
  },
  errorText: {
    color: "#dc2626",
    fontSize: 13,
    marginTop: 2
  },
  summaryCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    background: "#fafafa"
  },
  statusRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  statusLabel: {
    margin: 0,
    fontSize: 13,
    color: "#6b7280",
    fontWeight: 600
  },
  badgeUnknown: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    background: "#f3f4f6",
    color: "#6b7280",
    border: "1px solid #e5e7eb"
  },
  badgeCustomer: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    background: "#eff6ff",
    color: "#1d4ed8",
    border: "1px solid #bfdbfe"
  },
  badgeStaff: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    background: "#ecfeff",
    color: "#0f766e",
    border: "1px solid #a5f3fc"
  },
  badgeManager: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    background: "#f5f3ff",
    color: "#7c3aed",
    border: "1px solid #ddd6fe"
  },
  buttonRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    alignItems: "center"
  },
  button: {
    border: "1px solid #d1d5db",
    background: "#111827",
    color: "#ffffff",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer"
  },
  buttonDisabled: {
    border: "1px solid #e5e7eb",
    background: "#f3f4f6",
    color: "#9ca3af",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "not-allowed"
  },
  message: {
    marginTop: 2,
    padding: "10px 12px",
    borderRadius: 10,
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    color: "#374151",
    fontSize: 14,
    lineHeight: 1.5
  },
  warningMessage: {
    marginTop: 2,
    padding: "12px 14px",
    borderRadius: 10,
    background: "#fff7ed",
    border: "1px solid #fdba74",
    color: "#9a3412",
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 1.5
  },
  helper: {
    marginTop: 2,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.5
  }
};

const UserRoleManagement: React.FC = () => {
  const [email, setEmail] = React.useState("");
  const [currentRole, setCurrentRole] = React.useState<RoleType>("Unknown");
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [emailError, setEmailError] = React.useState("");
  const [isCheckingRole, setIsCheckingRole] = React.useState(false);
  const [userExists, setUserExists] = React.useState(false);
  const [managerCount, setManagerCount] = React.useState(0);
  const [isCheckingManagers, setIsCheckingManagers] = React.useState(false);

  const normalize = (value: string): string =>
    (value || "").trim().toLowerCase();

  const validateEmail = React.useCallback((value: string): boolean => {
    const trimmed = normalize(value);

    if (!trimmed) {
      setEmailError("Email is required.");
      return false;
    }

    const basicEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!basicEmailValid) {
      setEmailError("Enter a valid email address.");
      return false;
    }

    const domain = trimmed.split("@")[1] || "";
    const isTenantUser = TENANT_DOMAINS.includes(domain);

    if (!isTenantUser) {
      setEmailError("User must belong to your tenant.");
      return false;
    }

    setEmailError("");
    return true;
  }, []);

  const loadManagerCount = React.useCallback(async (): Promise<void> => {
    try {
      setIsCheckingManagers(true);
      const count = await RoleService.getManagerCount();
      setManagerCount(count || 0);
    } catch (err) {
      console.error(err);
      setManagerCount(0);
    } finally {
      setIsCheckingManagers(false);
    }
  }, []);

  const loadUserRole = React.useCallback(
    async (rawEmail: string): Promise<void> => {
      const normalizedEmail = normalize(rawEmail);

      if (!validateEmail(normalizedEmail)) {
        setCurrentRole("Unknown");
        setUserExists(false);
        setMessage("");
        return;
      }

      try {
        setIsCheckingRole(true);
        setMessage("");

        const role = await RoleService.getUserRole(normalizedEmail);
        const resolvedRole: RoleType =
          role === "Customer" || role === "Staff" || role === "Manager"
            ? role
            : "Unknown";

        setCurrentRole(resolvedRole);
        setUserExists(true);

        if (resolvedRole === "Unknown") {
          setMessage(
            `User found in tenant, but no Marketplace role is assigned yet for ${normalizedEmail}.`
          );
        }
      } catch (err) {
        console.error(err);
        setCurrentRole("Unknown");
        setUserExists(false);
        setMessage("User was not found or role lookup failed.");
      } finally {
        setIsCheckingRole(false);
      }
    },
    [validateEmail]
  );

  React.useEffect(() => {
    void loadManagerCount();
  }, [loadManagerCount]);

  React.useEffect(() => {
    const normalizedEmail = normalize(email);

    if (!normalizedEmail) {
      setCurrentRole("Unknown");
      setUserExists(false);
      setMessage("");
      setEmailError("");
      return;
    }

    validateEmail(normalizedEmail);

    const timer = window.setTimeout(() => {
      void loadUserRole(normalizedEmail);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [email, loadUserRole, validateEmail]);

  const isLastManager =
    currentRole === "Manager" && userExists && managerCount <= 1;

  const updateRole = async (
    role: Exclude<RoleType, "Unknown">
  ): Promise<void> => {
    const normalizedEmail = normalize(email);

    if (!validateEmail(normalizedEmail)) {
      setCurrentRole("Unknown");
      setUserExists(false);
      return;
    }

    if (!userExists) {
      setMessage("Only existing tenant users can be assigned a Marketplace role.");
      return;
    }

    if (isLastManager && role !== "Manager") {
      setMessage(
        "This user is the last Manager. Add another user to the Manager role before removing this user from Manager."
      );
      return;
    }

    try {
      setBusy(true);
      setMessage("");

      await RoleService.setUserRole(normalizedEmail, role);

      const refreshedRole = await RoleService.getUserRole(normalizedEmail);
      const resolvedRole: RoleType =
        refreshedRole === "Customer" ||
        refreshedRole === "Staff" ||
        refreshedRole === "Manager"
          ? refreshedRole
          : role;

      setCurrentRole(resolvedRole);
      setMessage(`Updated ${normalizedEmail} to ${resolvedRole}.`);

      await loadManagerCount();
    } catch (err) {
      console.error(err);
      setMessage(`Failed to update role for ${normalizedEmail}.`);
    } finally {
      setBusy(false);
    }
  };

  const getRoleBadgeStyle = (): React.CSSProperties => {
    switch (currentRole) {
      case "Customer":
        return styles.badgeCustomer;
      case "Staff":
        return styles.badgeStaff;
      case "Manager":
        return styles.badgeManager;
      default:
        return styles.badgeUnknown;
    }
  };

  const getInputStyle = (): React.CSSProperties => ({
    ...styles.input,
    ...(emailError ? styles.inputError : {})
  });

  const renderRoleButton = (
    role: Exclude<RoleType, "Unknown">
  ): React.ReactElement => {
    const disabled =
      busy ||
      isCheckingRole ||
      isCheckingManagers ||
      !!emailError ||
      !email.trim() ||
      !userExists ||
      isLastManager ||
      currentRole === role;

    return (
      <button
        type="button"
        disabled={disabled}
        style={disabled ? styles.buttonDisabled : styles.button}
        onClick={() => void updateRole(role)}
      >
        {currentRole === role ? `${role} (Current)` : `Make ${role}`}
      </button>
    );
  };

  return (
    <div style={styles.wrapper}>
      <h3 style={styles.header}>User Role Management</h3>
      <p style={styles.subtext}>
        Enter a tenant user email to detect the current Marketplace role, then
        update it only when needed.
      </p>

      <div style={styles.controlGroup}>
        <label htmlFor="user-role-email" style={styles.label}>
          User Email
        </label>
        <input
          id="user-role-email"
          style={getInputStyle()}
          placeholder="user@marketplacedevcs.onmicrosoft.com"
          value={email}
          onChange={(e) => {
            const value = e.target.value;
            setEmail(value);
            validateEmail(value);
          }}
        />
        {emailError && <div style={styles.errorText}>{emailError}</div>}
      </div>

      <div style={styles.summaryCard}>
        <div style={styles.statusRow}>
          <p style={styles.statusLabel}>Current Role</p>
          <span style={getRoleBadgeStyle()}>
            {isCheckingRole ? "Checking..." : currentRole}
          </span>
        </div>
      </div>

      <div style={styles.buttonRow}>
        {renderRoleButton("Customer")}
        {renderRoleButton("Staff")}
        {renderRoleButton("Manager")}
      </div>

      {isLastManager && (
        <div style={styles.warningMessage}>
          This is the last Manager in the system. All role change buttons are
          disabled. Add another user to the Manager role before changing this
          user to another role.
        </div>
      )}

      {!emailError && email && !userExists && !isCheckingRole && (
        <div style={styles.helper}>
          Role changes are enabled only for existing tenant users.
        </div>
      )}

      {message && <div style={styles.message}>{message}</div>}
    </div>
  );
};

export default UserRoleManagement;