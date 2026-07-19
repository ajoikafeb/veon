import { PrismaClient, UserRole, SocialPlatform, IdentityTier } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create owner account
  const owner = await prisma.user.upsert({
    where: { email: 'admin@platform.com' },
    update: {},
    create: {
      email: 'admin@platform.com',
      name: 'Platform Admin',
      role: UserRole.OWNER,
      identityTier: IdentityTier.VERIFIED,
      isActive: true,
    },
  });

  // Create wallets
  await prisma.wallet.upsert({
    where: { userId: owner.id },
    update: {},
    create: { userId: owner.id },
  });

  // Create categories
  const categories = [
    { name: 'Twitter/X', slug: 'twitter', icon: 'twitter', sortOrder: 1 },
    { name: 'Instagram', slug: 'instagram', icon: 'instagram', sortOrder: 2 },
    { name: 'TikTok', slug: 'tiktok', icon: 'tiktok', sortOrder: 3 },
    { name: 'YouTube', slug: 'youtube', icon: 'youtube', sortOrder: 4 },
    { name: 'Facebook', slug: 'facebook', icon: 'facebook', sortOrder: 5 },
    { name: 'Discord', slug: 'discord', icon: 'discord', sortOrder: 6 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // Create default settings
  const settings = [
    { key: 'campaign_fee_percent', value: '10', type: 'number', note: 'Campaign fee percentage' },
    { key: 'withdraw_fee_percent', value: '1', type: 'number', note: 'Withdraw fee percentage' },
    { key: 'point_conversion_rate', value: '100', type: 'number', note: '1 USDC = X Points' },
    { key: 'min_withdraw_points', value: '100', type: 'number', note: 'Minimum withdraw in points' },
    { key: 'claim_timeout_hours', value: '24', type: 'number', note: 'Hours before claim expires' },
    { key: 'fast_withdraw_reputation', value: '80', type: 'number', note: 'Min reputation for fast withdraw' },
    { key: 'platform_name', value: 'SocialEngage', type: 'string', note: 'Platform name' },
    { key: 'support_email', value: 'support@platform.com', type: 'string', note: 'Support email' },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  // Create treasury singleton
  await prisma.treasury.upsert({
    where: { id: 'singleton' },
    update: {},
    create: { id: 'singleton' },
  });

  // Create sample customer
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      name: 'Demo Customer',
      role: UserRole.CUSTOMER,
      identityTier: IdentityTier.VERIFIED,
      walletAddress: '0x1234567890abcdef1234567890abcdef12345678',
      isActive: true,
    },
  });

  await prisma.wallet.upsert({
    where: { userId: customer.id },
    update: {},
    create: {
      userId: customer.id,
      availablePoint: BigInt(10000),
      lifetimeSpent: BigInt(5000),
    },
  });

  // Create sample worker
  const worker = await prisma.user.upsert({
    where: { email: 'worker@example.com' },
    update: {},
    create: {
      email: 'worker@example.com',
      name: 'Demo Worker',
      role: UserRole.WORKER,
      identityTier: IdentityTier.GOODMAN,
      walletAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
      reputationScore: 85,
      totalCompleted: 42,
      isActive: true,
      country: 'ID',
    },
  });

  await prisma.wallet.upsert({
    where: { userId: worker.id },
    update: {},
    create: {
      userId: worker.id,
      availablePoint: BigInt(5000),
      lifetimeEarned: BigInt(5000),
    },
  });

  // Create sample template
  const template = await prisma.template.create({
    data: {
      userId: customer.id,
      name: 'Twitter Launch Campaign',
      description: 'Basic Twitter engagement template',
      platform: SocialPlatform.TWITTER,
      tasks: [
        { step: 1, type: 'follow', label: 'Follow Account', platform: 'TWITTER', required: true },
        { step: 2, type: 'like', label: 'Like Post', platform: 'TWITTER', required: true },
        { step: 3, type: 'retweet', label: 'Retweet Post', platform: 'TWITTER', required: true },
        { step: 4, type: 'reply', label: 'Reply to Post', platform: 'TWITTER', required: false },
      ],
      proofSchema: [
        { field: 'username', label: 'Twitter Username', type: 'text', required: true },
        { field: 'profile_url', label: 'Profile URL', type: 'url', required: true },
        { field: 'screenshot', label: 'Screenshot', type: 'screenshot', required: true },
      ],
    },
  });

  // Create sample campaign
  await prisma.campaign.create({
    data: {
      userId: customer.id,
      templateId: template.id,
      name: 'Launch Campaign - Follow & Like',
      description: 'Help us grow our Twitter presence!',
      platform: SocialPlatform.TWITTER,
      status: 'PUBLISHED',
      rewardPerTask: BigInt(50),
      totalBudget: BigInt(5000),
      workerNeeded: 100,
      campaignFee: BigInt(500),
      publishedAt: new Date(),
      minTier: IdentityTier.SUS,
    },
  });

  // Create identity records
  await prisma.identity.create({
    data: {
      userId: owner.id,
      walletVerified: true,
      twitterVerified: true,
      googleVerified: true,
    },
  });

  console.log('✅ Seed completed!');
  console.log(`   Owner: ${owner.email}`);
  console.log(`   Customer: ${customer.email}`);
  console.log(`   Worker: ${worker.email}`);
  console.log(`   Categories: ${categories.length}`);
  console.log(`   Template: ${template.name}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
