'use client';

import React from 'react';
import PublicLayout from '../../components/sqa/PublicLayout';
import PillarsSection from '../../components/sqa/PillarsSection';

export default function PublicCoursesPage() {
  return (
    <PublicLayout>
      {({ config, onOpenConsultation, onOpenApply }) => (
        <div className="py-4">
          <PillarsSection
            onOpenConsultation={onOpenConsultation}
            onOpenApply={onOpenApply}
            includeCurrentOpenings={false}
            includeStartup={false}
            coursesConfig={config?.courses}
          />
        </div>
      )}
    </PublicLayout>
  );
}
