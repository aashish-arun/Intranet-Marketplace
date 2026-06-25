import { getSP } from "../services/pnpjsConfig";
import { LoggingService } from "./LoggingService";

const LIST_NAME = "MarketplaceReservations";
const LISTINGS = "MarketplaceListings";
const TRANSACTIONS = "MarketplaceTransactions";

export class ReservationService {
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
        item?.AuthorId ||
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

  static async createReservation(data: {
    ListingId: number;
    Quantity: number;
    PickupDateTime: string;
  }): Promise<void> {
    const sp = getSP();
    const currentUser = await sp.web.currentUser();

    const listing = await sp.web.lists
      .getByTitle(LISTINGS)
      .items.getById(data.ListingId)();

    if (!listing) {
      throw new Error("Listing not found");
    }

    const quantity = Number(data.Quantity || 0);
    if (quantity <= 0) {
      throw new Error("Quantity must be greater than 0");
    }

    const originalPrice = Number(listing.OriginalPrice || 0);
    const unitPrice = Number(listing.UnitPrice || 0);
    const finalPrice = unitPrice;
    const totalPrice = finalPrice * quantity;

    try {
      const result = await sp.web.lists.getByTitle(LIST_NAME).items.add({
        Title: `Reservation - ${listing.Title || data.ListingId}`,
        ListingId: data.ListingId,
        ReservedById: currentUser.Id,
        Quantity: quantity,
        PickupDateTime: data.PickupDateTime,
        Status: "Pending",
        ListingTitle: listing.Title || "",
        Category: listing.Category || "",
        Description: listing.Description || "",
        OriginalPrice: originalPrice,
        UnitPrice: unitPrice,
        FinalPrice: finalPrice,
        TotalPrice: totalPrice
      });

      const reservationId = result?.data?.Id || result?.Id;

      await LoggingService.log({
        title: `Reservation created: ${listing.Title || data.ListingId}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: reservationId,
        severity: "Info",
        details: {
          action: "CreateReservation",
          listingId: data.ListingId,
          listingTitle: listing.Title,
          quantity,
          pickupDateTime: data.PickupDateTime,
          reservedBy: currentUser.Email,
          originalPrice,
          unitPrice,
          finalPrice,
          totalPrice
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Reservation creation failed: ${listing.Title || data.ListingId}`,
        eventType: "Reservation",
        entityType: "Reservation",
        severity: "Error",
        details: {
          action: "CreateReservationFailed",
          listingId: data.ListingId,
          quantity,
          pickupDateTime: data.PickupDateTime,
          reservedBy: currentUser.Email,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async getMyReservations(userEmail: string): Promise<any[]> {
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
          "Listing/Title"
        )
        .expand("ReservedBy", "ApprovedBy", "Listing")
        .orderBy("Created", false)();

      return (Array.isArray(items) ? items : []).filter((item) =>
        this.matchesUser(item, currentUser, userEmail)
      );
    } catch (err) {
      await LoggingService.log({
        title: "Failed to load current user reservations",
        eventType: "Reservation",
        entityType: "Reservation",
        severity: "Error",
        details: {
          action: "GetMyReservationsFailed",
          requestedEmail: userEmail,
          currentUserId: currentUser?.Id || null,
          currentUserEmail: currentUser?.Email || "",
          error: err instanceof Error ? err.message : String(err)
        }
      });

      return [];
    }
  }

  static async getAllReservations(): Promise<any[]> {
    const sp = getSP();

    try {
      return await sp.web.lists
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
          "Listing/Title"
        )
        .expand("ReservedBy", "ApprovedBy", "Listing")
        .orderBy("Created", false)();
    } catch (err) {
      await LoggingService.log({
        title: "Failed to load all reservations",
        eventType: "Reservation",
        entityType: "Reservation",
        severity: "Error",
        details: {
          action: "GetAllReservationsFailed",
          error: err instanceof Error ? err.message : String(err)
        }
      });

      return [];
    }
  }

  static async updateNegotiatedPrice(
    res: any,
    values: {
      finalPrice: number;
    }
  ): Promise<void> {
    const sp = getSP();
    const currentUser = await sp.web.currentUser();

    const quantity = Number(res.Quantity || 0);
    const finalPrice = Number(values.finalPrice || 0);

    if (finalPrice < 0) {
      throw new Error("Final price cannot be negative");
    }

    const totalPrice = finalPrice * quantity;

    try {
      await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.getById(res.Id)
        .update({
          FinalPrice: finalPrice,
          TotalPrice: totalPrice
        });

      await LoggingService.log({
        title: `Reservation price updated: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Info",
        details: {
          action: "UpdateNegotiatedPrice",
          reservationId: res.Id,
          listingId: res.ListingId,
          listingTitle: res.ListingTitle,
          originalPrice: Number(res.OriginalPrice || 0),
          unitPrice: Number(res.UnitPrice || 0),
          previousFinalPrice: Number(res.FinalPrice ?? res.UnitPrice ?? 0),
          previousTotalPrice:
            Number(res.TotalPrice ?? 0) ||
            Number(res.FinalPrice ?? res.UnitPrice ?? 0) * quantity,
          updatedFinalPrice: finalPrice,
          updatedTotalPrice: totalPrice,
          updatedBy: currentUser.Email
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Reservation price update failed: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Error",
        details: {
          action: "UpdateNegotiatedPriceFailed",
          reservationId: res.Id,
          listingId: res.ListingId,
          finalPrice,
          totalPrice,
          updatedBy: currentUser.Email,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async updateReservationStatus(
    res: any,
    status: "Approved" | "Rejected" | "Completed" | "Cancelled",
    options?: {
      paymentMethod?: string;
      paymentReference?: string;
    }
  ): Promise<void> {
    if (status === "Approved") {
      await this.approveReservation(res);
      return;
    }

    if (status === "Completed") {
      await this.completeReservation(res, options);
      return;
    }

    if (status === "Cancelled") {
      await this.cancelReservation(res);
      return;
    }

    await this.rejectReservation(res);
  }

  static async approveReservation(res: any): Promise<void> {
    const sp = getSP();
    const currentUser = await sp.web.currentUser();

    const listing = await sp.web.lists
      .getByTitle(LISTINGS)
      .items.getById(res.ListingId)();

    if (!listing) {
      throw new Error("Listing not found");
    }

    const reservationQty = Number(res.Quantity || 0);
    const stockQty = Number(listing.Quantity || 0);

    if (reservationQty > stockQty) {
      throw new Error("Not enough stock");
    }

    try {
      await sp.web.lists
        .getByTitle(LISTINGS)
        .items.getById(res.ListingId)
        .update({
          Quantity: stockQty - reservationQty
        });

      await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.getById(res.Id)
        .update({
          Status: "WaitingToBePickedUp",
          ApprovedById: currentUser.Id
        });

      await LoggingService.log({
        title: `Reservation approved: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Info",
        details: {
          action: "ApproveReservation",
          reservationId: res.Id,
          listingId: res.ListingId,
          listingTitle: res.ListingTitle,
          quantity: res.Quantity,
          approvedBy: currentUser.Email
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Reservation approval failed: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Error",
        details: {
          action: "ApproveReservationFailed",
          reservationId: res.Id,
          listingId: res.ListingId,
          listingTitle: res.ListingTitle,
          quantity: res.Quantity,
          approvedBy: currentUser.Email,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async completeReservation(
    res: any,
    options?: {
      paymentMethod?: string;
      paymentReference?: string;
    }
  ): Promise<void> {
    const currentUser = await getSP().web.currentUser();

    if (!options?.paymentMethod) {
      throw new Error("Payment method is required");
    }

    const quantity = Number(res.Quantity || 0);
    const originalPrice = Number(res.OriginalPrice || 0);
    const unitPrice = Number(res.UnitPrice || 0);
    const finalPrice = Number(res.FinalPrice ?? res.UnitPrice ?? 0);
    const totalPrice =
      Number(res.TotalPrice ?? 0) || Number(finalPrice || 0) * quantity;

    const discountPerUnit =
      originalPrice > finalPrice ? originalPrice - finalPrice : 0;
    const discount = discountPerUnit * quantity;
    const discountPercent =
      originalPrice > 0
        ? Number(
            (((originalPrice - finalPrice) / originalPrice) * 100).toFixed(2)
          )
        : 0;

    try {
      const transactionId = await this.createTransactionFromReservation(
        res,
        "Completed",
        currentUser.Id,
        {
          paymentMethod: options.paymentMethod,
          paymentReference: options.paymentReference || "",
          originalPrice,
          unitPrice,
          finalPrice,
          totalPrice,
          discount,
          discountPercent
        }
      );

      await this.deleteReservation(res.Id);

      await LoggingService.log({
        title: `Reservation completed: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Info",
        details: {
          action: "CompleteReservation",
          reservationId: res.Id,
          transactionId,
          reservationRemoved: true,
          paymentMethod: options.paymentMethod,
          paymentReference: options.paymentReference || "",
          originalPrice,
          unitPrice,
          finalPrice,
          totalPrice
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Reservation completion failed: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Error",
        details: {
          action: "CompleteReservationFailed",
          reservationId: res.Id,
          paymentMethod: options.paymentMethod,
          paymentReference: options.paymentReference || "",
          originalPrice,
          unitPrice,
          finalPrice,
          totalPrice,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async cancelReservation(res: any): Promise<void> {
    const currentUser = await getSP().web.currentUser();

    const quantity = Number(res.Quantity || 0);
    const originalPrice = Number(res.OriginalPrice || 0);
    const unitPrice = Number(res.UnitPrice || 0);
    const finalPrice = Number(res.FinalPrice ?? res.UnitPrice ?? 0);
    const totalPrice =
      Number(res.TotalPrice ?? 0) || Number(finalPrice || 0) * quantity;

    const discountPerUnit =
      originalPrice > finalPrice ? originalPrice - finalPrice : 0;
    const discount = discountPerUnit * quantity;
    const discountPercent =
      originalPrice > 0
        ? Number(
            (((originalPrice - finalPrice) / originalPrice) * 100).toFixed(2)
          )
        : 0;

    try {
      const transactionId = await this.createTransactionFromReservation(
        res,
        "Cancelled",
        currentUser.Id,
        {
          paymentMethod: "",
          paymentReference: "",
          originalPrice,
          unitPrice,
          finalPrice,
          totalPrice,
          discount,
          discountPercent
        }
      );

      await this.deleteReservation(res.Id);

      await LoggingService.log({
        title: `Reservation cancelled: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Warning",
        details: {
          action: "CancelReservation",
          reservationId: res.Id,
          transactionId,
          reservationRemoved: true
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Reservation cancellation failed: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Error",
        details: {
          action: "CancelReservationFailed",
          reservationId: res.Id,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async rejectReservation(res: any): Promise<void> {
    const currentUser = await getSP().web.currentUser();

    const quantity = Number(res.Quantity || 0);
    const originalPrice = Number(res.OriginalPrice || 0);
    const unitPrice = Number(res.UnitPrice || 0);
    const finalPrice = Number(res.FinalPrice ?? res.UnitPrice ?? 0);
    const totalPrice =
      Number(res.TotalPrice ?? 0) || Number(finalPrice || 0) * quantity;

    const discountPerUnit =
      originalPrice > finalPrice ? originalPrice - finalPrice : 0;
    const discount = discountPerUnit * quantity;
    const discountPercent =
      originalPrice > 0
        ? Number(
            (((originalPrice - finalPrice) / originalPrice) * 100).toFixed(2)
          )
        : 0;

    try {
      const transactionId = await this.createTransactionFromReservation(
        res,
        "Denied",
        currentUser.Id,
        {
          paymentMethod: "",
          paymentReference: "",
          originalPrice,
          unitPrice,
          finalPrice,
          totalPrice,
          discount,
          discountPercent
        }
      );

      await this.deleteReservation(res.Id);

      await LoggingService.log({
        title: `Reservation rejected: ${res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Warning",
        details: {
          action: "RejectReservation",
          reservationId: res.Id,
          transactionId,
          reservationRemoved: true
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Reservation rejection failed: ${res.ListingTitle || res.Id}`,
        eventType: "Reservation",
        entityType: "Reservation",
        entityId: res.Id,
        severity: "Error",
        details: {
          action: "RejectReservationFailed",
          reservationId: res.Id,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  private static async createTransactionFromReservation(
    res: any,
    transactionStatus: string,
    approvedById: number,
    values: {
      paymentMethod?: string;
      paymentReference?: string;
      originalPrice: number;
      unitPrice: number;
      finalPrice: number;
      totalPrice: number;
      discount: number;
      discountPercent: number;
    }
  ): Promise<number> {
    const sp = getSP();

    const transactionResult = await sp.web.lists
      .getByTitle(TRANSACTIONS)
      .items.add({
        Title: `Transaction - ${res.Id} - ${transactionStatus}`,
        Source: "MarketplaceReservation",
        ListingId: res.ListingId,
        ReservationId: res.Id,
        ListingTitle: res.ListingTitle || res.Listing?.Title || "",
        Quantity: Number(res.Quantity || 0),
        ReservedById: Number(
          res?.ReservedById ||
            res?.ReservedBy?.Id ||
            0
        ),
        ApprovedById: approvedById,
        OriginalPrice: values.originalPrice,
        UnitPrice: values.unitPrice,
        FinalPrice: values.finalPrice,
        TotalPrice: values.totalPrice,
        Discount: values.discount,
        DiscountPercent: values.discountPercent,
        PickupDateTime: res.PickupDateTime,
        PaymentMethod: values.paymentMethod || "",
        PaymentReference: values.paymentReference || "",
        ReservationStatusSnapshot: res.Status || "",
        TransactionDate: new Date().toISOString(),
        Status: transactionStatus,
        ExternalCustomerName: "",
        ExternalCustomerContact: "",
        ExternalNotes: ""
      });

    return transactionResult?.data?.Id || transactionResult?.Id;
  }

  private static async deleteReservation(reservationId: number): Promise<void> {
    const sp = getSP();

    await sp.web.lists
      .getByTitle(LIST_NAME)
      .items.getById(reservationId)
      .delete();
  }
}