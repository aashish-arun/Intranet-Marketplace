import { getSP } from "../services/pnpjsConfig";

const LIST_NAME = "MarketplaceTransactions";

export interface IDailySalesPoint {
  date: string;
  label: string;
  sales: number;
}

export interface IMonthlySalesPoint {
  month: string;
  label: string;
  sales: number;
}

export interface IYearlySalesPoint {
  year: string;
  label: string;
  sales: number;
}

export interface IHourlySalesPoint {
  hour: string;
  label: string;
  sales: number;
}

export interface IOverallSalesPoint {
  created: string;
  label: string;
  sales: number;
}

export interface IAnalyticsSummary {
  totalSales: number;
  totalTransactions: number;
  marketplaceSales: number;
  marketplaceTransactions: number;
  facebookSales: number;
  facebookTransactions: number;
}

export type AnalyticsSourceFilter =
  | "All"
  | "MarketplaceReservation"
  | "FacebookMarketplace";

export class AnalyticsService {
  private static normalize(value: unknown): string {
    return String(value ?? "").trim().toLowerCase();
  }

  private static toMoney(value: unknown): number {
    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      return 0;
    }

    return parsed;
  }

  private static roundMoney(value: number): number {
    return Number(value.toFixed(2));
  }

  private static getSafeQuantity(item: any): number {
    const quantity = Number(item?.Quantity ?? 0);
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  }

  private static getTransactionTotal(item: any): number {
    const explicitTotal = this.toMoney(item?.TotalPrice ?? item?.TotalAmount);

    if (explicitTotal > 0) {
      return explicitTotal;
    }

    const quantity = this.getSafeQuantity(item);
    const finalPrice = this.toMoney(item?.FinalPrice);
    const unitPrice = this.toMoney(item?.UnitPrice);
    const originalPrice = this.toMoney(item?.OriginalPrice);

    if (quantity > 0 && finalPrice > 0) {
      return finalPrice * quantity;
    }

    if (quantity > 0 && unitPrice > 0) {
      return unitPrice * quantity;
    }

    if (quantity > 0 && originalPrice > 0) {
      return originalPrice * quantity;
    }

    return 0;
  }

  private static getTransactionDate(item: any): Date | null {
    const raw = String(
      item?.TransactionDate ??
        item?.Created ??
        item?.Modified ??
        ""
    ).trim();

    if (!raw) {
      return null;
    }

    const parsed = new Date(raw);

    if (Number.isNaN(parsed.getTime())) {
      return null;
    }

    return parsed;
  }

  private static isCompletedStatus(status: unknown): boolean {
    return this.normalize(status) === "completed";
  }

  private static matchesSource(
    item: any,
    source: AnalyticsSourceFilter
  ): boolean {
    if (source === "All") {
      return true;
    }

    return this.normalize(item?.Source) === this.normalize(source);
  }

  private static formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  private static formatLocalMonth(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
  }

  private static getHourLabel(hour: number): string {
    return `${String(hour).padStart(2, "0")}:00`;
  }

  private static sortByDateAscending<T extends { __date: Date }>(rows: T[]): T[] {
    return [...rows].sort((a, b) => a.__date.getTime() - b.__date.getTime());
  }

  private static async getCompletedTransactions(): Promise<any[]> {
    const sp = getSP();

    try {
      const items = await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.select(
          "*",
          "ReservedBy/Title",
          "ReservedBy/EMail",
          "ApprovedBy/Title",
          "ApprovedBy/EMail"
        )
        .expand("ReservedBy", "ApprovedBy")
        .top(5000)();

      return (Array.isArray(items) ? items : []).filter((item) => {
        const txDate = this.getTransactionDate(item);
        return this.isCompletedStatus(item?.Status) && !!txDate;
      });
    } catch (err) {
      console.error("[AnalyticsService.getCompletedTransactions] failed", err);
      return [];
    }
  }

  static async getSummary(
    source: AnalyticsSourceFilter = "All"
  ): Promise<IAnalyticsSummary> {
    const items = await this.getCompletedTransactions();
    const filtered = items.filter((item) => this.matchesSource(item, source));

    const totalSales = filtered.reduce(
      (sum, item) => sum + this.getTransactionTotal(item),
      0
    );

    const marketplaceItems = filtered.filter(
      (item) => this.normalize(item?.Source) === this.normalize("MarketplaceReservation")
    );

    const facebookItems = filtered.filter(
      (item) => this.normalize(item?.Source) === this.normalize("FacebookMarketplace")
    );

    return {
      totalSales: this.roundMoney(totalSales),
      totalTransactions: filtered.length,
      marketplaceSales: this.roundMoney(
        marketplaceItems.reduce(
          (sum, item) => sum + this.getTransactionTotal(item),
          0
        )
      ),
      marketplaceTransactions: marketplaceItems.length,
      facebookSales: this.roundMoney(
        facebookItems.reduce(
          (sum, item) => sum + this.getTransactionTotal(item),
          0
        )
      ),
      facebookTransactions: facebookItems.length
    };
  }

  static async getHourlySalesForDay(
    date: string,
    source: AnalyticsSourceFilter = "All"
  ): Promise<IHourlySalesPoint[]> {
    const items = await this.getCompletedTransactions();

    const target = (date || "").trim();
    const filtered = items.filter((item) => {
      if (!this.matchesSource(item, source)) {
        return false;
      }

      const txDate = this.getTransactionDate(item);
      if (!txDate) {
        return false;
      }

      return this.formatLocalDate(txDate) === target;
    });

    const totalsByHour = new Map<number, number>();

    filtered.forEach((item) => {
      const txDate = this.getTransactionDate(item);
      if (!txDate) {
        return;
      }

      const hour = txDate.getHours();
      const current = totalsByHour.get(hour) ?? 0;
      totalsByHour.set(hour, current + this.getTransactionTotal(item));
    });

    return Array.from(totalsByHour.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([hour, sales]) => ({
        hour: String(hour),
        label: this.getHourLabel(hour),
        sales: this.roundMoney(sales)
      }));
  }

  static async getDailySalesForMonth(
    month: string,
    source: AnalyticsSourceFilter = "All"
  ): Promise<IDailySalesPoint[]> {
    const items = await this.getCompletedTransactions();
    const targetMonth = (month || "").trim();

    const totalsByDate = new Map<string, number>();

    items.forEach((item) => {
      if (!this.matchesSource(item, source)) {
        return;
      }

      const txDate = this.getTransactionDate(item);
      if (!txDate) {
        return;
      }

      if (this.formatLocalMonth(txDate) !== targetMonth) {
        return;
      }

      const dateKey = this.formatLocalDate(txDate);
      const current = totalsByDate.get(dateKey) ?? 0;
      totalsByDate.set(dateKey, current + this.getTransactionTotal(item));
    });

    const rows = Array.from(totalsByDate.entries()).map(([dateKey, sales]) => {
      const parsed = new Date(`${dateKey}T00:00:00`);
      const day = parsed.getDate();

      return {
        __date: parsed,
        date: dateKey,
        label: String(day),
        sales: this.roundMoney(sales)
      };
    });

    return this.sortByDateAscending(rows).map(({ __date, ...row }) => row);
  }

  static async getMonthlySalesForYear(
    year: string,
    source: AnalyticsSourceFilter = "All"
  ): Promise<IMonthlySalesPoint[]> {
    const items = await this.getCompletedTransactions();
    const targetYear = String(year || "").trim();

    const totalsByMonth = new Map<string, number>();

    items.forEach((item) => {
      if (!this.matchesSource(item, source)) {
        return;
      }

      const txDate = this.getTransactionDate(item);
      if (!txDate) {
        return;
      }

      if (String(txDate.getFullYear()) !== targetYear) {
        return;
      }

      const monthKey = this.formatLocalMonth(txDate);
      const current = totalsByMonth.get(monthKey) ?? 0;
      totalsByMonth.set(monthKey, current + this.getTransactionTotal(item));
    });

    const rows = Array.from(totalsByMonth.entries()).map(([monthKey, sales]) => {
      const parsed = new Date(`${monthKey}-01T00:00:00`);

      return {
        __date: parsed,
        month: monthKey,
        label: parsed.toLocaleString(undefined, { month: "short" }),
        sales: this.roundMoney(sales)
      };
    });

    return this.sortByDateAscending(rows).map(({ __date, ...row }) => row);
  }

  static async getYearlySales(
    source: AnalyticsSourceFilter = "All"
  ): Promise<IYearlySalesPoint[]> {
    const items = await this.getCompletedTransactions();

    const totalsByYear = new Map<string, number>();

    items.forEach((item) => {
      if (!this.matchesSource(item, source)) {
        return;
      }

      const txDate = this.getTransactionDate(item);
      if (!txDate) {
        return;
      }

      const yearKey = String(txDate.getFullYear());
      const current = totalsByYear.get(yearKey) ?? 0;
      totalsByYear.set(yearKey, current + this.getTransactionTotal(item));
    });

    return Array.from(totalsByYear.entries())
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([yearKey, sales]) => ({
        year: yearKey,
        label: yearKey,
        sales: this.roundMoney(sales)
      }));
  }

  static async getOverallSales(
    source: AnalyticsSourceFilter = "All"
  ): Promise<IOverallSalesPoint[]> {
    const items = await this.getCompletedTransactions();

    const totalsByDate = new Map<string, number>();

    items.forEach((item) => {
      if (!this.matchesSource(item, source)) {
        return;
      }

      const txDate = this.getTransactionDate(item);
      if (!txDate) {
        return;
      }

      const dateKey = this.formatLocalDate(txDate);
      const current = totalsByDate.get(dateKey) ?? 0;
      totalsByDate.set(dateKey, current + this.getTransactionTotal(item));
    });

    const rows = Array.from(totalsByDate.entries()).map(([dateKey, sales]) => {
      const parsed = new Date(`${dateKey}T00:00:00`);

      return {
        __date: parsed,
        created: dateKey,
        label: dateKey,
        sales: this.roundMoney(sales)
      };
    });

    return this.sortByDateAscending(rows).map(({ __date, ...row }) => row);
  }
}