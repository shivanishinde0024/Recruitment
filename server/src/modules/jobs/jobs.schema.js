const { z } = require('zod');
const { sanitizeHtml } = require('../../utils/sanitize');

const sanitize = (val) => (typeof val === 'string' ? sanitizeHtml(val) : val);
const emptyToNull = (val) => (val === '' ? null : val);
const emptyToUndefined = (val) => (val === '' ? undefined : val);

const optionalInt = z.preprocess(emptyToNull, z.coerce.number().int().positive().nullable().optional());
const optionalNumber = z.preprocess(emptyToNull, z.coerce.number().min(0).nullable().optional());
const optionalString = z.preprocess(emptyToNull, z.string().nullable().optional());

const jobSkillItemSchema = z.object({
  skill_id: z.coerce.number().int().positive(),
  is_mandatory: z.boolean().default(false)
});

const createJobSchema = z.object({
  title: z.string().min(2, 'Job title is required').max(200),
  company_id: optionalInt,
  job_category_id: optionalInt,
  employment_type_id: optionalInt,
  qualification_id: optionalInt,
  experience_min: z.preprocess(emptyToUndefined, z.coerce.number().min(0).default(0)),
  experience_max: z.preprocess(emptyToUndefined, z.coerce.number().min(0).default(0)),
  salary_min: optionalNumber,
  salary_max: optionalNumber,
  salary_negotiable: z.boolean().default(false),
  positions_required: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1, 'At least 1 position is required')),
  last_date: optionalString,
  country_id: optionalInt,
  state_id: optionalInt,
  city_id: optionalInt,
  description: z.string().optional().transform(sanitize),
  responsibilities: z.string().optional().transform(sanitize),
  benefits: z.string().optional().transform(sanitize),
  skills: z.array(jobSkillItemSchema).optional().default([])
}).refine((data) => data.experience_max >= data.experience_min, {
  message: 'Maximum experience must be greater than or equal to minimum experience',
  path: ['experience_max']
}).refine((data) => {
  if (data.salary_min != null && data.salary_max != null) {
    return data.salary_max >= data.salary_min;
  }
  return true;
}, {
  message: 'Maximum salary must be greater than or equal to minimum salary',
  path: ['salary_max']
});

const updateJobSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  job_category_id: optionalInt,
  employment_type_id: optionalInt,
  qualification_id: optionalInt,
  experience_min: optionalNumber,
  experience_max: optionalNumber,
  salary_min: optionalNumber,
  salary_max: optionalNumber,
  salary_negotiable: z.boolean().optional(),
  positions_required: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
  last_date: optionalString,
  country_id: optionalInt,
  state_id: optionalInt,
  city_id: optionalInt,
  description: z.string().optional().transform(sanitize),
  responsibilities: z.string().optional().transform(sanitize),
  benefits: z.string().optional().transform(sanitize),
  skills: z.array(jobSkillItemSchema).optional()
}).refine((data) => {
  if (data.experience_min != null && data.experience_max != null) {
    return data.experience_max >= data.experience_min;
  }
  return true;
}, {
  message: 'Maximum experience must be greater than or equal to minimum experience',
  path: ['experience_max']
}).refine((data) => {
  if (data.salary_min != null && data.salary_max != null) {
    return data.salary_max >= data.salary_min;
  }
  return true;
}, {
  message: 'Maximum salary must be greater than or equal to minimum salary',
  path: ['salary_max']
});

const updateJobStatusSchema = z.object({
  status: z.enum(['open', 'on_hold', 'closed'], {
    errorMap: () => ({ message: "Status must be 'open', 'on_hold', or 'closed'" })
  })
});

const assignStaffSchema = z.object({
  assigned_to: z.coerce.number().int().positive('Valid staff user ID is required')
});

module.exports = {
  createJobSchema,
  updateJobSchema,
  updateJobStatusSchema,
  assignStaffSchema
};
