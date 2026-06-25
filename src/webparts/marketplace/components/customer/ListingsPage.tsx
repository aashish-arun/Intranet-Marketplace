import * as React from "react";
import { ListingService } from "../../services/ListingService";
import { ReservationService } from "../../services/ReservationService";

interface Props {
  userEmail: string;
  role?: string;
}

interface IEditForm {
  Id: number;
  Title: string;
  Description: string;
  Quantity: number;
  Category: string;
  OriginalPrice: number;
  UnitPrice: number;
}

interface IListingCardProps {
  item: any;
  userRole: string;
  getImageUrl: (item: any) => string;
  onReserve: (item: any) => void;
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
}

const PAGE_SIZE = 50;
const MAX_TITLE_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_CATEGORY_LENGTH = 80;
const MIN_PICKUP_TIME = "09:30";
const MAX_PICKUP_TIME = "16:00";
const PICKUP_INTERVAL_MINUTES = 30;

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 20,
    background: "#fff",
    minHeight: "100vh"
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 16
  },
  titleWrap: {
    display: "flex",
    flexDirection: "column",
    gap: 4
  },
  title: {
    margin: 0,
    fontSize: 24,
    fontWeight: 600,
    color: "#222"
  },
  resultsText: {
    fontSize: 13,
    color: "#555",
    fontWeight: 600
  },
  section: {
    marginBottom: 20,
    padding: 0,
    background: "transparent",
    border: "none"
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12
  },
  fieldWrap: {
    display: "flex",
    flexDirection: "column",
    gap: 6
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "#333"
  },
  input: {
    width: "100%",
    padding: "9px 10px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
    background: "#fff",
    color: "#222"
  },
  textarea: {
    width: "100%",
    padding: "9px 10px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
    background: "#fff",
    color: "#222",
    resize: "vertical",
    minHeight: 110,
    fontFamily: "inherit"
  },
  buttonRow: {
    display: "flex",
    alignItems: "end"
  },
  secondaryButton: {
    width: "100%",
    padding: "9px 12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    background: "#f8fafc",
    color: "#222",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500
  },
  gridWrap: {
    display: "flex",
    justifyContent: "flex-start"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 16,
    alignItems: "start",
    width: "100%"
  },
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    background: "#fff",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    minHeight: 520,
    height: "100%",
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)"
  },
  imageWrap: {
    width: "100%",
    height: 180,
    background: "#f8fafc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderBottom: "1px solid #eef2f7"
  },
  img: {
    maxWidth: "100%",
    maxHeight: "100%",
    objectFit: "contain",
    display: "block"
  },
  cardBody: {
    padding: 14,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    alignItems: "flex-start",
    flex: 1
  },
  cardTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 600,
    color: "#222",
    lineHeight: 1.3
  },
  description: {
    margin: 0,
    fontSize: 14,
    color: "#555",
    lineHeight: 1.5,
    minHeight: 64,
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical",
    overflow: "hidden"
  },
  metaRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8
  },
  badge: {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    background: "#f8fafc",
    color: "#475467",
    border: "1px solid #e4e7ec"
  },
  priceRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap"
  },
  price: {
    fontSize: 20,
    fontWeight: 700,
    color: "#111827"
  },
  originalPrice: {
    fontSize: 14,
    textDecoration: "line-through",
    color: "#98a2b3"
  },
  discount: {
    fontSize: 12,
    fontWeight: 700,
    color: "#067647"
  },
  stockText: {
    margin: 0,
    fontSize: 14,
    fontWeight: 500,
    color: "#333"
  },
  cardSpacer: {
    flex: 1
  },
  actionRow: {
    display: "flex",
    gap: 8,
    width: "100%",
    flexWrap: "wrap",
    marginTop: 4
  },
  primaryButton: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #1d4ed8",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600
  },
  neutralButton: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    background: "#fff",
    color: "#222",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500
  },
  dangerButton: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #fecdca",
    background: "#fff5f5",
    color: "#b42318",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500
  },
  emptyState: {
    marginTop: 20,
    padding: 20,
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    background: "#fff",
    color: "#666",
    textAlign: "center",
    fontSize: 14
  },
  pagerSection: {
    marginTop: 20,
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    background: "#fff",
    padding: 14,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  pagerLeft: {
    fontSize: 13,
    color: "#666",
    fontWeight: 600
  },
  pagerCenter: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  pagerBtn: {
    padding: "8px 14px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    background: "#f8fafc",
    cursor: "pointer",
    fontWeight: 500,
    fontSize: 14,
    color: "#222"
  },
  pagerInfo: {
    fontSize: 14,
    fontWeight: 600,
    color: "#222"
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.58)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    padding: 24,
    boxSizing: "border-box",
    backdropFilter: "blur(3px)"
  },
  modalShell: {
    width: "100%",
    maxWidth: 980,
    maxHeight: "calc(100vh - 48px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  modal: {
    background: "#fff",
    borderRadius: 24,
    width: "100%",
    maxWidth: 980,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    maxHeight: "calc(100vh - 48px)",
    border: "1px solid #eaecf0",
    boxShadow: "0 24px 60px rgba(15, 23, 42, 0.24)"
  },
  compactModal: {
    maxWidth: 700
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    padding: "22px 22px 16px 22px",
    borderBottom: "1px solid #f2f4f7"
  },
  modalHeaderText: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    minWidth: 0
  },
  modalTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
    color: "#111827"
  },
  modalSubtext: {
    margin: 0,
    fontSize: 14,
    color: "#667085",
    lineHeight: 1.5
  },
  closeButton: {
    width: 38,
    height: 38,
    minWidth: 38,
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    background: "#fff",
    color: "#475467",
    fontSize: 20,
    lineHeight: 1,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  modalBody: {
    padding: 22,
    overflowY: "auto"
  },
  reservationLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.15fr) minmax(290px, 0.85fr)",
    gap: 20,
    alignItems: "start"
  },
  reservationLeft: {
    display: "flex",
    flexDirection: "column",
    gap: 16
  },
  reservationRight: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    position: "sticky",
    top: 0
  },
  reservationHero: {
    display: "flex",
    gap: 14,
    alignItems: "stretch",
    padding: 16,
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    background: "#fcfcfd"
  },
  reservationHeroImageWrap: {
    width: 120,
    minWidth: 120,
    height: 120,
    borderRadius: 14,
    overflow: "hidden",
    background: "#f8fafc",
    border: "1px solid #eef2f7",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  reservationHeroImg: {
    width: "100%",
    height: "100%",
    objectFit: "contain"
  },
  reservationHeroBody: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 10,
    flex: 1,
    minWidth: 0
  },
  reservationHeroTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#111827"
  },
  reservationHeroMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8
  },
  reservationHeroPrice: {
    fontSize: 22,
    fontWeight: 700,
    color: "#111827"
  },
  formSection: {
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16,
    background: "#fff"
  },
  sectionTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 700,
    color: "#111827"
  },
  sectionDescription: {
    margin: "6px 0 0 0",
    fontSize: 13,
    color: "#667085",
    lineHeight: 1.5
  },
  quantityRow: {
    marginTop: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap"
  },
  quantityStepper: {
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid #d0d5dd",
    borderRadius: 14,
    overflow: "hidden",
    background: "#fff"
  },
  quantityButton: {
    width: 44,
    height: 44,
    border: "none",
    background: "#f8fafc",
    color: "#111827",
    fontSize: 20,
    cursor: "pointer",
    fontWeight: 600
  },
  quantityValueWrap: {
    minWidth: 78,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 12px",
    fontSize: 16,
    fontWeight: 700,
    color: "#111827"
  },
  helperText: {
    fontSize: 13,
    color: "#667085",
    lineHeight: 1.5
  },
  dateInputWrap: {
    marginTop: 14,
    display: "flex",
    flexDirection: "column",
    gap: 8
  },
  modalLabel: {
    display: "flex",
    flexDirection: "column",
    fontWeight: 600,
    fontSize: 14,
    color: "#344054",
    gap: 6
  },
  modalInput: {
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #d0d5dd",
    fontSize: 14,
    color: "#111827",
    background: "#fff"
  },
  slotGrid: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
    gap: 10
  },
  slotButton: {
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #d0d5dd",
    background: "#fff",
    color: "#344054",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600
  },
  slotButtonActive: {
    border: "1px solid #1d4ed8",
    background: "#eff6ff",
    color: "#1d4ed8",
    boxShadow: "inset 0 0 0 1px #bfdbfe"
  },
  noSlotsBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    border: "1px solid #fecdca",
    background: "#fff7ed",
    color: "#9a3412",
    fontSize: 13,
    lineHeight: 1.5
  },
  notice: {
    color: "#555",
    fontSize: 14,
    lineHeight: 1.6,
    backgroundColor: "#f8fafc",
    padding: 16,
    borderRadius: 18,
    border: "1px solid #e5e7eb"
  },
  pricingBox: {
    fontSize: 14,
    lineHeight: 1.8,
    color: "#222",
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16
  },
  pricingTotal: {
    marginTop: 10,
    paddingTop: 10,
    borderTop: "1px solid #e5e7eb",
    fontSize: 16,
    fontWeight: 700,
    color: "#111827"
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 10px",
    borderRadius: 999,
    background: "#ecfdf3",
    color: "#027a48",
    fontSize: 12,
    fontWeight: 700,
    border: "1px solid #abefc6"
  },
  modalActions: {
    display: "flex",
    gap: 10,
    marginTop: 4,
    flexWrap: "wrap"
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12
  },
  fullWidth: {
    gridColumn: "1 / -1"
  },
  successBox: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    border: "1px solid #d1fadf",
    background: "#f6fef9",
    borderRadius: 20,
    padding: 20
  },
  successIcon: {
    width: 52,
    height: 52,
    borderRadius: 999,
    background: "#dcfae6",
    color: "#027a48",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 28,
    fontWeight: 700
  },
  successTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
    color: "#065f46"
  },
  successText: {
    margin: 0,
    fontSize: 14,
    color: "#065f46",
    lineHeight: 1.6
  },
  successSummary: {
    border: "1px solid #d1fadf",
    background: "#fff",
    borderRadius: 16,
    padding: 14,
    display: "grid",
    gap: 8,
    fontSize: 14,
    color: "#344054"
  },
  editSection: {
    display: "flex",
    flexDirection: "column",
    gap: 16
  }
};

const sanitizeText = (value: string, maxLength: number): string => {
  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
};

const sanitizeSearch = (value: string): string => {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trimStart();
};

const sanitizeInteger = (
  value: string | number,
  min: number,
  max: number
): number => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return min;
  }

  return Math.min(max, Math.max(min, Math.floor(numeric)));
};

const sanitizeMoney = (value: string | number): number => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return 0;
  }

  return Number(numeric.toFixed(2));
};

const getTodayLocalDateString = (): string => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split("T")[0];
};

const addDaysToDateString = (dateString: string, days: number): string => {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
};

const isPickupDateWithinAllowedRange = (dateString: string): boolean => {
  if (!dateString) return false;

  const today = getTodayLocalDateString();
  const maxDate = addDaysToDateString(today, 7);
  return dateString >= today && dateString <= maxDate;
};

const isPickupTimeWithinAllowedRange = (timeString: string): boolean => {
  if (!timeString || !/^\d{2}:\d{2}$/.test(timeString)) {
    return false;
  }

  return timeString >= MIN_PICKUP_TIME && timeString <= MAX_PICKUP_TIME;
};

const isValidCategory = (value: string): boolean => {
  return /^[A-Za-z0-9 &/()-]+$/.test(value);
};

const formatTimeLabel = (time24: string): string => {
  const [hoursString, minutesString] = time24.split(":");
  const hours = Number(hoursString);
  const minutes = Number(minutesString);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return time24;
  }

  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
};

const formatDateLabel = (dateString: string): string => {
  if (!dateString) return "";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

const generatePickupSlots = (
  minTime: string,
  maxTime: string,
  intervalMinutes: number
): string[] => {
  const slots: string[] = [];

  const [minHour, minMinute] = minTime.split(":").map(Number);
  const [maxHour, maxMinute] = maxTime.split(":").map(Number);

  const current = new Date();
  current.setHours(minHour, minMinute, 0, 0);

  const end = new Date();
  end.setHours(maxHour, maxMinute, 0, 0);

  while (current <= end) {
    const hours = String(current.getHours()).padStart(2, "0");
    const minutes = String(current.getMinutes()).padStart(2, "0");
    slots.push(`${hours}:${minutes}`);
    current.setMinutes(current.getMinutes() + intervalMinutes);
  }

  return slots;
};

const getAvailablePickupSlots = (
  pickupDate: string,
  allSlots: string[]
): string[] => {
  if (!pickupDate) return allSlots;
  if (!isPickupDateWithinAllowedRange(pickupDate)) return [];

  const today = getTodayLocalDateString();
  if (pickupDate !== today) return allSlots;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return allSlots.filter((slot) => {
    const [hours, minutes] = slot.split(":").map(Number);
    const slotMinutes = hours * 60 + minutes;
    return slotMinutes > currentMinutes;
  });
};

const ListingCard: React.FC<IListingCardProps> = ({
  item,
  userRole,
  getImageUrl,
  onReserve,
  onEdit,
  onDelete
}) => {
  const hasDiscount =
    item.OriginalPrice &&
    item.UnitPrice &&
    Number(item.OriginalPrice) > Number(item.UnitPrice);

  const percent = hasDiscount
    ? Math.round(
        ((Number(item.OriginalPrice) - Number(item.UnitPrice)) /
          Number(item.OriginalPrice)) *
          100
      )
    : 0;

  const stock = Number(item.Quantity || 0);
  const isSoldOut = stock === 0;

  return (
    <div style={styles.card}>
      <div style={styles.imageWrap}>
        <img
          src={getImageUrl(item)}
          style={styles.img}
          alt={item.Title || "Product"}
        />
      </div>

      <div style={styles.cardBody}>
        <h3 style={styles.cardTitle}>{item.Title}</h3>
        <p style={styles.description}>{item.Description}</p>

        <div style={styles.metaRow}>
          {item.Category && <span style={styles.badge}>{item.Category}</span>}
          <span style={styles.badge}>{isSoldOut ? "Sold Out" : "In Stock"}</span>
        </div>

        <div style={styles.priceRow}>
          <span style={styles.price}>
            CA${Number(item.UnitPrice || 0).toFixed(2)}
          </span>

          {hasDiscount && (
            <span style={styles.originalPrice}>
              CA${Number(item.OriginalPrice || 0).toFixed(2)}
            </span>
          )}

          {hasDiscount && (
            <span style={styles.discount}>{percent}% OFF</span>
          )}
        </div>

        <p style={styles.stockText}>Units Available: {item.Quantity}</p>

        <div style={styles.cardSpacer} />

        <div style={styles.actionRow}>
          <button
            onClick={() => onReserve(item)}
            disabled={isSoldOut}
            style={{
              ...styles.primaryButton,
              opacity: isSoldOut ? 0.6 : 1,
              cursor: isSoldOut ? "not-allowed" : "pointer",
              background: isSoldOut ? "#9ca3af" : "#2563eb",
              border: isSoldOut
                ? "1px solid #9ca3af"
                : "1px solid #1d4ed8"
            }}
          >
            {isSoldOut ? "Sold Out" : "Reserve"}
          </button>
        </div>

        {userRole !== "Customer" && (
          <div style={styles.actionRow}>
            <button onClick={() => onEdit(item)} style={styles.neutralButton}>
              Edit
            </button>
            <button
              onClick={() => onDelete(item.Id)}
              style={styles.dangerButton}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const ListingsPage: React.FC<Props> = ({ userEmail, role }) => {
  const [listings, setListings] = React.useState<any[]>([]);
  const [selected, setSelected] = React.useState<any>(null);
  const [userRole, setUserRole] = React.useState<string>(role || "Customer");

  const [quantity, setQuantity] = React.useState<number>(1);
  const [pickupDate, setPickupDate] = React.useState<string>("");
  const [pickupTime, setPickupTime] = React.useState<string>("");
  const [isSubmittingReservation, setIsSubmittingReservation] =
    React.useState<boolean>(false);
  const [reservationSubmitted, setReservationSubmitted] =
    React.useState<boolean>(false);

  const [currentPage, setCurrentPage] = React.useState<number>(1);

  const [searchText, setSearchText] = React.useState<string>("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [availabilityFilter, setAvailabilityFilter] =
    React.useState<string>("All");
  const [sortOption, setSortOption] = React.useState<string>("Newest");

  const [editingItem, setEditingItem] = React.useState<any | null>(null);
  const [editForm, setEditForm] = React.useState<IEditForm | null>(null);
  const [savingEdit, setSavingEdit] = React.useState<boolean>(false);

  const todayString = React.useMemo(() => getTodayLocalDateString(), []);
  const maxPickupDate = React.useMemo(
    () => addDaysToDateString(todayString, 7),
    [todayString]
  );

  const allPickupSlots = React.useMemo(
    () =>
      generatePickupSlots(
        MIN_PICKUP_TIME,
        MAX_PICKUP_TIME,
        PICKUP_INTERVAL_MINUTES
      ),
    []
  );

  const availablePickupSlots = React.useMemo(
    () => getAvailablePickupSlots(pickupDate, allPickupSlots),
    [pickupDate, allPickupSlots]
  );

  React.useEffect((): void => {
    if (role) {
      setUserRole(role);
    }
  }, [role]);

  React.useEffect(() => {
    const init = async (): Promise<void> => {
      try {
        const data = await ListingService.getListings();
        console.log("[ListingsPage] listings loaded", {
          count: Array.isArray(data) ? data.length : 0
        });

        setListings(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("[ListingsPage] failed to load listings", err);
        setListings([]);
      } finally {
        setPickupDate(todayString);
      }
    };

    void init();
  }, [todayString]);

  React.useEffect(() => {
    if (pickupTime && !availablePickupSlots.includes(pickupTime)) {
      setPickupTime("");
    }
  }, [pickupTime, availablePickupSlots]);

  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;

      if (editingItem && !savingEdit) {
        closeEditModal();
        return;
      }

      if (selected && !isSubmittingReservation) {
        closeReservationModal();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [editingItem, savingEdit, selected, isSubmittingReservation, todayString]);

  const categoryOptions = React.useMemo<string[]>(() => {
    const categories = listings
      .map((item) => String(item.Category || "").trim())
      .filter((category) => category.length > 0);

    return ["All", ...Array.from(new Set(categories)).sort()];
  }, [listings]);

  const filteredListings = React.useMemo(() => {
    const safeSearch = sanitizeSearch(searchText).toLowerCase();

    const filtered = listings.filter((item) => {
      const title = String(item.Title || "").toLowerCase();
      const description = String(item.Description || "").toLowerCase();
      const category = String(item.Category || "");
      const stock = Number(item.Quantity || 0);

      const matchesSearch =
        !safeSearch ||
        title.includes(safeSearch) ||
        description.includes(safeSearch) ||
        category.toLowerCase().includes(safeSearch);

      const matchesCategory =
        selectedCategory === "All" || category === selectedCategory;

      const matchesAvailability =
        availabilityFilter === "All" ||
        (availabilityFilter === "InStock" && stock > 0) ||
        (availabilityFilter === "SoldOut" && stock <= 0);

      return matchesSearch && matchesCategory && matchesAvailability;
    });

    const sorted = [...filtered];

    if (sortOption === "PriceLowHigh") {
      sorted.sort(
        (a, b) => Number(a.UnitPrice || 0) - Number(b.UnitPrice || 0)
      );
    } else if (sortOption === "PriceHighLow") {
      sorted.sort(
        (a, b) => Number(b.UnitPrice || 0) - Number(a.UnitPrice || 0)
      );
    } else {
      sorted.sort((a, b) => Number(b.Id || 0) - Number(a.Id || 0));
    }

    return sorted;
  }, [
    listings,
    searchText,
    selectedCategory,
    availabilityFilter,
    sortOption
  ]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchText, selectedCategory, availabilityFilter, sortOption]);

  React.useEffect(() => {
    const totalPages = Math.max(
      1,
      Math.ceil(filteredListings.length / PAGE_SIZE)
    );

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredListings, currentPage]);

  const getImageUrl = (item: any): string => {
    if (item.AttachmentFiles?.length > 0) {
      return window.location.origin + item.AttachmentFiles[0].ServerRelativeUrl;
    }

    return "https://via.placeholder.com/250";
  };

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, filteredListings.length);
  const pagedListings = filteredListings.slice(startIndex, endIndex);

  const displayStart = filteredListings.length === 0 ? 0 : startIndex + 1;
  const displayEnd = endIndex;

  const unitPrice = Number(selected?.UnitPrice || 0);
  const total = Number(unitPrice) * Number(quantity);

  const isReservationFormValid =
    !!selected &&
    quantity > 0 &&
    quantity <= Number(selected?.Quantity || 0) &&
    !!pickupDate &&
    !!pickupTime &&
    isPickupDateWithinAllowedRange(pickupDate) &&
    isPickupTimeWithinAllowedRange(pickupTime) &&
    availablePickupSlots.includes(pickupTime);

  const closeReservationModal = (): void => {
    setSelected(null);
    setQuantity(1);
    setPickupTime("");
    setPickupDate(todayString);
    setReservationSubmitted(false);
    setIsSubmittingReservation(false);
  };

  const openReservationModal = (item: any): void => {
    setSelected(item);
    setQuantity(1);
    setPickupDate(todayString);
    setPickupTime("");
    setReservationSubmitted(false);
    setIsSubmittingReservation(false);
  };

  const handleReserve = async (): Promise<void> => {
    if (!selected) return;

    const safeQuantity = Math.min(
      Number(selected.Quantity || 1),
      Math.max(1, Number(quantity) || 1)
    );

    const safePickupDate = String(pickupDate || "").trim();
    const safePickupTime = String(pickupTime || "").trim();

    if (!safePickupDate || !safePickupTime || safeQuantity <= 0) {
      alert("❗ Please fill all fields.");
      return;
    }

    if (!isPickupDateWithinAllowedRange(safePickupDate)) {
      alert("❗ Pickup date must be within the next 7 days.");
      return;
    }

    if (!isPickupTimeWithinAllowedRange(safePickupTime)) {
      alert("❗ Pickup time must be between 9:30 AM and 4:00 PM.");
      return;
    }

    if (!availablePickupSlots.includes(safePickupTime)) {
      alert("❗ Please select one of the available pickup time slots.");
      return;
    }

    if (safeQuantity > Number(selected.Quantity || 0)) {
      alert("❗ Not enough stock.");
      return;
    }

    try {
      setIsSubmittingReservation(true);

      const pickupDateTime = new Date(
        `${safePickupDate}T${safePickupTime}`
      ).toISOString();

      await ReservationService.createReservation({
        ListingId: selected.Id,
        Quantity: safeQuantity,
        PickupDateTime: pickupDateTime
      });

      setReservationSubmitted(true);
    } catch (err) {
      console.error("[ListingsPage] reservation create failed", {
        userEmail,
        selectedId: selected?.Id,
        err
      });
      alert("❗ Failed to create reservation. Try again.");
    } finally {
      setIsSubmittingReservation(false);
    }
  };

  const handleDelete = async (id: number): Promise<void> => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      await ListingService.deleteListing(id);
      setListings((prev) => prev.filter((l) => l.Id !== id));
    } catch (err) {
      console.error("[ListingsPage] delete listing failed", { id, err });
      alert("❗ Failed to delete listing.");
    }
  };

  const handleEditOpen = (item: any): void => {
    setEditingItem(item);
    setEditForm({
      Id: Number(item.Id),
      Title: String(item.Title || ""),
      Description: String(item.Description || ""),
      Quantity: Number(item.Quantity || 0),
      Category: String(item.Category || ""),
      OriginalPrice: Number(item.OriginalPrice || 0),
      UnitPrice: Number(item.UnitPrice || 0)
    });
  };

  const handleEditFieldChange = (
    field: Exclude<keyof IEditForm, "Id">,
    value: string | number
  ): void => {
    setEditForm((prev) => {
      if (!prev) return prev;

      if (field === "Title") {
        return {
          ...prev,
          Title: sanitizeText(String(value), MAX_TITLE_LENGTH)
        };
      }

      if (field === "Description") {
        return {
          ...prev,
          Description: sanitizeText(String(value), MAX_DESCRIPTION_LENGTH)
        };
      }

      if (field === "Category") {
        return {
          ...prev,
          Category: sanitizeText(String(value), MAX_CATEGORY_LENGTH)
        };
      }

      if (field === "Quantity") {
        return {
          ...prev,
          Quantity: sanitizeInteger(value, 0, 999999)
        };
      }

      if (field === "OriginalPrice") {
        return {
          ...prev,
          OriginalPrice: sanitizeMoney(value)
        };
      }

      if (field === "UnitPrice") {
        return {
          ...prev,
          UnitPrice: sanitizeMoney(value)
        };
      }

      return prev;
    });
  };

  const closeEditModal = (): void => {
    setEditingItem(null);
    setEditForm(null);
    setSavingEdit(false);
  };

  const handleEditSave = async (): Promise<void> => {
    if (!editForm) return;

    const safeTitle = sanitizeText(editForm.Title, MAX_TITLE_LENGTH);
    const safeDescription = sanitizeText(
      editForm.Description,
      MAX_DESCRIPTION_LENGTH
    );
    const safeCategory = sanitizeText(editForm.Category, MAX_CATEGORY_LENGTH);
    const safeQuantity = sanitizeInteger(editForm.Quantity, 0, 999999);
    const safeOriginalPrice = sanitizeMoney(editForm.OriginalPrice);
    const safeUnitPrice = sanitizeMoney(editForm.UnitPrice);

    if (!safeTitle || !safeDescription || !safeCategory) {
      alert("❗ Please fill all required fields.");
      return;
    }

    if (!isValidCategory(safeCategory)) {
      alert(
        "❗ Category contains invalid characters. Use letters, numbers, spaces, &, /, (, ), and - only."
      );
      return;
    }

    if (safeUnitPrice > safeOriginalPrice && safeOriginalPrice > 0) {
      alert("❗ Unit price cannot be greater than original price.");
      return;
    }

    try {
      setSavingEdit(true);

      const payload = {
        ...editingItem,
        Id: editForm.Id,
        Title: safeTitle,
        Description: safeDescription,
        Quantity: safeQuantity,
        Category: safeCategory,
        OriginalPrice: safeOriginalPrice,
        UnitPrice: safeUnitPrice
      };

      await ListingService.updateListing(payload);

      setListings((prev) =>
        prev.map((listing) =>
          listing.Id === editForm.Id
            ? {
                ...listing,
                Title: payload.Title,
                Description: payload.Description,
                Quantity: payload.Quantity,
                Category: payload.Category,
                OriginalPrice: payload.OriginalPrice,
                UnitPrice: payload.UnitPrice
              }
            : listing
        )
      );

      closeEditModal();
    } catch (err) {
      console.error("[ListingsPage] edit listing failed", {
        id: editForm?.Id,
        err
      });
      alert("❗ Failed to update listing.");
      setSavingEdit(false);
    }
  };

  const goToPreviousPage = (): void => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToNextPage = (): void => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = (): void => {
    setSearchText("");
    setSelectedCategory("All");
    setAvailabilityFilter("All");
    setSortOption("Newest");
  };

  return (
    <div style={styles.page}>
      <div style={styles.headerRow}>
        <div style={styles.titleWrap}>
          <h2 style={styles.title}>Products</h2>
        </div>

        <div style={styles.resultsText}>
          {filteredListings.length === 0
            ? "0-0 of 0"
            : `${displayStart}-${displayEnd} of ${filteredListings.length}`}
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.filterGrid}>
          <div style={styles.fieldWrap}>
            <label style={styles.label}>Search</label>
            <input
              type="text"
              placeholder="Search by title, description, or category"
              value={searchText}
              onChange={(e) => setSearchText(sanitizeSearch(e.target.value))}
              style={styles.input}
            />
          </div>

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={styles.input}
            >
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Availability</label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              style={styles.input}
            >
              <option value="All">All</option>
              <option value="InStock">In Stock</option>
              <option value="SoldOut">Sold Out</option>
            </select>
          </div>

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Sort By</label>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              style={styles.input}
            >
              <option value="Newest">Newest</option>
              <option value="PriceLowHigh">Price: Low to High</option>
              <option value="PriceHighLow">Price: High to Low</option>
            </select>
          </div>

          <div style={styles.buttonRow}>
            <button onClick={resetFilters} style={styles.secondaryButton}>
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      <div style={styles.gridWrap}>
        <div style={styles.grid}>
          {pagedListings.map((item) => (
            <ListingCard
              key={item.Id}
              item={item}
              userRole={userRole}
              getImageUrl={getImageUrl}
              onReserve={openReservationModal}
              onEdit={handleEditOpen}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
        </div>
      </div>

      {filteredListings.length === 0 && (
        <div style={styles.emptyState}>
          No listings found for the selected search/filter.
        </div>
      )}

      <div style={styles.pagerSection}>
        <div style={styles.pagerLeft}>
          {filteredListings.length === 0
            ? "0-0 of 0"
            : `${displayStart}-${displayEnd} of ${filteredListings.length}`}
        </div>

        <div style={styles.pagerCenter}>
          <button
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
            style={{
              ...styles.pagerBtn,
              opacity: currentPage === 1 ? 0.5 : 1,
              cursor: currentPage === 1 ? "not-allowed" : "pointer"
            }}
          >
            Previous
          </button>

          <span style={styles.pagerInfo}>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
            style={{
              ...styles.pagerBtn,
              opacity: currentPage === totalPages ? 0.5 : 1,
              cursor: currentPage === totalPages ? "not-allowed" : "pointer"
            }}
          >
            Next
          </button>
        </div>
      </div>

      {selected && (
        <div
          style={styles.overlay}
          onClick={() => {
            if (!isSubmittingReservation) {
              closeReservationModal();
            }
          }}
        >
          <div style={styles.modalShell}>
            <div
              style={styles.modal}
              onClick={(e) => e.stopPropagation()}
            >
              {!reservationSubmitted ? (
                <>
                  <div style={styles.modalHeader}>
                    <div style={styles.modalHeaderText}>
                      <h3 style={styles.modalTitle}>Reserve Item</h3>
                      <p style={styles.modalSubtext}>
                        Review the item, choose a pickup day, and select an
                        available time slot.
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Close"
                      style={styles.closeButton}
                      onClick={closeReservationModal}
                      disabled={isSubmittingReservation}
                    >
                      ×
                    </button>
                  </div>

                  <div style={styles.modalBody}>
                    <div style={styles.reservationLayout}>
                      <div style={styles.reservationLeft}>
                        <div style={styles.reservationHero}>
                          <div style={styles.reservationHeroImageWrap}>
                            <img
                              src={getImageUrl(selected)}
                              alt={selected.Title || "Listing"}
                              style={styles.reservationHeroImg}
                            />
                          </div>

                          <div style={styles.reservationHeroBody}>
                            <div>
                              <h4 style={styles.reservationHeroTitle}>
                                {selected.Title}
                              </h4>

                              <div style={styles.reservationHeroMeta}>
                                {selected.Category && (
                                  <span style={styles.badge}>
                                    {selected.Category}
                                  </span>
                                )}
                                <span style={styles.badge}>
                                  {Number(selected.Quantity || 0)} left
                                </span>
                              </div>
                            </div>

                            <div style={styles.reservationHeroPrice}>
                              CA${Number(selected.UnitPrice || 0).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div style={styles.formSection}>
                          <h4 style={styles.sectionTitle}>1. Choose quantity</h4>
                          <p style={styles.sectionDescription}>
                            Select how many units you want to reserve.
                          </p>

                          <div style={styles.quantityRow}>
                            <div style={styles.quantityStepper}>
                              <button
                                type="button"
                                style={{
                                  ...styles.quantityButton,
                                  opacity: quantity <= 1 ? 0.5 : 1,
                                  cursor:
                                    quantity <= 1 ? "not-allowed" : "pointer"
                                }}
                                onClick={() =>
                                  setQuantity((prev) => Math.max(1, prev - 1))
                                }
                                disabled={quantity <= 1}
                              >
                                −
                              </button>

                              <div style={styles.quantityValueWrap}>
                                {quantity}
                              </div>

                              <button
                                type="button"
                                style={{
                                  ...styles.quantityButton,
                                  opacity:
                                    quantity >= Number(selected.Quantity || 0)
                                      ? 0.5
                                      : 1,
                                  cursor:
                                    quantity >= Number(selected.Quantity || 0)
                                      ? "not-allowed"
                                      : "pointer"
                                }}
                                onClick={() =>
                                  setQuantity((prev) =>
                                    Math.min(
                                      Number(selected.Quantity || 1),
                                      prev + 1
                                    )
                                  )
                                }
                                disabled={
                                  quantity >= Number(selected.Quantity || 0)
                                }
                              >
                                +
                              </button>
                            </div>

                            <div style={styles.helperText}>
                              Maximum available: {Number(selected.Quantity || 0)}
                            </div>
                          </div>
                        </div>

                        <div style={styles.formSection}>
                          <h4 style={styles.sectionTitle}>
                            2. Select pickup date
                          </h4>
                          <p style={styles.sectionDescription}>
                            Pickup must be within 7 days from today.
                          </p>

                          <div style={styles.dateInputWrap}>
                            <label style={styles.modalLabel}>
                              Pickup Date
                              <input
                                type="date"
                                value={pickupDate}
                                min={todayString}
                                max={maxPickupDate}
                                onChange={(e) => {
                                  setPickupDate(e.target.value);
                                  setPickupTime("");
                                }}
                                style={styles.modalInput}
                              />
                            </label>
                          </div>
                        </div>

                        <div style={styles.formSection}>
                          <h4 style={styles.sectionTitle}>
                            3. Select pickup time
                          </h4>
                          <p style={styles.sectionDescription}>
                            Available pickup window is{" "}
                            {formatTimeLabel(MIN_PICKUP_TIME)} to{" "}
                            {formatTimeLabel(MAX_PICKUP_TIME)}.
                          </p>

                          {availablePickupSlots.length > 0 ? (
                            <div style={styles.slotGrid}>
                              {availablePickupSlots.map((slot) => {
                                const isActive = pickupTime === slot;

                                return (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setPickupTime(slot)}
                                    style={{
                                      ...styles.slotButton,
                                      ...(isActive
                                        ? styles.slotButtonActive
                                        : {})
                                    }}
                                  >
                                    {formatTimeLabel(slot)}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div style={styles.noSlotsBox}>
                              No pickup times are available for the selected
                              date. Choose another date within the allowed
                              range.
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={styles.reservationRight}>
                        <div style={styles.notice}>
                          <b>***PLEASE READ***</b>
                          <br />
                          Pickup must be completed by the same customer who made
                          the reservation.
                          <br />
                          Pickup is only allowed within <b>1 week</b> of today
                          and only during <b>9:30 AM–4:00 PM</b>.
                          <br />
                          Location: <b>3640 11a St NE</b>. We accept cash or
                          card.
                        </div>

                        <div style={styles.pricingBox}>
                          <div>Unit Price: CA${unitPrice.toFixed(2)}</div>
                          <div>Quantity: {quantity}</div>
                          <div>
                            Pickup Date:{" "}
                            {pickupDate
                              ? formatDateLabel(pickupDate)
                              : "Not selected"}
                          </div>
                          <div>
                            Pickup Time:{" "}
                            {pickupTime
                              ? formatTimeLabel(pickupTime)
                              : "Not selected"}
                          </div>

                          <div style={styles.pricingTotal}>
                            Total: CA${total.toFixed(2)}
                          </div>
                        </div>

                        <div style={styles.modalActions}>
                          <button
                            style={{
                              ...styles.primaryButton,
                              opacity:
                                isReservationFormValid &&
                                !isSubmittingReservation
                                  ? 1
                                  : 0.6,
                              cursor:
                                isReservationFormValid &&
                                !isSubmittingReservation
                                  ? "pointer"
                                  : "not-allowed"
                            }}
                            onClick={() => void handleReserve()}
                            disabled={
                              !isReservationFormValid ||
                              isSubmittingReservation
                            }
                          >
                            {isSubmittingReservation
                              ? "Submitting..."
                              : "Submit Reservation"}
                          </button>

                          <button
                            style={styles.neutralButton}
                            onClick={closeReservationModal}
                            disabled={isSubmittingReservation}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div style={styles.modalHeader}>
                    <div style={styles.modalHeaderText}>
                      <h3 style={styles.modalTitle}>Reservation Submitted</h3>
                      <p style={styles.modalSubtext}>
                        Your reservation is now pending approval.
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Close"
                      style={styles.closeButton}
                      onClick={closeReservationModal}
                    >
                      ×
                    </button>
                  </div>

                  <div style={styles.modalBody}>
                    <div style={styles.successBox}>
                      <div style={styles.successIcon}>✓</div>

                      <div>
                        <h3 style={styles.successTitle}>
                          Reservation Submitted
                        </h3>
                        <p style={styles.successText}>
                          Your reservation has been submitted successfully and is
                          now pending approval.
                        </p>
                      </div>

                      <div style={styles.successSummary}>
                        <div>
                          <b>Item:</b> {selected.Title}
                        </div>
                        <div>
                          <b>Quantity:</b> {quantity}
                        </div>
                        <div>
                          <b>Pickup Date:</b> {formatDateLabel(pickupDate)}
                        </div>
                        <div>
                          <b>Pickup Time:</b> {formatTimeLabel(pickupTime)}
                        </div>
                        <div>
                          <b>Total:</b> CA${total.toFixed(2)}
                        </div>
                        <div>
                          <span style={styles.statusPill}>Pending Approval</span>
                        </div>
                      </div>

                      <p style={styles.successText}>
                        Pickup must be done within a week during business hours.
                        If not possible, please contact us to reschedule or
                        cancel the reservation. Thank you!
                      </p>
                    </div>

                    <div style={styles.modalActions}>
                      <button
                        style={styles.primaryButton}
                        onClick={closeReservationModal}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {editingItem && editForm && (
        <div
          style={styles.overlay}
          onClick={() => {
            if (!savingEdit) {
              closeEditModal();
            }
          }}
        >
          <div style={styles.modalShell}>
            <div
              style={{ ...styles.modal, ...styles.compactModal }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHeader}>
                <div style={styles.modalHeaderText}>
                  <h3 style={styles.modalTitle}>Edit Listing</h3>
                  <p style={styles.modalSubtext}>
                    Update the listing details below and save your changes.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close"
                  style={styles.closeButton}
                  onClick={closeEditModal}
                  disabled={savingEdit}
                >
                  ×
                </button>
              </div>

              <div style={styles.modalBody}>
                <div style={styles.editSection}>
                  <div style={styles.formGrid}>
                    <label style={{ ...styles.modalLabel, ...styles.fullWidth }}>
                      Title
                      <input
                        type="text"
                        maxLength={MAX_TITLE_LENGTH}
                        value={editForm.Title}
                        onChange={(e) =>
                          handleEditFieldChange("Title", e.target.value)
                        }
                        style={styles.modalInput}
                      />
                    </label>

                    <label style={{ ...styles.modalLabel, ...styles.fullWidth }}>
                      Description
                      <textarea
                        maxLength={MAX_DESCRIPTION_LENGTH}
                        value={editForm.Description}
                        onChange={(e) =>
                          handleEditFieldChange("Description", e.target.value)
                        }
                        style={styles.textarea}
                      />
                    </label>

                    <label style={styles.modalLabel}>
                      Quantity
                      <input
                        type="number"
                        min={0}
                        value={editForm.Quantity}
                        onChange={(e) =>
                          handleEditFieldChange("Quantity", e.target.value)
                        }
                        style={styles.modalInput}
                      />
                    </label>

                    <label style={styles.modalLabel}>
                      Category
                      <input
                        type="text"
                        maxLength={MAX_CATEGORY_LENGTH}
                        value={editForm.Category}
                        onChange={(e) =>
                          handleEditFieldChange("Category", e.target.value)
                        }
                        style={styles.modalInput}
                      />
                    </label>

                    <label style={styles.modalLabel}>
                      Original Price
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={editForm.OriginalPrice}
                        onChange={(e) =>
                          handleEditFieldChange("OriginalPrice", e.target.value)
                        }
                        style={styles.modalInput}
                      />
                    </label>

                    <label style={styles.modalLabel}>
                      Unit Price
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={editForm.UnitPrice}
                        onChange={(e) =>
                          handleEditFieldChange("UnitPrice", e.target.value)
                        }
                        style={styles.modalInput}
                      />
                    </label>
                  </div>

                  <div style={styles.modalActions}>
                    <button
                      style={{
                        ...styles.primaryButton,
                        opacity: savingEdit ? 0.7 : 1,
                        cursor: savingEdit ? "not-allowed" : "pointer"
                      }}
                      onClick={() => void handleEditSave()}
                      disabled={savingEdit}
                    >
                      {savingEdit ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      style={styles.neutralButton}
                      onClick={closeEditModal}
                      disabled={savingEdit}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingsPage;