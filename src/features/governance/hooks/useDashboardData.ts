import { useState, useEffect, useCallback } from 'react';
import { useGovernanceContract } from './useGovernanceContract';
import { DashboardData, ProposalStatus } from '@/shared/types';

interface UseDashboardDataReturn {
  data: DashboardData;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Custom hook for fetching and managing dashboard statistics
 * Aggregates data from multiple contract calls
 */
export const useDashboardData = (): UseDashboardDataReturn => {
  const { getAllProposalIds, getProposal, getTotalVoters, contract } = useGovernanceContract();

  const [data, setData] = useState<DashboardData>({
    totalProposals: 0,
    activeProposals: 0,
    registeredVoters: 0,
    participationRate: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    if (!contract) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Fetch all proposals and total voters in parallel
      const [proposalIds, totalVoters] = await Promise.all([
        getAllProposalIds(),
        getTotalVoters(),
      ]);

      if (!proposalIds || proposalIds.length === 0) {
        setData({
          totalProposals: 0,
          activeProposals: 0,
          registeredVoters: totalVoters || 0,
          participationRate: 0,
        });
        return;
      }

      // Fetch all proposals in parallel
      const proposalPromises = proposalIds.map(async (id) => {
        try {
          const proposal = await getProposal(id);
          if (proposal) {
            const voteCounts = proposal.voteCounts || [];
            const votesFor = voteCounts.length > 0 ? Number(voteCounts[0]) : 0;
            const votesAgainst = voteCounts.length > 1 ? Number(voteCounts[1]) : 0;
            const totalVotes = votesFor + votesAgainst;

            return {
              id,
              status: proposal.status,
              totalVotes,
            };
          }
          return null;
        } catch (err) {
          console.warn(`[Dashboard] Failed to fetch proposal ${id}:`, err);
          return null;
        }
      });

      const proposals = (await Promise.all(proposalPromises)).filter(Boolean);

      if (proposals.length > 0) {
        const totalProposals = proposals.length;
        const activeProposals = proposals.filter(
          (p) => p!.status === ProposalStatus.Active
        ).length;

        // Calculate participation rate based on proposals with votes
        const proposalsWithVotes = proposals.filter((p) => p!.totalVotes > 0);
        const averageParticipation =
          proposalsWithVotes.length > 0
            ? proposalsWithVotes.reduce((sum, p) => sum + p!.totalVotes, 0) /
              proposalsWithVotes.length
            : 0;

        // Calculate participation rate as percentage of total registered voters
        const participationRate =
          totalVoters > 0
            ? Math.min(Math.round((averageParticipation / totalVoters) * 100), 100)
            : 0;

        setData({
          totalProposals,
          activeProposals,
          registeredVoters: totalVoters || 0,
          participationRate,
        });
      } else {
        setData({
          totalProposals: 0,
          activeProposals: 0,
          registeredVoters: totalVoters || 0,
          participationRate: 0,
        });
      }
    } catch (err) {
      console.error('[Dashboard] Error loading dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, [contract, getAllProposalIds, getProposal, getTotalVoters]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return {
    data,
    isLoading,
    error,
    refetch: loadDashboardData,
  };
};
