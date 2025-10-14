'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { VotingModal } from '@/components/voting-modal';
import { ClockIcon, UserIcon, CheckCircleIcon, CalendarIcon } from '@/components/icons';
import { useState, useEffect, use } from 'react';
import { cn } from '@/lib/utils';
import { useGovernanceContract } from '@/lib/governance';

const statusColors = {
  Active: 'bg-info text-info-foreground',
  Passed: 'bg-success text-success-foreground',
  Rejected: 'bg-destructive text-destructive-foreground',
  Executed: 'bg-primary text-primary-foreground',
  Expired: 'bg-muted text-muted-foreground',
};

interface ProposalData {
  id: number;
  title: string;
  description: string;
  type: string;
  status: string;
  creator: string;
  createdAt: string;
  votingEnds: string;
  executionDelay: string;
  quorumThreshold: number;
  votingPeriod: string;
  options: Array<{ id: number; text: string; votes: number }>;
  totalVotes: number;
  quorumMet: boolean;
}

export default function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [isVotingModalOpen, setIsVotingModalOpen] = useState(false);
  const [proposal, setProposal] = useState<ProposalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetching, setRefetching] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Unwrap the params Promise
  const resolvedParams = use(params);
  const { getProposal, contract, vote, isConnected } = useGovernanceContract();

  const fetchProposal = async (showRefetchLoader = false) => {
    try {
      if (showRefetchLoader) {
        setRefetching(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const proposalId = parseInt(resolvedParams.id);
      if (isNaN(proposalId)) {
        setError('Invalid proposal ID');
        return;
      }

      if (!contract) {
        setError('Contract not connected. Please connect your wallet.');
        return;
      }

      console.log(`Fetching proposal ${proposalId}...`);
      const proposalData = await getProposal(proposalId);

      if (!proposalData) {
        setError('Proposal not found');
        return;
      }

      console.log('Proposal data received:', proposalData);

      // Helper functions to convert contract data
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

      const getVotingPeriodText = (period: string) => {
        switch (period) {
          case 'OneDay':
            return '1 day';
          case 'TwoDays':
            return '2 days';
          case 'ThreeDays':
            return '3 days';
          case 'SevenDays':
            return '7 days';
          default:
            return '2 days';
        }
      };

      const getExecutionDelayText = (delay: string) => {
        switch (delay) {
          case 'OneDay':
            return '1 day';
          case 'TwoDays':
            return '2 days';
          case 'SevenDays':
            return '7 days';
          default:
            return '2 days';
        }
      };

      // Calculate voting statistics
      const totalVotes = proposalData.voteCounts.reduce((sum, count) => sum + Number(count), 0);
      const quorumThreshold = getQuorumNumber(proposalData.governanceParams.quorumThreshold);

      // Convert voting options and counts to the expected format
      const options = proposalData.votingOptions.options.map((option: string, index: number) => ({
        id: index + 1,
        text: option,
        votes: Number(proposalData.voteCounts[index] || 0),
      }));

      const proposalFormatted: ProposalData = {
        id: proposalData.id,
        title: proposalData.title,
        description: proposalData.description,
        type: proposalData.proposalType,
        status: proposalData.status,
        creator: proposalData.proposer.toString(),
        createdAt: new Date(proposalData.createdAt * 1000).toISOString().split('T')[0],
        votingEnds: new Date(proposalData.votingEnd * 1000).toISOString().split('T')[0],
        executionDelay: getExecutionDelayText(proposalData.governanceParams.executionDelay),
        quorumThreshold,
        votingPeriod: getVotingPeriodText(proposalData.governanceParams.votingPeriod),
        options,
        totalVotes,
        quorumMet: totalVotes >= quorumThreshold,
      };

      setProposal(proposalFormatted);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching proposal:', error);
      setError('Failed to load proposal');
    } finally {
      setLoading(false);
      setRefetching(false);
    }
  };

  useEffect(() => {
    fetchProposal();
  }, [resolvedParams.id, contract]);

  // Manual refresh function
  const handleRefresh = () => {
    fetchProposal(true);
  };

  if (loading) {
    return (
      <div className='min-h-full bg-background'>
        <div className='mx-auto px-6 py-8 max-w-7xl'>
          <div className='flex items-center justify-center min-h-[400px]'>
            <div className='text-center'>
              <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4'></div>
              <p className='text-muted-foreground'>Loading proposal...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className='min-h-full bg-background'>
        <div className='mx-auto px-6 py-8 max-w-7xl'>
          <div className='flex items-center justify-center min-h-[400px]'>
            <div className='text-center'>
              <h2 className='text-2xl font-bold text-destructive mb-2'>Error</h2>
              <p className='text-muted-foreground mb-4'>{error || 'Proposal not found'}</p>

              {error?.includes('Contract not connected') && (
                <p className='text-sm text-muted-foreground mb-4'>
                  Please connect your wallet and make sure you're on the correct network.
                </p>
              )}

              <div className='flex gap-4 justify-center'>
                <Button asChild>
                  <a href='/proposals'>← Back to Proposals</a>
                </Button>
                <Button onClick={() => fetchProposal()} variant='outline' disabled={loading}>
                  {loading ? (
                    <>
                      <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2'></div>
                      Retrying...
                    </>
                  ) : (
                    'Try Again'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalVotes = proposal.totalVotes;
  const quorumPercentage = (totalVotes / proposal.quorumThreshold) * 100;
  const quorumMet = proposal.quorumMet;

  return (
    <div className='min-h-full bg-background'>
      <div className='mx-auto px-6 py-8 max-w-7xl'>
        {/* Header Navigation */}
        <div className='mb-8'>
          <div className='flex items-center justify-between'>
            <Button variant='ghost' asChild className='mb-6 hover:bg-secondary/80 -ml-2'>
              <a href='/proposals' className='flex items-center gap-2 text-muted-foreground hover:text-foreground'>
                ← Back to Proposals
              </a>
            </Button>

            <Button onClick={handleRefresh} variant='outline' size='sm' disabled={refetching} className='mb-6'>
              {refetching ? (
                <>
                  <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2'></div>
                  Refreshing...
                </>
              ) : (
                'Refresh Data'
              )}
            </Button>
          </div>

          {lastUpdated && (
            <div className='text-xs text-muted-foreground mb-6'>Last updated: {lastUpdated.toLocaleTimeString()}</div>
          )}
        </div>

        {/* Proposal Header */}
        <div className='mb-12'>
          <div className='flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6'>
            <div className='flex-1'>
              <div className='flex items-center gap-3 mb-4'>
                <Badge
                  variant='outline'
                  className={cn(
                    'text-sm font-medium px-3 py-1 border-2',
                    proposal.type === 'Treasury' && 'border-amber-200 text-amber-700 bg-amber-50',
                    proposal.type === 'Governance' && 'border-blue-200 text-blue-700 bg-blue-50',
                  )}>
                  💰 {proposal.type}
                </Badge>
                <Badge
                  className={cn(
                    'text-sm font-medium px-3 py-1 shadow-sm',
                    statusColors[proposal.status as keyof typeof statusColors],
                  )}>
                  {proposal.status}
                </Badge>
              </div>
              <h1 className='text-4xl lg:text-5xl font-bold text-foreground mb-4 leading-tight'>{proposal.title}</h1>

              {/* Proposal Meta Info */}
              <div className='flex flex-wrap items-center gap-6 text-muted-foreground'>
                <div className='flex items-center gap-2'>
                  <UserIcon className='h-5 w-5' />
                  <span className='font-mono text-sm'>
                    {proposal.creator.slice(0, 6)}...{proposal.creator.slice(-4)}
                  </span>
                </div>
                <div className='flex items-center gap-2'>
                  <CalendarIcon className='h-5 w-5' />
                  <span>Created {proposal.createdAt}</span>
                </div>
                <div className='flex items-center gap-2'>
                  <ClockIcon className='h-5 w-5' />
                  <span className='font-medium'>Ends {proposal.votingEnds}</span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className='lg:w-80'>
              <Card className='p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20'>
                <div className='grid grid-cols-2 gap-4'>
                  <div className='text-center'>
                    <div className='text-2xl font-bold text-foreground'>{totalVotes}</div>
                    <div className='text-sm text-muted-foreground'>Total Votes</div>
                  </div>
                  <div className='text-center'>
                    <div className='text-2xl font-bold text-foreground'>{quorumPercentage.toFixed(0)}%</div>
                    <div className='text-sm text-muted-foreground'>Quorum Progress</div>
                  </div>
                </div>
                {quorumMet && (
                  <div className='flex items-center justify-center gap-2 text-success mt-4 pt-4 border-t border-primary/20'>
                    <CheckCircleIcon className='h-5 w-5' />
                    <span className='font-medium'>Quorum Met</span>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className='grid grid-cols-1 xl:grid-cols-3 gap-8'>
          {/* Left Column - Main Content */}
          <div className='xl:col-span-2 space-y-8'>
            {/* Description Section */}
            <Card className='p-8 bg-card border-border shadow-sm'>
              <h2 className='text-2xl font-semibold text-foreground mb-6 flex items-center gap-3'>📋 Description</h2>
              <div className='prose prose-slate max-w-none'>
                <p className='text-muted-foreground leading-relaxed text-lg'>{proposal.description}</p>
              </div>
            </Card>

            {/* Voting Results Section */}
            <Card className='p-8 bg-card border-border shadow-sm'>
              <h2 className='text-2xl font-semibold text-foreground mb-6 flex items-center gap-3'>📊 Voting Results</h2>
              <div className='space-y-6'>
                {proposal.options.map((option: any, index: number) => {
                  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                  const isWinning = index === 0; // Assuming first option is currently winning

                  return (
                    <div
                      key={option.id}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all',
                        isWinning ? 'border-primary/30 bg-primary/5' : 'border-border bg-secondary/30',
                      )}>
                      <div className='flex items-center justify-between mb-3'>
                        <span className='font-semibold text-foreground text-lg flex items-center gap-2'>
                          {isWinning && <span className='text-primary'>🏆</span>}
                          {option.text}
                        </span>
                        <div className='text-right'>
                          <span className='font-bold text-xl text-foreground'>{percentage.toFixed(1)}%</span>
                          <p className='text-sm text-muted-foreground'>{option.votes} votes</p>
                        </div>
                      </div>
                      <Progress value={percentage} className={cn('h-4', isWinning && '[&>div]:bg-primary')} />
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Voting Results Section - Individual voters not available from contract */}
            <Card className='p-8 bg-card border-border shadow-sm'>
              <h2 className='text-2xl font-semibold text-foreground mb-6 flex items-center gap-3'>� Voting Summary</h2>
              <div className='space-y-4'>
                <p className='text-muted-foreground'>
                  Total votes cast: <span className='font-semibold text-foreground'>{totalVotes}</span>
                </p>
                <p className='text-muted-foreground'>
                  Quorum threshold: <span className='font-semibold text-foreground'>{proposal.quorumThreshold}</span>
                </p>
                <p className='text-muted-foreground'>
                  Quorum status:{' '}
                  <span className={cn('font-semibold', quorumMet ? 'text-success' : 'text-destructive')}>
                    {quorumMet ? 'Met' : 'Not Met'}
                  </span>
                </p>
              </div>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className='space-y-6'>
            {/* Voting Action Card */}
            <Card className='p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 shadow-lg'>
              <h3 className='text-xl font-semibold text-foreground mb-4 flex items-center gap-2'>🗳️ Cast Your Vote</h3>

              {proposal.status === 'Active' ? (
                <Button
                  onClick={() => setIsVotingModalOpen(true)}
                  className='w-full mb-6 h-12 text-lg font-semibold shadow-md hover:shadow-lg transition-all'
                  size='lg'
                  disabled={!isConnected}>
                  {!isConnected ? 'Connect Wallet to Vote' : 'Vote Now'}
                </Button>
              ) : (
                <Button className='w-full mb-6 h-12 text-lg font-semibold' size='lg' disabled>
                  Voting {proposal.status === 'Passed' ? 'Completed' : proposal.status}
                </Button>
              )}

              {!isConnected && proposal.status === 'Active' && (
                <p className='text-xs text-center text-muted-foreground mb-4'>
                  Please connect your wallet to participate in voting
                </p>
              )}

              <div className='space-y-4'>
                <div className='flex items-center justify-between p-3 bg-background/50 rounded-lg'>
                  <span className='text-muted-foreground'>Total Votes</span>
                  <span className='font-bold text-foreground text-lg'>{totalVotes}</span>
                </div>
                <div className='flex items-center justify-between p-3 bg-background/50 rounded-lg'>
                  <span className='text-muted-foreground'>Quorum Required</span>
                  <span className='font-bold text-foreground text-lg'>{proposal.quorumThreshold}</span>
                </div>

                <div className='p-3 bg-background/50 rounded-lg'>
                  <div className='flex items-center justify-between mb-3'>
                    <span className='text-muted-foreground'>Quorum Progress</span>
                    <span className='font-bold text-foreground text-lg'>{quorumPercentage.toFixed(0)}%</span>
                  </div>
                  <Progress value={quorumPercentage} className='h-3' />
                </div>
              </div>
            </Card>

            {/* Timeline Card */}
            <Card className='p-6 bg-card border-border shadow-sm'>
              <h3 className='text-xl font-semibold text-foreground mb-6 flex items-center gap-2'>⏱️ Timeline</h3>
              <div className='space-y-6'>
                <div className='flex gap-4'>
                  <div className='flex flex-col items-center'>
                    <div className='h-10 w-10 rounded-full bg-success flex items-center justify-center shadow-sm'>
                      <CheckCircleIcon className='h-5 w-5 text-success-foreground' />
                    </div>
                    <div className='w-0.5 h-8 bg-border mt-2' />
                  </div>
                  <div className='flex-1 pb-2'>
                    <p className='font-semibold text-foreground'>Proposal Created</p>
                    <p className='text-sm text-muted-foreground'>{proposal.createdAt}</p>
                  </div>
                </div>

                <div className='flex gap-4'>
                  <div className='flex flex-col items-center'>
                    <div className='h-10 w-10 rounded-full bg-warning flex items-center justify-center shadow-sm'>
                      <ClockIcon className='h-5 w-5 text-warning-foreground' />
                    </div>
                    <div className='w-0.5 h-8 bg-border mt-2' />
                  </div>
                  <div className='flex-1 pb-2'>
                    <p className='font-semibold text-foreground'>Voting Ends</p>
                    <p className='text-sm text-muted-foreground'>{proposal.votingEnds}</p>
                    <Badge variant='outline' className='mt-1 text-xs'>
                      Active
                    </Badge>
                  </div>
                </div>

                <div className='flex gap-4'>
                  <div className='flex flex-col items-center'>
                    <div className='h-10 w-10 rounded-full bg-muted flex items-center justify-center'>
                      <CalendarIcon className='h-5 w-5 text-muted-foreground' />
                    </div>
                  </div>
                  <div className='flex-1'>
                    <p className='font-semibold text-foreground'>Execution</p>
                    <p className='text-sm text-muted-foreground'>{proposal.executionDelay} after voting ends</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Parameters Card */}
            <Card className='p-6 bg-card border-border shadow-sm'>
              <h3 className='text-xl font-semibold text-foreground mb-6 flex items-center gap-2'>⚙️ Parameters</h3>
              <div className='space-y-4'>
                <div className='flex items-center justify-between p-3 bg-secondary/30 rounded-lg'>
                  <span className='text-muted-foreground'>Voting Period</span>
                  <span className='font-semibold text-foreground'>{proposal.votingPeriod}</span>
                </div>
                <div className='flex items-center justify-between p-3 bg-secondary/30 rounded-lg'>
                  <span className='text-muted-foreground'>Execution Delay</span>
                  <span className='font-semibold text-foreground'>{proposal.executionDelay}</span>
                </div>
                <div className='flex items-center justify-between p-3 bg-secondary/30 rounded-lg'>
                  <span className='text-muted-foreground'>Quorum Threshold</span>
                  <span className='font-semibold text-foreground'>{proposal.quorumThreshold}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Voting Modal */}
        <VotingModal
          isOpen={isVotingModalOpen}
          onClose={() => setIsVotingModalOpen(false)}
          options={proposal.options}
          proposalTitle={proposal.title}
          proposalId={proposal.id}
          onVoteSuccess={handleRefresh}
        />
      </div>
    </div>
  );
}
