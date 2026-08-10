import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { useAuth } from '../context/AuthContext';
import { StatCardSkeleton, ClothingCardSkeleton } from '../components/ui/Skeleton';
import ImageWithFallback from '../components/ui/ImageWithFallback';
import Badge from '../components/ui/Badge';
import { formatDate } from '../utils/format';
import type { Clothing } from '../types';

interface StatCardProps {
  icon: string;
  label: string;
  value: number;
  iconBg: string;
  iconColor: string;
  onClick?: () => void;
}

function StatCard({ icon, label, value, iconBg, iconColor, onClick }: StatCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30
        soft-shadow text-left w-full transition-all duration-200
        ${onClick ? 'hover:-translate-y-0.5 hover:shadow-elevated cursor-pointer' : 'cursor-default'}
      `}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${iconBg}`}>
        <span className={`material-symbols-outlined text-[20px] ${iconColor}`}>{icon}</span>
      </div>
      <p className="font-display text-[32px] font-bold text-on-surface leading-none">{value}</p>
      <p className="text-label-sm text-on-surface-variant mt-1.5 uppercase tracking-wider">{label}</p>
    </button>
  );
}

function RecentUploadItem({ item, onClick }: { item: Clothing; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container transition-colors w-full text-left group"
    >
      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-surface-container-low">
        <ImageWithFallback
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-body-md font-medium text-on-surface truncate">{item.name}</p>
        <p className="text-label-sm text-on-surface-variant">
          {item.category} · {item.subcategory}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Badge label={item.status} variant="status" status={item.status} />
        <span className="text-label-sm text-on-surface-variant hidden sm:block">
          {formatDate(item.created_at)}
        </span>
      </div>
    </button>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: stats, isLoading, isError } = useDashboard();

  // Derive first name from email prefix
  const firstName =
    user?.email?.split('@')[0]?.replace(/[._-]/g, ' ').split(' ')[0] ?? 'there';
  const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  const statCards: StatCardProps[] = [
    {
      icon: 'checkroom',
      label: 'Total Clothes',
      value: stats?.total_clothes ?? 0,
      iconBg: 'bg-primary-container',
      iconColor: 'text-on-primary-container',
      onClick: () => navigate('/closet'),
    },
    {
      icon: 'style',
      label: 'Total Outfits',
      value: stats?.total_outfits ?? 0,
      iconBg: 'bg-secondary-container',
      iconColor: 'text-on-secondary-container',
      onClick: () => navigate('/outfits'),
    },
    {
      icon: 'favorite',
      label: 'Favourite Outfits',
      value: stats?.favorite_outfits_count ?? 0,
      iconBg: 'bg-error-container',
      iconColor: 'text-on-error-container',
      onClick: () => navigate('/favorites'),
    },
    {
      icon: 'local_laundry_service',
      label: 'In Laundry',
      value: stats?.laundry_items ?? 0,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      onClick: () => navigate('/closet'),
    },
    {
      icon: 'block',
      label: 'Unavailable',
      value: stats?.unavailable_items ?? 0,
      iconBg: 'bg-surface-container-highest',
      iconColor: 'text-on-surface-variant',
    },
  ];

  return (
    <div className="page-enter space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-[28px] lg:text-[36px] text-on-surface">
          Good to see you, {displayName} 👋
        </h1>
        <p className="text-body-md text-on-surface-variant mt-1">
          Here's what's happening in your closet today.
        </p>
      </div>

      {/* Stat cards */}
      <section>
        <p className="section-label mb-4">Overview</p>
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="bg-error-container rounded-2xl p-5 text-on-error-container text-body-md">
            Could not load dashboard stats. Make sure your backend is running.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {statCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>
        )}
      </section>

      {/* Recent uploads */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <p className="section-label">Recent Uploads</p>
          <button
            onClick={() => navigate('/closet')}
            className="text-label-sm text-on-surface-variant hover:text-on-surface flex items-center gap-1 transition-colors"
          >
            View all
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 soft-shadow overflow-hidden">
          {isLoading ? (
            <div className="divide-y divide-outline-variant/20">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-3">
                  <div className="skeleton w-12 h-12 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-2/3 rounded-full" />
                    <div className="skeleton h-3 w-1/3 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : !stats?.recent_uploads?.length ? (
            <div className="py-12 flex flex-col items-center gap-3 text-center">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">
                inbox
              </span>
              <p className="text-body-md text-on-surface-variant">
                No items yet.{' '}
                <button
                  onClick={() => navigate('/closet/add')}
                  className="text-on-surface font-medium hover:underline"
                >
                  Add your first item →
                </button>
              </p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/20">
              {stats.recent_uploads.map((item) => (
                <RecentUploadItem
                  key={item.id}
                  item={item}
                  onClick={() => navigate(`/closet/${item.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <p className="section-label mb-4">Quick Actions</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/closet/add')}
            className="flex items-center gap-4 p-5 bg-primary text-on-primary rounded-2xl hover:shadow-elevated transition-all duration-200 hover:-translate-y-0.5 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-on-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[20px]">add</span>
            </div>
            <div>
              <p className="font-medium">Add clothing item</p>
              <p className="text-label-sm opacity-70 mt-0.5">Upload a new piece to your closet</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/outfits/create')}
            className="flex items-center gap-4 p-5 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl hover:shadow-elevated transition-all duration-200 hover:-translate-y-0.5 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[20px] text-on-secondary-container">
                style
              </span>
            </div>
            <div>
              <p className="font-medium text-on-surface">Create an outfit</p>
              <p className="text-label-sm text-on-surface-variant mt-0.5">
                Combine items into a new look
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
