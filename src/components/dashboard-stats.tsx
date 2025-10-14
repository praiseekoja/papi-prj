'use client';

import { Card } from '@/components/ui/card';
import { FileTextIcon, VoteIcon, UsersIcon, TrendingUpIcon } from '@/components/icons';
import { useGovernanceContract } from '@/lib/governance';
import { useEffect, useState } from 'react';

interface DashboardData {
  totalProposals: number;
  activeProposals: number;
  registeredVoters: number;
  participationRate: number;
}

export function DashboardStats() {
  const { getAllProposalIds, getProposal, getTotalVoters, contract, isConnected } = useGovernanceContract();

  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalProposals: 0,
    activeProposals: 0,
    registeredVoters: 0,
    participationRate: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!contract) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Fetch all proposals to get dashboard stats
        console.log('[Dashboard] Starting to fetch proposals...');
        const proposalIds = await getAllProposalIds();
        console.log('[Dashboard] Proposal IDs:', proposalIds);

        // Fetch total voters count from contract
        const totalVoters = await getTotalVoters();
        console.log('[Dashboard] Total voters:', totalVoters);

        if (!proposalIds || proposalIds.length === 0) {
          setDashboardData({
            totalProposals: 0,
            activeProposals: 0,
            registeredVoters: totalVoters || 0,
            participationRate: 0,
          });
          return;
        }

        const proposals = [];
        for (const id of proposalIds) {
          try {
            const proposal = await getProposal(id);
            if (proposal) {
              const voteCounts = proposal.voteCounts || [];
              const votesFor = voteCounts.length > 0 ? Number(voteCounts[0]) : 0;
              const votesAgainst = voteCounts.length > 1 ? Number(voteCounts[1]) : 0;
              const totalVotes = votesFor + votesAgainst;

              proposals.push({
                id,
                title: proposal.title,
                description: proposal.description,
                status: proposal.status,
                totalVotes: totalVotes,
                votesFor: votesFor,
                votesAgainst: votesAgainst,
              });
            }
          } catch (err) {
            console.warn(`Failed to fetch proposal ${id}:`, err);
          }
        }

        if (proposals && proposals.length > 0) {
          const totalProposals = proposals.length;
          const activeProposals = proposals.filter((proposal) => proposal.status === 'Active').length;

          // Calculate participation rate based on proposals with votes
          const proposalsWithVotes = proposals.filter((p) => p.totalVotes > 0);
          const averageParticipation =
            proposalsWithVotes.length > 0
              ? proposalsWithVotes.reduce((sum, p) => sum + p.totalVotes, 0) / proposalsWithVotes.length
              : 0;

          // Calculate participation rate as percentage of total registered voters
          const participationRate =
            totalVoters > 0 ? Math.min(Math.round((averageParticipation / totalVoters) * 100), 100) : 0;

          setDashboardData({
            totalProposals,
            activeProposals,
            registeredVoters: totalVoters || 0,
            participationRate,
          });
        } else {
          // No proposals found
          setDashboardData({
            totalProposals: 0,
            activeProposals: 0,
            registeredVoters: totalVoters || 0,
            participationRate: 0,
          });
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to load dashboard data');
        // Keep existing data on error
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [contract, getAllProposalIds, getProposal, getTotalVoters]);

  const stats = [
    {
      label: 'Total Proposals',
      value: isLoading ? '...' : dashboardData.totalProposals.toString(),
      icon: FileTextIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'From blockchain',
    },
    {
      label: 'Active Proposals',
      value: isLoading ? '...' : dashboardData.activeProposals.toString(),
      icon: VoteIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'Currently voting',
    },
    {
      label: 'Total Voters',
      value: isLoading ? '...' : dashboardData.registeredVoters.toLocaleString(),
      icon: UsersIcon,
      change: error ? 'Error loading' : isLoading ? 'Loading...' : 'Registered voters',
    },
    {
      label: 'Participation Rate',
      value: isLoading ? '...' : `${dashboardData.participationRate}%`,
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
        <Card key={stat.label} className='p-6 bg-card border-border'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-muted-foreground mb-1'>{stat.label}</p>
              <p className='text-3xl font-bold text-foreground'>{stat.value}</p>
              <p className='text-xs text-muted-foreground mt-2'>{stat.change}</p>
            </div>
            <div className='h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center'>
              <stat.icon className='h-5 w-5 text-primary' />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
