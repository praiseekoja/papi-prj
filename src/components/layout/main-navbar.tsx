'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HomeIcon, FileTextIcon, PlusIcon, UsersIcon, SettingsIcon, VoteIcon } from '../icons';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Home', href: '/', icon: HomeIcon },
  { name: 'Proposals', href: '/proposals', icon: FileTextIcon },
  { name: 'Create', href: '/create', icon: PlusIcon },
  { name: 'Voters', href: '/voters', icon: UsersIcon },
  { name: 'Settings', href: '/settings', icon: SettingsIcon },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className='w-64 border-r border-border bg-sidebar hidden lg:block h-screen overflow-hidden'>
      <div className='flex flex-col h-full'>
        <div className='p-6 border-b border-sidebar-border'>
          <div className='flex items-center gap-3'>
            <div className='h-10 w-10 rounded-full bg-primary flex items-center justify-center'>
              <VoteIcon className='h-5 w-5 text-primary-foreground' />
            </div>
            <div>
              <h2 className='font-bold text-sidebar-foreground'>Treasury DAO</h2>
              <p className='text-xs text-muted-foreground'>Governance</p>
            </div>
          </div>
        </div>

        <nav className='flex-1 p-4 space-y-1'>
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50',
                )}>
                <item.icon className='h-4 w-4' />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
