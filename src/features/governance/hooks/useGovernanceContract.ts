import { useTypink, useContract, useContractTx, txToaster } from 'typink';
import { useCallback, useMemo } from 'react';
import { ContractId } from '@/contracts/deployments';
import type { GoverContractApi } from '@/contracts/types/gover';
import type {
  GoverTreasuryGovernanceProposalType,
  GoverTreasuryGovernanceGovernanceParameters,
  GoverTreasuryGovernanceVotingOptions,
  GoverTreasuryGovernanceVotingPeriod,
  GoverTreasuryGovernanceQuorumThreshold,
  GoverTreasuryGovernanceExecutionDelay,
} from '@/contracts/types/gover/types';
import { CreateProposalParams } from '@/shared/types';

/**
 * Custom hook for interacting with the governance smart contract
 * Provides methods for creating proposals, voting, and querying governance data
 */
export const useGovernanceContract = () => {
  const { accounts, signer } = useTypink();
  const { contract } = useContract<GoverContractApi>(ContractId.GOVER);

  const createProposalTx = useContractTx(contract, 'createProposal');
  const registerVoterTx = useContractTx(contract, 'registerVoter');
  const voteTx = useContractTx(contract, 'vote');

  // Memoize connection status
  const isConnected = useMemo(
    () => !!contract && !!accounts?.[0],
    [contract, accounts]
  );

  const account = useMemo(() => accounts?.[0], [accounts]);

  /**
   * Maps UI proposal type to contract enum
   */
  const mapProposalType = useCallback((type: string): GoverTreasuryGovernanceProposalType => {
    switch (type) {
      case 'Treasury':
        return 'Treasury';
      case 'Governance':
        return 'Governance';
      case 'Technical':
        return 'Technical';
      default:
        return 'Other';
    }
  }, []);

  /**
   * Maps UI voting period to contract enum
   */
  const mapVotingPeriod = useCallback((period: string): GoverTreasuryGovernanceVotingPeriod => {
    switch (period) {
      case '3':
        return 'ThreeDays';
      case '7':
        return 'SevenDays';
      case '14':
        return 'FourteenDays';
      case '30':
        return 'ThirtyDays';
      default:
        return 'SevenDays';
    }
  }, []);

  /**
   * Maps UI quorum threshold to contract enum
   */
  const mapQuorumThreshold = useCallback((quorum: string): GoverTreasuryGovernanceQuorumThreshold => {
    switch (quorum) {
      case '5':
        return 'Five';
      case '10':
        return 'Ten';
      case '20':
        return 'Twenty';
      case '25':
        return 'TwentyFive';
      default:
        return 'Ten';
    }
  }, []);

  /**
   * Maps UI execution delay to contract enum
   */
  const mapExecutionDelay = useCallback((delay: string): GoverTreasuryGovernanceExecutionDelay => {
    switch (delay) {
      case '0':
        return 'Immediately';
      case '1':
        return 'OneDay';
      case '2':
        return 'TwoDays';
      case '7':
        return 'SevenDays';
      default:
        return 'TwoDays';
    }
  }, []);

  /**
   * Creates a new governance proposal
   */
  const createProposal = useCallback(async (params: CreateProposalParams) => {
    if (!contract) {
      throw new Error('Contract not available. Please connect your wallet.');
    }

    const proposalType = mapProposalType(params.type);

    const governanceParams: GoverTreasuryGovernanceGovernanceParameters = {
      votingPeriod: mapVotingPeriod(params.votingPeriod),
      quorumThreshold: mapQuorumThreshold(params.quorum),
      executionDelay: mapExecutionDelay(params.executionDelay),
    };

    const votingOptions: GoverTreasuryGovernanceVotingOptions = {
      options: params.options.filter((option) => option.trim() !== ''),
    };

    const toaster = txToaster('Creating proposal...');

    try {
      await createProposalTx.signAndSend({
        args: [params.title, params.description, proposalType, governanceParams, votingOptions],
        callback: (result) => {
          toaster.onTxProgress(result);
        },
      });
    } catch (error: any) {
      console.error('[Governance] Error creating proposal:', error);
      toaster.onTxError(error);
      throw error;
    }
  }, [contract, createProposalTx, mapProposalType, mapVotingPeriod, mapQuorumThreshold, mapExecutionDelay]);

  /**
   * Registers the current account as a voter
   */
  const registerVoter = useCallback(async () => {
    if (!contract) {
      throw new Error('Contract not available. Please connect your wallet.');
    }

    const toaster = txToaster('Registering as voter...');

    try {
      await registerVoterTx.signAndSend({
        callback: (result) => {
          toaster.onTxProgress(result);
        },
      });
    } catch (error: any) {
      console.error('[Governance] Error registering voter:', error);
      toaster.onTxError(error);
      throw error;
    }
  }, [contract, registerVoterTx]);

  /**
   * Casts a vote on a proposal
   */
  const vote = useCallback(async (proposalId: number, optionIndex: number) => {
    if (!contract) {
      throw new Error('Contract not available. Please connect your wallet.');
    }

    const toaster = txToaster('Casting vote...');

    try {
      await voteTx.signAndSend({
        args: [proposalId, optionIndex],
        callback: (result) => {
          toaster.onTxProgress(result);
        },
      });
    } catch (error: any) {
      console.error('[Governance] Error voting on proposal:', error);
      toaster.onTxError(error);
      throw error;
    }
  }, [contract, voteTx]);

  /**
   * Fetches a single proposal by ID
   */
  const getProposal = useCallback(
    async (proposalId: number) => {
      if (!contract) {
        throw new Error('Contract not available. Please connect your wallet.');
      }

      try {
        const result = await contract.query.getProposal(proposalId);
        return result.data;
      } catch (error) {
        console.error(`[Governance] Error fetching proposal ${proposalId}:`, error);
        throw error;
      }
    },
    [contract],
  );

  /**
   * Fetches all proposal IDs
   */
  const getAllProposalIds = useCallback(async () => {
    if (!contract) {
      throw new Error('Contract not available. Please connect your wallet.');
    }

    try {
      const result = await contract.query.getAllProposalIds();
      return result.data;
    } catch (error) {
      console.error('[Governance] Error fetching proposal IDs:', error);
      throw error;
    }
  }, [contract]);

  /**
   * Checks if an address is a registered voter
   */
  const isRegisteredVoter = useCallback(
    async (address: string) => {
      if (!contract) {
        throw new Error('Contract not available. Please connect your wallet.');
      }

      try {
        const result = await contract.query.isRegisteredVoter(address);
        return result.data;
      } catch (error) {
        console.error('[Governance] Error checking voter registration:', error);
        throw error;
      }
    },
    [contract],
  );

  /**
   * Fetches the total number of registered voters
   */
  const getTotalVoters = useCallback(async () => {
    if (!contract) {
      throw new Error('Contract not available. Please connect your wallet.');
    }

    try {
      const result = await contract.query.getTotalVoters();
      return result.data;
    } catch (error) {
      console.error('[Governance] Error fetching total voters:', error);
      throw error;
    }
  }, [contract]);

  return {
    // Transaction methods
    createProposal,
    registerVoter,
    vote,

    // Query methods
    getProposal,
    getAllProposalIds,
    isRegisteredVoter,
    getTotalVoters,

    // Contract state
    contract,
    isConnected,
    account,
  };
};
