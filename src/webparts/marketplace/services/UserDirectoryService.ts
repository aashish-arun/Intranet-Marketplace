import { getSP } from "../services/pnpjsConfig";

const LIST_NAME = "MarketplaceUserDirectory";

export interface IDirectoryUser {
  Id: number;
  Title: string; // email
  DisplayName?: string;
  LastSeen?: string;
}

export class UserDirectoryService {
  private static normalize(value: string): string {
    return (value || "").trim().toLowerCase();
  }

  private static escapeOData(value: string): string {
    return (value || "").replace(/'/g, "''");
  }

  static async trackVisitor(
    email: string,
    displayName?: string
  ): Promise<void> {
    try {
      const sp = getSP();
      const normalizedEmail = this.normalize(email);

      if (!normalizedEmail) return;

      const items: IDirectoryUser[] = await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.select("Id", "Title", "DisplayName", "LastSeen")
        .filter(`Title eq '${this.escapeOData(normalizedEmail)}'`)();

      const nowIso = new Date().toISOString();

      if (items.length > 0) {
        await sp.web.lists
          .getByTitle(LIST_NAME)
          .items.getById(items[0].Id)
          .update({
            DisplayName: displayName || items[0].DisplayName || "",
            LastSeen: nowIso
          });

        console.log("[UserDirectoryService.trackVisitor] updated", {
          email: normalizedEmail
        });
      } else {
        await sp.web.lists
          .getByTitle(LIST_NAME)
          .items.add({
            Title: normalizedEmail,
            DisplayName: displayName || "",
            LastSeen: nowIso
          });

        console.log("[UserDirectoryService.trackVisitor] added", {
          email: normalizedEmail
        });
      }
    } catch (err) {
      console.error("[UserDirectoryService.trackVisitor] failed", err);
    }
  }

  static async getAllVisitedUsers(): Promise<IDirectoryUser[]> {
    try {
      const sp = getSP();

      return await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.select("Id", "Title", "DisplayName", "LastSeen")
        .orderBy("LastSeen", false)();
    } catch (err) {
      console.error("[UserDirectoryService.getAllVisitedUsers] failed", err);
      return [];
    }
  }
}