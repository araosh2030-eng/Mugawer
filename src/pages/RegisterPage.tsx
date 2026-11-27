import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Mail, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { validateRegisterForm } from '../utils/calculations';
import { RoleChooser, type AccountRole } from '../components/RoleChooser';
import { Link } from '../components/Link';
import { SectionTransition } from '../components/SectionTransition';
import { MotionCard } from '../components/MotionPrimitives';
import { CitizenRegisterWizard } from '../citizen/components/CitizenRegisterWizard';
import { BusinessRegisterWizard } from '../business/components/BusinessRegisterWizard';

export function RegisterPage() {
  const { t, searchParams } = useApp();

  const initialRoleParam = searchParams.get('role');
  const initialMethodParam = searchParams.get('method');
  const resolvedInitialRole: AccountRole =
    initialRoleParam === 'business' || initialRoleParam === 'collector'
      ? initialRoleParam
      : 'citizen';

  const [method, setMethod] = useState<'phone' | 'email' | 'google'>(
    initialMethodParam === 'email' || initialMethodParam === 'google' ? initialMethodParam : 'phone'
  );
  const [role, setRole] = useState<AccountRole>(resolvedInitialRole);
  const [isCompany, setIsCompany] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [district, setDistrict] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [commercialReg, setCommercialReg] = useState('');
  const [fleetSize, setFleetSize] = useState('');

  const [errors, setErrors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (
      initialRoleParam === 'citizen' ||
      initialRoleParam === 'business' ||
      initialRoleParam === 'collector'
    ) {
      setRole(initialRoleParam);
    }
  }, [initialRoleParam]);

  useEffect(() => {
    if (
      initialMethodParam === 'phone' ||
      initialMethodParam === 'email' ||
      initialMethodParam === 'google'
    ) {
      setMethod(initialMethodParam);
    }
  }, [initialMethodParam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateRegisterForm({
      method,
      fullName,
      phone,
      email,
      password,
      role,
      isCompany,
      companyName,
      commercialReg,
      district,
    });
    setErrors(nextErrors);
    if (nextErrors.length > 0) return;
    setSubmitted(true);
  };

  return (
    <div>
      <section className="min-h-[82vh] bg-primary dark:bg-emerald-deep text-secondary pt-28 sm:pt-32 pb-12">
        <div className="max-w-[820px] mx-auto px-4 sm:px-6">
          <MotionCard
            as="div"
            interactive={false}
            float={false}
            className="rounded-lg p-6 sm:p-8 bg-white dark:bg-dark-card text-ink dark:text-secondary border border-ink/10 dark:border-secondary/15 text-start"
          >
            {role === 'collector' && (
              <div className="rounded-[8px] p-3.5 bg-[#F3EAD8] dark:bg-[#0A4237] text-sm font-medium flex items-start gap-2.5 mb-6">
                <Info className="w-4 h-4 text-[#0F5B4A] dark:text-[#FFD60A] shrink-0 mt-1" aria-hidden="true" />
                <span>{t.auth.demoUiBanner}</span>
              </div>
            )}

            {submitted && role === 'collector' ? (
              <div className="py-6 space-y-4">
                <CheckCircle2 className="w-8 h-8 text-[#0F5B4A] dark:text-[#FFD60A]" aria-hidden="true" />
                <h1 className="type-h1">{t.auth.registerSuccessTitle}</h1>
                <p className="text-base text-[#12352C]/85 dark:text-[#F3EAD8]/90">
                  {t.auth.registerSuccessDesc}
                </p>
                <div className="rounded-[20px] p-4 bg-[#F3EAD8] dark:bg-[#0A4237] text-base space-y-1">
                  <div>
                    <span className="font-semibold">{t.auth.stepRoleLabel}: </span>
                    <span>
                      {role === 'business'
                        ? t.auth.roleBusinessTitle
                        : t.auth.roleCollectorTitle}
                      {role === 'collector' && isCompany ? ` (${companyName})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">{t.auth.districtLabel}: </span>
                    <span>{district}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="py-2.5 px-5 rounded-[14px] bg-[#F3EAD8] dark:bg-[#0A4237] text-sm font-semibold cursor-pointer"
                  >
                    {t.auth.resetDemo}
                  </button>
                  <Link
                    to="/citizens"
                    className="py-2.5 px-5 rounded-[14px] bg-[#FFD60A] hover:bg-[#F0C400] text-[#12352C] text-sm font-bold"
                  >
                    {t.sections.citizens.cta}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <h1 className="type-h1 mb-2">{t.auth.registerHeading}</h1>
                <p className="text-base text-[#12352C]/85 dark:text-[#F3EAD8]/85 mb-6">
                  {t.auth.registerSubheading}
                </p>

                <div className="space-y-6">
                  {/* Step 1: Signup method */}
                  <div>
                    <p className="text-sm font-bold mb-2.5">{t.auth.stepMethodLabel}</p>
                    <div className="grid grid-cols-3 gap-2 p-1 rounded-[8px] bg-[#F3EAD8] dark:bg-[#0A4237]">
                      <button
                        type="button"
                        onClick={() => {
                          setMethod('phone');
                          setErrors([]);
                        }}
                        aria-pressed={method === 'phone'}
                        className={`h-10 rounded-[8px] inline-flex items-center justify-center gap-1.5 text-sm font-semibold cursor-pointer transition-colors ${
                          method === 'phone'
                            ? 'bg-[#0F5B4A] text-[#F3EAD8]'
                            : 'text-[#12352C] dark:text-[#F3EAD8]/90'
                        }`}
                      >
                        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t.auth.tabPhone}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMethod('email');
                          setErrors([]);
                        }}
                        aria-pressed={method === 'email'}
                        className={`h-10 rounded-[8px] inline-flex items-center justify-center gap-1.5 text-sm font-semibold cursor-pointer transition-colors ${
                          method === 'email'
                            ? 'bg-[#0F5B4A] text-[#F3EAD8]'
                            : 'text-[#12352C] dark:text-[#F3EAD8]/90'
                        }`}
                      >
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t.auth.tabEmail}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMethod('google');
                          setErrors([]);
                        }}
                        aria-pressed={method === 'google'}
                        className={`h-10 rounded-[8px] inline-flex items-center justify-center text-sm font-semibold cursor-pointer transition-colors ${
                          method === 'google'
                            ? 'bg-[#0F5B4A] text-[#F3EAD8]'
                            : 'text-[#12352C] dark:text-[#F3EAD8]/90'
                        }`}
                      >
                        Google
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Role Chooser */}
                  <div>
                    <p className="text-sm font-bold mb-2.5">{t.auth.stepRoleLabel}</p>
                    <RoleChooser
                      role={role}
                      onRoleChange={setRole}
                      isCompany={isCompany}
                      onIsCompanyChange={setIsCompany}
                      companyName={companyName}
                      onCompanyNameChange={setCompanyName}
                      commercialReg={commercialReg}
                      onCommercialRegChange={setCommercialReg}
                      fleetSize={fleetSize}
                      onFleetSizeChange={setFleetSize}
                      errors={errors}
                    />
                  </div>

                  {role === 'citizen' ? (
                    <CitizenRegisterWizard initialMethod={method} />
                  ) : role === 'business' ? (
                    <BusinessRegisterWizard initialMethod={method} />
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                      {/* Account fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {method !== 'google' && (
                          <div>
                            <label htmlFor="reg-name" className="block text-sm font-semibold mb-1.5">
                              {t.auth.fullNameLabel}
                            </label>
                            <input
                              id="reg-name"
                              type="text"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder={t.auth.fullNamePlaceholder}
                          aria-invalid={errors.includes('fullName')}
                          className="w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/20 dark:border-[#F3EAD8]/25 bg-[#F3EAD8]/50 dark:bg-[#0A4237] text-base"
                        />
                        {errors.includes('fullName') && (
                          <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                            {t.auth.errors.fullName}
                          </p>
                        )}
                      </div>
                    )}

                    {method === 'phone' && (
                      <div>
                        <label htmlFor="reg-phone" className="block text-sm font-semibold mb-1.5">
                          {t.auth.phoneLabel}
                        </label>
                        <input
                          id="reg-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t.auth.phonePlaceholder}
                          aria-invalid={errors.includes('phone')}
                          className="num-ltr w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/20 dark:border-[#F3EAD8]/25 bg-[#F3EAD8]/50 dark:bg-[#0A4237] text-base"
                        />
                        {errors.includes('phone') && (
                          <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                            {t.auth.errors.phone}
                          </p>
                        )}
                      </div>
                    )}

                    {method === 'email' && (
                      <div>
                        <label htmlFor="reg-email" className="block text-sm font-semibold mb-1.5">
                          {t.auth.emailLabel}
                        </label>
                        <input
                          id="reg-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={t.auth.emailPlaceholder}
                          aria-invalid={errors.includes('email')}
                          className="num-ltr w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/20 dark:border-[#F3EAD8]/25 bg-[#F3EAD8]/50 dark:bg-[#0A4237] text-base"
                        />
                        {errors.includes('email') && (
                          <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                            {t.auth.errors.email}
                          </p>
                        )}
                      </div>
                    )}

                    {method !== 'google' && (
                      <div>
                        <label htmlFor="reg-password" className="block text-sm font-semibold mb-1.5">
                          {t.auth.passwordLabel}
                        </label>
                        <input
                          id="reg-password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t.auth.passwordPlaceholder}
                          aria-invalid={errors.includes('password')}
                          className="w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/20 dark:border-[#F3EAD8]/25 bg-[#F3EAD8]/50 dark:bg-[#0A4237] text-base"
                        />
                        {errors.includes('password') && (
                          <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                            {t.auth.errors.password}
                          </p>
                        )}
                      </div>
                    )}

                    <div className={method === 'google' ? 'sm:col-span-2' : ''}>
                      <label htmlFor="reg-district" className="block text-sm font-semibold mb-1.5">
                        {t.auth.districtLabel}
                      </label>
                      <input
                        id="reg-district"
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder={t.auth.districtPlaceholder}
                        aria-invalid={errors.includes('district')}
                        className="w-full h-11 px-3.5 rounded-[8px] border border-[#12352C]/20 dark:border-[#F3EAD8]/25 bg-[#F3EAD8]/50 dark:bg-[#0A4237] text-base"
                      />
                      {errors.includes('district') && (
                        <p role="alert" className="text-sm font-semibold text-[#0F5B4A] dark:text-[#FFD60A] mt-1">
                          {t.auth.errors.district}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn-interactive w-full h-12 rounded-md bg-accent hover:bg-accent-hover text-ink text-base font-bold cursor-pointer"
                  >
                    {method === 'google' ? t.auth.googleCta : t.auth.registerSubmit}
                  </button>
                </form>
                  )}
                </div>

                <p className="mt-6 text-base text-start text-ink/85 dark:text-secondary/90">
                  {t.auth.hasAccountPrompt}{' '}
                  <Link to="/login" className="font-bold text-primary dark:text-accent underline">
                    {t.auth.goToLogin}
                  </Link>
                </p>
              </>
            )}
          </MotionCard>
        </div>
      </section>

      <SectionTransition from="emerald" to="footer" variant={1} />
    </div>
  );
}
