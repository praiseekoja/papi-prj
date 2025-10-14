/**
 * Shared type definitions for proposals across the application
 */

export enum ProposalStatus {
  Active = 'Active',
  Passed = 'Passed',
  Rejected = 'Rejected',
  Executed = 'Executed',
  Expired = 'Expired',
}

export enum ProposalType {
  Treasury = 'Treasury',
  Governance = 'Governance',
  Technical = 'Technical',
  Other = 'Other',
}

export interface Proposal {
  id: number;
  title: string;
  description: string;
  type: ProposalType;
  status: ProposalStatus;
  voteCounts: number[];
  votesFor: number;
  votesAgainst: number;
  totalVotes: number;
  quorum: number;
  endsIn?: string;
  creator: string;
  createdAt?: number;
  endTime?: number;
}

export interface CreateProposalParams {
  title: string;
  description: string;
  type: string;
  votingPeriod: string;
  quorum: string;
  executionDelay: string;
  options: string[];
}

export interface DashboardData {
  totalProposals: number;
  activeProposals: number;
  registeredVoters: number;
  participationRate: number;
}
