import React, { useState } from 'react';
import { HardDrive, ShieldCheck, Layers, Server } from 'lucide-react';
import { PublicPage } from '../../types/cloud';
import { Button } from '../ui/Button';

interface AboutPageProps {
  onNavigate: (page: PublicPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100">
      <section className="saas-hero-mesh border-b border-slate-200/80 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-indigo-700 tracking-tight">About Aleesha Cloud</p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Engineered for dependable multi-user cloud storage without clutter.
            </h1>
            <p className="mt-5 text-base text-slate-600 leading-relaxed">
              Aleesha Cloud was designed to give individuals, project teams, and growing companies
              the clarity of a modern drive workspace paired with strict database-level tenant
              isolation. Every file upload, folder move, and plan upgrade follows predictable rules.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => onNavigate('services')}>Explore Platform Services</Button>
              <Button variant="secondary" onClick={() => onNavigate('contact')}>
                Speak with Our Team
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[360px] rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-2xl shadow-slate-900/15">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/aleesha_vault_infra_1795268075909.jpg"
                  alt="Aleesha Cloud pristine white and cobalt infrastructure vault corridor"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-50 text-center">
                  <span className="p-3 rounded-full bg-indigo-100 text-indigo-600 mb-3">
                    <Server className="w-8 h-8" />
                  </span>
                  <p className="text-sm font-semibold text-slate-900">Dedicated Storage Infrastructure</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900">Architectural Commitments</h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="saas-surface-interactive bg-white border-t-4 border-indigo-500 rounded-2xl p-6">
              <div className="w-fit p-3 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Database-Verified Privacy
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Access checks never rely solely on UI visibility. Every read and write operation is
                scoped to the authenticated user identity through PostgreSQL Row Level Security.
              </p>
            </div>
            <div className="saas-surface-interactive bg-white border-t-4 border-blue-500 rounded-2xl p-6">
              <div className="w-fit p-3 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Transparent Quota Accounting
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                From the 500 MB Beginner tier up to 20 GB Gold capacity, users see exact byte-level
                usage across categories before initiating any upload.
              </p>
            </div>
            <div className="saas-surface-interactive bg-white border-t-4 border-violet-500 rounded-2xl p-6">
              <div className="w-fit p-3 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center">
                <HardDrive className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Clean Administrative Oversight
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Authorized administrators review plan upgrade requests, monitor storage consumption,
                and keep platform accounts healthy through a single governance console.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
