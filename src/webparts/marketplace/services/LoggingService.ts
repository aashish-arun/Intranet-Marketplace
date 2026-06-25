import { getSP } from "./pnpjsConfig";

const LIST_NAME = "MarketplaceSystemLogs";

export type LogSeverity = "Info" | "Warning" | "Error";
export type LogEventType =
  | "User"
  | "Listing"
  | "Reservation"
  | "Transaction"
  | "System";

export class LoggingService {
  static async log(params: {
    title: string;
    eventType: LogEventType;
    entityType?: string;
    entityId?: number;
    details?: any;
    severity?: LogSeverity;
  }): Promise<void> {
    try {
      const sp = getSP();

      await sp.web.lists.getByTitle(LIST_NAME).items.add({
        Title: params.title,
        EventType: params.eventType,
        EntityType: params.entityType || "",
        EntityId:
          typeof params.entityId === "number" ? params.entityId : null,
        Details: params.details ? JSON.stringify(params.details, null, 2) : "",
        Severity: params.severity || "Info"
      });
    } catch {
      // Never throw and never console here.
      // Logging must stay silent and must never break the main flow.
    }
  }
}