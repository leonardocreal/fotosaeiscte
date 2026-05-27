import { PrismaClient, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;

  if (!email) {
    throw new Error("ADMIN_EMAIL is required to seed the first SUPER_ADMIN.");
  }

  const password = process.env.ADMIN_PASSWORD;

  await prisma.user.upsert({
    where: { email },
    update: { role: UserRole.SUPER_ADMIN },
    create: {
      email,
      name: "Admin principal",
      role: UserRole.SUPER_ADMIN,
      passwordHash: password ? await hash(password, 12) : null,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
