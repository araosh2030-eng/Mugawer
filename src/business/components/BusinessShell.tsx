import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Building2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  Crown,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCitizenAuth } from '../../citizen/CitizenAuthContext';
import { BrandLogo } from '../../components/BrandLogo';
import { BUSINESS_PLANS, hasBusinessFeature } from '../../config/businessPlans';
import { formatEgp } from '../../lib/money';
import { useBusiness } from '../BusinessContext';
import { getBusinessCopy } from '../businessI18n';

interface BusinessShellProps {
  activePath: string;
  children: React.ReactNode;
}

type BottomTabId = 'dashboard' | 'requests' | 'wallet' | 'subscriptions' | 'more';

function getActiveTab(path: string, moreOpen: boolean): BottomTabId {
  if (moreOpen) return 'more';
  if (path === '/c/dashboard' || path === '/c' || path === '/c/') return 'dashboard';
  if (path === '/c/requests' || path.startsWith('/c/requests/') || path === '/c/dispose/new') {
    return 'requests';
  }
  if (path === '/c/wallet') return 'wallet';
  if (path === '/c/subscriptions') return 'subscriptions';
  return 'more';
}

export function BusinessShell({ activePath, children }: BusinessShellProps) {
  const { lang, dir, toggleLang, theme, toggleTheme, navigate } = useApp();
  const { logout } = useCitizenAuth();
  const { business, walletBalancePiasters } = useBusiness();
  const c = getBusinessCopy(lang);
  const isDark = theme === 'dark';

  const [moreOpen, setMoreOpen] = useState(false);

  // Close More sheet whenever route changes or Escape is pressed
  useEffect(() => {
    setMoreOpen(false);
  }, [activePath]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moreOpen]);

  const effectivePlan = business?.effectivePlanCode ?? 'none';
  const planMeta = BUSINESS_PLANS[effectivePlan];
  const activeTab = getActiveTab(activePath, moreOpen);

  const bottomItems: Array<{
    id: BottomTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    route?: string;
  }> = [
    { id: 'dashboard', label: c.nav.dashboard, icon: LayoutDashboard, route: '/c/dashboard' },
    { id: 'requests', label: c.nav.requests, icon: ClipboardList, route: '/c/requests' },
    { id: 'wallet', label: c.nav.wallet, icon: Wallet, route: '/c/wallet' },
    { id: 'subscriptions', label: c.nav.subscriptions, icon: CreditCard, route: '/c/subscriptions' },
    { id: 'more', label: c.nav.more, icon: Menu },
  ];

  const moreLinks: Array<{
    label: string;
    route: string;
    icon: React.ComponentType<{ className?: string }>;
    lockedBadge?: string;
    highlight?: boolean;
  }> = [
    {
      label: c.moreMenu.newRequest,
      route: '/c/dispose/new',
      icon: Plus,
      highlight: true,
    },
    {
      label: c.moreMenu.trackOrder,
      route: '/c/requests?filter=active',
      icon: MapPin,
      lockedBadge: !hasBusinessFeature(effectivePlan, 'basicTracking') ? c.lockedPro : undefined,
    },
    {
      label: c.moreMenu.schedule,
      route: '/c/schedule',
      icon: CalendarClock,
      lockedBadge: !hasBusinessFeature(effectivePlan, 'recurringSchedule') ? c.lockedPro : undefined,
    },
    {
      label: c.moreMenu.invoices,
      route: '/c/invoices',
      icon: FileText,
      lockedBadge: !hasBusinessFeature(effectivePlan, 'invoicesHistory') ? c.lockedPro : undefined,
    },
    {
      label: c.moreMenu.reports,
      route: '/c/reports',
      icon: BarChart3,
      lockedBadge: !hasBusinessFeature(effectivePlan, 'monthlyReport') ? c.lockedPremium : undefined,
    },
    {
      label: c.moreMenu.branches,
      route: '/c/branches',
      icon: Building2,
      lockedBadge: !hasBusinessFeature(effectivePlan, 'multiBranch') ? c.lockedPremium : undefined,
    },
    {
      label: c.moreMenu.account,
      route: '/c/account',
      icon: Settings,
    },
    {
      label: c.moreMenu.support,
      route: '/c/support',
      icon: HelpCircle,
    },
  ];

  const handleLogout = async () => {
    setMoreOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div
      dir={dir}
      className="min-h-screen w-full bg-[#F3EAD8] dark:bg-[#08382E] text-[#12352C] dark:text-[#F3EAD8] flex flex-col overflow-x-clip"
    >
      {/* Clean Top Utility Header */}
      <header className="no-print sticky top-0 z-30 bg-[#0F5B4A] dark:bg-[#0A4237] text-[#F3EAD8] border-b border-[#F3EAD8]/12 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/c/dashboard')}
              className="shrink-0 cursor-pointer flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FFD60A] rounded-[8px]"
              aria-label={c.nav.dashboard}
            >
              <BrandLogo
                variant="navbar"
                onDarkSurface={true}
                showWordmark={true}
                showTagline={false}
                wordmarkTone="cream"
              />
            </button>
            {business && (
              <div className="hidden sm:flex items-center gap-2 min-w-0 ps-3 border-s border-[#F3EAD8]/20">
                <span className="text-sm font-bold truncate max-w-[200px]">
                  {business.businessName}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-[11px] font-extrabold shrink-0 ${
                    effectivePlan === 'premium'
                      ? 'bg-[#FFD60A] text-[#12352C]'
                      : effectivePlan === 'pro'
                        ? 'bg-[#F3EAD8] text-[#0F5B4A]'
                        : 'bg-[#0A4237] text-[#F3EAD8]/90 border border-[#F3EAD8]/25'
                  }`}
                >
                  {effectivePlan === 'premium' && <Crown className="w-3 h-3" aria-hidden="true" />}
                  {c.isAr ? planMeta.nameAr : planMeta.nameEn}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/c/wallet')}
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] bg-[#0A4237] hover:bg-[#08382E] border border-[#F3EAD8]/20 text-xs font-extrabold cursor-pointer"
              aria-label={c.nav.wallet}
            >
              <Wallet className="w-3.5 h-3.5 text-[#FFD60A]" aria-hidden="true" />
              <span className="num-ltr">
                {formatEgp(walletBalancePiasters)} {c.egp}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/c/dispose/new')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] bg-[#FFD60A] hover:bg-[#F0C400] text-[#12352C] text-xs font-extrabold cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">
                {c.isAr ? 'طلب جديد' : 'New Request'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
              className="h-9 px-2.5 rounded-[10px] bg-[#0A4237] hover:bg-[#08382E] border border-[#F3EAD8]/20 text-xs font-extrabold cursor-pointer"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Light mode' : 'Dark mode'}
              className="h-9 w-9 rounded-[10px] bg-[#0A4237] hover:bg-[#08382E] border border-[#F3EAD8]/20 text-[#FFD60A] inline-flex items-center justify-center cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area — generous bottom padding so bottom nav never overlaps actions */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-32 text-start">
        {children}
      </main>

      {/* "More" Animated Bottom Sheet */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              key="more-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMoreOpen(false)}
              className="no-print fixed inset-0 z-40 bg-[#0A4237]/55 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.div
              key="more-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={c.moreMenu.title}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="no-print fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
            >
              <div className="w-full max-w-xl rounded-[22px] bg-white dark:bg-[#0D4D3F] text-[#12352C] dark:text-[#F3EAD8] border border-[#0F5B4A]/15 dark:border-[#F3EAD8]/20 shadow-2xl p-5 max-h-[76vh] overflow-y-auto">
                <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[#12352C]/10 dark:border-[#F3EAD8]/15">
                  <div>
                    <h2 className="text-base font-extrabold">{c.moreMenu.title}</h2>
                    {business && (
                      <p className="text-xs opacity-75 mt-0.5">
                        {business.businessName} · {c.isAr ? planMeta.nameAr : planMeta.nameEn}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMoreOpen(false)}
                    aria-label={c.isAr ? 'إغلاق القائمة' : 'Close menu'}
                    className="w-10 h-10 rounded-[12px] bg-[#F3EAD8] dark:bg-[#0A4237] inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {moreLinks.map((item) => {
                    const Icon = item.icon;
                    const isCurrent = activePath === item.route.split('?')[0];
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          navigate(item.route);
                        }}
                        className={`min-h-[48px] px-3.5 py-3 rounded-[14px] flex items-center justify-between gap-2 text-start font-bold text-sm cursor-pointer transition-colors ${
                          item.highlight
                            ? 'bg-[#FFD60A] hover:bg-[#F0C400] text-[#12352C]'
                            : isCurrent
                              ? 'bg-[#0F5B4A] text-[#F3EAD8]'
                              : 'bg-[#F3EAD8]/70 dark:bg-[#0A4237] hover:bg-[#F3EAD8] dark:hover:bg-[#14584A]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.lockedBadge && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-[10px] font-extrabold bg-[#0F5B4A]/12 dark:bg-[#FFD60A]/15 text-[#0F5B4A] dark:text-[#FFD60A] shrink-0">
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            {item.lockedBadge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-3 border-t border-[#12352C]/10 dark:border-[#F3EAD8]/15 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      navigate('/');
                    }}
                    className="text-xs font-bold opacity-80 hover:opacity-100 underline cursor-pointer"
                  >
                    {c.backToSite}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-red-600/10 hover:bg-red-600/20 text-red-700 dark:text-[#FFD60A] text-xs font-extrabold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{c.moreMenu.logout}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Navigation Bar — Shown on ALL screen sizes (Desktop, Tablet, Mobile) */}
      <nav
        aria-label={c.isAr ? 'التنقل الرئيسي للأعمال' : 'Business primary navigation'}
        data-testid="business-bottom-nav"
        className="no-print fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
      >
        <div className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-[22px] bg-[#0F5B4A]/95 dark:bg-[#0A4237]/95 backdrop-blur-md border border-[#F3EAD8]/20 shadow-[0_12px_36px_rgba(10,66,55,0.38)] max-w-full">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                layout
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  if (item.id === 'more') {
                    setMoreOpen((prev) => !prev);
                  } else if (item.route) {
                    setMoreOpen(false);
                    navigate(item.route);
                  }
                }}
                aria-label={item.label}
                aria-current={isSelected && item.id !== 'more' ? 'page' : undefined}
                aria-expanded={item.id === 'more' ? moreOpen : undefined}
                data-selected={isSelected ? 'true' : 'false'}
                className={`min-h-[44px] min-w-[44px] px-3 rounded-[16px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#FFD60A] ${
                  isSelected
                    ? 'bg-[#FFD60A] text-[#12352C] font-extrabold shadow-sm px-4'
                    : 'text-[#F3EAD8]/85 hover:text-[#FFD60A] hover:bg-[#F3EAD8]/10'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <AnimatePresence initial={false} mode="popLayout">
                  {isSelected && (
                    <motion.span
                      key={`label-${item.id}`}
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="text-xs sm:text-sm font-extrabold whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
