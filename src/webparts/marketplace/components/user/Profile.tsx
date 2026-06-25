import * as React from "react";
import { ListingService } from "../../services/ListingService";

type ProfileTab = "reservations" | "transactions";

export interface IProfileProps {
  profileImageUrl: string;
  userDisplayName: string;
  role: string;
  activeEmail: string;
  reservations: any[];
  transactions: any[];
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
    gap: 14,
    maxWidth: 1100,
    margin: "0 auto"
  },
  profileCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 20,
    background: "#fafafa"
  },
  profileRow: {
    display: "grid",
    gridTemplateColumns: "120px minmax(0, 1fr)",
    gap: 20,
    alignItems: "center"
  },
  profileImageWrap: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  profileImage: {
    width: 96,
    height: 96,
    borderRadius: "50%",
    objectFit: "cover",
    border: "1px solid #e5e7eb",
    background: "#f3f4f6",
    flexShrink: 0
  },
  profileContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    gap: 14,
    minWidth: 0
  },
  profileInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 0
  },
  profileName: {
    margin: 0,
    fontSize: 24,
    fontWeight: 700,
    color: "#111827",
    lineHeight: 1.2
  },
  profileRole: {
    fontSize: 14,
    fontWeight: 700,
    lineHeight: 1.2
  },
  profileEmail: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.4,
    wordBreak: "break-word"
  },
  summaryRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(140px, 1fr))",
    gap: 10,
    width: "100%",
    maxWidth: 560
  },
  summaryCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 12,
    background: "#ffffff",
    textAlign: "center"
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 6,
    letterSpacing: 0.3
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 700,
    color: "#111827",
    lineHeight: 1.1
  },
  contentCard: {
    display: "flex",
    flexDirection: "column",
    gap: 14
  },
  tabRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap"
  },
  tabBtn: {
    flex: 1,
    minWidth: 160,
    border: "1px solid #d1d5db",
    borderRadius: 999,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
    background: "#fff",
    color: "#374151",
    fontSize: 14
  },
  activeTabBtn: {
    flex: 1,
    minWidth: 160,
    border: "1px solid #111827",
    borderRadius: 999,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
    background: "#111827",
    color: "#fff",
    fontSize: 14
  },
  controls: {
    display: "grid",
    gridTemplateColumns:
      "minmax(220px, 1.5fr) minmax(180px, 1fr) minmax(180px, 1fr)",
    gap: 10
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
  emptyState: {
    margin: 0,
    padding: 18,
    border: "1px dashed #d1d5db",
    borderRadius: 14,
    background: "#fafafa",
    color: "#6b7280",
    fontSize: 14
  },
  itemList: {
    display: "flex",
    flexDirection: "column",
    gap: 12
  },
  itemCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    background: "#fafafa"
  },
  itemTop: {
    display: "grid",
    gridTemplateColumns: "120px minmax(0, 1fr)",
    gap: 14,
    alignItems: "center"
  },
  imageWrap: {
    width: 120,
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
    border: "1px solid #e5e7eb",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  imageButton: {
    width: "100%",
    height: "100%",
    padding: 0,
    border: "none",
    background: "transparent",
    cursor: "zoom-in"
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block"
  },
  noImage: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
    padding: 10
  },
  itemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 12
  },
  itemTitleWrap: {
    minWidth: 220,
    flex: 1
  },
  itemTitle: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    color: "#111827"
  },
  itemMeta: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4
  },
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 12
  },
  detailCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 12,
    background: "#ffffff"
  },
  detailLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
    fontWeight: 600
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 600,
    color: "#111827",
    wordBreak: "break-word"
  },
  divider: {
    marginTop: 12,
    paddingTop: 12,
    borderTop: "1px solid #f3f4f6"
  },
  statusBadgeBase: {
    fontSize: 12,
    fontWeight: 700,
    padding: "4px 10px",
    borderRadius: 999,
    whiteSpace: "nowrap",
    display: "inline-flex",
    alignItems: "center"
  },
  imageLightboxOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.72)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1100,
    padding: 24,
    boxSizing: "border-box"
  },
  imageLightboxCard: {
    position: "relative",
    maxWidth: "92vw",
    maxHeight: "92vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  imageLightboxClose: {
    position: "absolute",
    top: -14,
    right: -14,
    width: 36,
    height: 36,
    borderRadius: "50%",
    border: "1px solid rgba(255,255,255,0.28)",
    background: "#111827",
    color: "#ffffff",
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 24px rgba(0,0,0,0.28)"
  },
  imageLightboxImage: {
    maxWidth: "92vw",
    maxHeight: "92vh",
    width: "auto",
    height: "auto",
    borderRadius: 14,
    display: "block",
    background: "#fff",
    boxShadow: "0 20px 48px rgba(0,0,0,0.32)"
  }
};

const Profile: React.FC<IProfileProps> = ({
  profileImageUrl,
  userDisplayName,
  role,
  activeEmail,
  reservations,
  transactions
}) => {
  const [profileTab, setProfileTab] =
    React.useState<ProfileTab>("reservations");
  const [searchText, setSearchText] = React.useState<string>("");
  const [reservationStatusFilter, setReservationStatusFilter] =
    React.useState<string>("all");
  const [transactionStatusFilter, setTransactionStatusFilter] =
    React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<string>("newest");
  const [selectedImageUrl, setSelectedImageUrl] = React.useState<string>("");
  const [listings, setListings] = React.useState<any[]>([]);

  React.useEffect(() => {
    const loadListings = async (): Promise<void> => {
      try {
        const data = await ListingService.getListings();
        setListings(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load listings for profile images", err);
        setListings([]);
      }
    };

    void loadListings();
  }, []);

  const normalize = (value: string): string =>
    (value || "").trim().toLowerCase();

  const normalizedRole = normalize(role);

  const getRoleColor = (): string => {
    if (normalizedRole === "manager") return "#7c3aed";
    if (normalizedRole === "staff") return "#2563eb";
    return "#6b7280";
  };

  const formatDateTime = (value: string): string => {
    if (!value) return "N/A";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString();
  };

  const getDateValue = (value: string | undefined | null): number => {
    if (!value) return 0;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? 0 : d.getTime();
  };

  const formatMoney = (
    value: number | string | undefined | null
  ): string => {
    const num = Number(value || 0);
    return `CA$${num.toFixed(2)}`;
  };

  const getReservationStatusStyle = (
    status: string
  ): React.CSSProperties => {
    const normalizedStatus = normalize(status);

    if (normalizedStatus === "pending") {
      return {
        ...styles.statusBadgeBase,
        background: "#fff7ed",
        border: "1px solid #fdba74",
        color: "#9a3412"
      };
    }

    if (normalizedStatus === "approved") {
      return {
        ...styles.statusBadgeBase,
        background: "#eff6ff",
        border: "1px solid #93c5fd",
        color: "#1d4ed8"
      };
    }

    if (normalizedStatus === "waitingtobepickedup") {
      return {
        ...styles.statusBadgeBase,
        background: "#f5f3ff",
        border: "1px solid #c4b5fd",
        color: "#6d28d9"
      };
    }

    if (normalizedStatus === "completed") {
      return {
        ...styles.statusBadgeBase,
        background: "#ecfdf5",
        border: "1px solid #86efac",
        color: "#166534"
      };
    }

    if (
      normalizedStatus === "rejected" ||
      normalizedStatus === "cancelled"
    ) {
      return {
        ...styles.statusBadgeBase,
        background: "#fef2f2",
        border: "1px solid #fca5a5",
        color: "#b91c1c"
      };
    }

    return {
      ...styles.statusBadgeBase,
      background: "#f8fafc",
      border: "1px solid #d1d5db",
      color: "#374151"
    };
  };

  const getTransactionStatusStyle = (
    status: string
  ): React.CSSProperties => {
    const normalizedStatus = normalize(status);

    if (normalizedStatus === "completed") {
      return {
        ...styles.statusBadgeBase,
        background: "#ecfdf5",
        border: "1px solid #86efac",
        color: "#166534"
      };
    }

    if (
      normalizedStatus === "denied" ||
      normalizedStatus === "rejected"
    ) {
      return {
        ...styles.statusBadgeBase,
        background: "#fef2f2",
        border: "1px solid #fca5a5",
        color: "#b91c1c"
      };
    }

    if (normalizedStatus === "cancelled") {
      return {
        ...styles.statusBadgeBase,
        background: "#fff7ed",
        border: "1px solid #fdba74",
        color: "#9a3412"
      };
    }

    return {
      ...styles.statusBadgeBase,
      background: "#f8fafc",
      border: "1px solid #d1d5db",
      color: "#374151"
    };
  };

  const getReservationTitle = (res: any): string =>
    res.ListingTitle || res.Listing?.Title || res.Title || "Reservation";

  const getTransactionTitle = (tx: any): string =>
    tx.ListingTitle || tx.Listing?.Title || tx.Title || "Transaction";

  const getReservationUnitPrice = (res: any): number =>
    Number(res.FinalPrice ?? res.UnitPrice ?? 0);

  const getTransactionUnitPrice = (tx: any): number =>
    Number(tx.FinalPrice ?? tx.UnitPrice ?? 0);

  const getReservationTotal = (res: any): number =>
    Number(
      res.TotalPrice ??
        getReservationUnitPrice(res) * Number(res.Quantity || 0)
    );

  const getTransactionTotal = (tx: any): number =>
    Number(
      tx.TotalPrice ??
        getTransactionUnitPrice(tx) * Number(tx.Quantity || 0)
    );

  const formatReservationStatus = (status: string): string => {
    if (status === "WaitingToBePickedUp") {
      return "Waiting To Be Picked Up";
    }
    return status || "Unknown";
  };

  const getRawImageUrl = (item: any): string => {
    if (item?.AttachmentFiles?.length > 0) {
      return window.location.origin + item.AttachmentFiles[0].ServerRelativeUrl;
    }

    if (typeof item?.ImageUrl === "string" && item.ImageUrl.trim()) {
      return item.ImageUrl.trim();
    }

    if (typeof item?.Image === "string" && item.Image.trim()) {
      return item.Image.trim();
    }

    return "";
  };

  const findListingForItem = (item: any): any | null => {
    const possibleIds = [
      item?.ListingId,
      item?.Listing?.Id,
      item?.Listing?.ID,
      item?.ListingID,
      item?.ListingLookupId
    ]
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value) && value > 0);

    if (possibleIds.length > 0) {
      const byId = listings.find((listing) =>
        possibleIds.includes(Number(listing?.Id))
      );
      if (byId) return byId;
    }

    const title = String(
      item?.ListingTitle || item?.Listing?.Title || item?.Title || ""
    )
      .trim()
      .toLowerCase();

    if (title) {
      const byTitle = listings.find(
        (listing) => String(listing?.Title || "").trim().toLowerCase() === title
      );
      if (byTitle) return byTitle;
    }

    return null;
  };

  const getImageUrlForItem = (item: any): string => {
    const direct = getRawImageUrl(item);
    if (direct) return direct;

    const nestedListingDirect = getRawImageUrl(item?.Listing);
    if (nestedListingDirect) return nestedListingDirect;

    const matchedListing = findListingForItem(item);
    if (matchedListing) {
      return getRawImageUrl(matchedListing);
    }

    return "";
  };

  const reservationStatusOptions = React.useMemo(() => {
    const set = new Set<string>();
    reservations.forEach((res) => {
      if (res?.Status) set.add(res.Status);
    });

    const preferredOrder = [
      "WaitingToBePickedUp",
      "Approved",
      "Pending",
      "Completed",
      "Cancelled",
      "Rejected"
    ];

    const ordered = preferredOrder.filter((s) => set.has(s));
    const extras = Array.from(set).filter(
      (s) => !preferredOrder.includes(s)
    );

    return [...ordered, ...extras];
  }, [reservations]);

  const transactionStatusOptions = React.useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((tx) => {
      if (tx?.Status) set.add(tx.Status);
    });

    const preferredOrder = [
      "Completed",
      "Cancelled",
      "Denied",
      "Rejected"
    ];

    const ordered = preferredOrder.filter((s) => set.has(s));
    const extras = Array.from(set).filter(
      (s) => !preferredOrder.includes(s)
    );

    return [...ordered, ...extras];
  }, [transactions]);

  const filteredReservations = React.useMemo(() => {
    const q = normalize(searchText);

    const filtered = reservations.filter((res) => {
      const title = getReservationTitle(res);
      const status = res.Status || "";
      const pickup = formatDateTime(res.PickupDateTime);
      const matchesSearch =
        !q ||
        normalize(title).includes(q) ||
        normalize(status).includes(q) ||
        normalize(String(res.Id || "")).includes(q) ||
        normalize(pickup).includes(q);

      const matchesStatus =
        reservationStatusFilter === "all" ||
        status === reservationStatusFilter;

      return matchesSearch && matchesStatus;
    });

    const statusPriority = (status: string): number => {
      switch (status) {
        case "WaitingToBePickedUp":
          return 0;
        case "Approved":
          return 1;
        case "Pending":
          return 2;
        case "Completed":
          return 3;
        case "Cancelled":
          return 4;
        case "Rejected":
          return 5;
        default:
          return 6;
      }
    };

    return filtered.sort((a, b) => {
      if (sortBy === "status") {
        return statusPriority(a.Status) - statusPriority(b.Status);
      }

      if (sortBy === "totalHigh") {
        return getReservationTotal(b) - getReservationTotal(a);
      }

      if (sortBy === "totalLow") {
        return getReservationTotal(a) - getReservationTotal(b);
      }

      return (
        getDateValue(b.PickupDateTime || b.Created) -
        getDateValue(a.PickupDateTime || a.Created)
      );
    });
  }, [reservations, searchText, reservationStatusFilter, sortBy]);

  const filteredTransactions = React.useMemo(() => {
    const q = normalize(searchText);

    const filtered = transactions.filter((tx) => {
      const title = getTransactionTitle(tx);
      const status = tx.Status || "";
      const payment = tx.PaymentMethod || "";
      const txDate = formatDateTime(tx.TransactionDate || tx.Created);

      const matchesSearch =
        !q ||
        normalize(title).includes(q) ||
        normalize(status).includes(q) ||
        normalize(String(tx.Id || "")).includes(q) ||
        normalize(payment).includes(q) ||
        normalize(txDate).includes(q) ||
        normalize(tx.PaymentReference || "").includes(q);

      const matchesStatus =
        transactionStatusFilter === "all" ||
        status === transactionStatusFilter;

      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "totalHigh") {
        return getTransactionTotal(b) - getTransactionTotal(a);
      }

      if (sortBy === "totalLow") {
        return getTransactionTotal(a) - getTransactionTotal(b);
      }

      if (sortBy === "status") {
        return normalize(a.Status).localeCompare(normalize(b.Status));
      }

      return (
        getDateValue(b.TransactionDate || b.Created) -
        getDateValue(a.TransactionDate || a.Created)
      );
    });
  }, [transactions, searchText, transactionStatusFilter, sortBy]);

  const activeReservationsCount = reservations.filter((res) => {
    const status = normalize(res.Status);
    return (
      status === "pending" ||
      status === "approved" ||
      status === "waitingtobepickedup"
    );
  }).length;

  const readyForPickupCount = reservations.filter(
    (res) => res.Status === "WaitingToBePickedUp"
  ).length;

  const completedTransactionsCount = transactions.filter(
    (tx) => normalize(tx.Status) === "completed"
  ).length;

  const currentStatusFilter =
    profileTab === "reservations"
      ? reservationStatusFilter
      : transactionStatusFilter;

  const setCurrentStatusFilter = (value: string): void => {
    if (profileTab === "reservations") {
      setReservationStatusFilter(value);
    } else {
      setTransactionStatusFilter(value);
    }
  };

  const currentStatusOptions =
    profileTab === "reservations"
      ? reservationStatusOptions
      : transactionStatusOptions;

  const currentItems =
    profileTab === "reservations"
      ? filteredReservations
      : filteredTransactions;

  const resultsLabel =
    currentItems.length === 0
      ? "0-0 of 0"
      : `1-${currentItems.length} of ${currentItems.length}`;

  return (
    <div style={styles.wrapper}>
      <div style={styles.profileCard}>
        <div style={styles.profileRow}>
          <div style={styles.profileImageWrap}>
            <img
              src={profileImageUrl}
              alt={userDisplayName}
              style={styles.profileImage}
            />
          </div>

          <div style={styles.profileContent}>
            <div style={styles.profileInfo}>
              <h2 style={styles.profileName}>{userDisplayName}</h2>

              <div
                style={{
                  ...styles.profileRole,
                  color: getRoleColor()
                }}
              >
                {role}
              </div>

              <div style={styles.profileEmail}>
                {activeEmail || "No email found"}
              </div>
            </div>

            <div style={styles.summaryRow}>
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Active Reservations</div>
                <div style={styles.summaryValue}>{activeReservationsCount}</div>
              </div>

              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Ready for Pickup</div>
                <div style={styles.summaryValue}>{readyForPickupCount}</div>
              </div>

              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Completed Transactions</div>
                <div style={styles.summaryValue}>
                  {completedTransactionsCount}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.contentCard}>
        <div style={styles.tabRow}>
          <button
            onClick={() => setProfileTab("reservations")}
            style={
              profileTab === "reservations"
                ? styles.activeTabBtn
                : styles.tabBtn
            }
          >
            Reservations ({reservations.length})
          </button>

          <button
            onClick={() => setProfileTab("transactions")}
            style={
              profileTab === "transactions"
                ? styles.activeTabBtn
                : styles.tabBtn
            }
          >
            Transactions ({transactions.length})
          </button>
        </div>

        <div style={styles.controls}>
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={
              profileTab === "reservations"
                ? "Search reservations by item, status, pickup, or ID"
                : "Search transactions by item, payment, status, or ID"
            }
            style={styles.input}
          />

          <select
            value={currentStatusFilter}
            onChange={(e) => setCurrentStatusFilter(e.target.value)}
            style={styles.input}
          >
            <option value="all">All Statuses</option>
            {currentStatusOptions.map((status) => (
              <option key={status} value={status}>
                {profileTab === "reservations"
                  ? formatReservationStatus(status)
                  : status}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={styles.input}
          >
            <option value="newest">
              {profileTab === "reservations"
                ? "Latest Pickup"
                : "Latest Transaction"}
            </option>
            <option value="status">Status</option>
            <option value="totalHigh">Total High to Low</option>
            <option value="totalLow">Total Low to High</option>
          </select>
        </div>

        <div style={styles.helperRow}>
          <span style={styles.helperText}>{resultsLabel}</span>
        </div>

        {currentItems.length === 0 ? (
          <p style={styles.emptyState}>
            {profileTab === "reservations"
              ? "No reservations match your current search or filter."
              : "No transactions match your current search or filter."}
          </p>
        ) : null}

        {profileTab === "reservations" && currentItems.length > 0 && (
          <div style={styles.itemList}>
            {filteredReservations.map((res) => {
              const imageUrl = getImageUrlForItem(res);

              return (
                <div key={res.Id} style={styles.itemCard}>
                  <div style={styles.itemTop}>
                    <div style={styles.imageWrap}>
                      {imageUrl ? (
                        <button
                          type="button"
                          style={styles.imageButton}
                          onClick={() => setSelectedImageUrl(imageUrl)}
                          aria-label="Open larger image"
                        >
                          <img
                            src={imageUrl}
                            alt={getReservationTitle(res)}
                            style={styles.image}
                          />
                        </button>
                      ) : (
                        <div style={styles.noImage}>No image</div>
                      )}
                    </div>

                    <div>
                      <div style={styles.itemHeader}>
                        <div style={styles.itemTitleWrap}>
                          <h4 style={styles.itemTitle}>
                            {getReservationTitle(res)}
                          </h4>

                          <div style={styles.itemMeta}>
                            Reservation #{res.Id}
                          </div>
                        </div>

                        <span style={getReservationStatusStyle(res.Status)}>
                          {formatReservationStatus(res.Status)}
                        </span>
                      </div>

                      <div style={styles.detailGrid}>
                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Pickup</div>
                          <div style={styles.detailValue}>
                            {formatDateTime(res.PickupDateTime)}
                          </div>
                        </div>

                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Quantity</div>
                          <div style={styles.detailValue}>
                            {res.Quantity || 0}
                          </div>
                        </div>

                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Final Price</div>
                          <div style={styles.detailValue}>
                            {formatMoney(getReservationUnitPrice(res))}
                          </div>
                        </div>

                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Total</div>
                          <div style={styles.detailValue}>
                            {formatMoney(getReservationTotal(res))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {profileTab === "transactions" && currentItems.length > 0 && (
          <div style={styles.itemList}>
            {filteredTransactions.map((tx) => {
              const imageUrl = getImageUrlForItem(tx);

              return (
                <div key={tx.Id} style={styles.itemCard}>
                  <div style={styles.itemTop}>
                    <div style={styles.imageWrap}>
                      {imageUrl ? (
                        <button
                          type="button"
                          style={styles.imageButton}
                          onClick={() => setSelectedImageUrl(imageUrl)}
                          aria-label="Open larger image"
                        >
                          <img
                            src={imageUrl}
                            alt={getTransactionTitle(tx)}
                            style={styles.image}
                          />
                        </button>
                      ) : (
                        <div style={styles.noImage}>No image</div>
                      )}
                    </div>

                    <div>
                      <div style={styles.itemHeader}>
                        <div style={styles.itemTitleWrap}>
                          <h4 style={styles.itemTitle}>
                            {getTransactionTitle(tx)}
                          </h4>

                          <div style={styles.itemMeta}>
                            Transaction #{tx.Id}
                          </div>
                        </div>

                        <span style={getTransactionStatusStyle(tx.Status)}>
                          {tx.Status || "Unknown"}
                        </span>
                      </div>

                      <div style={styles.detailGrid}>
                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Total</div>
                          <div style={styles.detailValue}>
                            {formatMoney(getTransactionTotal(tx))}
                          </div>
                        </div>

                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Payment</div>
                          <div style={styles.detailValue}>
                            {tx.PaymentMethod || "N/A"}
                          </div>
                        </div>

                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Transaction Date</div>
                          <div style={styles.detailValue}>
                            {formatDateTime(tx.TransactionDate || tx.Created)}
                          </div>
                        </div>

                        <div style={styles.detailCard}>
                          <div style={styles.detailLabel}>Quantity</div>
                          <div style={styles.detailValue}>
                            {tx.Quantity || 0}
                          </div>
                        </div>
                      </div>

                      {tx.PaymentReference && (
                        <div style={styles.divider}>
                          <div style={styles.detailLabel}>Payment Reference</div>
                          <div style={styles.detailValue}>
                            {tx.PaymentReference}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedImageUrl && (
        <div
          style={styles.imageLightboxOverlay}
          onClick={() => setSelectedImageUrl("")}
        >
          <div
            style={styles.imageLightboxCard}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close image preview"
              style={styles.imageLightboxClose}
              onClick={() => setSelectedImageUrl("")}
            >
              ×
            </button>

            <img
              src={selectedImageUrl}
              alt="Item preview"
              style={styles.imageLightboxImage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;