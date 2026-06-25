import * as React from "react";
import { IHealthCheckResults } from "../../services/HealthCheckService";

interface SystemStatusProps {
  health: IHealthCheckResults | null;
  onRefresh: () => Promise<void>;
  isRunning: boolean;
  progress: number;
  completed: number;
  total: number;
  currentStep: string;
  logs: string[];
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 18
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
    color: "#111827"
  },
  refreshBtn: {
    border: "1px solid #0078d4",
    background: "#0078d4",
    color: "#fff",
    borderRadius: 999,
    padding: "10px 16px",
    fontWeight: 700,
    cursor: "pointer"
  },
  refreshBtnDisabled: {
    border: "1px solid #93c5fd",
    background: "#93c5fd",
    color: "#fff",
    borderRadius: 999,
    padding: "10px 16px",
    fontWeight: 700,
    cursor: "not-allowed"
  },
  summaryCard: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 16
  },
  overallHealthy: {
    color: "#15803d",
    fontWeight: 700,
    fontSize: 16,
    margin: 0
  },
  overallIssues: {
    color: "#b91c1c",
    fontWeight: 700,
    fontSize: 16,
    margin: 0
  },
  progressSection: {
    display: "flex",
    flexDirection: "column",
    gap: 8
  },
  progressRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    fontSize: 13,
    fontWeight: 600,
    color: "#374151"
  },
  progressTrack: {
    width: "100%",
    height: 12,
    background: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
    border: "1px solid #d1d5db"
  },
  progressFillRunning: {
    height: "100%",
    background: "#0078d4",
    transition: "width 0.25s ease"
  },
  progressFillDone: {
    height: "100%",
    background: "#16a34a",
    transition: "width 0.25s ease"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 12
  },
  statusCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 14,
    background: "#fff"
  },
  statusLabel: {
    margin: 0,
    fontSize: 13,
    color: "#6b7280",
    fontWeight: 600
  },
  statusValue: {
    margin: "8px 0 0 0",
    fontSize: 16,
    fontWeight: 700,
    color: "#111827"
  },
  issuesCard: {
    border: "1px solid #fecaca",
    background: "#fef2f2",
    borderRadius: 12,
    padding: 16
  },
  issuesTitle: {
    margin: "0 0 8px 0",
    color: "#991b1b",
    fontSize: 16,
    fontWeight: 700
  },
  logsCard: {
    border: "1px solid #1e293b",
    background: "#0f172a",
    color: "#e2e8f0",
    borderRadius: 12,
    padding: 14
  },
  logsTitle: {
    margin: "0 0 10px 0",
    fontSize: 15,
    fontWeight: 700,
    color: "#f8fafc"
  },
  logsBox: {
    maxHeight: 240,
    overflowY: "auto",
    fontFamily: "Consolas, monospace",
    fontSize: 12,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap"
  },
  placeholder: {
    color: "#6b7280",
    fontWeight: 600
  }
};

const renderStatus = (value: boolean): string => (value ? "✅ Healthy" : "❌ Issue");

const SystemStatus: React.FC<SystemStatusProps> = ({
  health,
  onRefresh,
  isRunning,
  progress,
  completed,
  total,
  currentStep,
  logs
}) => {
  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h3 style={styles.title}>System Status</h3>

        <button
          type="button"
          onClick={() => void onRefresh()}
          disabled={isRunning}
          style={isRunning ? styles.refreshBtnDisabled : styles.refreshBtn}
        >
          {isRunning ? "Running Health Check..." : "Refresh Health Check"}
        </button>
      </div>

      <div style={styles.summaryCard}>
        {health ? (
          <p
            style={
              health.overallHealthy
                ? styles.overallHealthy
                : styles.overallIssues
            }
          >
            {health.overallHealthy
              ? "Overall Health: Healthy"
              : "Overall Health: Issues Found"}
          </p>
        ) : (
          <p style={styles.placeholder}>Health data not loaded yet.</p>
        )}
      </div>

      <div style={styles.progressSection}>
        <div style={styles.progressRow}>
          <span>{currentStep || "Waiting to start..."}</span>
          <span>
            {completed}/{total} ({progress}%)
          </span>
        </div>

        <div style={styles.progressTrack}>
          <div
            style={{
              ...(isRunning
                ? styles.progressFillRunning
                : styles.progressFillDone),
              width: `${progress}%`
            }}
          />
        </div>
      </div>

      {health ? (
        <div style={styles.grid}>
          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Role Directory List</p>
            <p style={styles.statusValue}>
              {renderStatus(health.roleDirectoryList)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Listings List</p>
            <p style={styles.statusValue}>{renderStatus(health.listings)}</p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Reservations List</p>
            <p style={styles.statusValue}>
              {renderStatus(health.reservations)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Transactions List</p>
            <p style={styles.statusValue}>
              {renderStatus(health.transactions)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>System Logs List</p>
            <p style={styles.statusValue}>{renderStatus(health.systemLogs)}</p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Customers Group</p>
            <p style={styles.statusValue}>
              {renderStatus(health.groups.customers)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Staff Group</p>
            <p style={styles.statusValue}>
              {renderStatus(health.groups.staff)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Managers Group</p>
            <p style={styles.statusValue}>
              {renderStatus(health.groups.managers)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Staff Group Has Users</p>
            <p style={styles.statusValue}>
              {renderStatus(health.groupUsers.staffHasAtLeastOneUser)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Managers Group Has Users</p>
            <p style={styles.statusValue}>
              {renderStatus(health.groupUsers.managerHasAtLeastOneUser)}
            </p>
          </div>

          <div style={styles.statusCard}>
            <p style={styles.statusLabel}>Logging Write Test</p>
            <p style={styles.statusValue}>
              {renderStatus(health.loggingWrite)}
            </p>
          </div>
        </div>
      ) : (
        <p style={styles.placeholder}>Loading system health...</p>
      )}

      {health && health.issues.length > 0 && (
        <div style={styles.issuesCard}>
          <h4 style={styles.issuesTitle}>Issues Found</h4>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {health.issues.map((issue, index) => (
              <li key={index} style={{ marginBottom: 6, color: "#7f1d1d" }}>
                {issue}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={styles.logsCard}>
        <h4 style={styles.logsTitle}>Health Check Log</h4>

        <div style={styles.logsBox}>
          {logs.length > 0 ? (
            logs.map((log, index) => <div key={index}>{log}</div>)
          ) : (
            <div>No health check log entries yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SystemStatus;