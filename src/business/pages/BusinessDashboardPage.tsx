import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Crown,
  Leaf,
  Lock,
  Plus,
  RefreshCw,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BUSINESS_MATERIALS, BUSINESS_PLANS, hasBusinessFeature } from '../../config/businessPlans';
import { formatEgp } from '../../lib/money';
import {
  businessApi,
  getFriendlyApiError,
  type BusinessDashboardResponse,
} from '../api';
import { useBusiness } from '../BusinessContext';
import { getBusinessCopy } from '../businessI18n';

export function BusinessDashboardPage() {
  const { lang, dir, navigate } = useApp();
  const { setWalletBalancePiasters } = useBusiness();
  const c = getBusinessCopy(lang);
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [data, setData] = useState<BusinessDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await businessApi.dashboard();
      setData(res);
      setWalletBalancePiasters(res.walletBalancePiasters);
    } catch (err) {
      setError(getFriendlyApiError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang, setWalletBalancePiasters]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-[20px] bg-white/70 dark:bg-[#0D4D3F] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-[16px] bg-white/70 dark:bg-[#0D4D3F] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[18px] p-6 bg-white dark:bg-[#0D4D3F] border border-red-300/60 text-center space-y-3">
        <p className="text-sm font-bold text-red-700 dark:text-[#FFD60A]">
          {error ?? (c.isAr ? 'تعذر تحميل لوحة التحكم.' : 'Could not load dashboard.')}
        </p>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0F5B4A] text-[#F3EAD8] text-xs font-extrabold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{c.retry}</span>
        </button>
      </div>
    );
  }

  const biz = data.business;
  const plan = BUSINESS_PLANS[biz.effectivePlanCode];
  const hasSchedule = hasBusinessFeature(biz.effectivePlanCode, 'recurringSchedule');

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-[22px] p-6 sm:p-7 bg-[#0F5B4A] dark:bg-[#0A4237] text-[#F3EAD8] border border-[#F3EAD8]/15 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-extrabold ${
                  biz.effectivePlanCode === 'premium'
                    ? 'bg-[#FFD60A] text-[#12352C]'
                    : biz.effectivePlanCode === 'pro'
                      ? 'bg-[#F3EAD8] text-[#0F5B4A]'
                      : 'bg-[#0A4237] text-[#F3EAD8] border border-[#F3EAD8]/25'
                }`}
              >
                {biz.effectivePlanCode === 'premium' && <Crown className="w-3.5 h-3.5" />}
                {c.isAr ? plan.nameAr : plan.nameEn}
              </span>

              {biz.effectivePlanCode === 'none' && !biz.freeTrialUsed && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#FFD60A] text-[#12352C] text-xs font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {c.freeTrialBadge}
                </span>
              )}

              {biz.subscriptionStatus === 'cancelling' && biz.renewsAt && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#F3EAD8]/15 text-[#FFD60A] text-xs font-bold">
                  {c.isAr
                    ? `ساري حتى ${biz.renewsAt.slice(0, 10)}`
                    : `Active until ${biz.renewsAt.slice(0, 10)}`}
                </span>
              )}
            </div>

            <h1 className="type-h1 text-[#F3EAD8]">{biz.businessName}</h1>
            <p className="text-sm text-[#F3EAD8]/85 max-w-xl">
              {c.isAr
                ? 'حوّل زيت القلي المستعمل والكرتون والبلاستيك لإيراد فوري في محفظتك مع فواتير رسمية وتأثير بيئي موثّق.'
                : 'Turn used frying oil, cardboard, and packaging into instant wallet payouts with verified invoices and impact receipts.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/c/dispose/new')}
              className="btn-interactive h-12 px-5 rounded-[14px] bg-[#FFD60A] hover:bg-[#F0C400] text-[#12352C] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{c.moreMenu.newRequest}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/c/subscriptions')}
              className="h-12 px-4 rounded-[14px] bg-[#F3EAD8]/12 hover:bg-[#F3EAD8]/20 text-[#F3EAD8] border border-[#F3EAD8]/25 text-sm font-bold cursor-pointer"
            >
              {c.nav.subscriptions}
            </button>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => navigate('/c/wallet')}
          className="card-interactive rounded-[18px] p-4 bg-white dark:bg-[#0D4D3F] border border-[#0F5B4A]/12 dark:border-[#F3EAD8]/15 text-start cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold opacity-75">
            <span>{c.isAr ? 'رصيد المحفظة' : 'Wallet Balance'}</span>
            <Wallet className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A]" />
          </div>
          <p className="num-ltr text-2xl font-extrabold mt-2 text-[#0F5B4A] dark:text-[#FFD60A]">
            {formatEgp(data.walletBalancePiasters)} <span className="text-xs font-bold">{c.egp}</span>
          </p>
          <p className="text-[11px] opacity-70 mt-1">
            {c.isAr ? 'شحن أو سحب فوري' : 'Top up or withdraw'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/c/requests')}
          className="card-interactive rounded-[18px] p-4 bg-white dark:bg-[#0D4D3F] border border-[#0F5B4A]/12 dark:border-[#F3EAD8]/15 text-start cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold opacity-75">
            <span>{c.isAr ? 'طلبات نشطة' : 'Active Requests'}</span>
            <ClipboardList className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A]" />
          </div>
          <p className="num-ltr text-2xl font-extrabold mt-2">{data.stats.activeRequestsCount}</p>
          <p className="text-[11px] opacity-70 mt-1">
            {c.isAr
              ? `${data.stats.completedThisMonth} مكتمل هذا الشهر`
              : `${data.stats.completedThisMonth} completed this month`}
          </p>
        </button>

        <div className="rounded-[18px] p-4 bg-white dark:bg-[#0D4D3F] border border-[#0F5B4A]/12 dark:border-[#F3EAD8]/15">
          <div className="flex items-center justify-between text-xs font-bold opacity-75">
            <span>{c.isAr ? 'إيراد هذا الشهر' : 'Earned This Month'}</span>
            <CheckCircle2 className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A]" />
          </div>
          <p className="num-ltr text-2xl font-extrabold mt-2">
            {formatEgp(data.stats.earnedThisMonthPiasters)}{' '}
            <span className="text-xs font-bold">{c.egp}</span>
          </p>
          <p className="text-[11px] opacity-70 mt-1 num-ltr">
            {data.stats.weightThisMonthKg} {c.kg} {c.isAr ? 'تم تدويرها' : 'recycled'}
          </p>
        </div>

        <div className="rounded-[18px] p-4 bg-white dark:bg-[#0D4D3F] border border-[#0F5B4A]/12 dark:border-[#F3EAD8]/15">
          <div className="flex items-center justify-between text-xs font-bold opacity-75">
            <span>{c.isAr ? 'الأثر البيئي الشهري' : 'Monthly CO₂ Saved'}</span>
            <Leaf className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A]" />
          </div>
          <p className="num-ltr text-2xl font-extrabold mt-2">
            {data.stats.co2ThisMonthKg}{' '}
            <span className="text-xs font-bold">{c.isAr ? 'كجم CO₂' : 'kg CO₂'}</span>
          </p>
          <p className="text-[11px] opacity-70 mt-1 num-ltr">
            {data.stats.fuelThisMonthLiters} {c.liter} {c.isAr ? 'وقود موفّر' : 'fuel saved'}
          </p>
        </div>
      </section>

      {/* Recurring Schedule Preview + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[18px] p-5 bg-white dark:bg-[#0D4D3F] border border-[#0F5B4A]/12 dark:border-[#F3EAD8]/15 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold">
              {c.isAr ? 'أحدث طلبات التصريف' : 'Recent Disposal Requests'}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/c/requests')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0F5B4A] dark:text-[#FFD60A] cursor-pointer"
            >
              <span>{c.isAr ? 'عرض الكل' : 'View all'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {data.recentRequests.length === 0 ? (
            <div className="rounded-[14px] p-6 bg-[#F3EAD8]/55 dark:bg-[#0A4237] text-center space-y-3">
              <p className="text-sm font-bold">
                {c.isAr ? 'لم تقم بإنشاء أي طلب تصريف بعد.' : 'No disposal requests yet.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/c/dispose/new')}
                className="px-4 py-2 rounded-[10px] bg-[#FFD60A] text-[#12352C] text-xs font-extrabold cursor-pointer"
              >
                {c.isAr ? 'ابدأ أول طلب الآن' : 'Create your first request'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#12352C]/10 dark:divide-[#F3EAD8]/10">
              {data.recentRequests.map((req) => (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => navigate(`/c/requests/${req.id}`)}
                  className="w-full py-3 flex flex-wrap items-center justify-between gap-3 text-start hover:bg-[#F3EAD8]/35 dark:hover:bg-[#0A4237]/50 px-2 rounded-[10px] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold truncate">{req.branchName}</span>
                      {req.isPriority && (
                        <span className="px-2 py-0.5 rounded-[6px] bg-[#FFD60A] text-[#12352C] text-[10px] font-extrabold">
                          {c.priorityBadge}
                        </span>
                      )}
                      {req.usedFreeTrial && (
                        <span className="px-2 py-0.5 rounded-[6px] bg-[#0F5B4A]/12 text-[#0F5B4A] dark:bg-[#FFD60A]/20 dark:text-[#FFD60A] text-[10px] font-extrabold">
                          {c.freeTrialBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs opacity-75 mt-0.5">
                      {req.items
                        .map((i) => `${c.isAr ? i.nameAr : i.nameEn} (${i.quantity} ${i.unit === 'liter' ? c.liter : c.kg})`)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="text-end shrink-0">
                    <span className="inline-block px-2.5 py-1 rounded-[8px] text-[11px] font-extrabold bg-[#F3EAD8] dark:bg-[#0A4237] text-[#0F5B4A] dark:text-[#FFD60A]">
                      {c.statuses[req.status]}
                    </span>
                    <p className="num-ltr text-xs font-extrabold mt-1">
                      {formatEgp(req.actualValuePiasters ?? req.estimatedValuePiasters)} {c.egp}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Next Schedule / Plan Upgrade Card */}
        <div className="rounded-[18px] p-5 bg-white dark:bg-[#0D4D3F] border border-[#0F5B4A]/12 dark:border-[#F3EAD8]/15 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A]" />
                <span>{c.moreMenu.schedule}</span>
              </h2>
              {!hasSchedule && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#0F5B4A]/10 dark:bg-[#FFD60A]/15 text-[#0F5B4A] dark:text-[#FFD60A] text-[10px] font-extrabold">
                  <Lock className="w-3 h-3" />
                  {c.lockedPro}
                </span>
              )}
            </div>

            {hasSchedule ? (
              data.nextSchedule ? (
                <div className="rounded-[14px] p-3.5 bg-[#F3EAD8]/60 dark:bg-[#0A4237] space-y-1">
                  <p className="text-sm font-extrabold">
                    {c.isAr
                      ? BUSINESS_MATERIALS[data.nextSchedule.material].nameAr
                      : BUSINESS_MATERIALS[data.nextSchedule.material].nameEn}
                  </p>
                  <p className="text-xs opacity-80">
                    {data.nextSchedule.branchName} ·{' '}
                    <span className="num-ltr">
                      {data.nextSchedule.quantity}{' '}
                      {data.nextSchedule.unit === 'liter' ? c.liter : c.kg}
                    </span>
                  </p>
                  <p className="text-xs font-bold text-[#0F5B4A] dark:text-[#FFD60A] num-ltr">
                    {c.isAr ? 'الاستلام القادم:' : 'Next pickup:'}{' '}
                    {data.nextSchedule.nextRunAt.slice(0, 10)} ({data.nextSchedule.preferredTime})
                  </p>
                </div>
              ) : (
                <p className="text-xs opacity-80">
                  {c.isAr
                    ? 'أنشئ جدولة أسبوعية أو شهرية لاستلام الزيت أو الكرتون تلقائياً بدون أي رسوم.'
                    : 'Set up an automatic weekly or monthly pickup with zero request fees.'}
                </p>
              )
            ) : (
              <p className="text-xs opacity-80">
                {c.isAr
                  ? 'اشترك في باقة برو (50 ج.م/شهر) لفتح الجدولة الدورية، الفواتير، وتتبع المندوب، وبدون رسوم 10 ج.م لكل طلب.'
                  : 'Subscribe to Pro (50 EGP/mo) to unlock recurring schedules, invoices, live tracking, and zero per-request fees.'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate(hasSchedule ? '/c/schedule' : '/c/subscriptions')}
            className="w-full h-11 rounded-[12px] bg-[#0F5B4A] hover:bg-[#0A4237] text-[#F3EAD8] text-xs font-extrabold cursor-pointer"
          >
            {hasSchedule
              ? c.isAr
                ? 'إدارة الجدولة الدورية'
                : 'Manage Schedules'
              : c.upgradeCta}
          </button>
        </div>
      </section>
    </div>
  );
}
