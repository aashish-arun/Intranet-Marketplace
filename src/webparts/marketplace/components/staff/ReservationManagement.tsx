import * as React from "react";
import { ReservationService } from "../../services/ReservationService";

type ReservationStatus =
  | "Pending"
  | "Approved"
  | "WaitingToBePickedUp"
  | "Completed"
  | "Rejected"
  | "Cancelled";

interface IReservationItem {
  Id: number;
  Title?: string;
  ListingTitle?: string;
  Quantity?: number;
  UnitPrice?: number;
  OriginalPrice?: number;
  TotalPrice?: number;
  FinalPrice?: number;
  Category?: string;
  Description?: string;
  Status?: ReservationStatus | string;
  PickupDateTime?: string;
  Created?: string;
  ReservedBy?: {
    Title?: string;
    EMail?: string;
  };
  ApprovedBy?: {
    Title?: string;
    EMail?: string;
  };
  Listing?: {
    Id?: number;
    Title?: string;
  };
  PaymentMethod?: string;
  PaymentReference?: string;
  AttachmentFiles?: Array<{
    ServerRelativeUrl: string;
  }>;
}

interface IActionModalState {
  type: "approve" | "reject" | "complete" | "cancel" | null;
  item: IReservationItem | null;
}

const QUICK_FILTERS: Array<"All" | ReservationStatus> = [
  "All",
  "Pending",
  "Approved",
  "WaitingToBePickedUp",
  "Completed",
  "Rejected",
  "Cancelled"
];

const MIN_PICKUP_TIME = "09:30";
const MAX_PICKUP_TIME = "16:00";
const PICKUP_INTERVAL_MINUTES = 30;
const MAX_SEARCH_LENGTH = 120;
const MAX_PAYMENT_REFERENCE_LENGTH = 120;

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 20
  },
  heroCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 20,
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
    display: "flex",
    flexDirection: "column",
    gap: 18
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap"
  },
  titleWrap: {
    display: "flex",
    flexDirection: "column",
    gap: 4
  },
  title: {
    margin: 0,
    fontSize: 24,
    fontWeight: 700,
    color: "#111827"
  },
  subtitle: {
    margin: 0,
    fontSize: 14,
    color: "#667085",
    lineHeight: 1.5
  },
  resultText: {
    fontSize: 13,
    fontWeight: 700,
    color: "#475467"
  },

  controlsCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 14
  },
  quickFilterRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10
  },
  quickFilterBtn: {
    borderRadius: 999,
    border: "1px solid #d0d5dd",
    background: "#fff",
    color: "#344054",
    padding: "9px 14px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer"
  },
  quickFilterBtnActive: {
    border: "1px solid #1d4ed8",
    background: "#eff6ff",
    color: "#1d4ed8"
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
    fontWeight: 700,
    color: "#344054"
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d0d5dd",
    fontSize: 14,
    boxSizing: "border-box",
    background: "#fff",
    color: "#111827"
  },
  secondaryButton: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #d0d5dd",
    background: "#fff",
    color: "#344054",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600
  },
  primaryButton: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #1d4ed8",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700
  },
  neutralButton: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #d0d5dd",
    background: "#fff",
    color: "#344054",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600
  },
  dangerButton: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #fecdca",
    background: "#fff5f5",
    color: "#b42318",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700
  },

  listWrap: {
    display: "grid",
    gap: 14
  },
  reservationCard: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 14,
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)"
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap"
  },
  leftTop: {
    display: "flex",
    flexDirection: "column",
    gap: 6
  },
  itemTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#111827"
  },
  metaText: {
    fontSize: 13,
    color: "#667085",
    lineHeight: 1.5
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10
  },
  infoBox: {
    border: "1px solid #eef2f7",
    background: "#f8fafc",
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    lineHeight: 1.6,
    color: "#344054"
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "6px 10px",
    fontSize: 12,
    fontWeight: 800,
    border: "1px solid #d0d5dd",
    background: "#f8fafc",
    color: "#344054"
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "4px 8px",
    fontSize: 12,
    fontWeight: 700,
    border: "1px solid #e4e7ec",
    background: "#fff",
    color: "#475467"
  },
  actionRow: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap"
  },
  emptyState: {
    border: "1px solid #e5e7eb",
    background: "#fff",
    borderRadius: 18,
    padding: 28,
    textAlign: "center",
    color: "#667085",
    fontSize: 14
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
    maxWidth: 920,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    maxHeight: "calc(100vh - 48px)",
    border: "1px solid #eaecf0",
    boxShadow: "0 24px 60px rgba(15, 23, 42, 0.24)"
  },
  compactModal: {
    maxWidth: 720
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
    gap: 6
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
  modalLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)",
    gap: 20,
    alignItems: "start"
  },
  modalLeft: {
    display: "flex",
    flexDirection: "column",
    gap: 16
  },
  modalRight: {
    display: "flex",
    flexDirection: "column",
    gap: 14
  },
  panel: {
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    background: "#fff",
    padding: 16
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
  summaryCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    background: "#fcfcfd",
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12
  },
  summaryGrid: {
    display: "grid",
    gap: 8,
    fontSize: 14,
    color: "#344054",
    lineHeight: 1.6
  },
  row: {
    display: "flex",
    flexDirection: "column",
    gap: 6
  },
  modalLabel: {
    display: "flex",
    flexDirection: "column",
    fontWeight: 700,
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
  modalTextarea: {
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #d0d5dd",
    fontSize: 14,
    color: "#111827",
    background: "#fff",
    resize: "vertical",
    minHeight: 100,
    fontFamily: "inherit"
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
    fontWeight: 700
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
  noteBox: {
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
  modalActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 4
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
  }
};

const sanitizeSearch = (value: string): string => {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trimStart().slice(0, MAX_SEARCH_LENGTH);
};

const sanitizeText = (value: string, maxLength: number): string => {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLength);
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
  if (!timeString || !/^\d{2}:\d{2}$/.test(timeString)) return false;
  return timeString >= MIN_PICKUP_TIME && timeString <= MAX_PICKUP_TIME;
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

const formatDateLabel = (dateString?: string): string => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

const formatDateTimeLabel = (dateString?: string): string => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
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

const getStatusStyle = (status?: string): React.CSSProperties => {
  switch (status) {
    case "Pending":
      return {
        background: "#fffaeb",
        color: "#b54708",
        border: "1px solid #fedf89"
      };
    case "Approved":
    case "WaitingToBePickedUp":
      return {
        background: "#eff8ff",
        color: "#175cd3",
        border: "1px solid #b2ddff"
      };
    case "Completed":
      return {
        background: "#ecfdf3",
        color: "#027a48",
        border: "1px solid #abefc6"
      };
    case "Rejected":
    case "Cancelled":
      return {
        background: "#fef3f2",
        color: "#b42318",
        border: "1px solid #fecdca"
      };
    default:
      return {};
  }
};

const ReservationManagement: React.FC = () => {
  const [reservations, setReservations] = React.useState<IReservationItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchText, setSearchText] = React.useState<string>("");
  const [statusFilter, setStatusFilter] = React.useState<string>("All");
  const [actionModal, setActionModal] = React.useState<IActionModalState>({
    type: null,
    item: null
  });
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [actionSuccess, setActionSuccess] = React.useState<boolean>(false);

  const [approvalPickupDate, setApprovalPickupDate] = React.useState<string>("");
  const [approvalPickupTime, setApprovalPickupTime] = React.useState<string>("");

  const [rejectionReason, setRejectionReason] = React.useState<string>("");
  const [cancellationReason, setCancellationReason] = React.useState<string>("");

  const [paymentMethod, setPaymentMethod] = React.useState<string>("Cash");
  const [paymentReference, setPaymentReference] = React.useState<string>("");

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
    () => getAvailablePickupSlots(approvalPickupDate, allPickupSlots),
    [approvalPickupDate, allPickupSlots]
  );

  const loadReservations = React.useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      const data = await (ReservationService as any).getReservations();
      setReservations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("[ReservationManagement] failed to load reservations", error);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadReservations();
  }, [loadReservations]);

  React.useEffect(() => {
    if (approvalPickupTime && !availablePickupSlots.includes(approvalPickupTime)) {
      setApprovalPickupTime("");
    }
  }, [approvalPickupTime, availablePickupSlots]);

  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !isSubmitting && actionModal.type) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [actionModal.type, isSubmitting]);

  const filteredReservations = React.useMemo(() => {
    const safeSearch = sanitizeSearch(searchText).toLowerCase();

    return reservations.filter((item) => {
      const title = String(item.ListingTitle || item.Title || "").toLowerCase();
      const customer = String(item.ReservedBy?.Title || "").toLowerCase();
      const email = String(item.ReservedBy?.EMail || "").toLowerCase();
      const status = String(item.Status || "");
      const category = String(item.Category || "").toLowerCase();

      const matchesSearch =
        !safeSearch ||
        title.includes(safeSearch) ||
        customer.includes(safeSearch) ||
        email.includes(safeSearch) ||
        category.includes(safeSearch) ||
        String(item.Id || "").includes(safeSearch);

      const matchesStatus =
        statusFilter === "All" || String(status) === String(statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [reservations, searchText, statusFilter]);

  const counts = React.useMemo(() => {
    return {
      all: reservations.length,
      pending: reservations.filter((item) => item.Status === "Pending").length,
      approved: reservations.filter((item) => item.Status === "Approved").length,
      waiting: reservations.filter((item) => item.Status === "WaitingToBePickedUp").length,
      completed: reservations.filter((item) => item.Status === "Completed").length
    };
  }, [reservations]);

  const closeModal = (): void => {
    setActionModal({ type: null, item: null });
    setActionSuccess(false);
    setIsSubmitting(false);
    setApprovalPickupDate(todayString);
    setApprovalPickupTime("");
    setRejectionReason("");
    setCancellationReason("");
    setPaymentMethod("Cash");
    setPaymentReference("");
  };

  const openModal = (
    type: IActionModalState["type"],
    item: IReservationItem
  ): void => {
    setActionModal({ type, item });
    setActionSuccess(false);
    setIsSubmitting(false);
    setApprovalPickupDate(todayString);
    setApprovalPickupTime("");
    setRejectionReason("");
    setCancellationReason("");
    setPaymentMethod("Cash");
    setPaymentReference("");
  };

  const refreshOne = (updatedId: number, updates: Partial<IReservationItem>): void => {
    setReservations((prev) =>
      prev.map((item) => (item.Id === updatedId ? { ...item, ...updates } : item))
    );
  };

  const handleApprove = async (): Promise<void> => {
    const item = actionModal.item;
    if (!item) return;

    if (!approvalPickupDate || !approvalPickupTime) {
      alert("❗ Please select pickup date and time.");
      return;
    }

    if (!isPickupDateWithinAllowedRange(approvalPickupDate)) {
      alert("❗ Pickup date must be within the next 7 days.");
      return;
    }

    if (!isPickupTimeWithinAllowedRange(approvalPickupTime)) {
      alert("❗ Pickup time must be between 9:30 AM and 4:00 PM.");
      return;
    }

    if (!availablePickupSlots.includes(approvalPickupTime)) {
      alert("❗ Please select one of the available time slots.");
      return;
    }

    try {
      setIsSubmitting(true);

      const pickupDateTime = new Date(
        `${approvalPickupDate}T${approvalPickupTime}`
      ).toISOString();

      if (typeof (ReservationService as any).approveReservation === "function") {
        await (ReservationService as any).approveReservation(item.Id, pickupDateTime);
      } else if (typeof (ReservationService as any).updateReservationStatus === "function") {
        await (ReservationService as any).updateReservationStatus(item.Id, "WaitingToBePickedUp", {
          PickupDateTime: pickupDateTime
        });
      } else if (typeof (ReservationService as any).updateReservation === "function") {
        await (ReservationService as any).updateReservation(item.Id, {
          Status: "WaitingToBePickedUp",
          PickupDateTime: pickupDateTime
        });
      } else {
        throw new Error("No approval method found in ReservationService.");
      }

      refreshOne(item.Id, {
        Status: "WaitingToBePickedUp",
        PickupDateTime: pickupDateTime
      });

      setActionSuccess(true);
    } catch (error) {
      console.error("[ReservationManagement] approve failed", error);
      alert("❗ Failed to approve reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async (): Promise<void> => {
    const item = actionModal.item;
    if (!item) return;

    try {
      setIsSubmitting(true);

      const safeReason = sanitizeText(rejectionReason, 500);

      if (typeof (ReservationService as any).rejectReservation === "function") {
        await (ReservationService as any).rejectReservation(item.Id, safeReason);
      } else if (typeof (ReservationService as any).updateReservationStatus === "function") {
        await (ReservationService as any).updateReservationStatus(item.Id, "Rejected", {
          RejectionReason: safeReason
        });
      } else if (typeof (ReservationService as any).updateReservation === "function") {
        await (ReservationService as any).updateReservation(item.Id, {
          Status: "Rejected",
          RejectionReason: safeReason
        });
      } else {
        throw new Error("No rejection method found in ReservationService.");
      }

      refreshOne(item.Id, {
        Status: "Rejected"
      });

      setActionSuccess(true);
    } catch (error) {
      console.error("[ReservationManagement] reject failed", error);
      alert("❗ Failed to reject reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (): Promise<void> => {
    const item = actionModal.item;
    if (!item) return;

    try {
      setIsSubmitting(true);

      const safeReason = sanitizeText(cancellationReason, 500);

      if (typeof (ReservationService as any).cancelReservation === "function") {
        await (ReservationService as any).cancelReservation(item.Id, safeReason);
      } else if (typeof (ReservationService as any).updateReservationStatus === "function") {
        await (ReservationService as any).updateReservationStatus(item.Id, "Cancelled", {
          CancellationReason: safeReason
        });
      } else if (typeof (ReservationService as any).updateReservation === "function") {
        await (ReservationService as any).updateReservation(item.Id, {
          Status: "Cancelled",
          CancellationReason: safeReason
        });
      } else {
        throw new Error("No cancellation method found in ReservationService.");
      }

      refreshOne(item.Id, {
        Status: "Cancelled"
      });

      setActionSuccess(true);
    } catch (error) {
      console.error("[ReservationManagement] cancel failed", error);
      alert("❗ Failed to cancel reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async (): Promise<void> => {
    const item = actionModal.item;
    if (!item) return;

    const safeReference = sanitizeText(
      paymentReference,
      MAX_PAYMENT_REFERENCE_LENGTH
    );

    try {
      setIsSubmitting(true);

      if (typeof (ReservationService as any).completeReservation === "function") {
        await (ReservationService as any).completeReservation(item.Id, {
          PaymentMethod: paymentMethod,
          PaymentReference: safeReference
        });
      } else if (typeof (ReservationService as any).markReservationCompleted === "function") {
        await (ReservationService as any).markReservationCompleted(item.Id, {
          PaymentMethod: paymentMethod,
          PaymentReference: safeReference
        });
      } else if (typeof (ReservationService as any).updateReservationStatus === "function") {
        await (ReservationService as any).updateReservationStatus(item.Id, "Completed", {
          PaymentMethod: paymentMethod,
          PaymentReference: safeReference
        });
      } else if (typeof (ReservationService as any).updateReservation === "function") {
        await (ReservationService as any).updateReservation(item.Id, {
          Status: "Completed",
          PaymentMethod: paymentMethod,
          PaymentReference: safeReference
        });
      } else {
        throw new Error("No completion method found in ReservationService.");
      }

      refreshOne(item.Id, {
        Status: "Completed",
        PaymentMethod: paymentMethod,
        PaymentReference: safeReference
      });

      setActionSuccess(true);
    } catch (error) {
      console.error("[ReservationManagement] complete failed", error);
      alert("❗ Failed to complete reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentItem = actionModal.item;
  const itemTitle = currentItem?.ListingTitle || currentItem?.Title || "Reservation";
  const unitPrice = Number(currentItem?.FinalPrice || currentItem?.UnitPrice || 0);
  const quantity = Number(currentItem?.Quantity || 0);
  const totalPrice =
    Number(currentItem?.TotalPrice || 0) > 0
      ? Number(currentItem?.TotalPrice || 0)
      : unitPrice * quantity;

  const renderActionButtons = (item: IReservationItem): React.ReactNode => {
    const status = String(item.Status || "");

    if (status === "Pending") {
      return (
        <div style={styles.actionRow}>
          <button
            style={styles.primaryButton}
            onClick={() => openModal("approve", item)}
          >
            Approve
          </button>
          <button
            style={styles.dangerButton}
            onClick={() => openModal("reject", item)}
          >
            Reject
          </button>
          <button
            style={styles.neutralButton}
            onClick={() => openModal("cancel", item)}
          >
            Cancel
          </button>
        </div>
      );
    }

    if (status === "Approved" || status === "WaitingToBePickedUp") {
      return (
        <div style={styles.actionRow}>
          <button
            style={styles.primaryButton}
            onClick={() => openModal("complete", item)}
          >
            Mark Complete
          </button>
          <button
            style={styles.neutralButton}
            onClick={() => openModal("approve", item)}
          >
            Reschedule Pickup
          </button>
          <button
            style={styles.dangerButton}
            onClick={() => openModal("cancel", item)}
          >
            Cancel
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <div style={styles.page}>
      <div style={styles.heroCard}>
        <div style={styles.headerRow}>
          <div style={styles.titleWrap}>
            <h2 style={styles.title}>Reservation Management</h2>
            <p style={styles.subtitle}>
              Review customer reservations, assign pickup times, and complete or
              close requests using the same clean workflow style as the customer
              listing experience.
            </p>
          </div>

          <div style={styles.resultText}>
            {loading ? "Loading..." : `${filteredReservations.length} reservations`}
          </div>
        </div>

        <div style={styles.metaGrid}>
          <div style={styles.infoBox}>
            <b>Pending</b>
            <br />
            {counts.pending}
          </div>
          <div style={styles.infoBox}>
            <b>Approved / Ready</b>
            <br />
            {counts.approved + counts.waiting}
          </div>
          <div style={styles.infoBox}>
            <b>Completed</b>
            <br />
            {counts.completed}
          </div>
          <div style={styles.infoBox}>
            <b>Total Reservations</b>
            <br />
            {counts.all}
          </div>
        </div>
      </div>

      <div style={styles.controlsCard}>
        <div style={styles.quickFilterRow}>
          {QUICK_FILTERS.map((filter) => {
            const isActive = statusFilter === filter;
            return (
              <button
                key={filter}
                style={{
                  ...styles.quickFilterBtn,
                  ...(isActive ? styles.quickFilterBtnActive : {})
                }}
                onClick={() => setStatusFilter(filter)}
              >
                {filter === "WaitingToBePickedUp" ? "Ready for Pickup" : filter}
              </button>
            );
          })}
        </div>

        <div style={styles.filterGrid}>
          <div style={styles.fieldWrap}>
            <label style={styles.label}>Search</label>
            <input
              type="text"
              placeholder="Search by reservation #, item, customer, or email"
              value={searchText}
              onChange={(e) => setSearchText(sanitizeSearch(e.target.value))}
              style={styles.input}
            />
          </div>

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={styles.input}
            >
              {QUICK_FILTERS.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === "WaitingToBePickedUp" ? "Ready for Pickup" : filter}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Actions</label>
            <button
              style={styles.secondaryButton}
              onClick={() => {
                setSearchText("");
                setStatusFilter("All");
              }}
            >
              Reset Filters
            </button>
          </div>

          <div style={styles.fieldWrap}>
            <label style={styles.label}>Refresh</label>
            <button
              style={styles.secondaryButton}
              onClick={() => void loadReservations()}
            >
              Reload Reservations
            </button>
          </div>
        </div>
      </div>

      <div style={styles.listWrap}>
        {loading ? (
          <div style={styles.emptyState}>Loading reservations...</div>
        ) : filteredReservations.length === 0 ? (
          <div style={styles.emptyState}>
            No reservations found for the current search and filter settings.
          </div>
        ) : (
          filteredReservations.map((item) => (
            <div key={item.Id} style={styles.reservationCard}>
              <div style={styles.topRow}>
                <div style={styles.leftTop}>
                  <h3 style={styles.itemTitle}>
                    {item.ListingTitle || item.Title || "Untitled Reservation"}
                  </h3>

                  <div style={styles.metaText}>
                    Reservation #{item.Id} · Customer:{" "}
                    <b>{item.ReservedBy?.Title || "Unknown"}</b>
                    {item.ReservedBy?.EMail ? ` · ${item.ReservedBy.EMail}` : ""}
                  </div>
                </div>

                <span
                  style={{
                    ...styles.statusPill,
                    ...getStatusStyle(String(item.Status || ""))
                  }}
                >
                  {item.Status === "WaitingToBePickedUp"
                    ? "Ready for Pickup"
                    : item.Status || "Unknown"}
                </span>
              </div>

              <div style={styles.metaGrid}>
                <div style={styles.infoBox}>
                  <b>Item Details</b>
                  <br />
                  Category: {item.Category || "—"}
                  <br />
                  Quantity: {item.Quantity || 0}
                  <br />
                  Unit Price: CA${Number(item.FinalPrice || item.UnitPrice || 0).toFixed(2)}
                </div>

                <div style={styles.infoBox}>
                  <b>Pickup</b>
                  <br />
                  {formatDateTimeLabel(item.PickupDateTime)}
                </div>

                <div style={styles.infoBox}>
                  <b>Created</b>
                  <br />
                  {formatDateTimeLabel(item.Created)}
                </div>

                <div style={styles.infoBox}>
                  <b>Total</b>
                  <br />
                  CA$
                  {Number(
                    item.TotalPrice ||
                      Number(item.FinalPrice || item.UnitPrice || 0) *
                        Number(item.Quantity || 0)
                  ).toFixed(2)}
                </div>
              </div>

              {item.Description && (
                <div style={styles.metaText}>{item.Description}</div>
              )}

              {renderActionButtons(item)}
            </div>
          ))
        )}
      </div>

      {actionModal.type && currentItem && (
        <div
          style={styles.overlay}
          onClick={() => {
            if (!isSubmitting) closeModal();
          }}
        >
          <div style={styles.modalShell}>
            <div
              style={{
                ...styles.modal,
                ...(actionModal.type === "reject" || actionModal.type === "cancel"
                  ? styles.compactModal
                  : {})
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {!actionSuccess ? (
                <>
                  <div style={styles.modalHeader}>
                    <div style={styles.modalHeaderText}>
                      <h3 style={styles.modalTitle}>
                        {actionModal.type === "approve" && "Approve Reservation"}
                        {actionModal.type === "reject" && "Reject Reservation"}
                        {actionModal.type === "complete" && "Complete Reservation"}
                        {actionModal.type === "cancel" && "Cancel Reservation"}
                      </h3>
                      <p style={styles.modalSubtext}>
                        {actionModal.type === "approve" &&
                          "Review the reservation, confirm a pickup date, and select an available time slot."}
                        {actionModal.type === "reject" &&
                          "Close this request and optionally add a short note for your records."}
                        {actionModal.type === "complete" &&
                          "Record the payment details and mark this reservation as completed."}
                        {actionModal.type === "cancel" &&
                          "Cancel this reservation and optionally add a short reason for your records."}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Close"
                      style={styles.closeButton}
                      onClick={closeModal}
                      disabled={isSubmitting}
                    >
                      ×
                    </button>
                  </div>

                  <div style={styles.modalBody}>
                    {(actionModal.type === "approve" ||
                      actionModal.type === "complete") && (
                      <div style={styles.modalLayout}>
                        <div style={styles.modalLeft}>
                          <div style={styles.summaryCard}>
                            <h4 style={styles.sectionTitle}>Reservation Summary</h4>

                            <div style={styles.summaryGrid}>
                              <div>
                                <b>Item:</b> {itemTitle}
                              </div>
                              <div>
                                <b>Reservation #:</b> {currentItem.Id}
                              </div>
                              <div>
                                <b>Customer:</b> {currentItem.ReservedBy?.Title || "—"}
                              </div>
                              <div>
                                <b>Email:</b> {currentItem.ReservedBy?.EMail || "—"}
                              </div>
                              <div>
                                <b>Quantity:</b> {quantity}
                              </div>
                              <div>
                                <b>Current Status:</b>{" "}
                                {currentItem.Status === "WaitingToBePickedUp"
                                  ? "Ready for Pickup"
                                  : currentItem.Status || "—"}
                              </div>
                              <div>
                                <b>Existing Pickup:</b>{" "}
                                {formatDateTimeLabel(currentItem.PickupDateTime)}
                              </div>
                            </div>
                          </div>

                          {actionModal.type === "approve" && (
                            <>
                              <div style={styles.panel}>
                                <h4 style={styles.sectionTitle}>
                                  1. Select pickup date
                                </h4>
                                <p style={styles.sectionDescription}>
                                  Pickup must be scheduled within 7 days from
                                  today.
                                </p>

                                <div style={styles.row}>
                                  <label style={styles.modalLabel}>
                                    Pickup Date
                                    <input
                                      type="date"
                                      value={approvalPickupDate}
                                      min={todayString}
                                      max={maxPickupDate}
                                      onChange={(e) => {
                                        setApprovalPickupDate(e.target.value);
                                        setApprovalPickupTime("");
                                      }}
                                      style={styles.modalInput}
                                    />
                                  </label>
                                </div>
                              </div>

                              <div style={styles.panel}>
                                <h4 style={styles.sectionTitle}>
                                  2. Select pickup time
                                </h4>
                                <p style={styles.sectionDescription}>
                                  Available pickup window is{" "}
                                  {formatTimeLabel(MIN_PICKUP_TIME)} to{" "}
                                  {formatTimeLabel(MAX_PICKUP_TIME)}.
                                </p>

                                {availablePickupSlots.length > 0 ? (
                                  <div style={styles.slotGrid}>
                                    {availablePickupSlots.map((slot) => {
                                      const isActive =
                                        approvalPickupTime === slot;

                                      return (
                                        <button
                                          key={slot}
                                          type="button"
                                          onClick={() =>
                                            setApprovalPickupTime(slot)
                                          }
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
                                    No pickup times are available for the
                                    selected date. Choose another date within
                                    the allowed range.
                                  </div>
                                )}
                              </div>
                            </>
                          )}

                          {actionModal.type === "complete" && (
                            <div style={styles.panel}>
                              <h4 style={styles.sectionTitle}>
                                Payment Information
                              </h4>
                              <p style={styles.sectionDescription}>
                                Record how the customer completed the purchase.
                              </p>

                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    "repeat(auto-fit, minmax(220px, 1fr))",
                                  gap: 12,
                                  marginTop: 14
                                }}
                              >
                                <label style={styles.modalLabel}>
                                  Payment Method
                                  <select
                                    value={paymentMethod}
                                    onChange={(e) =>
                                      setPaymentMethod(e.target.value)
                                    }
                                    style={styles.modalInput}
                                  >
                                    <option value="Cash">Cash</option>
                                    <option value="Card">Card</option>
                                  </select>
                                </label>

                                <label style={styles.modalLabel}>
                                  Payment Reference
                                  <input
                                    type="text"
                                    placeholder="Optional reference"
                                    value={paymentReference}
                                    maxLength={MAX_PAYMENT_REFERENCE_LENGTH}
                                    onChange={(e) =>
                                      setPaymentReference(
                                        sanitizeText(
                                          e.target.value,
                                          MAX_PAYMENT_REFERENCE_LENGTH
                                        )
                                      )
                                    }
                                    style={styles.modalInput}
                                  />
                                </label>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={styles.modalRight}>
                          <div style={styles.noteBox}>
                            <b>Staff Notes</b>
                            <br />
                            {actionModal.type === "approve" &&
                              "Use this flow to confirm when the customer can pick up the item. The dialog is centered and follows the same polished structure as the customer ListingPage reservation popup."}
                            {actionModal.type === "complete" &&
                              "Mark the reservation complete only after pickup and payment have been confirmed."}
                          </div>

                          <div style={styles.pricingBox}>
                            <div>Unit Price: CA${unitPrice.toFixed(2)}</div>
                            <div>Quantity: {quantity}</div>

                            {actionModal.type === "approve" && (
                              <>
                                <div>
                                  Pickup Date:{" "}
                                  {approvalPickupDate
                                    ? formatDateLabel(approvalPickupDate)
                                    : "Not selected"}
                                </div>
                                <div>
                                  Pickup Time:{" "}
                                  {approvalPickupTime
                                    ? formatTimeLabel(approvalPickupTime)
                                    : "Not selected"}
                                </div>
                              </>
                            )}

                            {actionModal.type === "complete" && (
                              <>
                                <div>Payment Method: {paymentMethod}</div>
                                <div>
                                  Payment Reference:{" "}
                                  {paymentReference || "Not provided"}
                                </div>
                              </>
                            )}

                            <div style={styles.pricingTotal}>
                              Total: CA${totalPrice.toFixed(2)}
                            </div>
                          </div>

                          <div style={styles.modalActions}>
                            {actionModal.type === "approve" && (
                              <button
                                style={{
                                  ...styles.primaryButton,
                                  opacity:
                                    approvalPickupDate &&
                                    approvalPickupTime &&
                                    !isSubmitting
                                      ? 1
                                      : 0.6,
                                  cursor:
                                    approvalPickupDate &&
                                    approvalPickupTime &&
                                    !isSubmitting
                                      ? "pointer"
                                      : "not-allowed"
                                }}
                                onClick={() => void handleApprove()}
                                disabled={
                                  !approvalPickupDate ||
                                  !approvalPickupTime ||
                                  isSubmitting
                                }
                              >
                                {isSubmitting ? "Saving..." : "Confirm Approval"}
                              </button>
                            )}

                            {actionModal.type === "complete" && (
                              <button
                                style={{
                                  ...styles.primaryButton,
                                  opacity: isSubmitting ? 0.7 : 1,
                                  cursor: isSubmitting
                                    ? "not-allowed"
                                    : "pointer"
                                }}
                                onClick={() => void handleComplete()}
                                disabled={isSubmitting}
                              >
                                {isSubmitting ? "Saving..." : "Mark Complete"}
                              </button>
                            )}

                            <button
                              style={styles.neutralButton}
                              onClick={closeModal}
                              disabled={isSubmitting}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {(actionModal.type === "reject" ||
                      actionModal.type === "cancel") && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div style={styles.summaryCard}>
                          <h4 style={styles.sectionTitle}>Reservation Summary</h4>

                          <div style={styles.summaryGrid}>
                            <div>
                              <b>Item:</b> {itemTitle}
                            </div>
                            <div>
                              <b>Reservation #:</b> {currentItem.Id}
                            </div>
                            <div>
                              <b>Customer:</b> {currentItem.ReservedBy?.Title || "—"}
                            </div>
                            <div>
                              <b>Status:</b>{" "}
                              {currentItem.Status === "WaitingToBePickedUp"
                                ? "Ready for Pickup"
                                : currentItem.Status || "—"}
                            </div>
                          </div>
                        </div>

                        <div style={styles.panel}>
                          <h4 style={styles.sectionTitle}>
                            {actionModal.type === "reject"
                              ? "Reason for rejection"
                              : "Reason for cancellation"}
                          </h4>
                          <p style={styles.sectionDescription}>
                            This is optional, but helpful for internal tracking.
                          </p>

                          <div style={{ marginTop: 14 }}>
                            <label style={styles.modalLabel}>
                              Notes
                              <textarea
                                value={
                                  actionModal.type === "reject"
                                    ? rejectionReason
                                    : cancellationReason
                                }
                                onChange={(e) =>
                                  actionModal.type === "reject"
                                    ? setRejectionReason(e.target.value)
                                    : setCancellationReason(e.target.value)
                                }
                                style={styles.modalTextarea}
                                placeholder="Add an optional note..."
                              />
                            </label>
                          </div>
                        </div>

                        <div style={styles.modalActions}>
                          {actionModal.type === "reject" ? (
                            <button
                              style={{
                                ...styles.dangerButton,
                                opacity: isSubmitting ? 0.7 : 1,
                                cursor: isSubmitting
                                  ? "not-allowed"
                                  : "pointer"
                              }}
                              onClick={() => void handleReject()}
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? "Saving..." : "Reject Reservation"}
                            </button>
                          ) : (
                            <button
                              style={{
                                ...styles.dangerButton,
                                opacity: isSubmitting ? 0.7 : 1,
                                cursor: isSubmitting
                                  ? "not-allowed"
                                  : "pointer"
                              }}
                              onClick={() => void handleCancel()}
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? "Saving..." : "Cancel Reservation"}
                            </button>
                          )}

                          <button
                            style={styles.neutralButton}
                            onClick={closeModal}
                            disabled={isSubmitting}
                          >
                            Back
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div style={styles.modalHeader}>
                    <div style={styles.modalHeaderText}>
                      <h3 style={styles.modalTitle}>Action Completed</h3>
                      <p style={styles.modalSubtext}>
                        The reservation has been updated successfully.
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Close"
                      style={styles.closeButton}
                      onClick={closeModal}
                    >
                      ×
                    </button>
                  </div>

                  <div style={styles.modalBody}>
                    <div style={styles.successBox}>
                      <div style={styles.successIcon}>✓</div>

                      <div>
                        <h3 style={styles.successTitle}>Update Saved</h3>
                        <p style={styles.successText}>
                          Reservation #{currentItem.Id} for <b>{itemTitle}</b> has
                          been updated.
                        </p>
                      </div>

                      <p style={styles.successText}>
                        {actionModal.type === "approve" &&
                          "The customer can now be notified that the reservation is ready for pickup at the selected date and time."}
                        {actionModal.type === "reject" &&
                          "The reservation has been marked as rejected."}
                        {actionModal.type === "cancel" &&
                          "The reservation has been marked as cancelled."}
                        {actionModal.type === "complete" &&
                          "The reservation has been marked as completed and payment details were recorded."}
                      </p>

                      <div style={styles.modalActions}>
                        <button style={styles.primaryButton} onClick={closeModal}>
                          Done
                        </button>
                        <button
                          style={styles.neutralButton}
                          onClick={() => {
                            closeModal();
                            void loadReservations();
                          }}
                        >
                          Refresh List
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReservationManagement;