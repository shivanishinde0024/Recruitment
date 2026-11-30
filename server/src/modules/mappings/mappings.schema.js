const { z } = require('zod');

const createMappingSchema = z.object({
  job_id: z.coerce.number().int().positive('Job ID is required'),
  candidate_ids: z.array(z.coerce.number().int().positive()).min(1, 'At least one candidate ID is required')
});

const companyReviewSchema = z.object({
  action: z.enum(['viewed', 'shortlisted', 'confirmed', 'rejected', 'hold']).optional(),
  status: z.enum(['viewed', 'shortlisted', 'confirmed', 'rejected', 'hold']).optional(),
  remark: z.string().optional(),
  company_remarks: z.string().optional()
}).refine((data) => data.action || data.status, {
  message: "Action or status must be 'viewed', 'shortlisted', 'confirmed', 'rejected', or 'hold'"
});

const withdrawMappingSchema = z.object({
  reason: z.string().optional(),
  remark: z.string().optional()
});

const executeActionSchema = z.object({
  action: z.enum([
    'shortlist',
    'schedule_interview',
    'reschedule_interview',
    'complete_interview',
    'next_interview',
    'select',
    'initiate_offer',
    'release_offer',
    'accept_offer',
    'confirm',
    'reject',
    'reject_offer',
    'reject_selection',
    'withdraw',
    'add_remarks',
    'add_feedback'
  ]),
  reason: z.string().optional(),
  remark: z.string().optional(),
  notes: z.string().optional(),
  feedback: z.string().optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  round: z.string().optional(),
  scheduled_at: z.string().optional(),
  mode: z.string().optional(),
  interviewer: z.string().optional(),
  link: z.string().optional(),
  offered_ctc: z.coerce.string().optional(),
  joining_date: z.string().optional()
});

module.exports = {
  createMappingSchema,
  companyReviewSchema,
  withdrawMappingSchema,
  executeActionSchema
};


