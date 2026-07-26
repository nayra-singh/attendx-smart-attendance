import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("password123", 12);

  // Departments
  const ece = await prisma.department.upsert({
    where: { code: "ECE" },
    update: {},
    create: { name: "Electronics & Communication Engineering", code: "ECE" },
  });

  // const cse = await prisma.department.upsert({
  //   where: { code: "CSE" },
  //   update: {},
  //   create: { name: "Computer Science & Engineering", code: "CSE" },
  // });

  // Admin user
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@attendx.dev" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@attendx.dev",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("  Created admin user:", adminUser.email);

  // Faculty users
  const faculty1User = await prisma.user.upsert({
    where: { email: "dr.sharma@attendx.dev" },
    update: {},
    create: {
      name: "Dr. Anil Sharma",
      email: "dr.sharma@attendx.dev",
      passwordHash,
      role: "FACULTY",
    },
  });

  const faculty1 = await prisma.faculty.upsert({
    where: { employeeId: "FAC-001" },
    update: {},
    create: {
      userId: faculty1User.id,
      employeeId: "FAC-001",
      departmentId: ece.id,
    },
  });

  const faculty2User = await prisma.user.upsert({
    where: { email: "dr.patel@attendx.dev" },
    update: {},
    create: {
      name: "Dr. Meena Patel",
      email: "dr.patel@attendx.dev",
      passwordHash,
      role: "FACULTY",
    },
  });

  const faculty2 = await prisma.faculty.upsert({
    where: { employeeId: "FAC-002" },
    update: {},
    create: {
      userId: faculty2User.id,
      employeeId: "FAC-002",
      departmentId: ece.id,
    },
  });

  console.log("  Created faculty users");

  // Subjects
  const subjects = await Promise.all([
    prisma.subject.upsert({
      where: { code_departmentId: { code: "EC401", departmentId: ece.id } },
      update: {},
      create: { name: "Digital Communication", code: "EC401", departmentId: ece.id, semester: 5 },
    }),
    prisma.subject.upsert({
      where: { code_departmentId: { code: "EC402", departmentId: ece.id } },
      update: {},
      create: { name: "Microprocessors & Microcontrollers", code: "EC402", departmentId: ece.id, semester: 5 },
    }),
    prisma.subject.upsert({
      where: { code_departmentId: { code: "EC403", departmentId: ece.id } },
      update: {},
      create: { name: "Signals & Systems", code: "EC403", departmentId: ece.id, semester: 5 },
    }),
  ]);

  console.log("  Created subjects");

  // Sample students
  const studentData = [
    { name: "Aarav Mehta", roll: "ECE-2023-001", email: "aarav.m@attendx.dev" },
    { name: "Bhavna Iyer", roll: "ECE-2023-002", email: "bhavna.i@attendx.dev" },
    { name: "Chirag Desai", roll: "ECE-2023-003", email: "chirag.d@attendx.dev" },
    { name: "Deepika Nair", roll: "ECE-2023-004", email: "deepika.n@attendx.dev" },
    { name: "Esha Kapoor", roll: "ECE-2023-005", email: "esha.k@attendx.dev" },
    { name: "Farhan Ali", roll: "ECE-2023-006", email: "farhan.a@attendx.dev" },
    { name: "Gauri Joshi", roll: "ECE-2023-007", email: "gauri.j@attendx.dev" },
    { name: "Harshit Singh", roll: "ECE-2023-008", email: "harshit.s@attendx.dev" },
    { name: "Ishita Rao", roll: "ECE-2023-009", email: "ishita.r@attendx.dev" },
    { name: "Jayesh Kumar", roll: "ECE-2023-010", email: "jayesh.k@attendx.dev" },
  ];

  const students = [];
  for (const s of studentData) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: { name: s.name, email: s.email, passwordHash, role: "STUDENT" },
    });
    const student = await prisma.student.upsert({
      where: { rollNumber: s.roll },
      update: {},
      create: {
        userId: user.id,
        rollNumber: s.roll,
        departmentId: ece.id,
        semester: 5,
        year: 3,
      },
    });
    students.push(student);
  }

  console.log("  Created students");

  // RFID cards for first 5 students
  const rfidUids = ["A1B2C3D4", "E5F6G7H8", "I9J0K1L2", "M3N4O5P6", "Q7R8S9T0"];
  for (let i = 0; i < 5; i++) {
    await prisma.rFIDCard.upsert({
      where: { uid: rfidUids[i] },
      update: {},
      create: {
        uid: rfidUids[i],
        studentId: students[i].id,
        isActive: true,
        issuedAt: new Date(),
      },
    });
  }

  console.log("  Created RFID cards");

  // Devices
  const apiKeyHash = crypto.createHash("sha256").update("test-device-key-room101").digest("hex");
  const apiKeyHash2 = crypto.createHash("sha256").update("test-device-key-room102").digest("hex");

  const device1 = await prisma.device.upsert({
    where: { deviceIdentifier: "ATTEND-001" },
    update: {},
    create: {
      name: "Room 101 Reader",
      deviceIdentifier: "ATTEND-001",
      location: "ECE Block - Room 101",
      apiKeyHash,
      isActive: true,
    },
  });

  const device2 = await prisma.device.upsert({
    where: { deviceIdentifier: "ATTEND-002" },
    update: {},
    create: {
      name: "Room 102 Reader",
      deviceIdentifier: "ATTEND-002",
      location: "ECE Block - Room 102",
      apiKeyHash: apiKeyHash2,
      isActive: true,
    },
  });

  console.log("  Created devices");

  // Enrollments
  for (const student of students) {
    for (const subject of subjects) {
      await prisma.enrollment.upsert({
        where: {
          studentId_subjectId_academicYear: {
            studentId: student.id,
            subjectId: subject.id,
            academicYear: "2025-2026",
          },
        },
        update: {},
        create: {
          studentId: student.id,
          subjectId: subject.id,
          academicYear: "2025-2026",
          semester: 5,
        },
      });
    }
  }

  console.log("  Created enrollments");

  // Sample sessions
  const session1 = await prisma.classSession.create({
    data: {
      subjectId: subjects[0].id,
      facultyId: faculty1.id,
      deviceId: device1.id,
      startTime: new Date("2026-07-27T10:00:00Z"),
      endTime: new Date("2026-07-27T10:50:00Z"),
      status: "COMPLETED",
    },
  });

  const session2 = await prisma.classSession.create({
    data: {
      subjectId: subjects[1].id,
      facultyId: faculty2.id,
      deviceId: device2.id,
      startTime: new Date("2026-07-27T11:00:00Z"),
      endTime: new Date("2026-07-27T11:50:00Z"),
      status: "COMPLETED",
    },
  });

  console.log("  Created sessions");

  // Sample attendance for session 1 (7 present, 3 absent)
  for (let i = 0; i < students.length; i++) {
    await prisma.attendance.create({
      data: {
        studentId: students[i].id,
        sessionId: session1.id,
        status: i < 7 ? "PRESENT" : "ABSENT",
        source: "RFID",
        deviceId: device1.id,
        markedAt: new Date("2026-07-27T10:05:00Z"),
      },
    });
  }

  // Sample attendance for session 2 (8 present, 2 absent)
  for (let i = 0; i < students.length; i++) {
    await prisma.attendance.create({
      data: {
        studentId: students[i].id,
        sessionId: session2.id,
        status: i < 8 ? "PRESENT" : "ABSENT",
        source: "RFID",
        deviceId: device2.id,
        markedAt: new Date("2026-07-27T11:05:00Z"),
      },
    });
  }

  console.log("  Created attendance records");

  // System settings
  await prisma.systemSetting.upsert({
    where: { key: "attendance_threshold" },
    update: {},
    create: { key: "attendance_threshold", value: "75" },
  });

  console.log("\nSeed complete!");
  console.log("---");
  console.log("Login credentials (all use password: password123):");
  console.log("  Admin:    admin@attendx.dev");
  console.log("  Faculty:  dr.sharma@attendx.dev / dr.patel@attendx.dev");
  console.log("  Student:  aarav.m@attendx.dev (and others)");
  console.log("---");
  console.log("RFID test UIDs: A1B2C3D4, E5F6G7H8, I9J0K1L2, M3N4O5P6, Q7R8S9T0");
  console.log("Device API test keys: test-device-key-room101, test-device-key-room102");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
