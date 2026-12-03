'use client';

import React, { useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import ConsultationModal from './ConsultationModal';
import ApplyModal from './ApplyModal';
import WizardModal from './WizardModal';
import useWebsiteConfig from '../../hooks/useWebsiteConfig';

export default function PublicLayout({
  children,
  onSwitchToBackend,
  onLeadAdded,
  onApplicationAdded
}) {
  const { config, loading: configLoading } = useWebsiteConfig();

  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [selectedPillar, setSelectedPillar] = useState('Pillar 1: Career Roadmap');
  const [selectedTrack, setSelectedTrack] = useState('General Diagnostic');

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Placement Candidate Drive');

  const [wizardModalOpen, setWizardModalOpen] = useState(false);

  const handleOpenConsultation = (pillar, track) => {
    setSelectedPillar(pillar || 'Pillar 1: Career Roadmap');
    setSelectedTrack(track || 'General Diagnostic');
    setConsultModalOpen(true);
  };

  const handleOpenApply = (role) => {
    setSelectedRole(role || 'Placement Candidate Drive');
    setApplyModalOpen(true);
  };

  const handleWizardFinish = (pillar, track) => {
    handleOpenConsultation(pillar, track);
  };

  const renderedChildren =
    typeof children === 'function'
      ? children({
          config,
          configLoading,
          onOpenConsultation: handleOpenConsultation,
          onOpenApply: handleOpenApply,
          onOpenWizard: () => setWizardModalOpen(true)
        })
      : children;

  return (
    <div className="sqa-landing-root min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col antialiased selection:bg-teal-600 selection:text-white w-full overflow-x-hidden">
      <Header
        onOpenConsultation={handleOpenConsultation}
        onOpenWizard={() => setWizardModalOpen(true)}
      />

      <main className="flex-grow">{renderedChildren}</main>

      <Footer
        contact={config?.contact}
        onOpenConsultation={handleOpenConsultation}
        onSwitchToBackend={onSwitchToBackend}
      />

      <ConsultationModal
        isOpen={consultModalOpen}
        onClose={() => setConsultModalOpen(false)}
        initialPillar={selectedPillar}
        initialTrack={selectedTrack}
        onLeadAdded={onLeadAdded}
      />

      <ApplyModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        targetRole={selectedRole}
        onApplicationAdded={onApplicationAdded}
      />

      <WizardModal
        isOpen={wizardModalOpen}
        onClose={() => setWizardModalOpen(false)}
        onFinish={handleWizardFinish}
      />
    </div>
  );
}
