"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const notifySchema = z.object({
  eventId: z.string().min(1),
  email: z.email(),
});

export async function subscribeForPhotosAction(
  _previousState: { ok: boolean; message: string } | null,
  formData: FormData,
) {
  const parsed = notifySchema.safeParse({
    eventId: String(formData.get("eventId") ?? ""),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
  });

  if (!parsed.success) {
    return { ok: false, message: "Email inválido." };
  }

  await prisma.photoNotification.upsert({
    where: {
      email_eventId: {
        email: parsed.data.email,
        eventId: parsed.data.eventId,
      },
    },
    update: {},
    create: parsed.data,
  });

  revalidatePath("/");
  return { ok: true, message: "Perfeito. Avisamos-te quando as fotos estiverem disponíveis." };
}
