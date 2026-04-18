import { getActivityLogs } from '@/lib/db/queries';
import ActivityLogList from './activity-log-list';

export default async function ActivityPage() {
  const logs = await getActivityLogs();

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        Activity Log
      </h1>
      <ActivityLogList initialLogs={logs} />
    </section>
  );
}
