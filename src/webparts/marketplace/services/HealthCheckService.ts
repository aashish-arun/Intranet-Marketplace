import { getSP } from "./pnpjsConfig";
import { LoggingService } from "./LoggingService";

export interface IHealthCheckResults {
  roleDirectoryList: boolean;
  listings: boolean;
  reservations: boolean;
  transactions: boolean;
  systemLogs: boolean;
  groups: {
    customers: boolean;
    staff: boolean;
    managers: boolean;
  };
  groupUsers: {
    staffHasAtLeastOneUser: boolean;
    managerHasAtLeastOneUser: boolean;
  };
  loggingWrite: boolean;
  overallHealthy: boolean;
  issues: string[];
}

export interface IHealthCheckProgress {
  total: number;
  completed: number;
  percent: number;
  label: string;
  status: "running" | "success" | "failed";
}

export class HealthCheckService {
  private static readonly GROUP_CUSTOMERS = "Marketplace Customers";
  private static readonly GROUP_STAFF = "Marketplace Staff";
  private static readonly GROUP_MANAGERS = "Marketplace Managers";

  private static readonly LIST_ROLE_DIRECTORY = "MarketplaceUserDirectory";
  private static readonly LIST_LISTINGS = "MarketplaceListings";
  private static readonly LIST_RESERVATIONS = "MarketplaceReservations";
  private static readonly LIST_TRANSACTIONS = "MarketplaceTransactions";
  private static readonly LIST_SYSTEM_LOGS = "MarketplaceSystemLogs";

  private static async checkListExists(listName: string): Promise<boolean> {
    try {
      const sp = getSP();

      await sp.web.lists
        .getByTitle(listName)
        .items.select("Id")
        .top(1)();

      return true;
    } catch (err) {
      console.error(`Health check failed for list: ${listName}`, err);
      return false;
    }
  }

  private static async checkGroupExists(groupName: string): Promise<boolean> {
    try {
      const sp = getSP();
      await sp.web.siteGroups.getByName(groupName)();
      return true;
    } catch (err) {
      console.error(`Health check failed for group: ${groupName}`, err);
      return false;
    }
  }

  private static async checkGroupHasAtLeastOneUser(
    groupName: string
  ): Promise<boolean> {
    try {
      const sp = getSP();
      const users = await sp.web.siteGroups.getByName(groupName).users();
      return Array.isArray(users) && users.length > 0;
    } catch (err) {
      console.error(`Health check failed for group users: ${groupName}`, err);
      return false;
    }
  }

  private static async checkLoggingWrite(): Promise<boolean> {
    try {
      await LoggingService.log({
        title: "System health check write test",
        eventType: "System",
        entityType: "HealthCheck",
        severity: "Info",
        details: {
          action: "HealthCheckWriteTest",
          timestamp: new Date().toISOString()
        }
      });

      return true;
    } catch (err) {
      console.error("Health check failed for logging write test", err);
      return false;
    }
  }

  static async testListings(): Promise<boolean> {
    return this.checkListExists(this.LIST_LISTINGS);
  }

  static async testReservations(): Promise<boolean> {
    return this.checkListExists(this.LIST_RESERVATIONS);
  }

  static async testTransactions(): Promise<boolean> {
    return this.checkListExists(this.LIST_TRANSACTIONS);
  }

  static async testRoleDirectory(): Promise<boolean> {
    return this.checkListExists(this.LIST_ROLE_DIRECTORY);
  }

  static async testSystemLogs(): Promise<boolean> {
    return this.checkListExists(this.LIST_SYSTEM_LOGS);
  }

  static async runAllChecks(
    onProgress?: (progress: IHealthCheckProgress) => void
  ): Promise<IHealthCheckResults> {
    const total = 11;
    let completed = 0;

    const reportProgress = (
      label: string,
      status: "running" | "success" | "failed"
    ): void => {
      const percent = Math.round((completed / total) * 100);

      if (onProgress) {
        onProgress({
          total,
          completed,
          percent,
          label,
          status
        });
      }
    };

    const runStep = async (
      label: string,
      action: () => Promise<boolean>
    ): Promise<boolean> => {
      reportProgress(label, "running");

      try {
        const result = await action();
        completed += 1;
        reportProgress(
          `${label} ${result ? "passed" : "failed"}`,
          result ? "success" : "failed"
        );
        return result;
      } catch (err) {
        console.error(`Health check step crashed: ${label}`, err);
        completed += 1;
        reportProgress(`${label} failed`, "failed");
        return false;
      }
    };

    const roleDirectoryList = await runStep(
      "Checking MarketplaceUserDirectory list",
      () => this.testRoleDirectory()
    );

    const listings = await runStep(
      "Checking MarketplaceListings list",
      () => this.testListings()
    );

    const reservations = await runStep(
      "Checking MarketplaceReservations list",
      () => this.testReservations()
    );

    const transactions = await runStep(
      "Checking MarketplaceTransactions list",
      () => this.testTransactions()
    );

    const systemLogs = await runStep(
      "Checking MarketplaceSystemLogs list",
      () => this.testSystemLogs()
    );

    const customersGroup = await runStep(
      "Checking Marketplace Customers group",
      () => this.checkGroupExists(this.GROUP_CUSTOMERS)
    );

    const staffGroup = await runStep(
      "Checking Marketplace Staff group",
      () => this.checkGroupExists(this.GROUP_STAFF)
    );

    const managersGroup = await runStep(
      "Checking Marketplace Managers group",
      () => this.checkGroupExists(this.GROUP_MANAGERS)
    );

    const staffHasAtLeastOneUser = await runStep(
      "Checking Marketplace Staff group users",
      () => this.checkGroupHasAtLeastOneUser(this.GROUP_STAFF)
    );

    const managerHasAtLeastOneUser = await runStep(
      "Checking Marketplace Managers group users",
      () => this.checkGroupHasAtLeastOneUser(this.GROUP_MANAGERS)
    );

    const loggingWrite = await runStep(
      "Checking logging write access",
      () => this.checkLoggingWrite()
    );

    const issues: string[] = [];

    if (!roleDirectoryList) {
      issues.push("MarketplaceUserDirectory list is missing or inaccessible.");
    }

    if (!listings) {
      issues.push("MarketplaceListings list is missing or inaccessible.");
    }

    if (!reservations) {
      issues.push("MarketplaceReservations list is missing or inaccessible.");
    }

    if (!transactions) {
      issues.push("MarketplaceTransactions list is missing or inaccessible.");
    }

    if (!systemLogs) {
      issues.push("MarketplaceSystemLogs list is missing or inaccessible.");
    }

    if (!customersGroup) {
      issues.push("Marketplace Customers SharePoint group is missing.");
    }

    if (!staffGroup) {
      issues.push("Marketplace Staff SharePoint group is missing.");
    }

    if (!managersGroup) {
      issues.push("Marketplace Managers SharePoint group is missing.");
    }

    if (!staffHasAtLeastOneUser) {
      issues.push("Marketplace Staff group must contain at least 1 user.");
    }

    if (!managerHasAtLeastOneUser) {
      issues.push("Marketplace Managers group must contain at least 1 user.");
    }

    if (!loggingWrite) {
      issues.push("System logging write test failed.");
    }

    const overallHealthy =
      roleDirectoryList &&
      listings &&
      reservations &&
      transactions &&
      systemLogs &&
      customersGroup &&
      staffGroup &&
      managersGroup &&
      staffHasAtLeastOneUser &&
      managerHasAtLeastOneUser &&
      loggingWrite;

    const results: IHealthCheckResults = {
      roleDirectoryList,
      listings,
      reservations,
      transactions,
      systemLogs,
      groups: {
        customers: customersGroup,
        staff: staffGroup,
        managers: managersGroup
      },
      groupUsers: {
        staffHasAtLeastOneUser,
        managerHasAtLeastOneUser
      },
      loggingWrite,
      overallHealthy,
      issues
    };

    try {
      await LoggingService.log({
        title: "System health check executed",
        eventType: "System",
        entityType: "HealthCheck",
        severity: overallHealthy ? "Info" : "Warning",
        details: results
      });
    } catch (err) {
      console.error("Failed to log health check results", err);
    }

    return results;
  }
}