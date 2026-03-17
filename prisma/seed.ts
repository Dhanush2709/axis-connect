import db from "../src/lib/db";
import { hashPassword } from "../src/lib/auth/helpers";
import { buildSeedUsers } from "../src/lib/db/seed";

async function main() {
  const passwordHash = await hashPassword("Password123!");
  const [adminSeed, customerSeed, vendorSeed, employeeSeed] = buildSeedUsers(passwordHash);

  const admin = await db.user.upsert({
    where: { email: adminSeed.email },
    create: adminSeed,
    update: adminSeed,
  });

  const customer = await db.user.upsert({
    where: { email: customerSeed.email },
    create: customerSeed,
    update: customerSeed,
  });

  const vendor = await db.user.upsert({
    where: { email: vendorSeed.email },
    create: vendorSeed,
    update: vendorSeed,
  });

  await db.user.upsert({
    where: { email: employeeSeed.email },
    create: employeeSeed,
    update: employeeSeed,
  });

  await db.customerProfile.upsert({
    where: { userId: customer.id },
    create: {
      userId: customer.id,
      companyName: "Axis Manufacturing",
      industry: "Industrial Automation",
      gstNumber: "27ABCDE1234F1Z5",
      city: "Pune",
      state: "Maharashtra",
      contactPerson: "Priya Sharma",
      phone: "+91 9876543210",
    },
    update: {
      companyName: "Axis Manufacturing",
      industry: "Industrial Automation",
      gstNumber: "27ABCDE1234F1Z5",
      city: "Pune",
      state: "Maharashtra",
      contactPerson: "Priya Sharma",
      phone: "+91 9876543210",
    },
  });

  await db.vendorProfile.upsert({
    where: { userId: vendor.id },
    create: {
      userId: vendor.id,
      businessName: "Prime Vendor Works",
      yearEstablished: 2012,
      city: "Bengaluru",
      state: "Karnataka",
      services: ["ZINC_PLATING", "POWDER_COATING"],
      certFileUrl: "https://example.com/vendor-cert.pdf",
      approvalStatus: "pending",
    },
    update: {
      businessName: "Prime Vendor Works",
      yearEstablished: 2012,
      city: "Bengaluru",
      state: "Karnataka",
      services: ["ZINC_PLATING", "POWDER_COATING"],
      certFileUrl: "https://example.com/vendor-cert.pdf",
      approvalStatus: "pending",
    },
  });

  void admin;
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });