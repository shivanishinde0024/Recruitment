'use client';

import React from 'react';

export default function SqaMedallion({ size = 'w-12 h-12', className = '' }) {
  return (
    <div className={`relative rounded-full overflow-hidden flex items-center justify-center shrink-0 shadow-md border border-slate-200/60 bg-white ${size} ${className}`}>
      <img
        src="/images/sqa-logo.jpg"
        alt="Success Quest Recruitment Logo"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

