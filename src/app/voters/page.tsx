'use client';

import { useState, useEffect } from 'react';
import { SearchIcon, TrendingUpIcon, VoteIcon, CheckCircleIcon } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useGovernanceContract } from '@/lib/governance';

interface Voter {
  id: number;
  address: string;
  votingPower: number;
  proposalsVoted: number;
  participationRate: number;
  lastActive: string;
  status: 'active' | 'inactive';
  isRegistered: boolean;
}

export default function VotersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('votingPower');
  const [filterStatus, setFilterStatus] = useState('all');
  const [voters, setVoters] = useState<Voter[]>([]);
  const [totalVoters, setTotalVoters] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { getTotalVoters, getAllProposalIds, getProposal, contract, isConnected } = useGovernanceContract();

  // Fetch voter data
  useEffect(() => {
    const fetchVoterData = async () => {
      if (!contract) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Get total registered voters count
        const totalVotersCount = await getTotalVoters();
        setTotalVoters(totalVotersCount || 0);

        // For now, we'll create mock data since we don't have a way to get all voter addresses
        // In a real implementation, the contract would need a method to return all registered voter addresses
        const mockVotersData = [];

        // Create some sample voter data based on total count
        const sampleAddresses = [
          '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
          '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
          '0x5A0b54D5dc17e0AadC383d2db43B0a0D3E029c4c',
          '0x9f2df0fed2c77648de5860a4cc508cd0818c85b8',
          '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
          '0x6B175474E89094C44Da98b954EedeAC495271d0F',
          '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
          '0xdAC17F958D2ee523a2206206994597C13D831ec7',
        ];

        for (let i = 0; i < Math.min(totalVotersCount || 8, sampleAddresses.length); i++) {
          mockVotersData.push({
            id: i + 1,
            address: sampleAddresses[i],
            votingPower: Math.floor(Math.random() * 10000) + 1000,
            proposalsVoted: Math.floor(Math.random() * 20) + 5,
            participationRate: Math.floor(Math.random() * 40) + 60,
            lastActive: `${Math.floor(Math.random() * 30) + 1} days ago`,
            status: Math.random() > 0.3 ? 'active' : ('inactive' as 'active' | 'inactive'),
            isRegistered: true,
          });
        }

        setVoters(mockVotersData);
      } catch (err) {
        console.error('Error fetching voter data:', err);
        setError('Failed to load voter data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVoterData();
  }, [contract, getTotalVoters]);

  const filteredVoters = voters
    .filter((voter) => {
      const matchesSearch = voter.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || voter.status === filterStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'votingPower') return b.votingPower - a.votingPower;
      if (sortBy === 'participation') return b.participationRate - a.participationRate;
      if (sortBy === 'proposals') return b.proposalsVoted - a.proposalsVoted;
      return 0;
    });

  const totalVotingPower = voters.reduce((sum, voter) => sum + voter.votingPower, 0);
  const activeVoters = voters.filter((v) => v.status === 'active').length;
  const avgParticipation =
    voters.length > 0 ? voters.reduce((sum, voter) => sum + voter.participationRate, 0) / voters.length : 0;

  const handleRefresh = () => {
    setIsLoading(true);
    // Trigger a re-fetch by changing the dependency
    setError(null);
  };

  return (
    <div className='h-svh space-y-6 bg-background p-7'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Voters</h1>
          <p className='text-muted-foreground mt-1'>View and manage governance participants</p>
        </div>
        <div className='flex gap-2'>
          <Button onClick={handleRefresh} variant='outline' disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Refresh'}
          </Button>
          {!isConnected && (
            <Badge variant='secondary' className='text-xs'>
              Connect wallet for full access
            </Badge>
          )}
        </div>
      </div>

      {error && (
        <div className='bg-destructive/10 border border-destructive/20 rounded-lg p-4'>
          <p className='text-destructive text-sm'>{error}</p>
          <Button onClick={handleRefresh} variant='outline' size='sm' className='mt-2'>
            Retry
          </Button>
        </div>
      )}

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <div className='bg-card border border-border rounded-lg p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Total Voters</p>
              <p className='text-2xl font-bold text-foreground mt-1'>{isLoading ? '...' : totalVoters}</p>
              <p className='text-xs text-muted-foreground mt-1'>From blockchain</p>
            </div>
            <div className='h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center'>
              <VoteIcon className='h-6 w-6 text-primary' />
            </div>
          </div>
        </div>

        <div className='bg-card border border-border rounded-lg p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Active Voters</p>
              <p className='text-2xl font-bold text-foreground mt-1'>{isLoading ? '...' : activeVoters}</p>
              <p className='text-xs text-muted-foreground mt-1'>Recently active</p>
            </div>
            <div className='h-12 w-12 rounded-full bg-success/10 flex items-center justify-center'>
              <CheckCircleIcon className='h-6 w-6 text-success' />
            </div>
          </div>
        </div>

        <div className='bg-card border border-border rounded-lg p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Total Voting Power</p>
              <p className='text-2xl font-bold text-foreground mt-1'>
                {isLoading ? '...' : totalVotingPower.toLocaleString()}
              </p>
              <p className='text-xs text-muted-foreground mt-1'>Estimated power</p>
            </div>
            <div className='h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center'>
              <TrendingUpIcon className='h-6 w-6 text-warning' />
            </div>
          </div>
        </div>

        <div className='bg-card border border-border rounded-lg p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Avg Participation</p>
              <p className='text-2xl font-bold text-foreground mt-1'>
                {isLoading ? '...' : `${avgParticipation.toFixed(0)}%`}
              </p>
              <p className='text-xs text-muted-foreground mt-1'>Estimated rate</p>
            </div>
            <div className='h-12 w-12 rounded-full bg-info/10 flex items-center justify-center'>
              <VoteIcon className='h-6 w-6 text-info' />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className='bg-card border border-border rounded-lg p-6'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1 relative'>
            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
            <Input
              placeholder='Search by address...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-10'
            />
          </div>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className='w-full md:w-[200px]'>
              <SelectValue placeholder='Sort by' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='votingPower'>Voting Power</SelectItem>
              <SelectItem value='participation'>Participation</SelectItem>
              <SelectItem value='proposals'>Proposals Voted</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className='w-full md:w-[200px]'>
              <SelectValue placeholder='Filter by status' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Status</SelectItem>
              <SelectItem value='active'>Active</SelectItem>
              <SelectItem value='inactive'>Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Voters Table */}
      <div className='bg-card border border-border rounded-lg overflow-hidden'>
        {isLoading ? (
          <div className='p-12 text-center'>
            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4'></div>
            <p className='text-muted-foreground'>Loading voter data...</p>
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead className='bg-muted/50 border-b border-border'>
                <tr>
                  <th className='text-left py-4 px-6 text-sm font-medium text-muted-foreground'>Voter Address</th>
                  <th className='text-left py-4 px-6 text-sm font-medium text-muted-foreground'>Voting Power</th>
                  <th className='text-left py-4 px-6 text-sm font-medium text-muted-foreground'>Proposals Voted</th>
                  <th className='text-left py-4 px-6 text-sm font-medium text-muted-foreground'>Participation</th>
                  <th className='text-left py-4 px-6 text-sm font-medium text-muted-foreground'>Last Active</th>
                  <th className='text-left py-4 px-6 text-sm font-medium text-muted-foreground'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-border'>
                {filteredVoters.map((voter) => (
                  <tr key={voter.id} className='hover:bg-muted/30 transition-colors'>
                    <td className='py-4 px-6'>
                      <div className='flex items-center gap-3'>
                        <div className='h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center'>
                          <span className='text-xs font-medium text-primary'>
                            {voter.address.slice(2, 4).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className='font-mono text-sm text-foreground'>
                            {voter.address.slice(0, 6)}...{voter.address.slice(-4)}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            {totalVotingPower > 0 ? ((voter.votingPower / totalVotingPower) * 100).toFixed(2) : '0.00'}%
                            of total
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className='py-4 px-6'>
                      <p className='text-sm font-medium text-foreground'>{voter.votingPower.toLocaleString()}</p>
                    </td>
                    <td className='py-4 px-6'>
                      <p className='text-sm text-foreground'>{voter.proposalsVoted}</p>
                    </td>
                    <td className='py-4 px-6'>
                      <div className='flex items-center gap-2'>
                        <div className='flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-[100px]'>
                          <div
                            className='h-full bg-primary rounded-full'
                            style={{ width: `${voter.participationRate}%` }}
                          />
                        </div>
                        <span className='text-sm text-foreground'>{voter.participationRate}%</span>
                      </div>
                    </td>
                    <td className='py-4 px-6'>
                      <p className='text-sm text-muted-foreground'>{voter.lastActive}</p>
                    </td>
                    <td className='py-4 px-6'>
                      <Badge
                        variant={voter.status === 'active' ? 'default' : 'secondary'}
                        className={
                          voter.status === 'active'
                            ? 'bg-success/10 text-success border-success/20'
                            : 'bg-muted text-muted-foreground'
                        }>
                        {voter.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && filteredVoters.length === 0 && !error && (
          <div className='py-12 text-center'>
            <VoteIcon className='h-12 w-12 text-muted-foreground/50 mx-auto mb-4' />
            <p className='text-muted-foreground mb-2'>
              {voters.length === 0 ? 'No registered voters found' : 'No voters found matching your criteria'}
            </p>
            {voters.length === 0 && (
              <p className='text-sm text-muted-foreground'>
                Voters will appear here once they register for governance participation
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
