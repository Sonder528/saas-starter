import { eq } from 'drizzle-orm';
import { db } from './drizzle';
import { users, teams, teamMembers, activityLogs, ActivityType } from './schema';
import { hashPassword } from '@/lib/auth/session';

async function seed() {
  const email = 'test@test.com';
  const password = 'admin123';

  console.log('Looking for existing test user...');
  let existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
  
  let user;
  let team;

  if (existingUsers.length > 0) {
    user = existingUsers[0];
    console.log(`Found existing user: ${user.email} (ID: ${user.id})`);
    
    console.log('Looking for existing team for this user...');
    const members = await db.select().from(teamMembers).where(eq(teamMembers.userId, user.id)).limit(1);
    
    if (members.length > 0) {
      const teamsResult = await db.select().from(teams).where(eq(teams.id, members[0].teamId)).limit(1);
      if (teamsResult.length > 0) {
        team = teamsResult[0];
        console.log(`Found existing team: ${team.name} (ID: ${team.id})`);
      }
    }
  } else {
    console.log('Creating new test user...');
    const passwordHash = await hashPassword(password);
    const [newUser] = await db
      .insert(users)
      .values([
        {
          email: email,
          passwordHash: passwordHash,
          role: 'owner',
        },
      ])
      .returning();
    user = newUser;
    console.log(`User created: ${user.email} (ID: ${user.id})`);
  }

  if (!team) {
    console.log('Creating test team...');
    const [newTeam] = await db
      .insert(teams)
      .values({
        name: 'Test Team',
        planName: 'Free',
        subscriptionStatus: 'active',
      })
      .returning();
    team = newTeam;

    await db.insert(teamMembers).values({
      teamId: team.id,
      userId: user.id,
      role: 'owner',
    });
    console.log(`Team created: ${team.name} (ID: ${team.id})`);
  }

  console.log('Deleting existing activity logs for this user...');
  await db.delete(activityLogs).where(eq(activityLogs.userId, user.id));

  console.log('Creating activity logs for testing...');
  const now = new Date();

  const logs = [
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.SIGN_UP,
      timestamp: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      ipAddress: '192.168.1.1',
    },
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.SIGN_IN,
      timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      ipAddress: '192.168.1.1',
    },
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.UPDATE_ACCOUNT,
      timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      ipAddress: '192.168.1.1',
    },
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.CREATE_TEAM,
      timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      ipAddress: '192.168.1.1',
    },
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.INVITE_TEAM_MEMBER,
      timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      ipAddress: '10.0.0.1',
    },
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.UPDATE_PASSWORD,
      timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      ipAddress: '192.168.1.1',
    },
    {
      userId: user.id,
      teamId: team.id,
      action: ActivityType.SIGN_IN,
      timestamp: new Date(now.getTime() - 5 * 60 * 1000),
      ipAddress: '192.168.1.1',
    },
  ];

  await db.insert(activityLogs).values(logs);

  console.log('========================================');
  console.log('Seed completed successfully!');
  console.log('========================================');
  console.log('');
  console.log('Test user credentials:');
  console.log(`  Email: ${email}`);
  console.log(`  Password: ${password}`);
  console.log('');
  console.log('Activity logs created (7 total):');
  console.log('');
  console.log('  Order from OLDEST to NEWEST:');
  console.log('  1. 7 days ago: You signed up (192.168.1.1)');
  console.log('  2. 5 days ago: You signed in (192.168.1.1)');
  console.log('  3. 3 days ago: You updated your account (192.168.1.1)');
  console.log('  4. 2 days ago: You created a new team (192.168.1.1)');
  console.log('  5. 1 day ago: You invited a team member (10.0.0.1)');
  console.log('  6. 2 hours ago: You changed your password (192.168.1.1)');
  console.log('  7. 5 minutes ago: You signed in (192.168.1.1)');
  console.log('');
  console.log('  Default order (Newest first) should show:');
  console.log('  - 5 minutes ago first');
  console.log('  - 7 days ago last');
  console.log('');
  console.log('========================================');
}

seed()
  .catch((error) => {
    console.error('Seed process failed:', error);
    process.exit(1);
  })
  .finally(() => {
    console.log('Seed process finished.');
    process.exit(0);
  });
