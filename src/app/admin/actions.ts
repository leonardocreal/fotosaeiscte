"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { PhotoSortOrder, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { extractDriveFolderId } from "@/lib/drive";
import { requireAdmin, requireSuperAdmin, signIn, signOut } from "@/lib/auth";
import { sendPhotosAvailableEmail } from "@/lib/mail";

function stringValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const allowedImageTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

async function saveUploadedImage(formData: FormData, key: string, fallbackKey: string) {
  const file = formData.get(key);
  const fallback = stringValue(formData, fallbackKey);

  if (!(file instanceof File) || file.size === 0) {
    return fallback || null;
  }

  const extension = allowedImageTypes.get(file.type);
  if (!extension) {
    throw new Error("Só são permitidas imagens JPG, PNG, WebP ou GIF.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const filename = `${randomUUID()}.${extension}`;
  const uploadDir = join(process.cwd(), "public", "uploads");

  await mkdir(uploadDir, { recursive: true });
  await writeFile(join(uploadDir, filename), bytes);

  return `/uploads/${filename}`;
}

async function eventData(formData: FormData) {
  const folderInput = stringValue(formData, "googleDriveFolderUrl");
  return {
    name: stringValue(formData, "name"),
    slug: stringValue(formData, "slug").toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    description: stringValue(formData, "description") || null,
    date: new Date(stringValue(formData, "date")),
    coverImageUrl: await saveUploadedImage(formData, "coverImage", "existingCoverImageUrl"),
    galleryBannerImageUrl: await saveUploadedImage(
      formData,
      "galleryBannerImage",
      "existingGalleryBannerImageUrl",
    ),
    googleDriveFolderId: folderInput ? extractDriveFolderId(folderInput) : null,
    googleDriveFolderUrl: folderInput || null,
    isPublished: formData.get("isPublished") === "on",
    isFeatured: formData.get("isFeatured") === "on",
    buttonText: "Ver fotos",
    themeColor: "#f43f5e",
    photoSortOrder: stringValue(formData, "photoSortOrder") as PhotoSortOrder,
  };
}

async function notifyPhotosAvailable(eventId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { notifications: { where: { sentAt: null } } },
  });

  if (!event?.googleDriveFolderId || !event.notifications.length) return;

  for (const notification of event.notifications) {
    const sent = await sendPhotosAvailableEmail(notification.email, event);
    if (sent) {
      await prisma.photoNotification.update({
        where: { id: notification.id },
        data: { sentAt: new Date() },
      });
    }
  }
}

export async function loginAction(formData: FormData) {
  try {
    await signIn("credentials", {
      email: stringValue(formData, "email"),
      password: stringValue(formData, "password"),
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/admin/login?error=CredentialsSignin");
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function createEventAction(formData: FormData) {
  await requireAdmin();
  const event = await prisma.event.create({ data: await eventData(formData) });
  await notifyPhotosAvailable(event.id);
  revalidatePath("/");
  redirect("/admin/eventos");
}

export async function updateEventAction(id: string, formData: FormData) {
  await requireAdmin();
  const before = await prisma.event.findUnique({ where: { id }, select: { googleDriveFolderId: true } });
  const event = await prisma.event.update({ where: { id }, data: await eventData(formData) });
  if (!before?.googleDriveFolderId && event.googleDriveFolderId) {
    await notifyPhotosAvailable(event.id);
  }
  revalidatePath("/");
  revalidatePath("/admin/eventos");
  redirect("/admin/eventos");
}

export async function toggleEventPublishedAction(id: string) {
  await requireAdmin();
  const event = await prisma.event.findUniqueOrThrow({ where: { id } });
  await prisma.event.update({
    where: { id },
    data: { isPublished: !event.isPublished },
  });
  await notifyPhotosAvailable(id);
  revalidatePath("/");
  revalidatePath("/admin/eventos");
}

export async function deleteEventAction(id: string) {
  await requireAdmin();
  await prisma.event.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/eventos");
}

export async function addAdminAction(formData: FormData) {
  await requireSuperAdmin();
  const email = stringValue(formData, "email");
  const password = stringValue(formData, "password");
  const role = stringValue(formData, "role") === UserRole.SUPER_ADMIN ? UserRole.SUPER_ADMIN : UserRole.ADMIN;

  await prisma.user.upsert({
    where: { email },
    update: { role },
    create: {
      email,
      name: stringValue(formData, "name") || null,
      role,
      passwordHash: password ? await hash(password, 12) : null,
    },
  });
  revalidatePath("/admin/users");
}

export async function removeAdminAction(id: string) {
  await requireSuperAdmin();
  const user = await prisma.user.findUniqueOrThrow({ where: { id } });
  if (user.email === process.env.ADMIN_EMAIL) {
    throw new Error("O admin principal definido em ADMIN_EMAIL não pode ser removido.");
  }
  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/users");
}
