import { getSP } from "../services/pnpjsConfig";
import { LoggingService } from "./LoggingService";

const LIST_NAME = "MarketplaceListings";

export interface ICreateListingInput {
  Title: string;
  Description: string;
  Quantity: number;
  Category: string;
  OriginalPrice: number;
  UnitPrice: number;
}

export interface ICreateBatchListingInput extends ICreateListingInput {
  ImageFile: File;
}

export class ListingService {
  static async getListings(): Promise<any[]> {
    const sp = getSP();

    try {
      return await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.select("*", "Author/Title", "Author/EMail", "AttachmentFiles")
        .expand("Author", "AttachmentFiles")
        .top(5000)();
    } catch (err) {
      await LoggingService.log({
        title: "Failed to load listings",
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "GetListingsFailed",
          error: err instanceof Error ? err.message : String(err)
        }
      });

      return [];
    }
  }

  static async addListing(data: ICreateListingInput): Promise<number> {
    const sp = getSP();

    try {
      const result = await sp.web.lists.getByTitle(LIST_NAME).items.add({
        Title: data.Title,
        Description: data.Description,
        Quantity: Number(data.Quantity),
        Category: data.Category,
        OriginalPrice: Number(data.OriginalPrice),
        UnitPrice: Number(data.UnitPrice)
      });

      const id = result?.data?.Id || result?.Id;

      if (!id) {
        throw new Error("Item created but ID not returned");
      }

      await LoggingService.log({
        title: `Listing created: ${data.Title}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: id,
        severity: "Info",
        details: {
          action: "CreateListing",
          title: data.Title,
          category: data.Category,
          quantity: Number(data.Quantity),
          originalPrice: Number(data.OriginalPrice),
          unitPrice: Number(data.UnitPrice)
        }
      });

      return id;
    } catch (err) {
      await LoggingService.log({
        title: `Listing creation failed: ${data.Title || "Unknown"}`,
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "CreateListingFailed",
          title: data.Title,
          category: data.Category,
          quantity: Number(data.Quantity),
          originalPrice: Number(data.OriginalPrice),
          unitPrice: Number(data.UnitPrice),
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async uploadListingImage(
    listingId: number,
    imageFile: File
  ): Promise<void> {
    const sp = getSP();
    const buffer = await imageFile.arrayBuffer();

    try {
      await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.getById(listingId)
        .attachmentFiles.add(imageFile.name, buffer);

      await LoggingService.log({
        title: `Listing image uploaded: ${imageFile.name}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: listingId,
        severity: "Info",
        details: {
          action: "UploadListingImage",
          fileName: imageFile.name
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Listing image upload failed: ${imageFile.name}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: listingId,
        severity: "Error",
        details: {
          action: "UploadListingImageFailed",
          fileName: imageFile.name,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async createBatchListings(
    items: ICreateBatchListingInput[]
  ): Promise<{ createdCount: number; createdIds: number[] }> {
    const createdIds: number[] = [];

    try {
      for (const item of items) {
        const createdId = await this.addListing({
          Title: item.Title,
          Description: item.Description,
          Quantity: Number(item.Quantity),
          Category: item.Category,
          OriginalPrice: Number(item.OriginalPrice),
          UnitPrice: Number(item.UnitPrice)
        });

        createdIds.push(createdId);

        await this.uploadListingImage(createdId, item.ImageFile);
      }

      await LoggingService.log({
        title: `Batch listings created: ${createdIds.length}`,
        eventType: "Listing",
        entityType: "Listing",
        severity: "Info",
        details: {
          action: "CreateBatchListings",
          createdCount: createdIds.length,
          createdIds
        }
      });

      return {
        createdCount: createdIds.length,
        createdIds
      };
    } catch (err) {
      for (const id of createdIds) {
        try {
          await this.deleteListing(id);
        } catch (rollbackErr) {
          await LoggingService.log({
            title: `Batch rollback delete failed: ${id}`,
            eventType: "Listing",
            entityType: "Listing",
            entityId: id,
            severity: "Error",
            details: {
              action: "CreateBatchListingsRollbackDeleteFailed",
              id,
              error:
                rollbackErr instanceof Error
                  ? rollbackErr.message
                  : String(rollbackErr)
            }
          });
        }
      }

      await LoggingService.log({
        title: "Batch listing creation failed",
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "CreateBatchListingsFailed",
          createdIdsRolledBack: createdIds,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async updateListing(data: any): Promise<void> {
    const sp = getSP();

    try {
      await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.getById(data.Id)
        .update({
          Title: data.Title,
          Description: data.Description,
          Quantity: Number(data.Quantity),
          Category: data.Category,
          OriginalPrice: Number(data.OriginalPrice),
          UnitPrice: Number(data.UnitPrice)
        });

      await LoggingService.log({
        title: `Listing updated: ${data.Title}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: data.Id,
        severity: "Info",
        details: {
          action: "UpdateListing",
          title: data.Title,
          category: data.Category,
          quantity: Number(data.Quantity),
          originalPrice: Number(data.OriginalPrice),
          unitPrice: Number(data.UnitPrice)
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Listing update failed: ${data?.Title || data?.Id || "Unknown"}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: data?.Id,
        severity: "Error",
        details: {
          action: "UpdateListingFailed",
          title: data?.Title,
          category: data?.Category,
          quantity: Number(data?.Quantity || 0),
          originalPrice: Number(data?.OriginalPrice || 0),
          unitPrice: Number(data?.UnitPrice || 0),
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }

  static async deleteListing(id: number): Promise<void> {
    const sp = getSP();

    let existing: any = null;

    try {
      existing = await sp.web.lists
        .getByTitle(LIST_NAME)
        .items.getById(id)
        .select("Id", "Title", "Category", "Quantity")();
    } catch {
      existing = null;
    }

    try {
      await sp.web.lists.getByTitle(LIST_NAME).items.getById(id).delete();

      await LoggingService.log({
        title: `Listing deleted${existing?.Title ? `: ${existing.Title}` : ""}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: id,
        severity: "Warning",
        details: {
          action: "DeleteListing",
          previous: existing
        }
      });
    } catch (err) {
      await LoggingService.log({
        title: `Listing delete failed${existing?.Title ? `: ${existing.Title}` : ""}`,
        eventType: "Listing",
        entityType: "Listing",
        entityId: id,
        severity: "Error",
        details: {
          action: "DeleteListingFailed",
          previous: existing,
          error: err instanceof Error ? err.message : String(err)
        }
      });

      throw err;
    }
  }
}