import React from 'react';
import { Shield, EyeOff, Cookie, FileText, Globe, Building, Wifi } from 'lucide-react';

export function PrivateTabPage() {
  return (
    <div className="min-h-full overflow-y-auto" style={{ background: '#1a1a1e' }}>
      <div className="max-w-[700px] mx-auto px-6 py-16">

        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-[120px] h-[120px] rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="relative">
              {/* Hat */}
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <ellipse cx="32" cy="40" rx="28" ry="6" fill="rgba(255,255,255,0.15)" />
                <path d="M12 40 L32 16 L52 40" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                <rect x="8" y="38" width="48" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
              </svg>
              {/* Glasses */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-0.5">
                <div className="w-6 h-6 rounded-full border-2" style={{ borderColor: 'rgba(255,255,255,0.35)' }} />
                <div className="w-2 h-0.5" style={{ background: 'rgba(255,255,255,0.25)' }} />
                <div className="w-6 h-6 rounded-full border-2" style={{ borderColor: 'rgba(255,255,255,0.35)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-[24px] font-bold text-center mb-6" style={{ color: '#e8e8ec' }}>
          Private browsing is unavailable
        </h1>

        {/* Description */}
        <p className="text-[14px] leading-relaxed text-center max-w-[600px] mx-auto mb-10" style={{ color: '#9ca0ae' }}>
          This internal-alpha build has not completed storage-isolation and deletion testing.
          Do not use this window for sensitive work. Close it and continue in your managed profile.
        </p>

        {/* Two columns */}
        <div className="grid grid-cols-2 gap-8 mb-10 max-w-[560px] mx-auto">
          {/* Won't save */}
          <div>
            <h3 className="text-[14px] font-semibold mb-3" style={{ color: '#e8e8ec' }}>
              Until validation is complete:
            </h3>
            <ul className="space-y-2.5">
              {[
                { icon: EyeOff, text: 'Do not assume browsing history is discarded' },
                { icon: Cookie, text: 'Do not assume cookies or cache are isolated' },
                { icon: FileText, text: 'Do not enter confidential information' },
              ].map(item => (
                <li key={item.text} className="flex items-start gap-2.5">
                  <item.icon size={14} className="shrink-0 mt-0.5" style={{ color: '#6b7080' }} />
                  <span className="text-[13px]" style={{ color: '#9ca0ae' }}>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Still visible */}
          <div>
            <h3 className="text-[14px] font-semibold mb-3" style={{ color: '#e8e8ec' }}>
              Your activity might still be visible to:
            </h3>
            <ul className="space-y-2.5">
              {[
                { icon: Globe, text: 'Websites you visit' },
                { icon: Building, text: 'Your employer or institution' },
                { icon: Wifi, text: 'Your internet service provider' },
              ].map(item => (
                <li key={item.text} className="flex items-start gap-2.5">
                  <item.icon size={14} className="shrink-0 mt-0.5" style={{ color: '#6b7080' }} />
                  <span className="text-[13px]" style={{ color: '#9ca0ae' }}>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Cookie blocking notice */}
        <div className="rounded-xl p-5 max-w-[560px] mx-auto" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Shield size={18} style={{ color: '#D4A017' }} />
            <h3 className="text-[14px] font-semibold" style={{ color: '#e8e8ec' }}>
              Privacy protections are not verified
            </h3>
          </div>
          <p className="text-[13px] leading-relaxed pl-[30px]" style={{ color: '#7a7f8e' }}>
            Content-blocking rules may reduce some third-party requests, but they do not provide anonymity,
            guaranteed tracker blocking, or a verified private session.
          </p>
        </div>

        {/* Ghana branding */}
        <p className="text-center mt-10 text-[11px]" style={{ color: '#4a4e5a' }}>
          OS Browser Gov — Internal alpha. Private browsing disabled pending verification.
        </p>
      </div>
    </div>
  );
}
