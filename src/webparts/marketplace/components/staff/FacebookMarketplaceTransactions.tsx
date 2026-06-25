import * as React from "react";
import { useMemo, useState } from "react";
import { ListingService } from "../../services/ListingService";
import {
  ICreateFacebookMarketplaceTransactionInput,
  TransactionService
} from "../../services/TransactionService";
import StaffFeedback, {
  IStaffFeedbackMessage
} from "../shared/StaffFeedback";

const MAX_TEXT_LENGTH = 200;
const MAX_LONG_TEXT_LENGTH = 1000;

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
  subtitle: {
    margin: 0,
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.5
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14
  },
  fieldFull: {
    gridColumn: "1 / -1"
  },
  label: {
    display: "block",
    marginBottom: 6,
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
    outline: "none",
    background: "#fff",
    color: "#111827",
    boxSizing: "border-box"
  },
  textarea: {
    width: "100%",
    minHeight: 96,
    border: "1px solid #d1d5db",
    borderRadius: 10,
    padding: "10px 12px",
    fontSize: 14,
    outline: "none",
    background: "#fff",
    color: "#111827",
    boxSizing: "border-box",
    resize: "vertical"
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
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  buttonDisabled: {
    border: "1px solid #e5e7eb",
    background: "#f3f4f6",
    color: "#9ca3af",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "not-allowed",
    whiteSpace: "nowrap"
  },
  secondaryButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#374151",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  helperCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    background: "#fafafa",
    padding: 12
  },
  helperLabel: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: 700,
    textTransform: "uppercase",
    marginBottom: 4
  },
  helperValue: {
    fontSize: 18,
    fontWeight: 700,
    color: "#111827"
  }
};

const sanitizeText = (
  value: string,
  maxLength: number = MAX_TEXT_LENGTH
): string => {
  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trimStart()
    .slice(0, maxLength);
};

const sanitizeMoneyInput = (value: string): string => {
  const cleaned = value.replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("")}`;
};

const getTodayLocalDateTimeString = (): string => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

const FacebookMarketplaceTransactions: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [selectedListingId, setSelectedListingId] = useState<string>("");
  const [listingTitle, setListingTitle] = useState("");
  const [category, setCategory] = useState("Miscellaneous");
  const [quantity, setQuantity] = useState<number>(1);
  const [originalPrice, setOriginalPrice] = useState<string>("0");
  const [unitPrice, setUnitPrice] = useState<string>("0");
  const [finalPrice, setFinalPrice] = useState<string>("0");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentReference, setPaymentReference] = useState("");
  const [transactionDateTime, setTransactionDateTime] = useState(
    getTodayLocalDateTimeString()
  );
  const [externalCustomerName, setExternalCustomerName] = useState("");
  const [externalCustomerContact, setExternalCustomerContact] = useState("");
  const [externalNotes, setExternalNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<IStaffFeedbackMessage | null>(null);

  React.useEffect(() => {
    const loadListings = async (): Promise<void> => {
      try {
        const data = await ListingService.getListings();
        setListings(Array.isArray(data) ? data : []);

        if (!Array.isArray(data)) {
          setFeedback({
            tone: "warning",
            title: "Listings could not be fully loaded",
            message: "You can still enter a transaction manually."
          });
        }
      } catch {
        setListings([]);
        setFeedback({
          tone: "error",
          title: "Unable to load listings",
          message: "You can still enter a transaction manually."
        });
      }
    };

    void loadListings();
  }, []);

  const numericOriginalPrice = Number(originalPrice || 0);
  const numericUnitPrice = Number(unitPrice || 0);
  const numericFinalPrice = Number(finalPrice || 0);

  const totalPrice = useMemo(
    () => Number((numericFinalPrice * quantity).toFixed(2)),
    [numericFinalPrice, quantity]
  );

  const handleListingChange = (value: string): void => {
    setSelectedListingId(value);

    const selected = listings.find((item) => String(item.Id) === value);

    if (!selected) {
      return;
    }

    setListingTitle(String(selected.Title || ""));
    setCategory(String(selected.Category || "Miscellaneous"));
    setOriginalPrice(String(Number(selected.OriginalPrice || 0)));
    setUnitPrice(String(Number(selected.UnitPrice || 0)));
    setFinalPrice(String(Number(selected.UnitPrice || 0)));
  };

  const clearForm = (): void => {
    setSelectedListingId("");
    setListingTitle("");
    setCategory("Miscellaneous");
    setQuantity(1);
    setOriginalPrice("0");
    setUnitPrice("0");
    setFinalPrice("0");
    setPaymentMethod("Cash");
    setPaymentReference("");
    setTransactionDateTime(getTodayLocalDateTimeString());
    setExternalCustomerName("");
    setExternalCustomerContact("");
    setExternalNotes("");
  };

  const validate = (): boolean => {
    if (!listingTitle.trim()) {
      setFeedback({
        tone: "warning",
        title: "Listing title is required"
      });
      return false;
    }

    if (!externalCustomerName.trim()) {
      setFeedback({
        tone: "warning",
        title: "Customer name is required"
      });
      return false;
    }

    if (quantity <= 0) {
      setFeedback({
        tone: "warning",
        title: "Invalid quantity",
        message: "Quantity must be greater than 0."
      });
      return false;
    }

    if (numericFinalPrice <= 0) {
      setFeedback({
        tone: "warning",
        title: "Invalid final price",
        message: "Final price must be greater than 0."
      });
      return false;
    }

    if (!paymentMethod.trim()) {
      setFeedback({
        tone: "warning",
        title: "Payment method is required"
      });
      return false;
    }

    return true;
  };

  const createTransaction = async (): Promise<void> => {
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const payload: ICreateFacebookMarketplaceTransactionInput = {
        ListingId: selectedListingId ? Number(selectedListingId) : null,
        ListingTitle: listingTitle.trim(),
        Quantity: quantity,
        OriginalPrice: Number(numericOriginalPrice.toFixed(2)),
        UnitPrice: Number(numericUnitPrice.toFixed(2)),
        FinalPrice: Number(numericFinalPrice.toFixed(2)),
        TotalPrice: totalPrice,
        PaymentMethod: paymentMethod,
        PaymentReference: paymentReference.trim(),
        TransactionDate: new Date(transactionDateTime).toISOString(),
        ExternalCustomerName: externalCustomerName.trim(),
        ExternalCustomerContact: externalCustomerContact.trim(),
        ExternalNotes: externalNotes.trim()
      };

      await TransactionService.createFacebookMarketplaceTransaction(payload);

      setFeedback({
        tone: "success",
        title: "Facebook Marketplace transaction created",
        message: "The transaction has been saved successfully."
      });

      clearForm();
    } catch (err) {
      setFeedback({
        tone: "error",
        title: "Failed to create Facebook Marketplace transaction",
        message: err instanceof Error ? err.message : "Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div style={styles.wrapper}>
        <h3 style={styles.header}>Facebook Transactions</h3>

        <div style={styles.formGrid}>
          <div>
            <label style={styles.label}>Existing Listing (Optional)</label>
            <select
              style={styles.input}
              value={selectedListingId}
              onChange={(e) => handleListingChange(e.target.value)}
            >
              <option value="">Manual entry</option>
              {listings.map((listing) => (
                <option key={listing.Id} value={String(listing.Id)}>
                  {listing.Title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={styles.label}>Listing Title</label>
            <input
              style={styles.input}
              value={listingTitle}
              onChange={(e) => setListingTitle(sanitizeText(e.target.value))}
            />
          </div>

          <div>
            <label style={styles.label}>Category</label>
            <select
              style={styles.input}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Electronics</option>
              <option>Fashion & Clothing</option>
              <option>Home & Living</option>
              <option>Books & Education</option>
              <option>Miscellaneous</option>
            </select>
          </div>

          <div>
            <label style={styles.label}>Quantity</label>
            <input
              style={styles.input}
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>

          <div>
            <label style={styles.label}>Original Price</label>
            <input
              style={styles.input}
              type="text"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(sanitizeMoneyInput(e.target.value))}
            />
          </div>

          <div>
            <label style={styles.label}>Unit Price</label>
            <input
              style={styles.input}
              type="text"
              value={unitPrice}
              onChange={(e) => setUnitPrice(sanitizeMoneyInput(e.target.value))}
            />
          </div>

          <div>
            <label style={styles.label}>Final Price</label>
            <input
              style={styles.input}
              type="text"
              value={finalPrice}
              onChange={(e) => setFinalPrice(sanitizeMoneyInput(e.target.value))}
            />
          </div>

          <div>
            <label style={styles.label}>Payment Method</label>
            <select
              style={styles.input}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option>Cash</option>
              <option>Visa</option>
              <option>MasterCard</option>
              <option>Amex</option>
              <option>Interac</option>
              <option>Cheque</option>
            </select>
          </div>

          <div>
            <label style={styles.label}>Payment Reference</label>
            <input
              style={styles.input}
              value={paymentReference}
              onChange={(e) =>
                setPaymentReference(sanitizeText(e.target.value, MAX_TEXT_LENGTH))
              }
              placeholder="Receipt # / cheque # / last 4 digits"
            />
          </div>

          <div>
            <label style={styles.label}>Transaction Date & Time</label>
            <input
              style={styles.input}
              type="datetime-local"
              value={transactionDateTime}
              onChange={(e) => setTransactionDateTime(e.target.value)}
            />
          </div>

          <div>
            <label style={styles.label}>Customer Name</label>
            <input
              style={styles.input}
              value={externalCustomerName}
              onChange={(e) =>
                setExternalCustomerName(sanitizeText(e.target.value))
              }
            />
          </div>

          <div>
            <label style={styles.label}>Customer Contact</label>
            <input
              style={styles.input}
              value={externalCustomerContact}
              onChange={(e) =>
                setExternalCustomerContact(sanitizeText(e.target.value))
              }
              placeholder="Phone or email"
            />
          </div>

          <div style={styles.fieldFull}>
            <label style={styles.label}>Notes</label>
            <textarea
              style={styles.textarea}
              value={externalNotes}
              onChange={(e) =>
                setExternalNotes(
                  sanitizeText(e.target.value, MAX_LONG_TEXT_LENGTH)
                )
              }
              placeholder="Optional notes"
            />
          </div>
        </div>

        <div style={styles.helperCard}>
          <div style={styles.helperLabel}>Calculated Total</div>
          <div style={styles.helperValue}>CA${totalPrice.toFixed(2)}</div>
        </div>

        <div style={styles.buttonRow}>
          <button
            type="button"
            style={isSubmitting ? styles.buttonDisabled : styles.button}
            disabled={isSubmitting}
            onClick={() => {
              void createTransaction();
            }}
          >
            {isSubmitting ? "Creating..." : "Create Transaction"}
          </button>

          <button
            type="button"
            style={styles.secondaryButton}
            onClick={clearForm}
            disabled={isSubmitting}
          >
            Clear
          </button>
        </div>
      </div>

      <StaffFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />
    </>
  );
};

export default FacebookMarketplaceTransactions;