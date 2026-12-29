import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

async function seed() {
  await connectDB();

  const email = "admin@synthbit.com";
  const exists = await Admin.findOne({ email });
  if (exists) {
    console.log("Admin already exists:", email);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash("Admin@1234", 12);

  await Admin.create({
    fullName: "System Admin",
    email,
    phoneNumber: "+977 9851234567",
    role: "Administrator",
    bio: "System administrator for SynthBit Technology Pvt. Ltd. Managing content, users and website operations.",
    avatarUrl: "",
    passwordHash,
    twoFactorEnabled: false,
    accountStatus: "Active",
    lastLoginAt: new Date("2026-12-18T10:24:00"),
  });

  console.log("Seeded System Admin.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});