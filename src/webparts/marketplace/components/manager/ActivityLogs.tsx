import * as React from "react";
import { getSP } from "../../services/pnpjsConfig";

interface LogItem {
  Id: number;
  Title: string;
  EventType: string;
  EntityType?: string;
  EntityId?: number;
  Details?: string;
  Severity?: string;
  Created: string;
  Author?: {
    Title?: string;
    EMail?: string;
  };
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    border: "1px solid #e5e7eb",
    padding: 16,
    borderRadius: 16,
    background: "#ffffff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.04)"
  },
  header: {
    marginTop: 0,
    marginBottom: 14,
    fontSize: 18,
    fontWeight: 700,
    color: "#111827"
  },
  controls: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10,
    marginBottom: 16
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
    color: "#111827"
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
    cursor: "pointer"
  },
  clearButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#374151",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer"
  },
  helperRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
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
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 10
  },
  logCard: {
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
    marginBottom: 8
  },
  title: {
    fontWeight: 700,
    color: "#111827",
    fontSize: 14,
    lineHeight: 1.4
  },
  meta: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.5
  },
  detailBox: {
    marginTop: 10,
    fontSize: 13,
    color: "#374151",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    padding: 10,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word"
  },
  badgeRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 8
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#374151"
  }
};

const getSeverityBadgeStyle = (
  severity: string | undefined
): React.CSSProperties => {
  const value = String(severity || "").toLowerCase();

  if (value === "error") {
    return {
      ...styles.badge,
      background: "#fef2f2",
      border: "1px solid #fecaca",
      color: "#b91c1c"
    };
  }

  if (value === "warning") {
    return {
      ...styles.badge,
      background: "#fff7ed",
      border: "1px solid #fed7aa",
      color: "#c2410c"
    };
  }

  if (value === "info") {
    return {
      ...styles.badge,
      background: "#eff6ff",
      border: "1px solid #bfdbfe",
      color: "#1d4ed8"
    };
  }

  return styles.badge;
};

const ActivityLog: React.FC = () => {
  const [logs, setLogs] = React.useState<LogItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  const [days, setDays] = React.useState<number>(3);
  const [searchText, setSearchText] = React.useState<string>("");
  const [severityFilter, setSeverityFilter] = React.useState<string>("All");
  const [eventTypeFilter, setEventTypeFilter] = React.useState<string>("All");
  const [entityTypeFilter, setEntityTypeFilter] = React.useState<string>("All");

  const loadLogs = async (): Promise<void> => {
    setLoading(true);

    try {
      const sp = getSP();

      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - days);

      const items: LogItem[] = await sp.web.lists
        .getByTitle("MarketplaceSystemLogs")
        .items.select(
          "Id",
          "Title",
          "EventType",
          "EntityType",
          "EntityId",
          "Details",
          "Severity",
          "Created",
          "Author/Title",
          "Author/EMail"
        )
        .expand("Author")
        .filter(`Created ge datetime'${targetDate.toISOString()}'`)
        .orderBy("Created", false)
        .top(200)();

      setLogs(Array.isArray(items) ? items : []);
    } catch (e) {
      console.error("Error fetching logs:", e);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    void loadLogs();
  }, [days]);

  const formatShortDetails = (details?: string): string => {
    if (!details) return "";

    try {
      const parsed = JSON.parse(details);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return details;
    }
  };

  const normalizedSearch = searchText.trim().toLowerCase();

  const eventTypeOptions = React.useMemo(() => {
    return Array.from(
      new Set(
        logs
          .map((log) => String(log.EventType || "").trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [logs]);

  const entityTypeOptions = React.useMemo(() => {
    return Array.from(
      new Set(
        logs
          .map((log) => String(log.EntityType || "").trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [logs]);

  const filteredLogs = React.useMemo(() => {
    return logs.filter((log) => {
      const title = String(log.Title || "");
      const eventType = String(log.EventType || "");
      const entityType = String(log.EntityType || "");
      const severity = String(log.Severity || "");
      const details = formatShortDetails(log.Details);
      const author = String(log.Author?.Title || log.Author?.EMail || "");

      const matchesSearch =
        !normalizedSearch ||
        title.toLowerCase().includes(normalizedSearch) ||
        eventType.toLowerCase().includes(normalizedSearch) ||
        entityType.toLowerCase().includes(normalizedSearch) ||
        severity.toLowerCase().includes(normalizedSearch) ||
        details.toLowerCase().includes(normalizedSearch) ||
        author.toLowerCase().includes(normalizedSearch) ||
        String(log.EntityId ?? "").includes(normalizedSearch);

      const matchesSeverity =
        severityFilter === "All" || severity === severityFilter;

      const matchesEventType =
        eventTypeFilter === "All" || eventType === eventTypeFilter;

      const matchesEntityType =
        entityTypeFilter === "All" || entityType === entityTypeFilter;

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesEventType &&
        matchesEntityType
      );
    });
  }, [
    logs,
    normalizedSearch,
    severityFilter,
    eventTypeFilter,
    entityTypeFilter
  ]);

  const clearFilters = (): void => {
    setSearchText("");
    setSeverityFilter("All");
    setEventTypeFilter("All");
    setEntityTypeFilter("All");
  };

  return (
    <div style={styles.wrapper}>
      <h3 style={styles.header}>System Activity Log</h3>

      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <label htmlFor="log-search" style={styles.label}>
            Search
          </label>
          <input
            id="log-search"
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search title, details, user, type..."
            style={styles.input}
          />
        </div>

        <div style={styles.controlGroup}>
          <label htmlFor="log-days" style={styles.label}>
            Time range
          </label>
          <select
            id="log-days"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            style={styles.input}
          >
            <option value={1}>Last 1 day</option>
            <option value={3}>Last 3 days</option>
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
          </select>
        </div>

        <div style={styles.controlGroup}>
          <label htmlFor="log-severity" style={styles.label}>
            Severity
          </label>
          <select
            id="log-severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={styles.input}
          >
            <option value="All">All severities</option>
            <option value="Info">Info</option>
            <option value="Warning">Warning</option>
            <option value="Error">Error</option>
          </select>
        </div>

        <div style={styles.controlGroup}>
          <label htmlFor="log-event-type" style={styles.label}>
            Event type
          </label>
          <select
            id="log-event-type"
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            style={styles.input}
          >
            <option value="All">All event types</option>
            {eventTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.controlGroup}>
          <label htmlFor="log-entity-type" style={styles.label}>
            Entity type
          </label>
          <select
            id="log-entity-type"
            value={entityTypeFilter}
            onChange={(e) => setEntityTypeFilter(e.target.value)}
            style={styles.input}
          >
            <option value="All">All entity types</option>
            {entityTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.actions}>
          <button type="button" style={styles.button} onClick={() => void loadLogs()}>
            Refresh
          </button>

          <button type="button" style={styles.clearButton} onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      <div style={styles.helperRow}>
        <span style={styles.helperText}>
          Showing {filteredLogs.length} of {logs.length} log
          {logs.length === 1 ? "" : "s"}
        </span>
      </div>

      {loading && <p style={styles.empty}>Loading...</p>}

      {!loading && filteredLogs.length === 0 && (
        <p style={styles.empty}>
          No system logs found for the current filters.
        </p>
      )}

      {!loading && filteredLogs.length > 0 && (
        <div style={styles.list}>
          {filteredLogs.map((log) => {
            const created = new Date(log.Created).toLocaleString();
            const user = log.Author?.Title || log.Author?.EMail || "Unknown";
            const detailsText = formatShortDetails(log.Details);

            return (
              <div key={log.Id} style={styles.logCard}>
                <div style={styles.topRow}>
                  <div style={styles.title}>
                    {log.Title}
                    {typeof log.EntityId === "number" ? ` #${log.EntityId}` : ""}
                  </div>

                  <div style={styles.meta}>{created}</div>
                </div>

                <div style={styles.meta}>By: {user}</div>

                <div style={styles.badgeRow}>
                  <span style={styles.badge}>
                    Event: {log.EventType || "N/A"}
                  </span>

                  {log.EntityType && (
                    <span style={styles.badge}>
                      Entity: {log.EntityType}
                    </span>
                  )}

                  {log.Severity && (
                    <span style={getSeverityBadgeStyle(log.Severity)}>
                      Severity: {log.Severity}
                    </span>
                  )}
                </div>

                {detailsText && (
                  <div style={styles.detailBox}>{detailsText}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActivityLog;