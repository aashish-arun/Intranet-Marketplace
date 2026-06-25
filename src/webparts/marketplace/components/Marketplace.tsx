import * as React from "react";
import { IMarketplaceProps } from "./IMarketplaceProps";

import ListingsPage from "./customer/ListingsPage";
import Profile from "./user/Profile";

import ReservationManagement from "./staff/ReservationManagement";
import FacebookMarketplaceTransactions from "./staff/FacebookMarketplaceTransactions";
import BatchListings from "./staff/BatchListings";

import UserRoleManagement from "./manager/UserRoleManagement";
import AnalyticsPanel from "./manager/AnalyticsPanel";
import SystemStatus from "./manager/SystemStatus";
import ActivityLog from "./manager/ActivityLogs";
import PowerShellSetup from "./manager/PowerShellSetup";

import { RoleService } from "../services/RoleService";
import {
  HealthCheckService,
  IHealthCheckResults,
  IHealthCheckProgress
} from "../services/HealthCheckService";
import { TransactionService } from "../services/TransactionService";
import { ReservationService } from "../services/ReservationService";
import { UserDirectoryService } from "../services/UserDirectoryService";
import { getSP } from "../services/pnpjsConfig";

type StaffDashboardView = "reservations" | "facebook" | "listings";
type ManagerDashboardView =
  | "roles"
  | "analytics"
  | "status"
  | "activity"
  | "powershell";

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc"
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: "12px 24px",
    borderBottom: "1px solid #e5e7eb",
    background: "#fff",
    position: "sticky",
    top: 0,
    zIndex: 20
  },
  navLeft: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    alignItems: "center"
  },
  navBtn: {
    background: "#fff",
    border: "1px solid transparent",
    cursor: "pointer",
    fontWeight: 600,
    color: "#374151",
    padding: "10px 14px",
    borderRadius: 999
  },
  activeNavBtn: {
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    cursor: "pointer",
    fontWeight: 700,
    color: "#1d4ed8",
    padding: "10px 14px",
    borderRadius: 999
  },
  dropdownWrap: {
    position: "relative"
  },
  dropdownMenu: {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: 0,
    minWidth: 240,
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.10)",
    padding: 8,
    zIndex: 50
  },
  dropdownItem: {
    width: "100%",
    textAlign: "left",
    background: "#fff",
    border: "1px solid transparent",
    color: "#374151",
    fontWeight: 600,
    padding: "10px 12px",
    borderRadius: 12,
    cursor: "pointer"
  },
  activeDropdownItem: {
    width: "100%",
    textAlign: "left",
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    color: "#1d4ed8",
    fontWeight: 700,
    padding: "10px 12px",
    borderRadius: 12,
    cursor: "pointer"
  },
  profileBtn: {
    background: "#fff",
    border: "1px solid transparent",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 12,
    textAlign: "left",
    borderRadius: 14,
    padding: "6px 10px"
  },
  profileMeta: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center"
  },
  profileName: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#111827",
    lineHeight: 1.2
  },
  content: {
    padding: 20
  }
};

const Marketplace: React.FC<IMarketplaceProps> = (props) => {
  const [role, setRole] = React.useState<string>("Customer");

  const [activeEmail, setActiveEmail] = React.useState<string>("");
  const [activePage, setActivePage] = React.useState<string>("products");

  const [reservations, setReservations] = React.useState<any[]>([]);
  const [transactions, setTransactions] = React.useState<any[]>([]);

  const [dashboardOpen, setDashboardOpen] = React.useState<boolean>(false);
  const [staffDashboardView, setStaffDashboardView] =
    React.useState<StaffDashboardView>("reservations");
  const [managerDashboardView, setManagerDashboardView] =
    React.useState<ManagerDashboardView>("roles");

  const [health, setHealth] = React.useState<IHealthCheckResults | null>(null);
  const [isHealthRunning, setIsHealthRunning] = React.useState<boolean>(false);
  const [healthProgress, setHealthProgress] = React.useState<number>(0);
  const [healthCompleted, setHealthCompleted] = React.useState<number>(0);
  const [healthTotal, setHealthTotal] = React.useState<number>(0);
  const [healthCurrentStep, setHealthCurrentStep] = React.useState<string>("");
  const [healthLogs, setHealthLogs] = React.useState<string[]>([]);

  const dashboardRef = React.useRef<HTMLDivElement | null>(null);

  const normalize = (value: string): string =>
    (value || "").trim().toLowerCase();

  const extractEmailFromLoginName = (loginName: string): string => {
    const value = normalize(loginName);

    if (!value) return "";

    if (value.includes("|")) {
      const parts = value.split("|");
      const last = parts[parts.length - 1];
      if (last.includes("@")) return last;
    }

    if (value.includes("@")) {
      const match = value.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
      if (match) return match[0].toLowerCase();
    }

    return "";
  };

  const getRealUserEmail = async (): Promise<string> => {
    try {
      const propEmail = normalize(props.userEmail);
      if (propEmail) return propEmail;

      const contextEmail = normalize(
        props.context?.pageContext?.user?.email || ""
      );
      if (contextEmail) return contextEmail;

      const contextLoginName =
        props.context?.pageContext?.user?.loginName || "";
      const contextLoginEmail =
        extractEmailFromLoginName(contextLoginName);
      if (contextLoginEmail) return contextLoginEmail;

      const sp = getSP();
      const currentUser = await sp.web.currentUser();

      const currentUserEmail = normalize(currentUser?.Email || "");
      if (currentUserEmail) return currentUserEmail;

      const currentUserLoginName = currentUser?.LoginName || "";
      const currentUserLoginEmail =
        extractEmailFromLoginName(currentUserLoginName);
      if (currentUserLoginEmail) return currentUserLoginEmail;

      return "";
    } catch {
      return "";
    }
  };

  const fetchUserRole = async (): Promise<string> => {
    try {
      const userRole = await RoleService.getCurrentUserRole();
      return userRole || "Customer";
    } catch {
      return "Customer";
    }
  };

  const loadReservations = async (email: string): Promise<void> => {
    try {
      const data = await ReservationService.getMyReservations(email);
      console.log("[Marketplace.loadReservations]", data);
      setReservations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("[Marketplace.loadReservations] failed", err);
      setReservations([]);
    }
  };

  const loadTransactions = async (email: string): Promise<void> => {
    try {
      const data = await TransactionService.getMyTransactions(email);
      console.log("[Marketplace.loadTransactions]", data);
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("[Marketplace.loadTransactions] failed", err);
      setTransactions([]);
    }
  };

  const refreshProfileData = React.useCallback(
    async (email: string): Promise<void> => {
      if (!email) {
        setReservations([]);
        setTransactions([]);
        return;
      }

      await Promise.all([
        loadReservations(email),
        loadTransactions(email)
      ]);
    },
    []
  );

  const runHealthChecks = React.useCallback(async (): Promise<void> => {
    setIsHealthRunning(true);
    setHealthProgress(0);
    setHealthCompleted(0);
    setHealthTotal(0);
    setHealthCurrentStep("Starting health check...");
    setHealthLogs(["Starting health check..."]);

    try {
      const results = await HealthCheckService.runAllChecks(
        (progress: IHealthCheckProgress) => {
          setHealthProgress(progress.percent);
          setHealthCompleted(progress.completed);
          setHealthTotal(progress.total);
          setHealthCurrentStep(progress.label);

          setHealthLogs((prev) => {
            const logLine =
              progress.status === "running"
                ? `⏳ ${progress.label}`
                : progress.status === "success"
                ? `✅ ${progress.label}`
                : `❌ ${progress.label}`;

            if (prev[prev.length - 1] === logLine) {
              return prev;
            }

            return [...prev, logLine];
          });
        }
      );

      setHealth(results);
      setHealthProgress(100);
      setHealthCurrentStep("Health check completed");
      setHealthLogs((prev) => [...prev, "🎉 Health check completed"]);
    } catch (e) {
      console.error("[Marketplace.runHealthChecks] failed", e);
      setHealthCurrentStep("Health check failed");
      setHealthLogs((prev) => [...prev, "❌ Health check failed"]);
    } finally {
      setIsHealthRunning(false);
    }
  }, []);

  React.useEffect(() => {
    const initialize = async (): Promise<void> => {
      const realEmail = await getRealUserEmail();
      setActiveEmail(realEmail);

      const userRole = await fetchUserRole();
      setRole(userRole);

      if (realEmail) {
        await UserDirectoryService.trackVisitor(
          realEmail,
          props.userDisplayName
        );
      }

      if (userRole === "Manager") {
        await runHealthChecks();
      } else {
        setHealth(null);
        setHealthProgress(0);
        setHealthCompleted(0);
        setHealthTotal(0);
        setHealthCurrentStep("");
        setHealthLogs([]);
      }

      await refreshProfileData(realEmail);
    };

    void initialize();
  }, [
    props.userEmail,
    props.context,
    props.userDisplayName,
    refreshProfileData,
    runHealthChecks
  ]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        dashboardRef.current &&
        !dashboardRef.current.contains(event.target as Node)
      ) {
        setDashboardOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const profileImageUrl = activeEmail
    ? `${window.location.origin}/_layouts/15/userphoto.aspx?size=L&accountname=${encodeURIComponent(
        activeEmail
      )}`
    : "https://via.placeholder.com/42";

  const normalizedRole = normalize(role);

  const getRoleColor = (): string => {
    if (normalizedRole === "manager") return "#7c3aed";
    if (normalizedRole === "staff") return "#2563eb";
    return "#6b7280";
  };

  const navButtonStyle = (page: string): React.CSSProperties =>
    activePage === page ? styles.activeNavBtn : styles.navBtn;

  const getDashboardLabel = (): string => {
    if (normalizedRole === "staff") {
      if (staffDashboardView === "facebook") {
        return "Dashboard · Facebook Transactions";
      }
      if (staffDashboardView === "listings") {
        return "Dashboard · Batch Listings";
      }
      return "Dashboard · Reservations";
    }

    if (normalizedRole === "manager") {
      if (managerDashboardView === "analytics") {
        return "Dashboard · Analytics";
      }
      if (managerDashboardView === "status") {
        return "Dashboard · System Status";
      }
      if (managerDashboardView === "activity") {
        return "Dashboard · Activity Log";
      }
      if (managerDashboardView === "powershell") {
        return "Dashboard · PowerShell Setup";
      }
      return "Dashboard · User Roles";
    }

    return "Dashboard";
  };

  const openStaffDashboard = (view: StaffDashboardView): void => {
    setStaffDashboardView(view);
    setActivePage("dashboard");
    setDashboardOpen(false);
  };

  const openManagerDashboard = (view: ManagerDashboardView): void => {
    setManagerDashboardView(view);
    setActivePage("dashboard");
    setDashboardOpen(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.topBar}>
        <div style={styles.navLeft}>
          <button
            onClick={() => {
              setActivePage("about");
              setDashboardOpen(false);
            }}
            style={navButtonStyle("about")}
          >
            About
          </button>

          <button
            onClick={() => {
              setActivePage("products");
              setDashboardOpen(false);
            }}
            style={navButtonStyle("products")}
          >
            Products
          </button>

          {(normalizedRole === "staff" || normalizedRole === "manager") && (
            <div ref={dashboardRef} style={styles.dropdownWrap}>
              <button
                type="button"
                onClick={() => setDashboardOpen((prev) => !prev)}
                style={
                  activePage === "dashboard"
                    ? styles.activeNavBtn
                    : styles.navBtn
                }
              >
                {getDashboardLabel()}
              </button>

              {dashboardOpen && normalizedRole === "staff" && (
                <div style={styles.dropdownMenu}>
                  <button
                    type="button"
                    style={
                      staffDashboardView === "reservations"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openStaffDashboard("reservations")}
                  >
                    Reservations
                  </button>

                  <button
                    type="button"
                    style={
                      staffDashboardView === "facebook"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openStaffDashboard("facebook")}
                  >
                    Facebook Transactions
                  </button>

                  <button
                    type="button"
                    style={
                      staffDashboardView === "listings"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openStaffDashboard("listings")}
                  >
                    Batch Listings
                  </button>
                </div>
              )}

              {dashboardOpen && normalizedRole === "manager" && (
                <div style={styles.dropdownMenu}>
                  <button
                    type="button"
                    style={
                      managerDashboardView === "roles"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openManagerDashboard("roles")}
                  >
                    User Roles
                  </button>

                  <button
                    type="button"
                    style={
                      managerDashboardView === "analytics"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openManagerDashboard("analytics")}
                  >
                    Analytics
                  </button>

                  <button
                    type="button"
                    style={
                      managerDashboardView === "status"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openManagerDashboard("status")}
                  >
                    System Status
                  </button>

                  <button
                    type="button"
                    style={
                      managerDashboardView === "activity"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openManagerDashboard("activity")}
                  >
                    Activity Log
                  </button>

                  <button
                    type="button"
                    style={
                      managerDashboardView === "powershell"
                        ? styles.activeDropdownItem
                        : styles.dropdownItem
                    }
                    onClick={() => openManagerDashboard("powershell")}
                  >
                    PowerShell Setup
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            setActivePage("profile");
            setDashboardOpen(false);
            void refreshProfileData(activeEmail);
          }}
          style={styles.profileBtn}
        >
          <img
            src={profileImageUrl}
            alt={props.userDisplayName}
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              objectFit: "cover"
            }}
          />

          <div style={styles.profileMeta}>
            <span style={styles.profileName}>
              {props.userDisplayName}
            </span>

            <span
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: getRoleColor(),
                marginTop: "2px",
                lineHeight: 1.2
              }}
            >
              {role}
            </span>
          </div>
        </button>
      </div>

      <div style={styles.content}>
        {activePage === "about" && <div>About Page</div>}

        {activePage === "products" && (
          <ListingsPage role={role} userEmail={activeEmail} />
        )}

        {activePage === "dashboard" && normalizedRole === "staff" && (
          <>
            {staffDashboardView === "reservations" && <ReservationManagement />}
            {staffDashboardView === "facebook" && (
              <FacebookMarketplaceTransactions />
            )}
            {staffDashboardView === "listings" && <BatchListings />}
          </>
        )}

        {activePage === "dashboard" && normalizedRole === "manager" && (
          <>
            {managerDashboardView === "roles" && <UserRoleManagement />}
            {managerDashboardView === "analytics" && <AnalyticsPanel />}
            {managerDashboardView === "status" && (
              <SystemStatus
                health={health}
                onRefresh={runHealthChecks}
                isRunning={isHealthRunning}
                progress={healthProgress}
                completed={healthCompleted}
                total={healthTotal}
                currentStep={healthCurrentStep}
                logs={healthLogs}
              />
            )}
            {managerDashboardView === "activity" && <ActivityLog />}
            {managerDashboardView === "powershell" && <PowerShellSetup />}
          </>
        )}

        {activePage === "profile" && (
          <Profile
            profileImageUrl={profileImageUrl}
            userDisplayName={props.userDisplayName}
            role={role}
            activeEmail={activeEmail}
            reservations={reservations}
            transactions={transactions}
          />
        )}
      </div>
    </div>
  );
};

export default Marketplace;