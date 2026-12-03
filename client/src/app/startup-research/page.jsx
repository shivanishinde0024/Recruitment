'use client';

import React from 'react';
import PublicLayout from '../../components/sqa/PublicLayout';
import StartupResearchSection from '../../components/sqa/StartupResearchSection';

export default function StartupMarketResearchPage() {
  return (
    <PublicLayout>
      {({ onOpenConsultation }) => (
        <div className="py-4">
          <StartupResearchSection onOpenConsultation={onOpenConsultation} />
        </div>
      )}
    </PublicLayout>
  );
}
