import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const defaultCategories = [
    "Tributário",
    "Fiscal",
    "Contábil",
    "Societário",
    "Trabalhista",
    "Financeiro",
    "Gestão",
  ];
  for (const name of defaultCategories) {
    await prisma.category.upsert({
      where: { name_kind: { name, kind: "course" } },
      update: {},
      create: { name, kind: "course" },
    });
  }

  const defaultMaterialCategories = ["Guias", "Checklists", "Planilhas", "Slides", "Legislação", "Modelos"];
  for (const name of defaultMaterialCategories) {
    await prisma.category.upsert({
      where: { name_kind: { name, kind: "material" } },
      update: {},
      create: { name, kind: "material" },
    });
  }

  const adminPasswordHash = await bcrypt.hash("Contac@2026", 10);
  const clientPasswordHash = await bcrypt.hash("Demo@2026", 10);

  const admin = await prisma.user.upsert({
    where: { email: "contac@contac.net.br" },
    update: {},
    create: {
      name: "Administrador Contac",
      email: "contac@contac.net.br",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  const demoClient = await prisma.user.upsert({
    where: { email: "cliente.demo@contac.net.br" },
    update: {},
    create: {
      name: "Cliente Demonstração",
      email: "cliente.demo@contac.net.br",
      passwordHash: clientPasswordHash,
      role: "CLIENT",
      status: "ACTIVE",
    },
  });

  const group = await prisma.clientGroup.upsert({
    where: { name: "Clientes Reforma Tributária" },
    update: {},
    create: {
      name: "Clientes Reforma Tributária",
      description: "Clientes com acesso liberado ao curso de Reforma Tributária",
    },
  });

  await prisma.userGroup.upsert({
    where: { userId_groupId: { userId: demoClient.id, groupId: group.id } },
    update: {},
    create: { userId: demoClient.id, groupId: group.id },
  });

  const course = await prisma.course.upsert({
    where: { slug: "reforma-tributaria" },
    update: {},
    create: {
      title: "Reforma Tributária",
      slug: "reforma-tributaria",
      description:
        "Tudo o que sua empresa precisa entender sobre a Reforma Tributária: conceitos, cronograma de transição e estratégias de adequação.",
      status: "PUBLISHED",
      modules: {
        create: [
          {
            title: "Módulo 1 — Introdução à Reforma Tributária",
            orderIndex: 0,
            lessons: {
              create: [
                {
                  title: "O que muda com a Reforma Tributária",
                  description: "Panorama geral das mudanças e por que elas acontecem agora.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 632,
                  orderIndex: 0,
                  status: "PUBLISHED",
                },
                {
                  title: "Linha do tempo da reforma",
                  description: "Principais marcos legais e datas já definidas.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 514,
                  orderIndex: 1,
                  status: "PUBLISHED",
                },
              ],
            },
          },
          {
            title: "Módulo 2 — IBS e CBS",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "Entendendo o IBS",
                  description: "Imposto sobre Bens e Serviços: como funciona na prática.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 701,
                  orderIndex: 0,
                  status: "PUBLISHED",
                },
                {
                  title: "Entendendo a CBS",
                  description: "Contribuição sobre Bens e Serviços e sua relação com o IBS.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 588,
                  orderIndex: 1,
                  status: "PUBLISHED",
                },
              ],
            },
          },
          {
            title: "Módulo 3 — Impactos para as empresas",
            orderIndex: 2,
            lessons: {
              create: [
                {
                  title: "Impactos por regime tributário",
                  description: "Simples Nacional, Lucro Presumido e Lucro Real diante da reforma.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 645,
                  orderIndex: 0,
                  status: "PUBLISHED",
                },
              ],
            },
          },
          {
            title: "Módulo 4 — Cronograma de transição",
            orderIndex: 3,
            lessons: {
              create: [
                {
                  title: "Fases da transição (2026-2033)",
                  description: "O que muda em cada etapa do período de convivência dos sistemas.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 560,
                  orderIndex: 0,
                  status: "PUBLISHED",
                },
              ],
            },
          },
          {
            title: "Módulo 5 — Estratégias e adequações necessárias",
            orderIndex: 4,
            lessons: {
              create: [
                {
                  title: "Checklist de adequação para a sua empresa",
                  description: "Passo a passo prático para se preparar com a Contac.",
                  videoUrl:
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  videoProvider: "upload",
                  durationSeconds: 490,
                  orderIndex: 0,
                  status: "PUBLISHED",
                },
              ],
            },
          },
        ],
      },
    },
    include: { modules: { include: { lessons: true } } },
  });

  await prisma.courseAccess.upsert({
    where: { courseId_groupId: { courseId: course.id, groupId: group.id } },
    update: {},
    create: { courseId: course.id, groupId: group.id },
  });

  const firstLesson = course.modules[0]?.lessons[0];
  if (firstLesson) {
    await prisma.material.createMany({
      data: [
        {
          title: "Guia rápido — IBS e CBS",
          description: "Resumo em PDF dos principais pontos do Módulo 2.",
          fileUrl: "/uploads/guia-ibs-cbs.txt",
          fileType: "pdf",
          category: "Guias",
          courseId: course.id,
        },
        {
          title: "Checklist de adequação",
          description: "Planilha para acompanhar a preparação da sua empresa.",
          fileUrl: "/uploads/checklist-adequacao.txt",
          fileType: "xlsx",
          category: "Checklists",
          courseId: course.id,
          lessonId: firstLesson.id,
        },
      ],
    });
  }

  await prisma.announcement.create({
    data: {
      title: "Nova aula sobre a regulamentação da Reforma Tributária disponível",
      body:
        "Já está no ar a aula sobre o cronograma de transição do IBS e da CBS. Acesse Meus Cursos para assistir.",
      publishedAt: new Date(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      createdById: admin.id,
    },
  });

  await prisma.supportSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      whatsappNumber: "5511999999999",
      phoneNumber: "(11) 4000-0000",
      email: "atendimento@contac.net.br",
      businessHours: "Segunda a sexta, das 9h às 18h",
      message: "Olá! Preciso de ajuda com a plataforma de treinamentos da Contac.",
    },
  });

  console.log("Seed concluído.");
  console.log("Admin: contac@contac.net.br / Contac@2026");
  console.log("Cliente demo: cliente.demo@contac.net.br / Demo@2026");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
