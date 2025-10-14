import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Loading spinner component with configurable sizes
 */
export const LoadingSpinner = ({ size = 'md', className }: LoadingSpinnerProps) => {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  };

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-primary border-t-transparent',
        sizeClasses[size],
        className
      )}
      role='status'
      aria-label='Loading'
    />
  );
};

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Full loading state component with optional message
 */
export const LoadingState = ({ message = 'Loading...', size = 'md' }: LoadingStateProps) => (
  <div className='flex flex-col items-center justify-center p-8 space-y-4'>
    <LoadingSpinner size={size} />
    <p className='text-sm text-muted-foreground'>{message}</p>
  </div>
);
