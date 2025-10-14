'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight, Search, Filter, Users, Calendar, TrendingUp, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGovernanceContract } from '@/lib/governance';
import type { GoverTreasuryGovernanceProposal } from '@/contracts/types/gover/types';

// Helper function to calculate days until voting ends
const getDaysUntilEnd = (votingEnd: number) => {
  const now = Math.floor(Date.now() / 1000);
  const daysLeft = Math.ceil((votingEnd - now) / (24 * 60 * 60));
  return Math.max(0, daysLeft);
};

const statusColors = {
  Active: 'bg-info text-info-foreground',
  Passed: 'bg-success text-success-foreground',
  Rejected: 'bg-destructive text-destructive-foreground',
  Executed: 'bg-primary text-primary-foreground',
  Expired: 'bg-muted text-muted-foreground',
};

interface Proposal {
  id: number;
  title: string;
  description: string;
  type: string;
  status: string;
  creator: string;
  createdAt: string;
  votingEnds: string;
  totalVotes: number;
  quorumThreshold: number;
  quorumMet: boolean;
  winningOption: string;
  winningPercentage: number;
}

export default function ProposalsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState('Waiting for contract...');

  const { getProposal, getAllProposalIds, contract } = useGovernanceContract();

  // Fetch proposals from the blockchain
  useEffect(() => {
    let isMounted = true;

    const fetchProposals = async () => {
      if (!isMounted) return;

      // Don't start if contract is not available
      if (!contract) {
        setDebugInfo('Waiting for contract...');
        setLoading(false);
        return;
      }

      try {
        console.log('Starting fetchProposals...');
        setDebugInfo('Starting fetchProposals...');
        setLoading(true);

        if (!isMounted) return;

        console.log('Contract availability:', !!contract);
        console.log('Contract object:', contract);
        setDebugInfo(`Contract available: ${!!contract}`);

        console.log('Attempting to get proposal IDs...');
        setDebugInfo('Getting proposal IDs...');
        const proposalsList: Proposal[] = [];

        // Get all proposal IDs first
        let proposalIds;
        try {
          proposalIds = await getAllProposalIds();
          console.log('Proposal IDs response:', proposalIds);
          setDebugInfo(`Got ${proposalIds?.length || 0} proposal IDs: ${JSON.stringify(proposalIds)}`);
        } catch (error) {
          console.error('Error getting proposal IDs:', error);
          setDebugInfo(`Error getting IDs: ${error.message}`);
          if (isMounted) {
            setProposals([]);
            setLoading(false);
          }
          return;
        }

        if (!isMounted) return;

        if (!proposalIds || proposalIds.length === 0) {
          console.log('No proposals found on the blockchain');
          setDebugInfo('No proposal IDs found');
          if (isMounted) {
            setProposals([]);
            setLoading(false);
          }
          return;
        }

        console.log(`Found ${proposalIds.length} proposals:`, proposalIds);
        setDebugInfo(`Processing ${proposalIds.length} proposals...`);

        // Fetch each proposal's data
        for (const proposalId of proposalIds) {
          console.log(`Fetching proposal ${proposalId}...`);
          setDebugInfo(`Fetching proposal ${proposalId}...`);
          try {
            const proposalData = await getProposal(proposalId);
            console.log(`Proposal ${proposalId} data:`, proposalData);
            setDebugInfo(`Got data for proposal ${proposalId}`);

            if (proposalData) {
              console.log(`Processing proposal ${proposalId} data...`);
              setDebugInfo(`Processing proposal ${proposalId} data...`);
              // Calculate total votes from vote counts array
              const totalVotes = proposalData.voteCounts.reduce((sum, count) => sum + Number(count), 0);

              // Get quorum threshold based on governance parameters
              const getQuorumNumber = (threshold: string) => {
                switch (threshold) {
                  case 'Five':
                    return 5;
                  case 'Ten':
                    return 10;
                  case 'Twenty':
                    return 20;
                  case 'TwentyFive':
                    return 25;
                  default:
                    return 10;
                }
              };

              const quorumThreshold = getQuorumNumber(proposalData.governanceParams.quorumThreshold);

              // Find winning option
              const maxVotes = Math.max(...proposalData.voteCounts.map((v) => Number(v)));
              const winningIndex = proposalData.voteCounts.findIndex((v) => Number(v) === maxVotes);
              const winningOption = proposalData.votingOptions.options[winningIndex] || 'No votes';
              const winningPercentage = totalVotes > 0 ? Math.round((maxVotes / totalVotes) * 100) : 0;

              const proposal: Proposal = {
                id: proposalData.id,
                title: proposalData.title,
                description: proposalData.description,
                type: proposalData.proposalType,
                status: proposalData.status,
                creator: proposalData.proposer.toString(),
                createdAt: new Date(proposalData.createdAt * 1000).toISOString().split('T')[0],
                votingEnds: new Date(proposalData.votingEnd * 1000).toISOString().split('T')[0],
                totalVotes,
                quorumThreshold,
                quorumMet: totalVotes >= quorumThreshold,
                winningOption,
                winningPercentage,
              };
              console.log(`Adding proposal ${proposalId} to list:`, proposal);
              setDebugInfo(`Added proposal ${proposalId}: ${proposal.title}`);
              proposalsList.push(proposal);
            } else {
              console.log(`Proposal ${proposalId} data is null/undefined`);
              setDebugInfo(`Proposal ${proposalId} returned null data`);
            }
          } catch (error) {
            console.error(`Error fetching proposal ${proposalId}:`, error);
            setDebugInfo(`Error on proposal ${proposalId}: ${error.message}`);
            continue;
          }
        }

        console.log(`Final proposals list length: ${proposalsList.length}`);
        console.log('Final proposals list:', proposalsList);
        setDebugInfo(`Final: ${proposalsList.length} proposals ready to set in state`);

        if (isMounted) {
          setProposals(proposalsList);
          setDebugInfo(`State updated with ${proposalsList.length} proposals`);
          console.log('Proposals state updated');
        }
      } catch (error) {
        console.error('Error fetching proposals:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProposals();

    return () => {
      isMounted = false;
    };
  }, [contract]); // Only depend on contract

  const filteredProposals = proposals.filter((proposal) => {
    const matchesSearch =
      proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || proposal.status === statusFilter;
    const matchesType = typeFilter === 'all' || proposal.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return (
      <div className='min-h-full bg-background'>
        <div className='mx-auto px-6 py-8 max-w-7xl'>
          <div className='flex items-center justify-center min-h-[400px]'>
            <div className='text-center'>
              <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4'></div>
              <p className='text-muted-foreground'>Loading proposals from blockchain...</p>
              {!contract && <p className='text-sm text-muted-foreground mt-2'>Waiting for contract connection...</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className='min-h-full bg-background'>
        <div className='mx-auto px-6 py-8 max-w-7xl'>
          <div className='flex items-center justify-center min-h-[400px]'>
            <div className='text-center'>
              <h2 className='text-2xl font-bold text-foreground mb-4'>Wallet Connection Required</h2>
              <p className='text-muted-foreground mb-4'>Please connect your wallet to view governance proposals.</p>
              <p className='text-sm text-muted-foreground mb-6'>
                Make sure to authorize this site in your wallet extension if prompted.
              </p>
              <div className='flex gap-4 justify-center'>
                <Button onClick={() => window.location.reload()} variant='outline'>
                  Retry Connection
                </Button>
              </div>
              {/* Debug info */}
              <div className='mt-8 p-4 bg-muted rounded-lg text-xs text-left'>
                <p>
                  <strong>Debug Info:</strong>
                </p>
                <p>Contract: {contract ? 'Connected' : 'Not Connected'}</p>
                <p>Loading: {loading ? 'Yes' : 'No'}</p>
                <p>Proposals Count: {proposals.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-full bg-background'>
      <div className='mx-auto px-6 py-8 max-w-7xl'>
        {/* Header Section */}
        <div className='mb-12'>
          <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8'>
            <div>
              <h1 className='text-4xl lg:text-5xl font-bold text-foreground mb-4'>Governance Proposals</h1>
              <p className='text-muted-foreground text-lg'>
                Participate in protocol governance by reviewing and voting on proposals
              </p>
            </div>
            <div className='flex gap-4'>
              <Button onClick={() => window.location.reload()} variant='outline' size='lg' className='px-6 py-3'>
                Refresh Data
              </Button>
              <Link href='/create'>
                <Button size='lg' className='px-8 py-3 text-lg'>
                  Create Proposal
                  <ChevronRight className='ml-2 h-5 w-5' />
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Overview */}
          <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8'>
            <Card className='p-6'>
              <div className='flex items-center gap-4'>
                <div className='p-3 rounded-lg bg-primary/10'>
                  <TrendingUp className='h-6 w-6 text-primary' />
                </div>
                <div>
                  <p className='text-sm text-muted-foreground'>Total Proposals</p>
                  <p className='text-2xl font-bold'>{proposals.length}</p>
                </div>
              </div>
            </Card>
            <Card className='p-6'>
              <div className='flex items-center gap-4'>
                <div className='p-3 rounded-lg bg-success/10'>
                  <Users className='h-6 w-6 text-success' />
                </div>
                <div>
                  <p className='text-sm text-muted-foreground'>Active Proposals</p>
                  <p className='text-2xl font-bold'>{proposals.filter((p) => p.status === 'Active').length}</p>
                </div>
              </div>
            </Card>
            <Card className='p-6'>
              <div className='flex items-center gap-4'>
                <div className='p-3 rounded-lg bg-info/10'>
                  <Calendar className='h-6 w-6 text-info' />
                </div>
                <div>
                  <p className='text-sm text-muted-foreground'>Passed</p>
                  <p className='text-2xl font-bold'>{proposals.filter((p) => p.status === 'Passed').length}</p>
                </div>
              </div>
            </Card>
            <Card className='p-6'>
              <div className='flex items-center gap-4'>
                <div className='p-3 rounded-lg bg-warning/10'>
                  <Clock className='h-6 w-6 text-warning' />
                </div>
                <div>
                  <p className='text-sm text-muted-foreground'>Executed</p>
                  <p className='text-2xl font-bold'>{proposals.filter((p) => p.status === 'Executed').length}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Filters */}
          <div className='flex flex-col sm:flex-row gap-4 mb-8'>
            <div className='relative flex-1'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
              <Input
                placeholder='Search proposals...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='pl-10 h-12 text-lg'
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className='w-full sm:w-48 h-12'>
                <SelectValue placeholder='Filter by status' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Status</SelectItem>
                <SelectItem value='Active'>Active</SelectItem>
                <SelectItem value='Passed'>Passed</SelectItem>
                <SelectItem value='Rejected'>Rejected</SelectItem>
                <SelectItem value='Executed'>Executed</SelectItem>
                <SelectItem value='Expired'>Expired</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className='w-full sm:w-48 h-12'>
                <SelectValue placeholder='Filter by type' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Types</SelectItem>
                <SelectItem value='Treasury'>Treasury</SelectItem>
                <SelectItem value='Governance'>Governance</SelectItem>
                <SelectItem value='Technical'>Technical</SelectItem>
                <SelectItem value='Other'>Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Proposals List */}
        {filteredProposals.length === 0 ? (
          <div className='text-center py-20'>
            <div className='mb-6'>
              <div className='mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4'>
                <Filter className='w-12 h-12 text-muted-foreground' />
              </div>
              <h3 className='text-xl font-semibold mb-2'>No proposals found</h3>
              <p className='text-muted-foreground'>
                {proposals.length === 0
                  ? 'No proposals have been created yet.'
                  : 'Try adjusting your search or filter criteria.'}
              </p>

              {/* Debug Info */}
              <div className='mt-6 p-4 bg-muted rounded-lg text-left'>
                <p className='font-semibold mb-2'>Debug Information:</p>
                <p className='text-sm mb-1'>Status: {debugInfo}</p>
                <p className='text-sm mb-1'>Contract: {contract ? 'Connected' : 'Not Connected'}</p>
                <p className='text-sm mb-1'>Loading: {loading ? 'Yes' : 'No'}</p>
                <p className='text-sm mb-1'>Proposals in state: {proposals.length}</p>
                <Button
                  onClick={async () => {
                    setDebugInfo('Manual test starting...');
                    try {
                      const ids = await getAllProposalIds();
                      setDebugInfo(`Manual test: Got IDs ${JSON.stringify(ids)}`);
                    } catch (error) {
                      setDebugInfo(`Manual test error: ${error.message}`);
                    }
                  }}
                  size='sm'
                  className='mt-2 mr-2'>
                  Test Fetch Again
                </Button>

                <Button
                  onClick={() => {
                    setDebugInfo('Manually triggering full fetch...');
                    setLoading(true);
                    window.location.reload(); // Force a complete refresh
                  }}
                  size='sm'
                  className='mt-2'
                  variant='outline'>
                  Force Refresh
                </Button>
              </div>
            </div>
            {proposals.length === 0 && (
              <div className='space-y-4'>
                <Link href='/create'>
                  <Button size='lg'>Create the First Proposal</Button>
                </Link>
                <div className='mt-4'>
                  <Button
                    onClick={async () => {
                      console.log('Manual fetch triggered');
                      console.log('Contract:', contract);
                      console.log('getAllProposalIds function:', getAllProposalIds);

                      if (contract) {
                        try {
                          const ids = await getAllProposalIds();
                          console.log('Manual fetch result:', ids);
                          alert(`Fetch result: ${JSON.stringify(ids)}`);
                        } catch (error) {
                          console.error('Manual fetch error:', error);
                          alert(`Error: ${error.message}`);
                        }
                      } else {
                        alert('No contract available');
                      }
                    }}
                    variant='outline'
                    size='sm'>
                    Debug: Test Fetch
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className='grid gap-6'>
            {filteredProposals.map((proposal) => (
              <Card
                key={proposal.id}
                className='hover:shadow-lg transition-all duration-200 border-l-4 border-l-primary/20'>
                <CardContent className='p-8'>
                  <div className='flex flex-col lg:flex-row lg:items-start gap-6'>
                    {/* Main Content */}
                    <div className='flex-1 space-y-4'>
                      <div className='flex items-start justify-between gap-4'>
                        <div>
                          <Link
                            href={`/proposal/${proposal.id}`}
                            className='text-xl lg:text-2xl font-bold text-foreground hover:text-primary transition-colors line-clamp-2'>
                            {proposal.title}
                          </Link>
                          <div className='flex items-center gap-4 mt-2 text-sm text-muted-foreground'>
                            <span className='flex items-center gap-1'>
                              <Users className='h-4 w-4' />
                              Proposal #{proposal.id}
                            </span>
                            <span className='flex items-center gap-1'>
                              <Calendar className='h-4 w-4' />
                              Created {proposal.createdAt}
                            </span>
                          </div>
                        </div>
                        <div className='flex items-center gap-3'>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[proposal.status as keyof typeof statusColors]}`}>
                            {proposal.status}
                          </span>
                          <span className='px-3 py-1 rounded-full text-sm font-medium bg-secondary text-secondary-foreground'>
                            {proposal.type}
                          </span>
                        </div>
                      </div>

                      <p className='text-muted-foreground text-lg leading-relaxed line-clamp-3'>
                        {proposal.description}
                      </p>

                      <div className='flex items-center justify-between pt-4'>
                        <div className='flex items-center gap-6 text-sm'>
                          <span className='flex items-center gap-2'>
                            <Users className='h-4 w-4 text-muted-foreground' />
                            <span className='font-medium'>{proposal.totalVotes}</span> votes
                          </span>
                          <span className='flex items-center gap-2'>
                            <Clock className='h-4 w-4 text-muted-foreground' />
                            {proposal.status === 'Active' ? (
                              <>Ends {proposal.votingEnds}</>
                            ) : (
                              <>Ended {proposal.votingEnds}</>
                            )}
                          </span>
                          {proposal.quorumMet && (
                            <span className='flex items-center gap-1 text-success'>
                              <svg className='h-4 w-4' fill='currentColor' viewBox='0 0 20 20'>
                                <path
                                  fillRule='evenodd'
                                  d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                                  clipRule='evenodd'
                                />
                              </svg>
                              Quorum Met
                            </span>
                          )}
                        </div>
                        <Link href={`/proposal/${proposal.id}`}>
                          <Button variant='outline' size='sm'>
                            View Details
                            <ChevronRight className='ml-2 h-4 w-4' />
                          </Button>
                        </Link>
                      </div>
                    </div>

                    {/* Voting Progress */}
                    {proposal.totalVotes > 0 && (
                      <div className='lg:w-80 space-y-4 p-6 bg-muted/30 rounded-lg'>
                        <div className='text-center'>
                          <div className='text-3xl font-bold text-foreground mb-1'>{proposal.winningPercentage}%</div>
                          <div className='text-sm text-muted-foreground'>Leading: {proposal.winningOption}</div>
                        </div>
                        <div className='space-y-2'>
                          <div className='flex justify-between text-sm'>
                            <span>Progress to Quorum</span>
                            <span>
                              {Math.min(100, Math.round((proposal.totalVotes / proposal.quorumThreshold) * 100))}%
                            </span>
                          </div>
                          <div className='w-full bg-muted rounded-full h-2'>
                            <div
                              className='bg-primary h-2 rounded-full transition-all duration-300'
                              style={{
                                width: `${Math.min(100, (proposal.totalVotes / proposal.quorumThreshold) * 100)}%`,
                              }}
                            />
                          </div>
                          <div className='text-xs text-muted-foreground text-center'>
                            {proposal.totalVotes} of {proposal.quorumThreshold} required votes
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
