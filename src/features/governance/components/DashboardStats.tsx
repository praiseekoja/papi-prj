'use client';

import { Card } from '@/components/ui/card';
import { FileTextIcon, VoteIcon, UsersIcon, TrendingUpIcon } from '@/components/icons';
import { useDashboardData } from '../hooks';
import { memo } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  change: string;
}

const StatCard = memo(({ label, value, icon: Icon, change }: StatCardProps) => (
  <Card className='p-6 bg-card border-border'>
    <div className='flex items-start justify-between'>
      <div>
        <p className='text-sm text-muted-foreground mb-1'>{label}</p>
        <p className='text-3xl font-bold text-foreground'>{value}</p>
        <p className='text-xs text-muted-foreground mt-2'>{change}</p>
      </div>
      <div className='h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center'>
        <Icon className='h-5 w-5 text-primary' />
      </div>
    </div>
  </Card>
));

StatCard.displayName = 'StatCard';

/**
 * Dashboard statistics component
 * Displays key governance metrics including proposals, voters, and participation
 */
export const DashboardStats = memo(() => {
  const { data, isLoading, error } = useDashboardData();

  const stats = [
    {
      label: 'Total Proposals',
      value: isLoading ? '...' : data.totalProposals.toString(),
      icon: FileTextIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'From blockchain',
    },
    {
      label: 'Active Proposals',
      value: isLoading ? '...' : data.activeProposals.toString(),
      icon: VoteIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'Currently voting',
    },
    {
      label: 'Total Voters',
      value: isLoading ? '...' : data.registeredVoters.toLocaleString(),
      icon: UsersIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'Registered voters',
    },
    {
      label: 'Participation Rate',
      value: isLoading ? '...' : `${data.participationRate}%`,
      icon: TrendingUpIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'Average turnout',
    },
  ];

  if (error) {
    return (
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8'>
        <Card className='p-6 bg-card border-border col-span-full'>
          <div className='text-center'>
            <p className='text-sm text-muted-foreground'>Error loading governance data</p>
            <p className='text-xs text-red-500 mt-1'>{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8'>
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  );
});

DashboardStats.displayName = 'DashboardStats';
