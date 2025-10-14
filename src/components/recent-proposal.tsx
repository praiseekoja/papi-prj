'use client';

import { Button } from '@/components/ui/button';
import { ProposalCard } from '@/components/proposal-card';
import { useGovernanceContract } from '@/lib/governance';
import { useEffect, useState } from 'react';

interface Proposal {
  id: number;
  title: string;
  type: string;
  status: string;
  votesFor: number;
  votesAgainst: number;
  totalVotes: number;
  quorum: number;
  endsIn: string;
  creator: string;
}

export function RecentProposals() {
  const { getAllProposalIds, getProposal, contract } = useGovernanceContract();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecentProposals = async () => {
    if (!contract) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const proposalIds = await getAllProposalIds();
      console.log('[RecentProposals] Proposal IDs:', proposalIds);

      if (!proposalIds || proposalIds.length === 0) {
        setProposals([]);
        return;
      }

      // Get the 4 most recent proposals (assuming higher IDs are more recent)
      const recentIds = proposalIds.slice(-4).reverse();
      const recentProposals = [];

      for (const id of recentIds) {
        try {
          const proposal = await getProposal(id);
          if (proposal) {
            // Transform the data to match our component interface
            const voteCounts = proposal.voteCounts || [];
            const votesFor = voteCounts.length > 0 ? Number(voteCounts[0]) : 0;
            const votesAgainst = voteCounts.length > 1 ? Number(voteCounts[1]) : 0;
            const totalVotes = votesFor + votesAgainst;

            recentProposals.push({
              id,
              title: proposal.title || `Proposal ${id}`,
              type: proposal.proposalType || 'Other',
              status: proposal.status || 'Unknown',
              votesFor: votesFor,
              votesAgainst: votesAgainst,
              totalVotes: totalVotes,
              quorum: 500, // Default quorum (would need to be fetched from contract)
              endsIn: proposal.status === 'Active' ? 'Ongoing' : 'Ended',
              creator: proposal.proposer
                ? `${proposal.proposer.toString().slice(0, 6)}...${proposal.proposer.toString().slice(-4)}`
                : 'Unknown',
            });
          }
        } catch (err) {
          console.warn(`Failed to fetch proposal ${id}:`, err);
        }
      }

      setProposals(recentProposals);
    } catch (err) {
      console.error('Error fetching recent proposals:', err);
      setError('Failed to load recent proposals');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentProposals();
  }, [contract]);

  if (error) {
    return (
      <div>
        <div className='flex items-center justify-between mb-6'>
          <h2 className='text-2xl font-bold text-foreground'>Recent Proposals</h2>
          <Button variant='outline' asChild>
            <a href='/proposals'>View All</a>
          </Button>
        </div>
        <div className='text-center p-6 border border-border rounded-lg bg-card'>
          <p className='text-muted-foreground'>{error}</p>
          <Button variant='outline' onClick={fetchRecentProposals} className='mt-3'>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <div className='flex items-center justify-between mb-6'>
          <h2 className='text-2xl font-bold text-foreground'>Recent Proposals</h2>
          <Button variant='outline' asChild>
            <a href='/proposals'>View All</a>
          </Button>
        </div>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className='p-6 border border-border rounded-lg bg-card animate-pulse'>
              <div className='h-4 bg-muted rounded mb-2'></div>
              <div className='h-6 bg-muted rounded mb-4'></div>
              <div className='h-2 bg-muted rounded mb-2'></div>
              <div className='h-2 bg-muted rounded w-3/4'></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (proposals.length === 0) {
    return (
      <div>
        <div className='flex items-center justify-between mb-6'>
          <h2 className='text-2xl font-bold text-foreground'>Recent Proposals</h2>
          <Button variant='outline' asChild>
            <a href='/proposals'>View All</a>
          </Button>
        </div>
        <div className='text-center p-6 border border-border rounded-lg bg-card'>
          <p className='text-muted-foreground'>No proposals found</p>
          <p className='text-sm text-muted-foreground mt-1'>Be the first to create a proposal!</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-2xl font-bold text-foreground'>Recent Proposals</h2>
        <Button variant='outline' asChild>
          <a href='/proposals'>View All</a>
        </Button>
      </div>
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {proposals.map((proposal) => (
          <ProposalCard key={proposal.id} proposal={proposal} />
        ))}
      </div>
    </div>
  );
}
