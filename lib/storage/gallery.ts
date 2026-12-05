import JSZip from "jszip";
import { ThemeId } from "@/lib/themes/types";

export interface SavedPhoto {
  id: string;
  dataUrl: string;
  mode: "solo" | "couple" | "strip";
  themeId: ThemeId;
  createdAt: number;
}

const DB_NAME = "lumina-photobooth-db";
const STORE_NAME = "photos";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePhotoToGallery(photo: SavedPhoto): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Gracefully degrade if IndexedDB is blocked in private mode
  }
}

export async function getAllGalleryPhotos(): Promise<SavedPhoto[]> {
  try {
    const db = await openDb();
    return await new Promise<SavedPhoto[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedPhoto[]) || [];
        resolve(items.sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export async function downloadAllPhotosAsZip(photos: SavedPhoto[]): Promise<void> {
  if (photos.length === 0) return;
  const zip = new JSZip();

  photos.forEach((photo, idx) => {
    const base64 = photo.dataUrl.split(",")[1];
    if (!base64) return;
    const dateSlug = new Date(photo.createdAt).toISOString().slice(0, 10);
    const filename = `lumina-${photo.themeId}-${photo.mode}-${dateSlug}-${idx + 1}.png`;
    zip.file(filename, base64, { base64: true });
  });

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lumina-photobooth-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
