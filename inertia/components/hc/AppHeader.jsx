import React from 'react';

const AppHeader = ({
  title = 'Healthcare Data Exchange',
  subtitle = 'Request and track patient data from healthcare providers',
  userName = 'Dr. Sarah Chen',
  userSubtitle = 'Physician • ID: PHY-8821',
  initials = 'SC',
}) => {
  return (
    <div className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-10 lg:py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-slate-900 mb-3 leading-[1.12]">
              {title}
            </h1>
            <p className="font-sans text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <div className="text-right font-sans">
              <div className="text-base font-bold text-slate-900">{userName}</div>
              {userSubtitle ? (
                <div className="text-sm text-slate-500 mt-1.5">{userSubtitle}</div>
              ) : null}
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm ring-2 ring-white">
              {initials}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppHeader;
