import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ClockIcon, UserIcon } from '@/components/icons';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Proposal } from '@/shared/types';
import { STATUS_COLORS, TYPE_COLORS } from '@/shared/constants';
import { memo, useMemo } from 'react';

interface ProposalCardProps {
  proposal: Proposal;
}

/**
 * ProposalCard component displays a single proposal with voting stats
 * Optimized with memoization and computed values
 */
export const ProposalCard = memo(({ proposal }: ProposalCardProps) => {
  // Compute percentages only when votes change
  const { votePercentage, quorumPercentage } = useMemo(() => {
    const votePercentage = proposal.totalVotes > 0
      ? (proposal.votesFor / proposal.totalVotes) * 100
      : 0;
    const quorumPercentage = proposal.quorum > 0
      ? (proposal.totalVotes / proposal.quorum) * 100
      : 0;

    return { votePercentage, quorumPercentage };
  }, [proposal.votesFor, proposal.totalVotes, proposal.quorum]);

  const statusColor = STATUS_COLORS[proposal.status];
  const typeColor = TYPE_COLORS[proposal.type];

  return (
    <Link href={`/proposals/${proposal.id}`}>
      <Card className='p-6 bg-card border-border hover:border-primary/50 transition-colors cursor-pointer'>
        <div className='flex items-start justify-between mb-4'>
          <div className='flex-1'>
            <div className='flex items-center gap-2 mb-2'>
              <Badge variant='outline' className={cn('text-xs', typeColor)}>
                {proposal.type}
              </Badge>
              <Badge className={cn('text-xs', statusColor)}>
                {proposal.status}
              </Badge>
            </div>
            <h3 className='text-lg font-semibold text-foreground mb-2 line-clamp-2'>
              {proposal.title}
            </h3>
          </div>
        </div>

        <div className='space-y-3'>
          {/* Voting results */}
          <div>
            <div className='flex items-center justify-between text-sm mb-2'>
              <span className='text-muted-foreground'>For: {proposal.votesFor}</span>
              <span className='text-muted-foreground'>Against: {proposal.votesAgainst}</span>
            </div>
            <Progress value={votePercentage} className='h-2' />
          </div>

          {/* Quorum progress */}
          <div>
            <div className='flex items-center justify-between text-xs text-muted-foreground mb-1'>
              <span>Quorum Progress</span>
              <span>{quorumPercentage.toFixed(0)}%</span>
            </div>
            <Progress value={quorumPercentage} className='h-1' />
          </div>

          {/* Metadata */}
          <div className='flex items-center justify-between text-sm pt-2 border-t border-border'>
            <div className='flex items-center gap-1 text-muted-foreground'>
              <UserIcon className='h-3 w-3' />
              <span className='font-mono text-xs truncate max-w-[120px]'>
                {proposal.creator}
              </span>
            </div>
            {proposal.endsIn && (
              <div className='flex items-center gap-1 text-muted-foreground'>
                <ClockIcon className='h-3 w-3' />
                <span className='text-xs'>{proposal.endsIn}</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
});

ProposalCard.displayName = 'ProposalCard';
