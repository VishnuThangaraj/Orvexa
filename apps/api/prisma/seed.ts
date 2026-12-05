import { disconnectDatabase } from "../src/config/prisma.js";
import { seedAdmin, seedMembers } from "./seeds/user.seed.js";
import { seedMails } from "./seeds/mail.seed.js";
import { seedChats } from "./seeds/chat.seed.js";
import { seedDrive } from "./seeds/drive.seed.js";
import { seedAllCalendars } from "./seeds/calendar.seed.js";

const main = async () => {
  console.log("Starting database seeding...");
  const admin = await seedAdmin();
  const members = await seedMembers();
  const allUsers = [admin, ...members];
  await seedMails(allUsers);
  await seedChats(allUsers);
  await seedDrive(allUsers);
  await seedAllCalendars();
  console.log("Database seeding completed.");
};

main()
  .catch((error) => {
    console.error("Seeding Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
