const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Seed Teams (6 examples)
  const teamsData = [
    { name: 'Hunters', country: 'China Team', image: '/assets/teams/China.png', facebookUrl: null, instagramUrl: null },
    { name: 'Bears', country: 'Russia Team', image: '/assets/teams/Russia.png', facebookUrl: null, instagramUrl: null },
    { name: 'Tiger', country: 'India Team', image: '/assets/teams/India.png', facebookUrl: null, instagramUrl: null },
    { name: 'Samurai', country: 'Japan Team', image: '/assets/teams/Japan.png', facebookUrl: null, instagramUrl: null },
    { name: 'Warrior', country: 'Mongolia Team', image: '/assets/teams/Mongolia.png', facebookUrl: null, instagramUrl: null },
    { name: 'Eagles', country: 'USA Team', image: '/assets/teams/China.png', facebookUrl: null, instagramUrl: null },
  ];

  for (const t of teamsData) {
    await prisma.team.upsert({
      where: { name_country_unique: undefined }, // placeholder to satisfy TS; will use find first then create
      update: {},
      create: t,
    }).catch(async () => {
      // If upsert fails due to missing unique, fallback: check existence by name+country
      const exists = await prisma.team.findFirst({ where: { name: t.name, country: t.country } });
      if (!exists) {
        await prisma.team.create({ data: t });
      }
    });
  }

  // Seed Leaders (6 examples)
  const leadersData = [
    { name: 'Alex Johnson', role: 'Technical Director', description: 'Leading technical development and competition standards.', image: '/assets/speakers/speaker1.png', country: 'USA' },
    { name: 'Maria Rodriguez', role: 'International Relations', description: 'Fostering global partnerships across continents.', image: '/assets/speakers/speaker2.png', country: 'Spain' },
    { name: 'David Chen', role: 'Training & Development', description: 'Developing world-class training programs.', image: '/assets/speakers/speaker3.png', country: 'China' },
    { name: 'Sarah Williams', role: 'Sports Science Director', description: 'Advancing scientific understanding of armlifting.', image: '/assets/speakers/speaker4.png', country: 'UK' },
    { name: 'Priya Singh', role: 'Community Outreach', description: 'Building athlete communities and programs.', image: '/assets/speakers/speaker1.png', country: 'India' },
    { name: 'Igor Petrov', role: 'Competition Strategy', description: 'Designing fair and exciting competitions.', image: '/assets/speakers/speaker2.png', country: 'Russia' },
  ];

  for (const l of leadersData) {
    const exists = await prisma.leader.findFirst({ where: { name: l.name, role: l.role } });
    if (!exists) {
      await prisma.leader.create({ data: l });
    }
  }

  // Seed Countries (6 examples)
  const countriesData = [
    { name: 'JAPAN', flag: '/assets/flags/Japan.svg', order: 1 },
    { name: 'INDIA', flag: '/assets/flags/India.svg', order: 2 },
    { name: 'MALAYSIA', flag: '/assets/flags/Malaysia.svg', order: 3 },
    { name: 'MONGOLIA', flag: '/assets/flags/Mongolia.svg', order: 4 },
    { name: 'CHINA', flag: '/assets/flags/China.svg', order: 5 },
    { name: 'RUSSIA', flag: '/assets/flags/Russia.svg', order: 6 },
  ];

  for (const c of countriesData) {
    const exists = await prisma.country.findFirst({ where: { name: c.name } });
    if (!exists) {
      await prisma.country.create({ data: c });
    }
  }
}

main()
  .then(async () => {
    console.log('Seed completed.');
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });