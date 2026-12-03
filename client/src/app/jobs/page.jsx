'use client';

import React from 'react';
import PublicLayout from '../../components/sqa/PublicLayout';
import CurrentOpeningsSection from '../../components/sqa/CurrentOpeningsSection';

export default function PublicJobsPage() {
  return (
    <PublicLayout>
      {({ onOpenApply }) => (
        <div className="py-4">
          <CurrentOpeningsSection
            showFilters={true}
            showLoadMore={true}
            showViewMore={false}
            onOpenApply={onOpenApply}
          />
        </div>
      )}
    </PublicLayout>
  );
}
