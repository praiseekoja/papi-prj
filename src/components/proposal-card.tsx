import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ClockIcon, UserIcon } from '@/components/icons';
import Link from 'next/link';
import { cn } from '@/lib/utils';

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

const statusColors = {
  Active: 'bg-info text-info-foreground',
  Passed: 'bg-success text-success-foreground',
  Rejected: 'bg-destructive text-destructive-foreground',
  Executed: 'bg-primary text-primary-foreground',
  Expired: 'bg-muted text-muted-foreground',
};

const typeColors = {
  Treasury: 'border-success/50 text-success',
  Governance: 'border-primary/50 text-primary',
  Technical: 'border-info/50 text-info',
  Other: 'border-muted-foreground/50 text-muted-foreground',
};

export function ProposalCard({ proposal }: { proposal: Proposal }) {
  const votePercentage = (proposal.votesFor / proposal.totalVotes) * 100;
  const quorumPercentage = (proposal.totalVotes / proposal.quorum) * 100;

  return (
    <Link href={`/proposals/${proposal.id}`}>
      <Card className='p-6 bg-card border-border hover:border-primary/50 transition-colors cursor-pointer'>
        <div className='flex items-start justify-between mb-4'>
          <div className='flex-1'>
            <div className='flex items-center gap-2 mb-2'>
              <Badge variant='outline' className={cn('text-xs', typeColors[proposal.type as keyof typeof typeColors])}>
                {proposal.type}
              </Badge>
              <Badge className={cn('text-xs', statusColors[proposal.status as keyof typeof statusColors])}>
                {proposal.status}
              </Badge>
            </div>
            <h3 className='text-lg font-semibold text-foreground mb-2 line-clamp-2'>{proposal.title}</h3>
          </div>
        </div>

        <div className='space-y-3'>
          <div>
            <div className='flex items-center justify-between text-sm mb-2'>
              <span className='text-muted-foreground'>For: {proposal.votesFor}</span>
              <span className='text-muted-foreground'>Against: {proposal.votesAgainst}</span>
            </div>
            <Progress value={votePercentage} className='h-2' />
          </div>

          <div>
            <div className='flex items-center justify-between text-xs text-muted-foreground mb-1'>
              <span>Quorum Progress</span>
              <span>{quorumPercentage.toFixed(0)}%</span>
            </div>
            <Progress value={quorumPercentage} className='h-1' />
          </div>

          <div className='flex items-center justify-between text-sm pt-2 border-t border-border'>
            <div className='flex items-center gap-1 text-muted-foreground'>
              <UserIcon className='h-3 w-3' />
              <span className='font-mono text-xs'>{proposal.creator}</span>
            </div>
            <div className='flex items-center gap-1 text-muted-foreground'>
              <ClockIcon className='h-3 w-3' />
              <span className='text-xs'>{proposal.endsIn}</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
