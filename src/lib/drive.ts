import { unstable_cache } from "next/cache";
import { PhotoSortOrder } from "@prisma/client";

export type DrivePhoto = {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webContentLink?: string;
  webViewLink?: string;
  createdTime?: string;
  modifiedTime?: string;
};

export type DriveResult =
  | { ok: true; photos: DrivePhoto[] }
  | { ok: false; photos: []; message: string };

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/heic"];

export function extractDriveFolderId(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return "";

  const foldersMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (foldersMatch?.[1]) return foldersMatch[1];

  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch?.[1]) return idMatch[1];

  return trimmed;
}

function sortPhotos(photos: DrivePhoto[], sortOrder: PhotoSortOrder) {
  return [...photos].sort((a, b) => {
    if (sortOrder === PhotoSortOrder.CREATED_TIME) {
      return (a.createdTime ?? "").localeCompare(b.createdTime ?? "");
    }
    if (sortOrder === PhotoSortOrder.MODIFIED_TIME) {
      return (a.modifiedTime ?? "").localeCompare(b.modifiedTime ?? "");
    }
    return a.name.localeCompare(b.name, "pt", { numeric: true });
  });
}

async function fetchDrivePhotosUncached(folderId: string, sortOrder: PhotoSortOrder): Promise<DriveResult> {
  const key = process.env.GOOGLE_DRIVE_API_KEY;

  if (!key || key === "replace-with-google-drive-api-key") {
    return {
      ok: false,
      photos: [],
      message:
        "A GOOGLE_DRIVE_API_KEY ainda não está configurada. Cria uma API key na Google Cloud, ativa a Google Drive API e coloca-a no .env.",
    };
  }

  const query = [
    `'${folderId}' in parents`,
    "trashed = false",
    `(${imageMimeTypes.map((type) => `mimeType = '${type}'`).join(" or ")})`,
  ].join(" and ");

  const params = new URLSearchParams({
    key,
    q: query,
    pageSize: "1000",
    fields:
      "files(id,name,mimeType,thumbnailLink,webContentLink,webViewLink,createdTime,modifiedTime)",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });

  const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, {
    next: { revalidate: 600 },
  });

  if (!response.ok) {
    const status = response.status;
    const details = await response.json().catch(() => null);
    const apiMessage =
      typeof details?.error?.message === "string" ? ` Detalhe: ${details.error.message}` : "";
    const message =
      status === 403
        ? `Não foi possível ler a pasta. Confirma que está pública e que a API key é válida.${apiMessage}`
        : status === 404
          ? `A pasta Google Drive não foi encontrada.${apiMessage}`
          : `Não foi possível carregar as fotografias do Google Drive.${apiMessage}`;

    return { ok: false, photos: [], message };
  }

  const data = (await response.json()) as { files?: DrivePhoto[] };
  const photos = sortPhotos(data.files ?? [], sortOrder);

  return { ok: true, photos };
}

export const fetchDrivePhotos = unstable_cache(
  fetchDrivePhotosUncached,
  ["drive-photos"],
  { revalidate: 600 },
);
