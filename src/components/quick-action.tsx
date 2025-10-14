'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PlusIcon, UserPlusIcon } from '@/components/icons';
import Link from 'next/link';
import { useGovernanceContract } from '@/lib/governance';
import { useState } from 'react';

export function QuickActions() {
  const { registerVoter, contract, isConnected } = useGovernanceContract();
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);

  const handleRegisterVoter = async () => {
    if (!contract || !isConnected) {
      setRegistrationStatus('Please connect your wallet first');
      return;
    }

    try {
      setIsRegistering(true);
      setRegistrationStatus('Registering voter...');

      await registerVoter();
      setRegistrationStatus('Successfully registered as voter!');

      // Clear status after 3 seconds
      setTimeout(() => {
        setRegistrationStatus(null);
      }, 3000);
    } catch (error) {
      console.error('Error registering voter:', error);
      setRegistrationStatus('Failed to register voter. You may already be registered.');

      // Clear error after 5 seconds
      setTimeout(() => {
        setRegistrationStatus(null);
      }, 5000);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <Card className='p-6 mb-8 bg-card border-border'>
      <h2 className='text-xl font-semibold text-foreground mb-4'>Quick Actions</h2>
      <div className='flex flex-wrap gap-3'>
        <Link href='/create'>
          <Button className='gap-2'>
            <PlusIcon className='h-4 w-4' />
            Create Proposal
          </Button>
        </Link>
        <Button
          variant='outline'
          className='gap-2 bg-transparent'
          onClick={handleRegisterVoter}
          disabled={isRegistering || !isConnected}>
          <UserPlusIcon className='h-4 w-4' />
          {isRegistering ? 'Registering...' : 'Register as Voter'}
        </Button>
      </div>
      {registrationStatus && (
        <div className='mt-3'>
          <p
            className={`text-sm ${
              registrationStatus.includes('Success')
                ? 'text-green-600'
                : registrationStatus.includes('Failed') || registrationStatus.includes('Error')
                  ? 'text-red-600'
                  : 'text-muted-foreground'
            }`}>
            {registrationStatus}
          </p>
        </div>
      )}
      {!isConnected && (
        <div className='mt-3'>
          <p className='text-sm text-muted-foreground'>Connect your wallet to register as a voter</p>
        </div>
      )}
    </Card>
  );
}
