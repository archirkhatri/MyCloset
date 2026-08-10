import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import clsx from 'clsx';

interface NavItem {
  to: string;
  icon: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', icon: 'grid_view', label: 'Dashboard' },
  { to: '/closet', icon: 'checkroom', label: 'My Closet' },
  { to: '/outfits/create', icon: 'style', label: 'Create Outfit' },
  { to: '/outfits', icon: 'collections', label: 'Outfits' },
  { to: '/favorites', icon: 'favorite', label: 'Favorites' },
  { to: '/settings', icon: 'settings', label: 'Settings' },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    toast.success('Signed out');
    navigate('/login', { replace: true });
    setSigningOut(false);
  };

  return (
    <aside className="flex flex-col h-full bg-surface-container-lowest border-r border-outline-variant/40">
      {/* Brand */}
      <div className="px-6 py-6 flex items-center gap-3 border-b border-outline-variant/30">
        <span className="material-symbols-outlined text-primary text-2xl">checkroom</span>
        <span className="font-display text-headline-md text-on-surface tracking-tight">
          My Closet
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto hide-scrollbar">
        <p className="section-label px-3 mb-3">Menu</p>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            end={item.to === '/outfits'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-md transition-all duration-200',
                isActive
                  ? 'bg-primary text-on-primary font-medium'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={clsx(
                    'material-symbols-outlined text-[20px]',
                    isActive && 'icon-filled',
                  )}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User + Sign out */}
      <div className="px-4 py-4 border-t border-outline-variant/30">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-surface-container-low">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-[16px] text-on-primary-container">
              person
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-label-sm text-on-surface truncate">
              {user?.email ?? 'User'}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="text-on-surface-variant hover:text-error transition-colors p-1 rounded-lg"
            title="Sign out"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
