'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { VoteIcon } from '@/components/icons';
import { useGovernanceContract } from '@/lib/governance';

interface VotingModalProps {
  isOpen: boolean;
  onClose: () => void;
  options: Array<{ id: number; text: string; votes: number }>;
  proposalTitle: string;
  proposalId: number;
  onVoteSuccess?: () => void;
}

export function VotingModal({ isOpen, onClose, options, proposalTitle, proposalId, onVoteSuccess }: VotingModalProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { vote, isConnected, account } = useGovernanceContract();

  const handleVote = async () => {
    if (!selectedOption || !isConnected || !account) {
      toast.error('Please connect your wallet to vote');
      return;
    }

    // Find the option index based on the selected option text
    const selectedOptionIndex = options.findIndex((option) => option.text === selectedOption);

    if (selectedOptionIndex === -1) {
      toast.error('Invalid option selected');
      return;
    }

    setIsSubmitting(true);

    try {
      await vote(proposalId, selectedOptionIndex);

      toast.success('Vote Cast Successfully!', {
        description: `Your vote for "${selectedOption}" has been recorded.`,
      });

      setSelectedOption('');
      onClose();

      // Call the success callback to refresh proposal data
      if (onVoteSuccess) {
        onVoteSuccess();
      }
    } catch (error: any) {
      console.error('Error casting vote:', error);
      toast.error('Failed to cast vote', {
        description: error.message || 'Please try again later.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md bg-card border-border'>
        <DialogHeader>
          <DialogTitle className='text-foreground'>Cast Your Vote</DialogTitle>
          <DialogDescription className='text-muted-foreground'>{proposalTitle}</DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <div className='space-y-3'>
            <Label className='text-foreground'>Select your choice:</Label>
            <RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
              {options.map((option) => (
                <div key={option.id} className='flex items-center space-x-2'>
                  <RadioGroupItem value={option.text} id={`option-${option.id}`} />
                  <Label htmlFor={`option-${option.id}`} className='flex-1 cursor-pointer text-foreground'>
                    {option.text}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className='bg-secondary p-4 rounded-lg border border-border'>
            <p className='text-sm text-muted-foreground mb-2'>Your account:</p>
            {isConnected && account ? (
              <p className='text-sm font-mono text-foreground'>
                {account.address.toString().slice(0, 8)}...{account.address.toString().slice(-8)}
              </p>
            ) : (
              <p className='text-sm text-muted-foreground'>Not connected</p>
            )}
          </div>

          <div className='flex gap-3'>
            <Button variant='outline' onClick={onClose} className='flex-1 bg-transparent' disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              onClick={handleVote}
              className='flex-1 gap-2'
              disabled={!selectedOption || isSubmitting || !isConnected}>
              <VoteIcon className='h-4 w-4' />
              {isSubmitting ? 'Submitting...' : isConnected ? 'Confirm Vote' : 'Connect Wallet'}
            </Button>
          </div>

          {!isConnected && (
            <p className='text-xs text-center text-muted-foreground'>
              Please connect your wallet to vote on this proposal
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
