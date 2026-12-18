'use client';

import React from 'react';
import Image from 'next/image';
import { SITE_CONFIGS } from '@/data/sites';

// ── Data ──────────────────────────────────────────────────────────────────────
// Suncity's map also covers Samosaran, which has no separate logo/RERA entry.
const EXTRA_SUBPROJECTS: Record<string, string[]> = {
  suncity: ['Suncity Extension', 'Suncity Anantam', 'Suncity Samosaran'],
};

const PROJECTS = Object.values(SITE_CONFIGS).map(site => ({
  slug: site.slug,
  name: site.name,
  location: site.location ?? 'Chhattisgarh',
  logos: site.cardLogos ?? (site.logoPath ? [site.logoPath] : []),
  rera: site.logos
    ? site.logos.map(l => ({ label: l.label, number: l.reraNumber }))
    : site.reraNumber ? [{ label: null as string | null, number: site.reraNumber }] : [],
  subProjects: EXTRA_SUBPROJECTS[site.slug] ?? null,
}));

// ── Navigation (unchanged behaviour) ──────────────────────────────────────────
function mapUrl(slug: string): string {
  if (typeof window === 'undefined') return '#';
  const h = window.location.hostname;
  const isLocal = h.includes('localhost') || h.includes('127.0.0.1');
  const isVercel = h.endsWith('.vercel.app') || h.endsWith('.now.sh');
  if (isLocal || isVercel) return `/api/switch-site?slug=${slug}`;
  const base = h.split('.').slice(-2).join('.');
  return `https://${slug}.${base}`;
}

function openMap(e: React.MouseEvent<HTMLAnchorElement>, slug: string) {
  e.preventDefault();
  window.location.href = mapUrl(slug);
}

// ── Card ──────────────────────────────────────────────────────────────────────
function ProjectCard({ p }: { p: typeof PROJECTS[number] }) {
  return (
    <a href={`#${p.slug}`} onClick={e => openMap(e, p.slug)} className="pc" aria-label={`Open ${p.name} site map`}>
      <div className={`pc-logo ${p.logos.length > 1 ? 'pc-logo--multi' : ''}`}>
        {p.logos.map(src => (
          <div key={src} className="pc-logo-item">
            <Image src={src} alt="" fill sizes="240px" style={{ objectFit: 'contain' }} />
          </div>
        ))}
      </div>

      <div className="pc-body">
        <h2 className="pc-name">{p.name}</h2>
        <p className="pc-loc">{p.location}</p>
        {p.subProjects && <p className="pc-sub">{p.subProjects.join(' · ')}</p>}

        <dl className="pc-rera">
          {p.rera.length > 1 && <div className="pc-rera-title">RERA</div>}
          {p.rera.map(r => (
            <div key={r.number} className="pc-rera-row">
              <dt>{p.rera.length > 1 && r.label ? r.label.replace('Suncity ', '') : 'RERA'}</dt>
              <dd>{r.number}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="pc-foot">
        <span>View site map</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </div>
    </a>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function MapsLandingPage() {
  return (
    <div className="am">
      <header className="am-top">
        <div className="am-wrap am-top-inner">
          <Image src="/mahavir-logo.png" alt="Mahavir Group" width={170} height={50} priority
            style={{ height: 44, width: 'auto' }} />
          <span className="am-top-note">Interactive site maps</span>
        </div>
      </header>

      <main className="am-wrap">
        <section className="am-intro">
          <h1>Our projects</h1>
          <p>Choose a project to see its site plan with live plot availability.</p>
        </section>

        <section className="am-grid">
          {PROJECTS.map(p => <ProjectCard key={p.slug} p={p} />)}
        </section>
      </main>

      <footer className="am-foot">
        <div className="am-wrap am-foot-inner">
          <span>© {new Date().getFullYear()} Mahavir Group · Rajnandgaon &amp; Durg, Chhattisgarh</span>
          <span>All projects are RERA registered</span>
        </div>
      </footer>

      <style>{`
        .am { min-height: 100dvh; display: flex; flex-direction: column; background: #F7F6F3; color: #1C2430;
              font-family: 'Inter', system-ui, sans-serif; }
        .am-wrap { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 24px; box-sizing: border-box; }

        .am-top { background: #FFFFFF; border-bottom: 1px solid #E6E3DC; }
        .am-top-inner { height: 76px; display: flex; align-items: center; justify-content: space-between; }
        .am-top-note { font-size: 13px; color: #6B7280; }

        .am-intro { padding: 44px 0 28px; }
        .am-intro h1 { margin: 0 0 6px; font-size: 28px; font-weight: 600; letter-spacing: -0.4px; color: #14212B; }
        .am-intro p { margin: 0; font-size: 15px; color: #5B6470; }

        .am-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; padding-bottom: 64px; }

        .pc { display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid #E2DED6; border-radius: 10px;
              overflow: hidden; text-decoration: none; color: inherit; transition: border-color .15s, box-shadow .15s; }
        .pc:hover { border-color: #B9B3A6; box-shadow: 0 6px 18px rgba(20, 33, 43, 0.08); }
        .pc:focus-visible { outline: 2px solid #17394F; outline-offset: 2px; }

        .pc-logo { height: 150px; background: #FBFAF7; border-bottom: 1px solid #EEEBE4; display: flex;
                   align-items: center; justify-content: center; gap: 14px; padding: 22px 26px; box-sizing: border-box; }
        .pc-logo-item { position: relative; width: 100%; height: 100%; }
        .pc-logo--multi .pc-logo-item { width: 50%; }

        .pc-body { padding: 18px 20px 6px; flex: 1; }
        .pc-name { margin: 0; font-size: 17px; font-weight: 600; color: #14212B; }
        .pc-loc { margin: 3px 0 0; font-size: 13px; color: #6B7280; }
        .pc-sub { margin: 8px 0 0; font-size: 12.5px; color: #4B5563; line-height: 1.5; }

        .pc-rera { margin: 14px 0 0; padding: 12px 0 0; border-top: 1px solid #EEEBE4; display: grid; gap: 6px; }
        .pc-rera-title { font-size: 11px; color: #8A8F98; text-transform: uppercase; letter-spacing: 0.4px; }
        .pc-rera-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: baseline; }
        .pc-rera dt { font-size: 11px; color: #8A8F98; text-transform: uppercase; letter-spacing: 0.4px; white-space: nowrap; }
        .pc-rera dd { margin: 0; white-space: nowrap; font-size: 12px; color: #374151; font-variant-numeric: tabular-nums; }

        .pc-foot { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px 16px;
                   font-size: 14px; font-weight: 500; color: #17394F; }
        .pc-foot svg { transition: transform .15s; }
        .pc:hover .pc-foot svg { transform: translateX(3px); }

        .am-foot { margin-top: auto; border-top: 1px solid #E6E3DC; background: #FFFFFF; }
        .am-foot-inner { min-height: 56px; display: flex; align-items: center; justify-content: space-between;
                         flex-wrap: wrap; gap: 6px; font-size: 12.5px; color: #6B7280; padding-top: 12px; padding-bottom: 12px; }

        @media (max-width: 560px) {
          .am-top-inner { height: 64px; }
          .am-top-note { display: none; }
          .am-intro { padding: 28px 0 20px; }
          .am-intro h1 { font-size: 24px; }
          .pc-logo { height: 116px; padding: 16px 28px; }
        }
      `}</style>
    </div>
  );
}
