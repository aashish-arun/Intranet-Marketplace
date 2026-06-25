import * as React from "react";
import {
  AnalyticsService,
  AnalyticsSourceFilter,
  IAnalyticsSummary,
  IHourlySalesPoint,
  IDailySalesPoint,
  IMonthlySalesPoint,
  IOverallSalesPoint
} from "../../services/AnalyticsService";

type AnalyticsViewMode = "overall" | "day" | "month" | "year";

interface IChartPoint {
  label: string;
  value: number;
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
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  titleBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 4
  },
  header: {
    marginTop: 0,
    marginBottom: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#111827"
  },
  subtitle: {
    margin: 0,
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.5
  },
  toggleRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap"
  },
  toggleBtn: {
    border: "1px solid #d1d5db",
    background: "#fff",
    color: "#374151",
    borderRadius: 999,
    padding: "8px 14px",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13
  },
  toggleBtnActive: {
    border: "1px solid #111827",
    background: "#111827",
    color: "#fff",
    borderRadius: 999,
    padding: "8px 14px",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13
  },
  filterSection: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12
  },
  filterRow: {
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
    width: "100%",
    border: "1px solid #d1d5db",
    borderRadius: 10,
    padding: "10px 12px",
    fontSize: 14,
    background: "#fff",
    color: "#111827",
    outline: "none",
    boxSizing: "border-box"
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 12
  },
  summaryCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    background: "#fafafa"
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 6,
    letterSpacing: 0.3
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 700,
    color: "#111827"
  },
  chartCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    background: "#fafafa"
  },
  chartTitle: {
    marginTop: 0,
    marginBottom: 8,
    color: "#111827",
    fontSize: 16,
    fontWeight: 700
  },
  chartHint: {
    marginTop: 0,
    marginBottom: 14,
    color: "#6b7280",
    fontSize: 13
  },
  chartWrap: {
    width: "100%",
    overflowX: "auto"
  },
  emptyText: {
    color: "#666",
    fontStyle: "italic"
  },
  helperText: {
    fontSize: 13,
    color: "#6b7280",
    fontWeight: 600
  },
  tooltip: {
    position: "fixed",
    pointerEvents: "none",
    background: "#111827",
    color: "#fff",
    padding: "8px 10px",
    borderRadius: 8,
    fontSize: 12,
    boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
    zIndex: 9999,
    whiteSpace: "nowrap"
  }
};

const formatHourLabel = (hour24: number): string => {
  const period = hour24 >= 12 ? "PM" : "AM";
  const normalized = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${normalized}:00 ${period}`;
};

const formatCurrency = (value: number): string => `CA$${value.toFixed(2)}`;

const InteractiveLineChart: React.FC<{
  title: string;
  subtitle?: string;
  data: IChartPoint[];
}> = ({ title, subtitle, data }) => {
  const width = Math.max(data.length * 78, 720);
  const height = 320;
  const padding = 42;

  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = React.useState<{ x: number; y: number } | null>(null);

  const maxValue = Math.max(...data.map((d) => d.value), 0);
  const safeMax = maxValue > 0 ? maxValue : 1;

  const getX = (index: number): number => {
    if (data.length <= 1) {
      return width / 2;
    }

    return padding + (index * (width - padding * 2)) / (data.length - 1);
  };

  const getY = (value: number): number => {
    const usableHeight = height - padding * 2;
    return height - padding - (value / safeMax) * usableHeight;
  };

  const pathD = data
    .map((point, index) => {
      const x = getX(index);
      const y = getY(point.value);
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <div style={styles.chartCard}>
      <h4 style={styles.chartTitle}>{title}</h4>
      {subtitle ? <p style={styles.chartHint}>{subtitle}</p> : null}

      {data.length === 0 ? (
        <p style={styles.emptyText}>
          No completed transaction data available for this selection.
        </p>
      ) : (
        <div style={styles.chartWrap}>
          <svg width={width} height={height} role="img" aria-label={title}>
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
            <line
              x1={padding}
              y1={padding}
              x2={padding}
              y2={height - padding}
              stroke="#cbd5e1"
              strokeWidth="1"
            />

            <path
              d={pathD}
              fill="none"
              stroke="#0078d4"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {data.map((point, index) => {
              const x = getX(index);
              const y = getY(point.value);
              const isActive = hoveredIndex === index;

              return (
                <g
                  key={`${point.label}-${index}`}
                  onMouseEnter={(evt) => {
                    setHoveredIndex(index);
                    setTooltipPos({ x: evt.clientX + 12, y: evt.clientY + 12 });
                  }}
                  onMouseMove={(evt) => {
                    setTooltipPos({ x: evt.clientX + 12, y: evt.clientY + 12 });
                  }}
                  onMouseLeave={() => {
                    setHoveredIndex(null);
                    setTooltipPos(null);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isActive ? 6 : 4}
                    fill="#0078d4"
                  />
                  <text
                    x={x}
                    y={height - padding + 18}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#666"
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredIndex !== null && tooltipPos && data[hoveredIndex] ? (
            <div
              style={{
                ...styles.tooltip,
                left: tooltipPos.x,
                top: tooltipPos.y
              }}
            >
              <div>{data[hoveredIndex].label}</div>
              <div>{formatCurrency(data[hoveredIndex].value)}</div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

const AnalyticsPanel: React.FC = () => {
  const today = new Date();
  const defaultDate = today.toISOString().split("T")[0];
  const defaultMonth = defaultDate.slice(0, 7);
  const defaultYear = String(today.getFullYear());

  const [viewMode, setViewMode] = React.useState<AnalyticsViewMode>("overall");
  const [sourceFilter, setSourceFilter] =
    React.useState<AnalyticsSourceFilter>("All");
  const [selectedDate, setSelectedDate] = React.useState<string>(defaultDate);
  const [selectedMonth, setSelectedMonth] = React.useState<string>(defaultMonth);
  const [selectedYear, setSelectedYear] = React.useState<string>(defaultYear);

  const [chartTitle, setChartTitle] = React.useState<string>("Overall Sales");
  const [chartSubtitle, setChartSubtitle] = React.useState<string>(
    "Showing completed transactions across all recorded transaction times."
  );
  const [chartData, setChartData] = React.useState<IChartPoint[]>([]);
  const [filteredTotal, setFilteredTotal] = React.useState<number>(0);
  const [summary, setSummary] = React.useState<IAnalyticsSummary>({
    totalSales: 0,
    totalTransactions: 0,
    marketplaceSales: 0,
    marketplaceTransactions: 0,
    facebookSales: 0,
    facebookTransactions: 0
  });
  const [loading, setLoading] = React.useState<boolean>(true);

  const loadSummary = async (source: AnalyticsSourceFilter): Promise<void> => {
    try {
      const result = await AnalyticsService.getSummary(source);
      setSummary(result);
    } catch (err) {
      console.error("Failed to load summary", err);
      setSummary({
        totalSales: 0,
        totalTransactions: 0,
        marketplaceSales: 0,
        marketplaceTransactions: 0,
        facebookSales: 0,
        facebookTransactions: 0
      });
    }
  };

  const loadOverallSales = async (
    source: AnalyticsSourceFilter
  ): Promise<void> => {
    setLoading(true);

    try {
      const result = await AnalyticsService.getOverallSales(source);

      setChartTitle("Overall Sales");
      setChartSubtitle(
        "All completed transactions are included, regardless of transaction time."
      );
      setChartData(
        result.map((row: IOverallSalesPoint) => ({
          label: row.label,
          value: row.sales
        }))
      );
      setFilteredTotal(result.reduce((sum, row) => sum + row.sales, 0));
    } catch (err) {
      console.error("Failed to load overall sales", err);
      setChartTitle("Overall Sales");
      setChartSubtitle(
        "All completed transactions are included, regardless of transaction time."
      );
      setChartData([]);
      setFilteredTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const loadDaySales = async (
    date: string,
    source: AnalyticsSourceFilter
  ): Promise<void> => {
    setLoading(true);

    try {
      const result = await AnalyticsService.getHourlySalesForDay(date, source);

      setChartTitle(`Daily Sales (${date})`);
      setChartSubtitle(
        "Hourly totals are based on completed transactions for the selected day."
      );
      setChartData(
        result.map((row: IHourlySalesPoint) => ({
          label: formatHourLabel(Number(row.hour)),
          value: row.sales
        }))
      );
      setFilteredTotal(result.reduce((sum, row) => sum + row.sales, 0));
    } catch (err) {
      console.error("Failed to load day sales", err);
      setChartTitle(`Daily Sales (${date})`);
      setChartSubtitle(
        "Hourly totals are based on completed transactions for the selected day."
      );
      setChartData([]);
      setFilteredTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const loadMonthSales = async (
    month: string,
    source: AnalyticsSourceFilter
  ): Promise<void> => {
    setLoading(true);

    try {
      const result = await AnalyticsService.getDailySalesForMonth(month, source);

      setChartTitle(`Monthly View (${month})`);
      setChartSubtitle(
        "Daily totals are built from all completed transactions in the selected month."
      );
      setChartData(
        result.map((row: IDailySalesPoint) => ({
          label: row.label,
          value: row.sales
        }))
      );
      setFilteredTotal(result.reduce((sum, row) => sum + row.sales, 0));
    } catch (err) {
      console.error("Failed to load month sales", err);
      setChartTitle(`Monthly View (${month})`);
      setChartSubtitle(
        "Daily totals are built from all completed transactions in the selected month."
      );
      setChartData([]);
      setFilteredTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const loadYearSales = async (
    year: string,
    source: AnalyticsSourceFilter
  ): Promise<void> => {
    setLoading(true);

    try {
      const result = await AnalyticsService.getMonthlySalesForYear(year, source);

      setChartTitle(`Yearly View (${year})`);
      setChartSubtitle(
        "Monthly totals are built from all completed transactions in the selected year."
      );
      setChartData(
        result.map((row: IMonthlySalesPoint) => ({
          label: row.label,
          value: row.sales
        }))
      );
      setFilteredTotal(result.reduce((sum, row) => sum + row.sales, 0));
    } catch (err) {
      console.error("Failed to load year sales", err);
      setChartTitle(`Yearly View (${year})`);
      setChartSubtitle(
        "Monthly totals are built from all completed transactions in the selected year."
      );
      setChartData([]);
      setFilteredTotal(0);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    void loadSummary(sourceFilter);

    if (viewMode === "overall") {
      void loadOverallSales(sourceFilter);
      return;
    }

    if (viewMode === "day") {
      void loadDaySales(selectedDate, sourceFilter);
      return;
    }

    if (viewMode === "month") {
      void loadMonthSales(selectedMonth, sourceFilter);
      return;
    }

    void loadYearSales(selectedYear, sourceFilter);
  }, [viewMode, selectedDate, selectedMonth, selectedYear, sourceFilter]);

  return (
    <div style={styles.wrapper}>
      <div style={styles.topBar}>
        <div style={styles.titleBlock}>
          <h3 style={styles.header}>Sales Analytics</h3>
        </div>

        <div style={styles.toggleRow}>
          {(["overall", "day", "month", "year"] as AnalyticsViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={viewMode === mode ? styles.toggleBtnActive : styles.toggleBtn}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.filterSection}>
        <div style={styles.filterRow}>
          <label style={styles.label}>Source</label>
          <select
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as AnalyticsSourceFilter)
            }
            style={styles.input}
          >
            <option value="All">All Sources</option>
            <option value="MarketplaceReservation">Marketplace Reservations</option>
            <option value="FacebookMarketplace">Facebook Marketplace</option>
          </select>
        </div>

        {viewMode === "day" && (
          <div style={styles.filterRow}>
            <label style={styles.label}>Choose Day</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={styles.input}
            />
          </div>
        )}

        {viewMode === "month" && (
          <div style={styles.filterRow}>
            <label style={styles.label}>Choose Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={styles.input}
            />
          </div>
        )}

        {viewMode === "year" && (
          <div style={styles.filterRow}>
            <label style={styles.label}>Choose Year</label>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              style={styles.input}
              min="2000"
              max="2100"
            />
          </div>
        )}
      </div>

      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Total Sales</div>
          <div style={styles.summaryValue}>CA${summary.totalSales.toFixed(2)}</div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Total Transactions</div>
          <div style={styles.summaryValue}>{summary.totalTransactions}</div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Marketplace Sales</div>
          <div style={styles.summaryValue}>CA${summary.marketplaceSales.toFixed(2)}</div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Marketplace Transactions</div>
          <div style={styles.summaryValue}>{summary.marketplaceTransactions}</div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Facebook Sales</div>
          <div style={styles.summaryValue}>CA${summary.facebookSales.toFixed(2)}</div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Facebook Transactions</div>
          <div style={styles.summaryValue}>{summary.facebookTransactions}</div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Filtered Total</div>
          <div style={styles.summaryValue}>CA${filteredTotal.toFixed(2)}</div>
        </div>
      </div>

      {loading ? (
        <div style={styles.helperText}>Loading sales graph...</div>
      ) : (
        <InteractiveLineChart
          title={chartTitle}
          subtitle={chartSubtitle}
          data={chartData}
        />
      )}
    </div>
  );
};

export default AnalyticsPanel;