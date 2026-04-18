import { eq } from 'drizzle-orm';
import { db } from './drizzle';
import { users, activityLogs } from './schema';

async function clearLogs() {
  const email = 'test@test.com';
  
  console.log('Looking for test user...');
  const existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
  
  if (existingUsers.length === 0) {
    console.log('Test user not found.');
    return;
  }
  
  const user = existingUsers[0];
  console.log(`Found user: ${user.email} (ID: ${user.id})`);
  
  console.log('Deleting all activity logs for this user...');
  const result = await db.delete(activityLogs).where(eq(activityLogs.userId, user.id));
  
  console.log(`Deleted ${result.rowCount} activity logs.`);
  console.log('');
  console.log('========================================');
  console.log('Activity logs cleared successfully!');
  console.log('========================================');
  console.log('');
  console.log('Refresh the activity page to see the empty state:');
  console.log('  "No activity history yet"');
  console.log('');
  console.log('========================================');
}

clearLogs()
  .catch((error) => {
    console.error('Failed to clear activity logs:', error);
    process.exit(1);
  })
  .finally(() => {
    console.log('Process finished.');
    process.exit(0);
  });
