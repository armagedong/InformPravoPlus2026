const {
  PrismaClient,
  UserRole,
  DistributionType,
  SystemKind,
  SystemClassification,
  RequestStatus,
  BookingStatus,
} = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@local.test").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const fullName = process.env.SEED_ADMIN_FULL_NAME || "Администратор";

  const adminPasswordHash = await bcrypt.hash(password, 10);
  const managerPasswordHash = await bcrypt.hash("manager123", 10);
  const operatorPasswordHash = await bcrypt.hash("operator123", 10);

  // Users (idempotent)
  const admin = await prisma.user.upsert({
    where: { email },
    update: { fullName, role: UserRole.ADMIN, isActive: true },
    create: {
      email,
      fullName,
      role: UserRole.ADMIN,
      passwordHash: adminPasswordHash,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@local.test" },
    update: { fullName: "Менеджер Демо", role: UserRole.MANAGER, isActive: true },
    create: {
      email: "manager@local.test",
      fullName: "Менеджер Демо",
      role: UserRole.MANAGER,
      passwordHash: managerPasswordHash,
    },
  });

  const operator = await prisma.user.upsert({
    where: { email: "operator@local.test" },
    update: { fullName: "Оператор Демо", role: UserRole.OPERATOR, isActive: true },
    create: {
      email: "operator@local.test",
      fullName: "Оператор Демо",
      role: UserRole.OPERATOR,
      passwordHash: operatorPasswordHash,
    },
  });

  // Addons (idempotent)
  const addonsList = [
    {
      code: "SS_NTA_OHRANA",
      title:
        "СС НТА по охране труда и пожарной безопасности в офисах и ТЦ",
      requiresDistribution: true,
    },
    { code: "SS_RISKS_COMMON", title: "СС Ответственность и риски нарушения часто применяемых норм.", requiresDistribution: true },
    { code: "CHANGES_CONTRACTS", title: "Изменения в регулировании договоров", requiresDistribution: true },
    { code: "CHANGES_INSPECTIONS", title: "Изменения в проверках органами власти", requiresDistribution: true },
    { code: "CHANGES_CLAIMS", title: "Изменения в регулировании судебно-претензионной работы", requiresDistribution: true },
    { code: "CHANGES_CORPORATE", title: "Изменения в регулировании корпоративных процедур", requiresDistribution: true },
    { code: "CHANGES_PUBLIC_PROCUREMENT", title: "Изменения в регулировании госзакупок", requiresDistribution: true },
    { code: "CHANGES_BUDGET_ACCOUNTING", title: "Изменения в бюджетном учете и финансировании", requiresDistribution: true },
    { code: "CHANGES_TAX_HR", title: "Изменения по налогам и кадрам", requiresDistribution: true },
    { code: "CHANGES_TAX_BUDGET", title: "Изменения по налогам и взносам (бюджетные организации)", requiresDistribution: true },
    { code: "ARBITRATION_RISKS_PROF", title: "Перспективы и риски арбитражных споров (Версия Проф)", requiresDistribution: true },
    { code: "ARBITRATION_RISKS", title: "Перспективы и риски арбитражных споров", requiresDistribution: true },
    { code: "GENERAL_JURISDICTION_RISKS", title: "Перспективы и риски споров в суде общей юрисдикции", requiresDistribution: true },
    { code: "CHECKS_AND_FINES", title: "Проверки и штрафы", requiresDistribution: true },
    { code: "FORMS_TAX_HR", title: "CC Формы с комментариями о рисках по налогам и кадрам", requiresDistribution: true },
    { code: "FORMS_CONTRACTS", title: "CC Формы с комментариями о рисках для договорной работы", requiresDistribution: true },
    { code: "FORMS_CORPORATE", title: "CC Формы с комментариями о рисках для корпоративной работы", requiresDistribution: true },
  ];

  for (const a of addonsList) {
    await prisma.addon.upsert({
      where: { code: a.code },
      update: {
        title: a.title,
        requiresDistribution: a.requiresDistribution,
        isActive: true,
      },
      create: {
        code: a.code,
        title: a.title,
        requiresDistribution: a.requiresDistribution,
        isActive: true,
      },
    });
  }

  // Main systems reference (minimal set; extend as needed)
  const mainSystems = [
    { code: "SKBO", title: "СКБО", systemKind: SystemKind.BUHGALTER, classification: SystemClassification.OPTIMAL },
    { code: "SKBB", title: "СКББ", systemKind: SystemKind.BUHGALTER, classification: SystemClassification.BAZOVYJ },
    { code: "SKBP", title: "СКБП", systemKind: SystemKind.BUHGALTER, classification: SystemClassification.PROF_OPTIMAL },
    { code: "SKJO", title: "СКЮО", systemKind: SystemKind.YURIST, classification: SystemClassification.OPTIMAL },
    { code: "SKJB", title: "СКЮБ", systemKind: SystemKind.YURIST, classification: SystemClassification.BAZOVYJ },
    { code: "SKJP", title: "СКЮП", systemKind: SystemKind.YURIST, classification: SystemClassification.PROF_OPTIMAL },
    // Budget exception examples
    { code: "SBOO", title: "СБОО", systemKind: SystemKind.BUDGET, classification: SystemClassification.OPTIMAL },
    { code: "SBOB", title: "СБОБ", systemKind: SystemKind.BUDGET, classification: SystemClassification.BAZOVYJ },
    { code: "SBOP", title: "СБОП", systemKind: SystemKind.BUDGET, classification: SystemClassification.PROF_OPTIMAL },
  ];
  for (const s of mainSystems) {
    await prisma.mainSystem.upsert({
      where: { code: s.code },
      update: { title: s.title, isActive: true, systemKind: s.systemKind, classification: s.classification },
      create: { code: s.code, title: s.title, isActive: true, systemKind: s.systemKind, classification: s.classification },
    });
  }

  // Distributions: MAIN DIN list (as provided)
  const mainDinList = [
    "793205",
    "793206",
    "823476",
    "823517",
    "926489",
    "926490",
    "92649",
    "1926492",
    "1122952",
    "1226378",
    "1226379",
    "1226380",
    "1226381",
    "1226382",
    "1226383",
    "1227106",
    "1227107",
    "1227108",
    "1227109",
    "1227110",
    "1228002",
    "1228003",
    "1228004",
  ];

  await prisma.distribution.createMany({
    data: mainDinList.map((s) => ({
      code: BigInt(s),
      type: DistributionType.MAIN,
      addonGroupId: null,
      systemKind: null,
      classification: null,
      isActive: true,
    })),
    skipDuplicates: true,
  });

  // Addon groups/systems and their DIN pools (group-level pools)
  const addonGroups = [
    {
      n: 1,
      title: "EXP/OTPB",
      systems: ["EXP", "OTPB"],
      dins: [
        12664,12665,12666,12667,197283,198582,198583,198584,198585,212666,212667,
        216913,216914,216915,216916,216917,216918,
      ],
    },
    { n: 2, title: "PAP", systems: ["PAP"], dins: [338803,338804,338805,338806,338807] },
    { n: 3, title: "STR", systems: ["STR"], dins: [59676,59677,59678,59679,59680] },
    { n: 4, title: "ORNN/PISH/FKBS", systems: ["ORNN","PISH","FKBS"], dins: [42952,42953,42954,42955,42956,42957,42960,42961,58863,58864,58865,62017] },
    {
      n: 5,
      title: "IPNK/IPNVBO/IVRD/IPKBO/IVBS/IVGZ/IVKP/IVPV/IVSR",
      systems: ["IPNK","IPNVBO","IVRD","IPKBO","IVBS","IVGZ","IVKP","IVPV","IVSR"],
      dins: [77608,77609,77610,77611,77612,77701,77702,77703,77704,77705,77723,77724,77725,77726,77727,77728,77729,77730,77731,77732,82508,95361,99802,99803,103150],
    },
    { n: 6, title: "PRSS/PRSSP/PRSOJ", systems: ["PRSS","PRSSP","PRSOJ"], dins: [43511,43512,43513,43514,43515,43590,43591,43592,43593,43594,43595,43596,43597,43598,43599,76943,76944,76945,76947,76950,76951] },
    { n: 7, title: "FKRDR/FKRKR/FKRNK", systems: ["FKRDR","FKRKR","FKRNK"], dins: [11187,11188,11189,11190,11191,11192,11193,11194,11195,11196,11197,11198,11199,11200,11201,43617] },
    { n: 8, title: "PSVGP/PSVAP/PSVBO/PSVKP", systems: ["PSVGP","PSVAP","PSVBO","PSVKP"], dins: [9849,9850,9851,9852,9853,9854,63202,63203,63204,63205,63207,63208,63209,63210,63211] },
    { n: 9, title: "GRGVLIV/GRZN/GRKO/GRPOU", systems: ["GRGVLIV","GRZN","GRKO","GRPOU"], dins: [17417,17418,17419,17420,17421,17422,17423,17424,17425,17426] },
    { n: 10, title: "UGMI", systems: ["UGMI"], dins: [75381,75382,75383,75384,75385] },
    { n: 11, title: "RLAW390", systems: ["RLAW390"], dins: [90103,90104,90105,90106,90107,90108,90109,90110,90111,90112] },
    { n: 12, title: "BORG", systems: ["BORG"], dins: [146382,146383,146384,146385,146386] },
  ];

  for (const g of addonGroups) {
    const group = await prisma.addonGroup.upsert({
      where: { code: `G${g.n}` },
      update: { title: g.title },
      create: { code: `G${g.n}`, title: g.title },
    });

    for (const sysCode of g.systems) {
      await prisma.addonSystem.upsert({
        where: { code: sysCode },
        update: { title: sysCode, groupId: group.id, isActive: true },
        create: { code: sysCode, title: sysCode, groupId: group.id, isActive: true },
      });
    }

    await prisma.distribution.createMany({
      data: g.dins.map((din) => ({
        code: BigInt(din),
        type: DistributionType.ADDON,
        addonGroupId: group.id,
        systemKind: null,
        classification: null,
        isActive: true,
      })),
      skipDuplicates: true,
    });
  }

  // Demo request + booking (creates one active booking starting today for 4 days)
  const today = new Date();
  today.setHours(9, 0, 0, 0);
  const endAt = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000);

  // find the smallest MAIN DIN to book as demo
  const dist1 = await prisma.distribution.findFirst({
    where: { type: DistributionType.MAIN, isActive: true },
    orderBy: { code: "asc" },
  });
  if (dist1) {
    const existingReq = await prisma.request.findFirst({
      where: { orgName: "ООО Ромашка (демо)" },
    });

    const req =
      existingReq ||
      (await prisma.request.create({
        data: {
          managerId: manager.id,
          operatorId: operator.id,
          orgName: "ООО Ромашка (демо)",
          federalRegNumber: "FRN-DEMO-001",
          clientEmail: "client@local.test",
          installDate: today,
          systemKind: SystemKind.BUHGALTER,
          systemClassification: SystemClassification.OPTIMAL,
          status: RequestStatus.IN_PROGRESS,
          comment: "Демо-заявка для проверки занятости.",
        },
      }));

    const existingBooking = await prisma.distributionBooking.findFirst({
      where: { requestId: req.id, distributionId: dist1.id, status: BookingStatus.ACTIVE },
    });

    if (!existingBooking) {
      await prisma.distributionBooking.create({
        data: {
          distributionId: dist1.id,
          requestId: req.id,
          startAt: today,
          endAt,
          status: BookingStatus.ACTIVE,
        },
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

