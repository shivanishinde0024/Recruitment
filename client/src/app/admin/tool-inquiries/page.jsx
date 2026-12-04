'use client';

import InquiriesView from '../../../components/inquiries/InquiriesView';

export default function AdminToolInquiriesPage() {
  return (
    <InquiriesView
      role="admin"
      initialCategory="Tool Inquiry"
      lockCategory={true}
      title="Tool Inquiries"
      subtitle="Incoming user inquiries for interactive tools, calculators, and custom resources"
    />
  );
}
