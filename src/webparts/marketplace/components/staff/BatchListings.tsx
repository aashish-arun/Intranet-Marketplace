import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { ListingService } from "../../services/ListingService";
import { LoggingService } from "../../services/LoggingService";
import StaffFeedback, {
  IStaffFeedbackMessage
} from "../shared/StaffFeedback";

const MAX_BATCH_IMAGES = 10;
const BATCH_DRAFT_KEY = "marketplace-batch-listing-draft-v4";
const IMAGE_DB_NAME = "marketplace-batch-images-db";
const IMAGE_STORE_NAME = "draftImages";

interface IBatchListingDraft {
  localId: string;
  title: string;
  description: string;
  quantity: number;
  category: string;
  originalPrice: number;
  unitPrice: number;
  imageName: string;
  imagePreviewUrl: string;
  imageFile: File | null;
}

interface ISavedBatchListingDraft {
  localId: string;
  title: string;
  description: string;
  quantity: number;
  category: string;
  originalPrice: number;
  unitPrice: number;
  imageName: string;
  imagePreviewUrl: string;
}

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
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  titleBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 4
  },
  actions: {
    display: "flex",
    gap: 8,
    alignItems: "center",
    flexWrap: "wrap"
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
  secondaryButtonDisabled: {
    border: "1px solid #e5e7eb",
    background: "#ffffff",
    color: "#9ca3af",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "not-allowed",
    whiteSpace: "nowrap"
  },
  dangerButton: {
    border: "1px solid #fecaca",
    background: "#fff",
    color: "#b91c1c",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  fileLabelBtn: {
    border: "1px solid #d1d5db",
    background: "#111827",
    color: "#ffffff",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    whiteSpace: "nowrap"
  },
  infoBanner: {
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    color: "#1d4ed8",
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 1.5
  },
  warningBanner: {
    background: "#fff7ed",
    border: "1px solid #fdba74",
    color: "#9a3412",
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 1.5
  },
  emptyState: {
    margin: 0,
    padding: 18,
    border: "1px dashed #d1d5db",
    borderRadius: 14,
    background: "#fafafa",
    color: "#6b7280",
    fontSize: 14
  },
  batchGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 16
  },
  listingCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    background: "#fafafa"
  },
  listingHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 12
  },
  listingTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 700,
    color: "#111827"
  },
  previewImage: {
    width: "100%",
    height: 220,
    objectFit: "cover",
    borderRadius: 12,
    marginBottom: 12,
    border: "1px solid #e5e7eb",
    background: "#ffffff"
  },
  noPreview: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 12,
    border: "1px solid #e5e7eb",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#6b7280",
    fontSize: 14
  },
  imageMeta: {
    marginTop: 0,
    marginBottom: 14,
    fontSize: 12,
    color: "#6b7280",
    lineHeight: 1.5
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 12
  },
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12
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
  inlineActions: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 14
  }
};

const sanitizeText = (value: string, maxLength = 200): string => {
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

const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : String(error);
};

const openImageDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = window.indexedDB.open(IMAGE_DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        db.createObjectStore(IMAGE_STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error("Failed to open IndexedDB"));
  });

const saveImageToDb = async (key: string, file: File): Promise<void> => {
  const db = await openImageDb();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readwrite");
    const store = tx.objectStore(IMAGE_STORE_NAME);
    store.put(file, key);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to save image"));
    tx.onabort = () => reject(tx.error || new Error("Failed to save image"));
  });

  db.close();
};

const getImageFromDb = async (key: string): Promise<File | null> => {
  const db = await openImageDb();

  const result = await new Promise<File | null>((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readonly");
    const store = tx.objectStore(IMAGE_STORE_NAME);
    const request = store.get(key);

    request.onsuccess = () => {
      const value = request.result;
      resolve(value instanceof File ? value : null);
    };
    request.onerror = () => reject(request.error || new Error("Failed to read image"));
  });

  db.close();
  return result;
};

const deleteImageFromDb = async (key: string): Promise<void> => {
  const db = await openImageDb();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readwrite");
    const store = tx.objectStore(IMAGE_STORE_NAME);
    store.delete(key);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to delete image"));
    tx.onabort = () => reject(tx.error || new Error("Failed to delete image"));
  });

  db.close();
};

const clearAllImagesFromDb = async (): Promise<void> => {
  const db = await openImageDb();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readwrite");
    const store = tx.objectStore(IMAGE_STORE_NAME);
    store.clear();

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to clear images"));
    tx.onabort = () => reject(tx.error || new Error("Failed to clear images"));
  });

  db.close();
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));

    reader.readAsDataURL(file);
  });

const BatchListings: React.FC = () => {
  const [batchListings, setBatchListings] = useState<IBatchListingDraft[]>([]);
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [feedback, setFeedback] = useState<IStaffFeedbackMessage | null>(null);

  const showFeedback = (
    tone: "success" | "error" | "warning" | "info",
    title: string,
    message?: string
  ): void => {
    setFeedback({
      tone,
      title,
      message
    });
  };

  useEffect(() => {
    const restoreDraft = async (): Promise<void> => {
      try {
        const saved = localStorage.getItem(BATCH_DRAFT_KEY);
        if (!saved) return;

        const parsed = JSON.parse(saved) as ISavedBatchListingDraft[];
        if (!Array.isArray(parsed) || parsed.length === 0) return;

        const restored = await Promise.all(
          parsed.map(async (item) => {
            const imageFile = await getImageFromDb(item.localId);
            const preview =
              imageFile && !item.imagePreviewUrl
                ? await fileToBase64(imageFile)
                : item.imagePreviewUrl;

            return {
              ...item,
              imageFile,
              imagePreviewUrl: preview || ""
            } as IBatchListingDraft;
          })
        );

        setBatchListings(restored);
        setDraftRestored(true);

        if (restored.length > 0) {
          showFeedback(
            "info",
            "Draft restored",
            "Your previous batch listing draft has been restored."
          );
        }
      } catch (err) {
        await LoggingService.log({
          title: "Batch listing draft restore failed",
          eventType: "Listing",
          entityType: "Listing",
          severity: "Error",
          details: {
            action: "RestoreBatchListingDraftFailed",
            error: getErrorMessage(err)
          }
        });

        showFeedback(
          "error",
          "Failed to restore draft",
          getErrorMessage(err)
        );
      }
    };

    void restoreDraft();
  }, []);

  useEffect(() => {
    try {
      if (!batchListings.length) {
        localStorage.removeItem(BATCH_DRAFT_KEY);
        return;
      }

      const savable: ISavedBatchListingDraft[] = batchListings.map((item) => ({
        localId: item.localId,
        title: item.title,
        description: item.description,
        quantity: item.quantity,
        category: item.category,
        originalPrice: item.originalPrice,
        unitPrice: item.unitPrice,
        imageName: item.imageName,
        imagePreviewUrl: item.imagePreviewUrl
      }));

      localStorage.setItem(BATCH_DRAFT_KEY, JSON.stringify(savable));
    } catch (err) {
      void LoggingService.log({
        title: "Batch listing draft save failed",
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "SaveBatchListingDraftFailed",
          error: getErrorMessage(err)
        }
      });
    }
  }, [batchListings]);

  const draftHasMissingFiles = useMemo(
    () => batchListings.some((item) => !item.imageFile),
    [batchListings]
  );

  const handleBatchImageSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const input = e.currentTarget;
    const files = Array.from(input.files || []);

    try {
      if (!files.length) return;

      const remainingSlots = MAX_BATCH_IMAGES - batchListings.length;

      if (remainingSlots <= 0) {
        showFeedback(
          "warning",
          "Batch limit reached",
          `You can only have up to ${MAX_BATCH_IMAGES} listings in one batch.`
        );
        input.value = "";
        return;
      }

      const selectedFiles = files.slice(0, remainingSlots);

      const draftItems = await Promise.all(
        selectedFiles.map(async (file, index) => {
          const preview = await fileToBase64(file);
          const localId = `${Date.now()}-${index}-${file.name}`;

          await saveImageToDb(localId, file);

          return {
            localId,
            title: "",
            description: "",
            quantity: 1,
            category: "Electronics",
            originalPrice: 0,
            unitPrice: 0,
            imageName: file.name,
            imagePreviewUrl: preview,
            imageFile: file
          } as IBatchListingDraft;
        })
      );

      setBatchListings((prev) => [...prev, ...draftItems]);
      input.value = "";

      showFeedback(
        "success",
        "Images added",
        `${draftItems.length} image${draftItems.length === 1 ? "" : "s"} added to the batch draft.`
      );
    } catch (err) {
      await LoggingService.log({
        title: "Batch listing image selection failed",
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "HandleBatchImageSelectFailed",
          error: getErrorMessage(err)
        }
      });

      showFeedback(
        "error",
        "Failed to load selected images",
        getErrorMessage(err)
      );
      input.value = "";
    }
  };

  const updateBatchListing = (
    localId: string,
    field: keyof IBatchListingDraft,
    value: string | number | File | null
  ): void => {
    setBatchListings((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, [field]: value } : item
      )
    );
  };

  const removeBatchListing = async (localId: string): Promise<void> => {
    try {
      await deleteImageFromDb(localId);
    } catch (err) {
      await LoggingService.log({
        title: `Batch listing cached image delete failed: ${localId}`,
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "DeleteCachedBatchImageFailed",
          localId,
          error: getErrorMessage(err)
        }
      });
    }

    setBatchListings((prev) => prev.filter((item) => item.localId !== localId));
  };

  const clearBatchDraft = async (): Promise<void> => {
    setBatchListings([]);
    setDraftRestored(false);
    localStorage.removeItem(BATCH_DRAFT_KEY);

    try {
      await clearAllImagesFromDb();

      showFeedback("info", "Draft cleared", "Batch draft has been cleared.");
    } catch (err) {
      await LoggingService.log({
        title: "Batch listing cached image clear failed",
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "ClearAllBatchImagesFailed",
          error: getErrorMessage(err)
        }
      });

      showFeedback(
        "error",
        "Failed to clear cached images",
        getErrorMessage(err)
      );
    }
  };

  const replaceDraftImage = async (
    localId: string,
    file: File | null
  ): Promise<void> => {
    if (!file) return;

    try {
      const preview = await fileToBase64(file);
      await saveImageToDb(localId, file);

      setBatchListings((prev) =>
        prev.map((item) =>
          item.localId === localId
            ? {
                ...item,
                imageFile: file,
                imageName: file.name,
                imagePreviewUrl: preview
              }
            : item
        )
      );

      showFeedback("success", "Image replaced", file.name);
    } catch (err) {
      await LoggingService.log({
        title: `Batch listing image replace failed: ${localId}`,
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "ReplaceBatchDraftImageFailed",
          localId,
          fileName: file.name,
          error: getErrorMessage(err)
        }
      });

      showFeedback(
        "error",
        "Failed to replace image",
        getErrorMessage(err)
      );
    }
  };

  const validateBatchListings = (): boolean => {
    if (!batchListings.length) {
      showFeedback("warning", "No images selected", "Please upload at least 1 image.");
      return false;
    }

    if (batchListings.length > MAX_BATCH_IMAGES) {
      showFeedback(
        "warning",
        "Too many listings",
        `You can only create up to ${MAX_BATCH_IMAGES} listings at a time.`
      );
      return false;
    }

    for (let i = 0; i < batchListings.length; i++) {
      const item = batchListings[i];
      const row = i + 1;

      if (!item.title.trim()) {
        showFeedback("warning", `Listing ${row}: Title is required.`);
        return false;
      }

      if (!item.description.trim()) {
        showFeedback("warning", `Listing ${row}: Description is required.`);
        return false;
      }

      if (!item.category.trim()) {
        showFeedback("warning", `Listing ${row}: Category is required.`);
        return false;
      }

      if (Number(item.quantity) <= 0) {
        showFeedback(
          "warning",
          `Listing ${row}: Invalid quantity`,
          "Quantity must be greater than 0."
        );
        return false;
      }

      if (Number(item.originalPrice) <= 0 || Number(item.unitPrice) <= 0) {
        showFeedback(
          "warning",
          `Listing ${row}: Invalid prices`,
          "Prices must be greater than 0."
        );
        return false;
      }

      if (Number(item.unitPrice) > Number(item.originalPrice)) {
        showFeedback(
          "warning",
          `Listing ${row}: Invalid price relationship`,
          "Unit price cannot be greater than original price."
        );
        return false;
      }

      if (!item.imageFile) {
        showFeedback(
          "warning",
          `Listing ${row}: Missing cached image`,
          "Please reattach the image."
        );
        return false;
      }
    }

    return true;
  };

  const createBatchListings = async (): Promise<void> => {
    if (!validateBatchListings()) return;

    setIsCreatingBatch(true);

    try {
      const payload = batchListings.map((item) => ({
        Title: item.title.trim(),
        Description: item.description.trim(),
        Quantity: Number(item.quantity),
        Category: item.category.trim(),
        OriginalPrice: Number(item.originalPrice),
        UnitPrice: Number(item.unitPrice),
        ImageFile: item.imageFile as File
      }));

      const result = await ListingService.createBatchListings(payload);

      try {
        await clearAllImagesFromDb();
      } catch (clearErr) {
        await LoggingService.log({
          title: "Batch listing created but local image cache clear failed",
          eventType: "Listing",
          entityType: "Listing",
          severity: "Warning",
          details: {
            action: "ClearCacheAfterBatchCreateFailed",
            createdIds: result.createdIds,
            error: getErrorMessage(clearErr)
          }
        });
      }

      localStorage.removeItem(BATCH_DRAFT_KEY);
      setBatchListings([]);
      setDraftRestored(false);

      showFeedback(
        "success",
        "Batch listings created",
        `${result.createdCount} listing${result.createdCount === 1 ? "" : "s"} created successfully.`
      );
    } catch (err) {
      await LoggingService.log({
        title: "Batch listing creation screen action failed",
        eventType: "Listing",
        entityType: "Listing",
        severity: "Error",
        details: {
          action: "CreateBatchListingsUIFailed",
          draftCount: batchListings.length,
          draftIds: batchListings.map((item) => item.localId),
          error: getErrorMessage(err)
        }
      });

      showFeedback(
        "error",
        "Failed to create batch listings",
        `${getErrorMessage(err)} Draft is still saved.`
      );
    } finally {
      setIsCreatingBatch(false);
    }
  };

  return (
    <>
      <div style={styles.wrapper}>
        <div style={styles.topBar}>
          <div style={styles.titleBlock}>
            <h3 style={styles.header}>Batch Listings {MAX_BATCH_IMAGES}</h3>
          </div>

          <div style={styles.actions}>
            <label style={styles.fileLabelBtn}>
              Add Images
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  void handleBatchImageSelect(e);
                }}
                style={{ display: "none" }}
              />
            </label>

            <button
              type="button"
              style={
                !batchListings.length && !draftRestored
                  ? styles.secondaryButtonDisabled
                  : styles.secondaryButton
              }
              onClick={() => {
                void clearBatchDraft();
              }}
              disabled={!batchListings.length && !draftRestored}
            >
              Clear Draft
            </button>

            <button
              type="button"
              style={isCreatingBatch || !batchListings.length ? styles.buttonDisabled : styles.button}
              disabled={isCreatingBatch || !batchListings.length}
              onClick={() => {
                void createBatchListings();
              }}
            >
              {isCreatingBatch ? "Creating..." : "Create Batch"}
            </button>
          </div>
        </div>

        {draftRestored && (
          <div style={styles.infoBanner}>
            A previous batch draft was restored from your browser.
          </div>
        )}

        {draftHasMissingFiles && (
          <div style={styles.warningBanner}>
            Some cached images are missing. Please reattach them before creating the batch.
          </div>
        )}

        {!batchListings.length ? (
          <p style={styles.emptyState}>
            No draft listings yet. Add images to start building a batch.
          </p>
        ) : (
          <div style={styles.batchGrid}>
            {batchListings.map((item, index) => (
              <div key={item.localId} style={styles.listingCard}>
                <div style={styles.listingHeader}>
                  <h4 style={styles.listingTitle}>Listing {index + 1}</h4>

                  <button
                    type="button"
                    style={styles.dangerButton}
                    onClick={() => {
                      void removeBatchListing(item.localId);
                    }}
                  >
                    Remove
                  </button>
                </div>

                {item.imagePreviewUrl ? (
                  <img
                    src={item.imagePreviewUrl}
                    alt={item.title || `Listing ${index + 1}`}
                    style={styles.previewImage}
                  />
                ) : (
                  <div style={styles.noPreview}>No image preview</div>
                )}

                <p style={styles.imageMeta}>
                  {item.imageName || "No file attached"}
                </p>

                <div style={styles.formGrid}>
                  <div>
                    <label style={styles.label}>Title</label>
                    <input
                      style={styles.input}
                      value={item.title}
                      onChange={(e) =>
                        updateBatchListing(
                          item.localId,
                          "title",
                          sanitizeText(e.target.value)
                        )
                      }
                    />
                  </div>

                  <div>
                    <label style={styles.label}>Description</label>
                    <textarea
                      style={styles.textarea}
                      value={item.description}
                      onChange={(e) =>
                        updateBatchListing(
                          item.localId,
                          "description",
                          sanitizeText(e.target.value, 1000)
                        )
                      }
                    />
                  </div>

                  <div style={styles.twoColGrid}>
                    <div>
                      <label style={styles.label}>Quantity</label>
                      <input
                        style={styles.input}
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateBatchListing(
                            item.localId,
                            "quantity",
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                      />
                    </div>

                    <div>
                      <label style={styles.label}>Category</label>
                      <select
                        style={styles.input}
                        value={item.category}
                        onChange={(e) =>
                          updateBatchListing(item.localId, "category", e.target.value)
                        }
                      >
                        <option>Electronics</option>
                        <option>Fashion & Clothing</option>
                        <option>Home & Living</option>
                        <option>Books & Education</option>
                        <option>Miscellaneous</option>
                      </select>
                    </div>
                  </div>

                  <div style={styles.twoColGrid}>
                    <div>
                      <label style={styles.label}>Original Price</label>
                      <input
                        style={styles.input}
                        type="text"
                        value={String(item.originalPrice)}
                        onChange={(e) =>
                          updateBatchListing(
                            item.localId,
                            "originalPrice",
                            Number(sanitizeMoneyInput(e.target.value) || 0)
                          )
                        }
                      />
                    </div>

                    <div>
                      <label style={styles.label}>Unit Price</label>
                      <input
                        style={styles.input}
                        type="text"
                        value={String(item.unitPrice)}
                        onChange={(e) =>
                          updateBatchListing(
                            item.localId,
                            "unitPrice",
                            Number(sanitizeMoneyInput(e.target.value) || 0)
                          )
                        }
                      />
                    </div>
                  </div>
                </div>

                <div style={styles.inlineActions}>
                  <label style={styles.secondaryButton}>
                    Replace Image
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.currentTarget.files?.[0] || null;
                        void replaceDraftImage(item.localId, file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <StaffFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />
    </>
  );
};

export default BatchListings;