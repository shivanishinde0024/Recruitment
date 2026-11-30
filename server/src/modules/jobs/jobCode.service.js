const prisma = require('../../config/db');

let sequenceMutex = Promise.resolve();

/**
 * Generates sequential, concurrency-safe job codes in format:
 * JOB-<YYYY>-XXXX (e.g. JOB-2026-0001).
 * Uses process-level lock serialization + atomic database transactions (Ruling 3.2).
 */
function generateJobCode(year = new Date().getFullYear(), maxRetries = 5) {
  return new Promise((resolve, reject) => {
    sequenceMutex = sequenceMutex.then(async () => {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          const code = await prisma.$transaction(async (tx) => {
            let seq = await tx.job_sequences.findFirst({
              where: { year }
            });

            // Find highest existing job code for the year to avoid collision with pre-existing or seeded records
            let highestInJobs = 0;
            if (tx.jobs) {
              const existingJobs = await tx.jobs.findMany({
                where: {
                  job_code: {
                    startsWith: `JOB-${year}-`
                  }
                },
                select: { job_code: true }
              });

              for (const j of existingJobs) {
                if (j.job_code) {
                  const parts = j.job_code.split('-');
                  const num = parseInt(parts[parts.length - 1], 10);
                  if (!isNaN(num) && num > highestInJobs) {
                    highestInJobs = num;
                  }
                }
              }
            }

            let nextVal = Math.max(seq ? seq.current_val : 0, highestInJobs) + 1;

            if (!seq) {
              await tx.job_sequences.create({
                data: { year, current_val: nextVal }
              });
            } else {
              await tx.job_sequences.update({
                where: { year },
                data: { current_val: nextVal }
              });
            }

            const formattedNumber = String(nextVal).padStart(4, '0');
            return `JOB-${year}-${formattedNumber}`;
          });

          return resolve(code);
        } catch (err) {
          if (attempt === maxRetries) {
            return reject(new Error(`Failed to generate sequential job code after ${maxRetries} attempts: ${err.message}`));
          }
          await new Promise((res) => setTimeout(res, 10 * attempt));
        }
      }
    });
  });
}

module.exports = {
  generateJobCode
};
