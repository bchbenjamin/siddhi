'use client';

import { useEffect, type ReactNode } from 'react';
import {
  Users, Calendar,
  ClipboardCheck, BarChart2, UserRound,
  X, LayoutDashboard,
} from 'lucide-react';
import { NavigationIndicator } from './NavigationIndicator';
import { NavLink, preloadNavigationChunk } from '../../lib/navigation';
import { useAuth } from '../../app/AuthContext';
import type { Role } from '../../types';

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
}

function getNavItems(role: Role): NavItem[] {
  const profile: NavItem = { label: 'My profile', to: '/profile', icon: <UserRound size={20} strokeWidth={1.7} /> };
  const dashboard: NavItem = { label: 'Dashboard', to: role === 'guardian' ? '/guardian' : role === 'student' ? '/student' : '/staff', icon: <LayoutDashboard size={20} strokeWidth={1.7} /> };
  let items: NavItem[];

  switch (role) {
    case 'student':
      items = [dashboard];
      break;
    case 'guardian':
      items = [dashboard, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    case 'special_educator':
      items = [dashboard, { label: 'Students', to: '/students', icon: <Users size={20} strokeWidth={1.7} /> }, { label: 'Attendance', to: '/attendance', icon: <Calendar size={20} strokeWidth={1.7} /> }, { label: 'Reviews', to: '/reviews', icon: <ClipboardCheck size={20} strokeWidth={1.7} /> }, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    case 'therapist':
      items = [dashboard, { label: 'Students', to: '/students', icon: <Users size={20} strokeWidth={1.7} /> }, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    case 'psychiatrist':
      items = [dashboard, { label: 'Students', to: '/students', icon: <Users size={20} strokeWidth={1.7} /> }, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    case 'psychologist':
      items = [dashboard, { label: 'Students', to: '/students', icon: <Users size={20} strokeWidth={1.7} /> }, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    case 'school_head':
      items = [dashboard, { label: 'Students', to: '/students', icon: <Users size={20} strokeWidth={1.7} /> }, { label: 'IEP reviews', to: '/reviews', icon: <ClipboardCheck size={20} strokeWidth={1.7} /> }, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    case 'school_admin':
      items = [dashboard, { label: 'Students', to: '/students', icon: <Users size={20} strokeWidth={1.7} /> }, { label: 'Reports', to: '/reports', icon: <BarChart2 size={20} strokeWidth={1.7} /> }];
      break;
    default:
      items = [dashboard];
  }

  return role === 'student' ? items : [...items, profile];
}

interface SidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
}

export function Sidebar({ mobile = false, onNavigate, onClose }: SidebarProps) {
  const { user } = useAuth();
  const role = user?.active_role;
  const navItems = role ? getNavItems(role) : [];
  useEffect(() => {
    // Warm the compact route chunks during idle time so the first tab switch
    // does not need to wait for JavaScript download/parse. Data stays demand-prefetched.
    const warm = () => navItems.forEach(item => preloadNavigationChunk(item.to));
    const idleWindow = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (handle: number) => void };
    if (idleWindow.requestIdleCallback) {
      const handle = idleWindow.requestIdleCallback(warm, { timeout: 1200 });
      return () => idleWindow.cancelIdleCallback?.(handle);
    }
    const handle = window.setTimeout(warm, 200);
    return () => window.clearTimeout(handle);
  }, [role]);
  if (!user) return null;
  return (
    <aside
      className={mobile
        ? 'siddhi-sidebar flex h-full w-[min(290px,86vw)] flex-col bg-maroon text-white'
        : 'siddhi-sidebar workspace-sidebar hidden w-[76px] shrink-0 self-stretch flex-col bg-maroon text-white md:flex xl:w-[248px]'}
      aria-label="Main navigation"
    >
      <div className={mobile ? "flex min-h-0 flex-1 flex-col" : "workspace-sidebar-sticky flex min-h-0 flex-col"}>
      <div className={`flex h-[64px] shrink-0 items-center border-b border-white/15 bg-black/10 ${mobile ? 'justify-between px-5' : 'justify-center xl:justify-start xl:px-5'}`}>
        {mobile ? (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-accent-soft bg-accent-soft text-[17px] font-bold tracking-tight text-maroon shadow-xs">S</span>
              <span className="min-w-0"><span className="block font-display text-xl leading-none tracking-tight text-white">Siddhi</span><span className="mt-1 block text-[10px] uppercase tracking-[0.16em] text-accent-soft">IEP workspace</span></span>
            </div>
            <button onClick={onClose} className="rounded-full border border-white/25 p-2 text-white transition-colors hover:bg-white/15" aria-label="Close navigation"><X size={18} /></button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-accent-soft bg-accent-soft text-[17px] font-bold tracking-tight text-maroon shadow-xs" aria-label="Siddhi">S</span>
            <span className="hidden min-w-0 xl:block"><span className="block font-display text-xl text-white">Siddhi</span><span className="block text-xs text-accent-soft">Workspace</span></span>
          </div>
        )}
      </div>
      <nav className={mobile ? 'flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-6' : 'relative flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto px-3 py-6 xl:items-stretch xl:px-4'} aria-label="Sidebar navigation">
        {!mobile && <NavigationIndicator />}
        {navItems.map((item) => (
          <NavLink
            key={`${item.label}-${item.to}`}
            to={item.to}
            onClick={onNavigate}
            replaceNavigation={mobile}
            title={item.label}
            aria-label={item.label}
            className={({ isActive }) => mobile
              ? `flex min-h-11 w-full min-w-0 items-center gap-3 rounded-lg px-5 py-3 text-sm font-medium transition-colors duration-150 ${isActive ? 'bg-blush-mist text-maroon font-semibold' : 'text-white/85 hover:bg-white/15 hover:text-white'}`
              : `group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 xl:h-11 xl:w-full xl:min-w-0 xl:justify-start xl:gap-3 xl:px-5 ${isActive ? 'border-blush-mist bg-blush-mist text-maroon font-semibold' : 'border-transparent text-white/85 hover:border-white/20 hover:bg-white/15 hover:text-white'}`}
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center [&>svg]:h-5 [&>svg]:w-5">{item.icon}</span>
            <span className={mobile ? 'block min-w-0 flex-1 whitespace-nowrap' : 'hidden min-w-0 flex-1 whitespace-nowrap xl:block'}>{item.label}</span>
            {!mobile && <span className="pointer-events-none absolute left-[calc(100%+12px)] z-30 hidden whitespace-nowrap rounded-lg border border-mist-gray bg-white px-3 py-1.5 text-xs font-semibold text-maroon shadow-md group-hover:block xl:hidden">{item.label}</span>}
          </NavLink>
        ))}
      </nav>
      </div>
      <div className={mobile ? 'border-t border-white/15 bg-black/10 px-4 py-5 text-xs font-medium text-accent-soft' : 'mt-auto border-t border-white/15 bg-black/10 py-4 text-center text-[10px] font-medium tracking-[0.18em] text-accent-soft xl:text-left xl:px-6'}>
        {mobile ? 'SIDDHI · IEP WORKSPACE' : <><span className="xl:hidden">IEP</span><span className="hidden xl:inline">INDIVIDUALIZED EDUCATION</span></>}
      </div>
    </aside>
  );
}
