import { ProposalStatus, ProposalType } from '../types';

/**
 * Status color mappings for proposal badges
 */
export const STATUS_COLORS: Record<ProposalStatus, string> = {
  [ProposalStatus.Active]: 'bg-info text-info-foreground',
  [ProposalStatus.Passed]: 'bg-success text-success-foreground',
  [ProposalStatus.Rejected]: 'bg-destructive text-destructive-foreground',
  [ProposalStatus.Executed]: 'bg-primary text-primary-foreground',
  [ProposalStatus.Expired]: 'bg-muted text-muted-foreground',
};

/**
 * Type color mappings for proposal badges
 */
export const TYPE_COLORS: Record<ProposalType, string> = {
  [ProposalType.Treasury]: 'border-success/50 text-success',
  [ProposalType.Governance]: 'border-primary/50 text-primary',
  [ProposalType.Technical]: 'border-info/50 text-info',
  [ProposalType.Other]: 'border-muted-foreground/50 text-muted-foreground',
};

/**
 * Voting period options
 */
export const VOTING_PERIODS = [
  { value: '3', label: '3 Days' },
  { value: '7', label: '7 Days' },
  { value: '14', label: '14 Days' },
  { value: '30', label: '30 Days' },
] as const;

/**
 * Quorum threshold options
 */
export const QUORUM_THRESHOLDS = [
  { value: '5', label: '5%' },
  { value: '10', label: '10%' },
  { value: '20', label: '20%' },
  { value: '25', label: '25%' },
] as const;

/**
 * Execution delay options
 */
export const EXECUTION_DELAYS = [
  { value: '0', label: 'Immediately' },
  { value: '1', label: '1 Day' },
  { value: '2', label: '2 Days' },
  { value: '7', label: '7 Days' },
] as const;
