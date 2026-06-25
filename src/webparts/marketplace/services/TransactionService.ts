import { getSP } from "../services/pnpjsConfig";
import { LoggingService } from "./LoggingService";

const LIST_NAME = "MarketplaceTransactions";

export interface ICreateFacebookMarketplaceTransactionInput {
  ListingId?: number | null;
  ListingTitle: string;
  Quantity: number;
  OriginalPrice: number;
  UnitPrice: number;
  FinalPrice: number;
  TotalPrice?: number;
  PaymentMethod: string;
  PaymentReference?: string;
  TransactionDate?: string;
  ExternalCustomerName: string;
  ExternalCustomerContact?: string;
  ExternalNotes?: string;
}

export class TransactionService {
  private static normalize(value: string): string {
    return (value || "").trim().toLowerCase();
  }

  private static matchesUser(
    item: any,
    currentUser: any,
    emailHint?: string
  ): boolean {
    const currentUserId = Number(currentUser?.Id || 0);
    const reservedById = Number(
      item?.ReservedById ||
        item?.ReservedBy?.Id ||
        0
    );

    if (currentUserId > 0 && reservedById === currentUserId) {
      return true;
    }

    const normalizedHint = this.normalize(emailHint || currentUser?.Email || "");
    const reservedByEmail = this.normalize(
      item?.ReservedBy?.EMail ||
        item?.ReservedBy?.Email ||
        ""
    );

    if (normalizedHint && reservedByEmail && reservedByEmail === normalizedHint) {
      return true;
    }

    return false;
  }

  static async createFacebookMarketplaceTransaction(
    data: ICreateFacebookMarketplaceTransactionInput
  ): Promise<number> {
    const sp = getSP();
    const currentUser = await sp.web.currentUser();

    const quantity = Number(data.Quantity || 0);
    const originalPrice = Number(data.OriginalPrice || 0);
    const unitPrice = Number(data.UnitPrice || 0);
    const finalPrice = Number(data.FinalPrice || 0);
    const totalPrice =
      Number(data.TotalPrice || 0) || Number((finalPrice * quantity).toFixed(2));

    if (!data.ListingTitle?.trim()) {
      throw new Error("Listing title is required");
    }

    if (!data.ExternalCustomerName?.trim()) {
      throw new Error("Customer name is required");
    }

    if (quantity <= 0) {
      throw new Error("Quantity must be greater than 0");
    }

    if (!data.PaymentMethod?.trim()) {
      throw new Error("Payment method is required");
    }

    const discountPerUnit =
      originalPrice > finalPrice ? originalPrice - finalPrice : 0;

    const discount = discountPerUnit * quantity;

    const discountPercent =
      originalPrice > 0
        ? Number((((originalPrice - finalPrice) / originalPrice) * 100).toFixed(2))
        : 0;

    try {
      const result = await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.add({
          Title: `Facebook Transaction - ${data.ListingTitle}`,
          Source: "FacebookMarketplace",
          ListingId: data.ListingId || null,
          ListingTitle: data.ListingTitle.trim(),
          Quantity: quantity,
          ApprovedById: currentUser.Id,
          OriginalPrice: originalPrice,
          UnitPrice: unitPrice,
          FinalPrice: finalPrice,
          TotalPrice: totalPrice,
          Discount: discount,
          DiscountPercent: discountPercent,
          PaymentMethod: data.PaymentMethod,
          PaymentReference: data.PaymentReference || "",
          TransactionDate: data.TransactionDate || new Date().toISOString(),
          Status: "Completed",
          ReservationStatusSnapshot: "",
          ExternalCustomerName: data.ExternalCustomerName.trim(),
          ExternalCustomerContact: (data.ExternalCustomerContact || "").trim(),
          ExternalNotes: (data.ExternalNotes || "").trim()
        });

      const id = result?.data?.Id || result?.Id;

      await LoggingService.log({
        title: `Facebook transaction created: ${data.ListingTitle}`,
        eventType: "Transaction",
        entityType: "Transaction",
        entityId: id,
        severity: "Info",
        details: {
          action: "CreateFacebookMarketplaceTransaction",
          source: "FacebookMarketplace",
          listingTitle: data.ListingTitle,
          quantity,
          totalPrice,
          paymentMethod: data.PaymentMethod,
          createdBy: currentUser.Email
        }
      });

      return id;
    } catch (err) {
      await LoggingService.log({
        title: `Facebook transaction creation failed: ${data.ListingTitle}`,
        eventType: "Transaction",
        entityType: "Transaction",
        severity: "Error",
        details: {
          action: "CreateFacebookMarketplaceTransactionFailed",
          source: "FacebookMarketplace",
          listingTitle: data.ListingTitle,
          quantity,
          totalPrice,
          paymentMethod: data.PaymentMethod,
          createdBy: currentUser.Email,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async getAllTransactions(): Promise<any[]> {
    const sp = getSP();

    try {
      const items = await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.select(
          "*",
          "ReservedById",
          "ReservedBy/Id",
          "ReservedBy/Title",
          "ReservedBy/EMail",
          "ApprovedById",
          "ApprovedBy/Id",
          "ApprovedBy/Title",
          "ApprovedBy/EMail",
          "Listing/Id",
          "Listing/Title",
          "Reservation/Id",
          "Reservation/Title"
        )
        .expand("ReservedBy", "ApprovedBy", "Listing", "Reservation")
        .orderBy("TransactionDate", false)();

      return Array.isArray(items) ? items : [];
    } catch (err) {
      await LoggingService.log({
        title: "Failed to load all transactions",
        eventType: "Transaction",
        entityType: "Transaction",
        severity: "Error",
        details: {
          action: "GetAllTransactionsFailed",
          error: err instanceof Error ? err.message : String(err)
        }
      });

      return [];
    }
  }

  static async getMyTransactions(userEmail: string): Promise<any[]> {
    const sp = getSP();
    const currentUser = await sp.web.currentUser();

    try {
      const items = await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.select(
          "*",
          "ReservedById",
          "ReservedBy/Id",
          "ReservedBy/Title",
          "ReservedBy/EMail",
          "ApprovedById",
          "ApprovedBy/Id",
          "ApprovedBy/Title",
          "ApprovedBy/EMail",
          "Listing/Id",
          "Listing/Title",
          "Reservation/Id",
          "Reservation/Title"
        )
        .expand("ReservedBy", "ApprovedBy", "Listing", "Reservation")
        .orderBy("TransactionDate", false)();

      const filtered = (Array.isArray(items) ? items : []).filter((item) =>
        this.matchesUser(item, currentUser, userEmail)
      );

      return filtered.map((item) => ({
        ...item,
        PickupDisplay: this.formatPickupDateTime(item?.PickupDateTime),
        ListingTitleSafe:
          item?.ListingTitle ||
          item?.Listing?.Title ||
          item?.Reservation?.Title ||
          "Transaction"
      }));
    } catch (err) {
      await LoggingService.log({
        title: "Failed to load current user transactions",
        eventType: "Transaction",
        entityType: "Transaction",
        severity: "Error",
        details: {
          action: "GetMyTransactionsFailed",
          requestedEmail: userEmail,
          currentUserId: currentUser?.Id || null,
          currentUserEmail: currentUser?.Email || "",
          error: err instanceof Error ? err.message : String(err)
        }
      });

      return [];
    }
  }

  static formatPickupDateTime(value: string): string {
    if (!value) return "N/A";

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }

    return parsed.toLocaleString();
  }
}