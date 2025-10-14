'use client';

import { useState } from 'react';
import { ProposalCard } from '@/components/proposal-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

const filters = ['All', 'Active', 'Passed', 'Rejected', 'Executed', 'Expired'];

const mockProposals = [
  {
    id: 1,
    title: 'Increase Treasury Allocation for Development',
    type: 'Treasury',
    status: 'Active',
    votesFor: 450,
    votesAgainst: 120,
    totalVotes: 570,
    quorum: 500,
    endsIn: '2 days',
    creator: '0x742d...5f3a',
  },
  {
    id: 2,
    title: 'Update Governance Parameters',
    type: 'Governance',
    status: 'Active',
    votesFor: 320,
    votesAgainst: 180,
    totalVotes: 500,
    quorum: 500,
    endsIn: '5 days',
    creator: '0x8a3c...2b1d',
  },
  {
    id: 3,
    title: 'Implement New Smart Contract Audit Process',
    type: 'Technical',
    status: 'Passed',
    votesFor: 680,
    votesAgainst: 120,
    totalVotes: 800,
    quorum: 500,
    endsIn: 'Ended',
    creator: '0x5f2a...9c4e',
  },
  {
    id: 4,
    title: 'Community Grant Program Q2 2025',
    type: 'Treasury',
    status: 'Rejected',
    votesFor: 190,
    votesAgainst: 410,
    totalVotes: 600,
    quorum: 500,
    endsIn: 'Ended',
    creator: '0x1b7f...3d8a',
  },
  {
    id: 5,
    title: 'Protocol Upgrade v2.0',
    type: 'Technical',
    status: 'Executed',
    votesFor: 890,
    votesAgainst: 110,
    totalVotes: 1000,
    quorum: 500,
    endsIn: 'Executed',
    creator: '0x9c2e...4f1b',
  },
];

export default function ProposalsPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProposals = mockProposals.filter((proposal) => {
    const matchesFilter = activeFilter === 'All' || proposal.status === activeFilter;
    const matchesSearch = proposal.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className='container mx-auto px-4 py-8 max-w-7xl'>
      <div className='mb-8'>
        <h1 className='text-4xl font-bold text-foreground mb-2'>All Proposals</h1>
        <p className='text-muted-foreground text-lg'>Browse and vote on governance proposals</p>
      </div>

      <div className='mb-6 space-y-4'>
        <div className='relative max-w-md'>
          <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
          <Input
            placeholder='Search proposals...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-9 bg-secondary border-border'
          />
        </div>

        <div className='flex flex-wrap gap-2'>
          {filters.map((filter) => (
            <Button
              key={filter}
              variant={activeFilter === filter ? 'default' : 'outline'}
              size='sm'
              onClick={() => setActiveFilter(filter)}
              className={cn(activeFilter === filter ? '' : 'bg-secondary hover:bg-secondary/80')}>
              {filter}
            </Button>
          ))}
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {filteredProposals.map((proposal) => (
          <ProposalCard key={proposal.id} proposal={proposal} />
        ))}
      </div>

      {filteredProposals.length === 0 && (
        <div className='text-center py-12'>
          <p className='text-muted-foreground'>No proposals found</p>
        </div>
      )}
    </div>
  );
}
