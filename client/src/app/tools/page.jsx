'use client';

import React from 'react';
import PublicLayout from '../../components/sqa/PublicLayout';
import InteractiveLabs from '../../components/sqa/InteractiveLabs';

export default function PublicToolsPage() {
  return (
    <PublicLayout>
      {({ config }) => (
        <div className="py-4">
          <InteractiveLabs toolsConfig={config?.tools} hideBuiltins />
        </div>
      )}
    </PublicLayout>
  );
}
