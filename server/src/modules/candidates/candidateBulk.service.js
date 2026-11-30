const ExcelJS = require('exceljs');
const AdmZip = require('adm-zip');
const path = require('path');
const fs = require('fs');
const { Readable } = require('stream');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');
const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');
const { UPLOAD_DIR } = require('../../config/env');

/**
 * Extracts a normalized, clean string representation from an ExcelJS cell value.
 * Handles strings, numbers, objects (hyperlinks, richText), dates, etc.
 */
function getCellValue(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' || typeof val === 'boolean') return String(val).trim();
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'object') {
    if (val.text !== undefined) return String(val.text).trim();
    if (val.result !== undefined) return String(val.result).trim();
    if (Array.isArray(val.richText)) {
      return val.richText.map((t) => t.text || '').join('').trim();
    }
  }
  return String(val).trim();
}

/**
 * Normalizes a header string for fuzzy matching (removes symbols, underscores, whitespace, lowercases).
 */
function normalizeHeader(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Normalizes gender value to match database Gender enum: 'male', 'female', 'other', or null.
 */
function normalizeGender(val) {
  if (!val) return null;
  const str = String(val).toLowerCase().trim();
  if (str === 'male' || str === 'm') return 'male';
  if (str === 'female' || str === 'f') return 'female';
  if (str === 'other' || str === 'o') return 'other';
  return null;
}

/**
 * Normalizes phone/mobile numbers by stripping country codes (91, +91, 0) and formatting symbols.
 * Returns the core 10-digit number for Indian phone numbers when applicable.
 */
function normalizeMobile(mobile) {
  if (!mobile) return '';
  const digits = String(mobile).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Safely parses date of birth.
 */
function parseDateValue(val) {
  if (!val) return null;
  if (val instanceof Date && !isNaN(val.getTime())) return val;
  const formats = ['DD-MM-YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY/MM/DD'];
  const d = dayjs(val, formats, true);
  if (d.isValid()) return d.toDate();
  const d2 = dayjs(val);
  return d2.isValid() ? d2.toDate() : null;
}

/**
 * Finds the actual data worksheet in a workbook.
 * If the first worksheet is a readme, instructions, or notes sheet, looks for a sheet containing candidate headers.
 */
function findCandidateWorksheet(workbook) {
  if (!workbook.worksheets || workbook.worksheets.length === 0) return null;

  // Header keywords that identify a valid candidate data sheet
  const candidateKeywords = ['email', 'mobile', 'fullname', 'name', 'phone', 'firstname'];

  // Priority 1: A sheet whose name is not readme/instruction/notes/testplan, containing candidate headers
  for (const sheet of workbook.worksheets) {
    const sName = sheet.name ? sheet.name.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    if (sName.includes('readme') || sName.includes('instruction') || sName.includes('note') || sName.includes('testplan')) {
      continue;
    }

    for (let rowIdx = 1; rowIdx <= Math.min(5, sheet.rowCount || 5); rowIdx++) {
      const row = sheet.getRow(rowIdx);
      if (!row || !row.values) continue;
      const rowText = (Array.isArray(row.values) ? row.values : Object.values(row.values))
        .map(normalizeHeader)
        .join(' ');
      const matchCount = candidateKeywords.filter((k) => rowText.includes(k)).length;
      if (matchCount >= 2) {
        return sheet;
      }
    }
  }

  // Priority 2: Any sheet that has candidate headers
  for (const sheet of workbook.worksheets) {
    for (let rowIdx = 1; rowIdx <= Math.min(5, sheet.rowCount || 5); rowIdx++) {
      const row = sheet.getRow(rowIdx);
      if (!row || !row.values) continue;
      const rowText = (Array.isArray(row.values) ? row.values : Object.values(row.values))
        .map(normalizeHeader)
        .join(' ');
      const matchCount = candidateKeywords.filter((k) => rowText.includes(k)).length;
      if (matchCount >= 2) {
        return sheet;
      }
    }
  }

  // Fallback to first sheet if no specific sheet matched
  return workbook.worksheets[0];
}

/**
 * Detects header column mapping from a header row.
 */
function detectColumnMapping(headerRow) {
  const mapping = {};
  headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    const header = normalizeHeader(getCellValue(cell.value));
    if (!header) return;

    if (!mapping.name && (header === 'fullname' || header === 'name' || header === 'candidatename')) {
      mapping.name = colNumber;
    } else if (!mapping.first_name && (header === 'firstname' || header === 'fname')) {
      mapping.first_name = colNumber;
    } else if (!mapping.last_name && (header === 'lastname' || header === 'lname')) {
      mapping.last_name = colNumber;
    } else if (!mapping.email && (header === 'email' || header === 'emailaddress' || header === 'candidateemail')) {
      mapping.email = colNumber;
    } else if (!mapping.mobile && (header === 'mobile' || header === 'mobilenumber' || header === 'phone' || header === 'phonenumber' || header === 'contact' || header === 'contactnumber')) {
      mapping.mobile = colNumber;
    } else if (!mapping.alt_mobile && (header === 'altmobile' || header === 'alternatemobile' || header === 'alternatephone')) {
      mapping.alt_mobile = colNumber;
    } else if (!mapping.gender && (header === 'gender' || header === 'sex')) {
      mapping.gender = colNumber;
    } else if (!mapping.dob && (header === 'dob' || header === 'dateofbirth' || header === 'birthdate')) {
      mapping.dob = colNumber;
    } else if (!mapping.current_location && (header === 'currentcity' || header === 'city' || header === 'currentlocation' || header === 'location')) {
      mapping.current_location = colNumber;
    } else if (!mapping.experience_years && (header.includes('experience') || header === 'totalexperience' || header === 'exp' || header === 'expyears')) {
      mapping.experience_years = colNumber;
    } else if (!mapping.current_company && (header.includes('company') || header === 'currentemployer' || header === 'employer')) {
      mapping.current_company = colNumber;
    } else if (!mapping.current_designation && (header.includes('designation') || header.includes('role') || header.includes('title') || header.includes('jobtitle'))) {
      mapping.current_designation = colNumber;
    } else if (!mapping.education && (header === 'qualification' || header === 'education' || header === 'degree' || header === 'highestqualification')) {
      mapping.education = colNumber;
    } else if (!mapping.current_salary && (header.includes('currentctc') || header.includes('currentsalary') || header === 'curctc')) {
      mapping.current_salary = colNumber;
    } else if (!mapping.expected_salary && (header.includes('expectedctc') || header.includes('expectedsalary') || header === 'expctc')) {
      mapping.expected_salary = colNumber;
    } else if (!mapping.notice_period_days && (header.includes('notice') || header.includes('noticeperiod'))) {
      mapping.notice_period_days = colNumber;
    } else if (!mapping.skills_text && (header === 'skills' || header.includes('skills') || header === 'keyskills' || header === 'skillset')) {
      mapping.skills_text = colNumber;
    } else if (!mapping.resume_filename && (header.includes('resume') || header.includes('cv') || header.includes('resumefile'))) {
      mapping.resume_filename = colNumber;
    }
  });

  return mapping;
}

/**
 * Bulk imports candidates from Excel (.xlsx) or CSV (.csv) buffer and optional resume archive (.zip).
 * Enforces 200-row batching and row-by-row error reporting (Ruling 3.7 / REQ-CND-05).
 */
async function processBulkCandidateUpload(excelBuffer, zipBuffer = null, currentUser) {
  if (!excelBuffer || excelBuffer.length === 0) {
    throw new ApiError(400, 'Uploaded spreadsheet file is empty.');
  }

  const workbook = new ExcelJS.Workbook();
  const isZipArchive = excelBuffer.length >= 4 && excelBuffer[0] === 0x50 && excelBuffer[1] === 0x4b;

  try {
    if (isZipArchive) {
      await workbook.xlsx.load(excelBuffer);
    } else {
      await workbook.csv.read(Readable.from(excelBuffer));
    }
  } catch (parseErr) {
    throw new ApiError(400, 'Invalid spreadsheet file. Please upload a valid .xlsx or .csv file.');
  }

  const worksheet = findCandidateWorksheet(workbook);
  if (!worksheet) {
    throw new ApiError(400, 'Spreadsheet contains no worksheets');
  }

  // Extract attached resumes if zip provided
  const zipResumeMap = new Map(); // filename (lowercased) -> buffer
  if (zipBuffer) {
    try {
      const zip = new AdmZip(zipBuffer);
      const entries = zip.getEntries();
      for (const entry of entries) {
        if (!entry.isDirectory && entry.entryName) {
          const basename = path.basename(entry.entryName).toLowerCase();
          zipResumeMap.set(basename, entry.getData());
        }
      }
    } catch (err) {
      console.warn('Could not parse resume zip archive:', err.message);
    }
  }

  // Locate the header row (typically row 1, or within first 5 rows)
  let headerRowIndex = 1;
  let columnMap = {};
  for (let rIdx = 1; rIdx <= Math.min(5, worksheet.rowCount || 5); rIdx++) {
    const candidateRow = worksheet.getRow(rIdx);
    const candidateMap = detectColumnMapping(candidateRow);
    if ((candidateMap.email || candidateMap.mobile) && (candidateMap.name || (candidateMap.first_name && candidateMap.last_name))) {
      headerRowIndex = rIdx;
      columnMap = candidateMap;
      break;
    }
  }

  const rows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber <= headerRowIndex) return; // Skip header row and any preceding title/instruction rows

    const getCol = (colNum) => (colNum ? getCellValue(row.getCell(colNum).value) : '');

    let name = '';
    if (columnMap.name) {
      name = getCol(columnMap.name);
    } else if (columnMap.first_name || columnMap.last_name) {
      name = [getCol(columnMap.first_name), getCol(columnMap.last_name)].filter(Boolean).join(' ').trim();
    } else {
      name = getCol(1);
    }

    const email = (columnMap.email ? getCol(columnMap.email) : getCol(2)).toLowerCase();
    const mobile = (columnMap.mobile ? getCol(columnMap.mobile) : getCol(3)).replace(/[^0-9+]/g, '');

    // Skip entirely blank rows
    if (!name && !email && !mobile) return;

    const rawExp = columnMap.experience_years ? getCol(columnMap.experience_years) : getCol(5);
    const parsedExp = rawExp ? parseFloat(rawExp) : 0;

    const rawCurSalary = columnMap.current_salary ? getCol(columnMap.current_salary) : getCol(8);
    const rawExpSalary = columnMap.expected_salary ? getCol(columnMap.expected_salary) : getCol(9);
    const rawNotice = columnMap.notice_period_days ? getCol(columnMap.notice_period_days) : getCol(10);
    const rawGender = columnMap.gender ? getCol(columnMap.gender) : getCol(4);
    const rawDob = columnMap.dob ? getCol(columnMap.dob) : '';

    rows.push({
      rowNumber,
      name,
      email,
      mobile,
      alt_mobile: columnMap.alt_mobile ? getCol(columnMap.alt_mobile) || null : null,
      gender: normalizeGender(rawGender),
      dob: parseDateValue(rawDob),
      current_location: (columnMap.current_location ? getCol(columnMap.current_location) : null) || null,
      experience_years: !Number.isNaN(parsedExp) ? parsedExp : 0,
      current_company: (columnMap.current_company ? getCol(columnMap.current_company) : getCol(6)) || null,
      current_designation: (columnMap.current_designation ? getCol(columnMap.current_designation) : getCol(7)) || null,
      education: (columnMap.education ? getCol(columnMap.education) : null) || null,
      current_salary: rawCurSalary && !Number.isNaN(parseFloat(rawCurSalary)) ? parseFloat(rawCurSalary) : null,
      expected_salary: rawExpSalary && !Number.isNaN(parseFloat(rawExpSalary)) ? parseFloat(rawExpSalary) : null,
      notice_period_days: rawNotice && !Number.isNaN(parseInt(rawNotice, 10)) ? parseInt(rawNotice, 10) : 30,
      skills_text: columnMap.skills_text ? getCol(columnMap.skills_text) : getCol(11),
      resume_filename: columnMap.resume_filename ? getCol(columnMap.resume_filename) : getCol(12)
    });
  });

  const total_rows = rows.length;
  let imported_count = 0;
  const errors = [];
  const seenEmails = new Set();
  const seenMobiles = new Set();

  // Batch in chunks of 200
  const BATCH_SIZE = 200;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);

    for (const item of batch) {
      if (!item.name || !item.email || !item.mobile) {
        errors.push({
          row: item.rowNumber,
          email: item.email || 'N/A',
          error: 'Missing required field (Name, Email, or Mobile)'
        });
        continue;
      }

      // Email format check
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email)) {
        errors.push({
          row: item.rowNumber,
          email: item.email,
          error: 'Invalid email address format'
        });
        continue;
      }

      const cleanEmail = item.email.toLowerCase().trim();
      const normMobile = normalizeMobile(item.mobile);

      // In-file duplicate check (same uploaded spreadsheet)
      if (seenEmails.has(cleanEmail)) {
        errors.push({
          row: item.rowNumber,
          email: item.email,
          error: `Duplicate candidate within file: email '${item.email}' appears multiple times in uploaded spreadsheet`
        });
        continue;
      }
      if (normMobile && seenMobiles.has(normMobile)) {
        errors.push({
          row: item.rowNumber,
          email: item.email,
          error: `Duplicate candidate within file: mobile '${item.mobile}' appears multiple times in uploaded spreadsheet`
        });
        continue;
      }
      seenEmails.add(cleanEmail);
      if (normMobile) seenMobiles.add(normMobile);

      // Prepare mobile candidates for normalized matching (with/without +91, 0, exact)
      const mobileCandidates = [item.mobile];
      if (normMobile && normMobile !== item.mobile) {
        mobileCandidates.push(normMobile);
        mobileCandidates.push(`+91${normMobile}`);
        mobileCandidates.push(`+91-${normMobile}`);
        mobileCandidates.push(`0${normMobile}`);
      }

      // Duplicate check against database (Ruling 3.4 / REQ-CND-02)
      const existing = await prisma.candidates.findFirst({
        where: {
          OR: [
            { email: cleanEmail },
            { mobile: { in: mobileCandidates } }
          ],
          deleted_at: null
        }
      });

      if (existing) {
        const emailMatch = existing.email.toLowerCase() === cleanEmail;
        const existingNormMobile = normalizeMobile(existing.mobile);
        const mobileMatch = (normMobile && existingNormMobile === normMobile) || existing.mobile === item.mobile;

        let errorReason = '';
        if (emailMatch && mobileMatch) {
          errorReason = `Duplicate candidate with email '${item.email}' and mobile '${item.mobile}'`;
        } else if (emailMatch) {
          errorReason = `Duplicate candidate with email '${item.email}' (already registered under ${existing.name})`;
        } else {
          errorReason = `Duplicate candidate with mobile '${item.mobile}' (already registered under ${existing.name})`;
        }

        errors.push({
          row: item.rowNumber,
          email: item.email,
          error: errorReason
        });
        continue;
      }

      // Check matching resume in zip archive
      let resume_path = null;
      if (item.resume_filename && zipResumeMap.has(item.resume_filename.toLowerCase())) {
        const fileData = zipResumeMap.get(item.resume_filename.toLowerCase());
        const yearMonth = dayjs().format('YYYY/MM');
        const targetDir = path.join(UPLOAD_DIR, 'resumes', yearMonth);
        fs.mkdirSync(targetDir, { recursive: true });
        const ext = path.extname(item.resume_filename) || '.pdf';
        const safeName = `${uuidv4()}${ext}`;
        resume_path = path.join(targetDir, safeName);
        fs.writeFileSync(resume_path, fileData);
      }

      try {
        await prisma.$transaction(async (tx) => {
          const inMem = Boolean(prisma._isInMemory || prisma.users?.records);
          const candPayload = {
            name: item.name,
            email: item.email,
            mobile: item.mobile,
            gender: item.gender,
            total_experience: item.experience_years ? Number(item.experience_years) : 0,
            current_company: item.current_company,
            current_designation: item.current_designation,
            current_ctc: item.current_salary != null ? Number(item.current_salary) : null,
            expected_ctc: item.expected_salary != null ? Number(item.expected_salary) : null,
            notice_period_days: item.notice_period_days || 30,
            resume_path: resume_path || 'uploads/resumes/default_resume.pdf',
            resume_original_name: item.resume_filename || null,
            uploaded_by: inMem ? currentUser.id : BigInt(currentUser.id)
          };

          if (item.alt_mobile) {
            candPayload.alt_mobile = item.alt_mobile;
          }
          if (item.dob) {
            candPayload.dob = item.dob;
          }
          if (item.current_location) {
            candPayload.current_location = item.current_location;
          }
          if (item.education) {
            candPayload.education = item.education;
          }

          if (inMem) {
            candPayload.experience_years = item.experience_years || 0;
            candPayload.current_salary = item.current_salary;
            candPayload.expected_salary = item.expected_salary;
            candPayload.status = 'available';
          }

          const candidate = await tx.candidates.create({
            data: candPayload
          });

          // Parse comma-separated skills if present
          if (item.skills_text) {
            const skillNames = item.skills_text.split(',').map((s) => s.trim()).filter(Boolean);
            for (const sName of skillNames) {
              let skill = await tx.skills.findFirst({
                where: { name: sName }
              });
              if (!skill) {
                skill = await tx.skills.create({ data: { name: sName, ...(inMem ? { status: 'active' } : { is_active: true }) } });
              }
              const skillPayload = {
                candidate_id: candidate.id,
                skill_id: Number(skill.id)
              };
              if (inMem) {
                skillPayload.rating = 3;
              }
              await tx.candidate_skills.create({
                data: skillPayload
              });
            }
          }
        });

        imported_count++;
      } catch (err) {
        let cleanMsg = err.message || 'Database insertion error';
        if (cleanMsg.includes('\n')) {
          const lines = cleanMsg.split('\n').map((l) => l.trim()).filter(Boolean);
          cleanMsg = lines[lines.length - 1] || lines[0];
        }
        errors.push({
          row: item.rowNumber,
          email: item.email,
          error: `Database insertion error: ${cleanMsg}`
        });
      }
    }
  }

  return {
    total_rows,
    imported_count,
    skipped_count: errors.length,
    errors
  };
}

module.exports = {
  processBulkCandidateUpload
};
