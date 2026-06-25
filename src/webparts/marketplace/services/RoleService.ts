import { spfi, SPFI } from "@pnp/sp";
import { SPFx } from "@pnp/sp/presets/all";
import "@pnp/sp/webs";
import "@pnp/sp/site-groups/web";
import "@pnp/sp/site-users/web";
import "@pnp/sp/lists";
import "@pnp/sp/items";
import { LoggingService } from "./LoggingService";

export type MarketplaceRole = "Customer" | "Staff" | "Manager";

const GROUP_CUSTOMERS = "Marketplace Customers";
const GROUP_STAFF = "Marketplace Staff";
const GROUP_MANAGERS = "Marketplace Managers";
const USER_DIRECTORY_LIST = "MarketplaceUserDirectory";

interface IResolvedUser {
  Id: number;
  Title?: string;
  Email?: string;
  LoginName?: string;
}

interface IUserDirectoryItem {
  Id: number;
  Title?: string;
  Email?: string;
  Role?: string;
}

export class RoleService {
  private static _sp: SPFI | null = null;

  public static init(context: unknown): void {
    this._sp = spfi().using(SPFx(context as any));
  }

  private static get sp(): SPFI {
    if (!this._sp) {
      throw new Error("RoleService not initialized. Call RoleService.init(context) first.");
    }
    return this._sp;
  }

  private static normalizeEmail(email: string): string {
    return (email || "").trim().toLowerCase();
  }

  private static getGroupNameForRole(role: MarketplaceRole): string {
    switch (role) {
      case "Customer":
        return GROUP_CUSTOMERS;
      case "Staff":
        return GROUP_STAFF;
      case "Manager":
        return GROUP_MANAGERS;
      default:
        throw new Error(`Unsupported role: ${role as string}`);
    }
  }

  private static getAllMarketplaceGroups(): Array<{
    role: MarketplaceRole;
    groupName: string;
  }> {
    return [
      { role: "Customer", groupName: GROUP_CUSTOMERS },
      { role: "Staff", groupName: GROUP_STAFF },
      { role: "Manager", groupName: GROUP_MANAGERS }
    ];
  }

  private static async ensureUser(email: string): Promise<IResolvedUser> {
    const normalizedEmail = this.normalizeEmail(email);
    const ensured = await this.sp.web.ensureUser(normalizedEmail);

    return {
      Id: ensured.Id,
      Title: ensured.Title,
      Email: ensured.Email,
      LoginName: ensured.LoginName
    };
  }

  private static async isUserInGroup(userId: number, groupName: string): Promise<boolean> {
    try {
      const users = await this.sp.web.siteGroups.getByName(groupName).users();
      return users.some((user) => user.Id === userId);
    } catch (error) {
      console.error(`Failed checking membership in ${groupName}`, error);
      return false;
    }
  }

  private static async addUserToGroup(loginName: string, groupName: string): Promise<void> {
    await this.sp.web.siteGroups.getByName(groupName).users.add(loginName);
  }

  private static async removeUserFromGroup(userId: number, groupName: string): Promise<void> {
    try {
      await this.sp.web.siteGroups.getByName(groupName).users.removeById(userId);
    } catch (error) {
      console.warn(`Could not remove user ${userId} from ${groupName}`, error);
    }
  }

  private static async upsertUserDirectory(email: string, role: MarketplaceRole): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);

    try {
      const items = await this.sp.web.lists
        .getByTitle(USER_DIRECTORY_LIST)
        .items.select("Id", "Title", "Email", "Role")
        .filter(`tolower(Email) eq '${normalizedEmail.replace(/'/g, "''")}'`)();

      if (items.length > 0) {
        await this.sp.web.lists
          .getByTitle(USER_DIRECTORY_LIST)
          .items.getById(items[0].Id)
          .update({
            Title: normalizedEmail,
            Email: normalizedEmail,
            Role: role
          });
      } else {
        await this.sp.web.lists.getByTitle(USER_DIRECTORY_LIST).items.add({
          Title: normalizedEmail,
          Email: normalizedEmail,
          Role: role
        });
      }
    } catch (error) {
      console.warn("Failed to sync MarketplaceUserDirectory.", error);
    }
  }

  public static async getCurrentUserRole(): Promise<MarketplaceRole | "Unknown"> {
    try {
      const me = await this.sp.web.currentUser();
      const groups = await this.sp.web.currentUser.groups();

      const groupTitles = groups.map((group) => group.Title);

      if (groupTitles.includes(GROUP_MANAGERS)) return "Manager";
      if (groupTitles.includes(GROUP_STAFF)) return "Staff";
      if (groupTitles.includes(GROUP_CUSTOMERS)) return "Customer";

      for (const entry of this.getAllMarketplaceGroups()) {
        try {
          const users = await this.sp.web.siteGroups.getByName(entry.groupName).users();
          if (users.some((u) => u.Id === me.Id)) {
            return entry.role;
          }
        } catch (error) {
          console.warn(`Fallback group check failed for ${entry.groupName}`, error);
        }
      }

      return "Unknown";
    } catch (error) {
      console.error("Failed to get current user role", error);
      return "Unknown";
    }
  }

  public static async getUserRole(email: string): Promise<MarketplaceRole | "Unknown"> {
    const normalizedEmail = this.normalizeEmail(email);

    if (!normalizedEmail) {
      return "Unknown";
    }

    try {
      const user = await this.ensureUser(normalizedEmail);

      for (const entry of this.getAllMarketplaceGroups()) {
        const inGroup = await this.isUserInGroup(user.Id, entry.groupName);
        if (inGroup) {
          return entry.role;
        }
      }

      return "Unknown";
    } catch (error) {
      console.error(`Failed to get role for ${normalizedEmail}`, error);
      throw error;
    }
  }

  public static async getUsersByRole(
    role: MarketplaceRole
  ): Promise<Array<{ Id: number; Title: string; Email?: string }>> {
    const groupName = this.getGroupNameForRole(role);

    try {
      const users = await this.sp.web.siteGroups.getByName(groupName).users();

      return users.map((user) => ({
        Id: user.Id,
        Title: user.Title,
        Email: user.Email
      }));
    } catch (error) {
      console.error(`Failed to get users for role ${role}`, error);
      return [];
    }
  }

  public static async getManagerCount(): Promise<number> {
    const managers = await this.getUsersByRole("Manager");
    return managers.length;
  }

  public static async setUserRole(email: string, newRole: MarketplaceRole): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);

    if (!normalizedEmail) {
      throw new Error("Email is required.");
    }

    const user = await this.ensureUser(normalizedEmail);
    const currentRole = await this.getUserRole(normalizedEmail);

    if (currentRole === "Manager" && newRole !== "Manager") {
      const managerCount = await this.getManagerCount();

      if (managerCount <= 1) {
        throw new Error(
          "Cannot remove the last Manager. Add another Manager before changing this user’s role."
        );
      }
    }

    const targetGroupName = this.getGroupNameForRole(newRole);

    for (const entry of this.getAllMarketplaceGroups()) {
      if (entry.groupName === targetGroupName) {
        const alreadyInTarget = await this.isUserInGroup(user.Id, entry.groupName);

        if (!alreadyInTarget) {
          if (!user.LoginName) {
            throw new Error("Unable to resolve user login name for SharePoint group assignment.");
          }

          await this.addUserToGroup(user.LoginName, entry.groupName);
        }
      } else {
        await this.removeUserFromGroup(user.Id, entry.groupName);
      }
    }

    await this.upsertUserDirectory(normalizedEmail, newRole);

    try {
      await LoggingService.log({
        title: "User role updated",
        eventType: "RoleUpdated" as any,
        entityType: "User",
        entityId: user.Id,
        details: {
          message: `Updated ${normalizedEmail} to ${newRole}.`,
          email: normalizedEmail,
          previousRole: currentRole,
          newRole
        }
      });
    } catch (error) {
      console.warn("Role change succeeded, but logging failed.", error);
    }
  }

  public static async removeUserFromAllMarketplaceGroups(email: string): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);

    if (!normalizedEmail) {
      throw new Error("Email is required.");
    }

    const user = await this.ensureUser(normalizedEmail);
    const currentRole = await this.getUserRole(normalizedEmail);

    if (currentRole === "Manager") {
      const managerCount = await this.getManagerCount();

      if (managerCount <= 1) {
        throw new Error(
          "Cannot remove the last Manager. Add another Manager before removing this user."
        );
      }
    }

    for (const entry of this.getAllMarketplaceGroups()) {
      await this.removeUserFromGroup(user.Id, entry.groupName);
    }

    try {
      const items = await this.sp.web.lists
        .getByTitle(USER_DIRECTORY_LIST)
        .items.select("Id", "Email")
        .filter(`tolower(Email) eq '${normalizedEmail.replace(/'/g, "''")}'`)();

      for (const item of items as IUserDirectoryItem[]) {
        await this.sp.web.lists
          .getByTitle(USER_DIRECTORY_LIST)
          .items.getById(item.Id)
          .delete();
      }
    } catch (error) {
      console.warn("Failed to remove user from MarketplaceUserDirectory.", error);
    }

    try {
      await LoggingService.log({
        title: "User removed from Marketplace groups",
        eventType: "RoleRemoved" as any,
        entityType: "User",
        entityId: user.Id,
        details: {
          message: `Removed ${normalizedEmail} from all Marketplace groups.`,
          email: normalizedEmail,
          previousRole: currentRole
        }
      });
    } catch (error) {
      console.warn("User removal succeeded, but logging failed.", error);
    }
  }
}