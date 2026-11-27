import { Building2, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export type AccountRole = 'citizen' | 'business' | 'collector';

interface RoleChooserProps {
  role: AccountRole;
  onRoleChange: (role: AccountRole) => void;
  isCompany: boolean;
  onIsCompanyChange: (checked: boolean) => void;
  companyName: string;
  onCompanyNameChange: (val: string) => void;
  commercialReg: string;
  onCommercialRegChange: (val: string) => void;
  fleetSize: string;
  onFleetSizeChange: (val: string) => void;
  errors: string[];
}

export function RoleChooser({
  role,
  onRoleChange,
  isCompany,
  onIsCompanyChange,
  companyName,
  onCompanyNameChange,
  commercialReg,
  onCommercialRegChange,
  fleetSize,
  onFleetSizeChange,
  errors,
}: RoleChooserProps) {
  const { t } = useApp();

  const roles: Array<{
    key: AccountRole;
    title: string;
    desc: string;
  }> = [
    {
      key: 'citizen',
      title: t.auth.roleCitizenTitle,
      desc: t.auth.roleCitizenDesc,
    },
    {
      key: 'business',
      title: t.auth.roleBusinessTitle,
      desc: t.auth.roleBusinessDesc,
    },
    {
      key: 'collector',
      title: t.auth.roleCollectorTitle,
      desc: t.auth.roleCollectorDesc,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2.5" role="radiogroup" aria-label={t.auth.stepRoleLabel}>
        {roles.map((item) => {
          const selected = role === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onRoleChange(item.key)}
              className={`btn-interactive w-full rounded-md px-4 py-3.5 text-start cursor-pointer border-2 flex items-start justify-between gap-4 ${
                selected
                  ? 'border-primary dark:border-accent bg-primary dark:bg-emerald-deep text-secondary'
                  : 'border-ink/15 dark:border-secondary/20 bg-secondary/55 dark:bg-dark-surface text-ink dark:text-secondary hover:border-primary/50'
              }`}
            >
              <div>
                <div className="font-semibold text-base mb-0.5">{item.title}</div>
                <p
                  className={`text-sm leading-relaxed ${
                    selected ? 'text-[#F3EAD8]/90' : 'text-[#12352C]/85 dark:text-[#F3EAD8]/85'
                  }`}
                >
                  {item.desc}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`mt-1 w-5 h-5 rounded-[999px] inline-flex items-center justify-center shrink-0 border ${
                  selected
                    ? 'bg-[#FFD60A] border-[#FFD60A] text-[#12352C]'
                    : 'border-[#12352C]/35 dark:border-[#F3EAD8]/40'
                }`}
              >
                {selected && <Check className="w-3.5 h-3.5" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Collector -> optional "Register as a company" toggle & fields */}
      {role === 'collector' && (
        <div className="rounded-[20px] p-4 sm:p-5 bg-[#F3EAD8] dark:bg-[#0A4237] text-[#12352C] dark:text-[#F3EAD8] space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isCompany}
              onChange={(e) => onIsCompanyChange(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[#0F5B4A] cursor-pointer"
            />
            <span className="text-start">
              <span className="font-semibold text-base flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A]" aria-hidden="true" />
                {t.auth.companyCheckboxLabel}
              </span>
              <span className="block text-sm text-[#12352C]/85 dark:text-[#F3EAD8]/85 mt-0.5">
                {t.auth.companyCheckboxHint}
              </span>
            </span>
          </label>

          {isCompany && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#12352C]/15 dark:border-[#F3EAD8]/15">
              <div>
                <label htmlFor="company-name" className="block text-sm font-semibold mb-1.5 text-start">
                  {t.auth.companyNameLabel}
                </label>
                <input
                  id="company-name"
                  type="text"
                  value={companyName}
                  onChange={(e) => onCompanyNameChange(e.target.value)}
                  placeholder={t.auth.companyNamePlaceholder}
                  aria-invalid={errors.includes('companyName')}
                  className="w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/25 dark:border-[#F3EAD8]/25 bg-[#FFFFFF] dark:bg-[#14584A] text-[#12352C] dark:text-[#F3EAD8] text-base"
                />
                {errors.includes('companyName') && (
                  <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                    {t.auth.errors.companyName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="commercial-reg" className="block text-sm font-semibold mb-1.5 text-start">
                  {t.auth.commercialRegLabel}
                </label>
                <input
                  id="commercial-reg"
                  type="text"
                  value={commercialReg}
                  onChange={(e) => onCommercialRegChange(e.target.value)}
                  placeholder={t.auth.commercialRegPlaceholder}
                  aria-invalid={errors.includes('commercialReg')}
                  className="num-ltr w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/25 dark:border-[#F3EAD8]/25 bg-[#FFFFFF] dark:bg-[#14584A] text-[#12352C] dark:text-[#F3EAD8] text-base"
                />
                {errors.includes('commercialReg') && (
                  <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                    {t.auth.errors.commercialReg}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="fleet-size" className="block text-sm font-semibold mb-1.5 text-start">
                  {t.auth.fleetSizeLabel}
                </label>
                <input
                  id="fleet-size"
                  type="text"
                  value={fleetSize}
                  onChange={(e) => onFleetSizeChange(e.target.value)}
                  placeholder={t.auth.fleetSizePlaceholder}
                  className="w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/25 dark:border-[#F3EAD8]/25 bg-[#FFFFFF] dark:bg-[#14584A] text-[#12352C] dark:text-[#F3EAD8] text-base"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
