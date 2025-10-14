import { DashboardStats } from '@/features/governance/components';
import { QuickActions } from '@/components/quick-action';
import { RecentProposals } from '@/components/recent-proposal';
import { ErrorBoundary } from '@/components/shared/error-boundary';

/**
 * Home page - Treasury Governance Dashboard
 * Displays key metrics, quick actions, and recent proposals
 */
export default function Home() {
  return (
    <div className='min-h-screen bg-background w-full px-2.5'>
      <div className='mx-auto px-4 py-8'>
        <div className='mb-8'>
          <h1 className='text-4xl font-bold text-foreground mb-2'>Treasury Governance</h1>
          <p className='text-muted-foreground text-lg'>Participate in decentralized decision-making</p>
        </div>

        <ErrorBoundary>
          <DashboardStats />
        </ErrorBoundary>

        <ErrorBoundary>
          <QuickActions />
        </ErrorBoundary>

        <ErrorBoundary>
          <RecentProposals />
        </ErrorBoundary>
      </div>
    </div>
  );
}
