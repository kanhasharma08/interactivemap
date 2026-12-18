'use client';

import React from 'react';

function getSiteUrl(slug: string, path: '/' | '/admin'): string {
  if (typeof window === 'undefined') return path;
  const hostname = window.location.hostname;
  const isLocalhost = hostname.includes('localhost') || hostname.includes('127.0.0.1');
  const isVercel = hostname.endsWith('.vercel.app') || hostname.endsWith('.now.sh');

  if (isLocalhost || isVercel) {
    return `/api/switch-site?slug=${encodeURIComponent(slug)}&redirect=${encodeURIComponent(path)}`;
  }

  const parts = hostname.split('.');
  const baseDomain = parts.length >= 3 ? parts.slice(1).join('.') : hostname;
  return `${window.location.protocol}//${slug}.${baseDomain}${path}`;
}

export default function SiteActions({
  siteId,
  slug,
  isActive,
  toggleAction,
}: {
  siteId: string;
  slug: string;
  isActive: boolean;
  toggleAction: (formData: FormData) => Promise<void>;
}) {
  const navigate = (path: '/' | '/admin') => {
    window.location.href = getSiteUrl(slug, path);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
      <button
        type="button"
        onClick={() => navigate('/admin')}
        style={{
          background: 'rgba(59,130,246,0.12)',
          color: '#60a5fa',
          border: '1px solid rgba(59,130,246,0.3)',
          padding: '5px 10px',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Open Admin
      </button>
      <button
        type="button"
        onClick={() => navigate('/')}
        style={{
          background: 'rgba(148,163,184,0.1)',
          color: '#cbd5e1',
          border: '1px solid rgba(148,163,184,0.25)',
          padding: '5px 10px',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        View Map
      </button>
      <form action={toggleAction} style={{ display: 'inline' }}>
        <input type="hidden" name="site_id" value={siteId} />
        <input type="hidden" name="next_active" value={String(!isActive)} />
        <button
          type="submit"
          style={{
            background: isActive ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.1)',
            color: isActive ? '#f87171' : '#34d399',
            border: `1px solid ${isActive ? 'rgba(239,68,68,0.28)' : 'rgba(16,185,129,0.3)'}`,
            padding: '5px 10px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {isActive ? 'Deactivate' : 'Activate'}
        </button>
      </form>
    </div>
  );
}
