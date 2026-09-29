const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

// Comprehensive dictionary of recognized tech skills to scan for in resumes
const KNOWN_SKILLS = [
  'Python', 'SQL', 'Pandas', 'NumPy', 'Excel', 'Power BI', 'Tableau', 'Git', 'GitHub',
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'Express.js', 'MongoDB',
  'PostgreSQL', 'MySQL', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux',
  'Machine Learning', 'Deep Learning', 'Statistics', 'R', 'C++', 'Java', 'HTML', 'CSS',
  'Sass', 'Tailwind', 'Bootstrap', 'Data Analysis', 'Data Cleaning', 'Data Visualization',
  'TensorFlow', 'PyTorch', 'Scikit-Learn', 'Matplotlib', 'Seaborn', 'Airflow', 'Spark',
  'Hadoop', 'Redshift', 'BigQuery', 'Snowflake', 'ETL', 'REST API', 'GraphQL', 'Next.js',
  'Vue.js', 'Angular', 'Flask', 'Django', 'FastAPI', 'CI/CD', 'Jenkins', 'Agile', 'Scrum'
];

async function extractTextFromFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.pdf') {
    const dataBuffer = fs.readFileSync(filePath);
    const parsed = await pdfParse(dataBuffer);
    return parsed.text || '';
  } else if (ext === '.txt') {
    return fs.readFileSync(filePath, 'utf8');
  } else {
    // For DOCX or others, extract raw text buffer
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      return raw.replace(/[^\x20-\x7E\n\r\t]/g, ' ');
    } catch (e) {
      return '';
    }
  }
}

async function parseResume(filePath) {
  const text = await extractTextFromFile(filePath);
  const normalizedText = text.toLowerCase();

  // 1. Extract Detected Skills (Strictly from text present in the document)
  const detectedSkills = [];
  for (const skill of KNOWN_SKILLS) {
    // Escape special regex characters like C++, etc.
    const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      if (!detectedSkills.includes(skill)) {
        detectedSkills.push(skill);
      }
    }
  }

  // 2. Extract Education
  const education = [];
  const eduKeywords = [
    /bachelor[^\n.,;]*/i,
    /b\.s\.[^\n.,;]*/i,
    /b\.sc[^\n.,;]*/i,
    /b\.tech[^\n.,;]*/i,
    /b\.e\.[^\n.,;]*/i,
    /master[^\n.,;]*/i,
    /m\.s\.[^\n.,;]*/i,
    /m\.sc[^\n.,;]*/i,
    /m\.tech[^\n.,;]*/i,
    /ph\.?d[^\n.,;]*/i,
    /diploma[^\n.,;]*/i,
    /university[^\n.,;]*/i,
    /institute[^\n.,;]*/i,
    /college[^\n.,;]*/i
  ];
  for (const pattern of eduKeywords) {
    const match = text.match(pattern);
    if (match && match[0]) {
      const clean = match[0].trim();
      if (clean.length > 3 && clean.length < 80 && !education.includes(clean)) {
        education.push(clean);
      }
    }
  }

  // 3. Extract Experience mentions
  const experience = [];
  const expPatterns = [
    /\d+\+?\s+years?(?:\s+of)?\s+experience[^\n.,;]*/i,
    /(?:intern|analyst|engineer|developer|specialist|manager|associate)\s+(?:at|with)\s+[^\n.,;]*/i,
    /worked\s+as\s+[^\n.,;]*/i
  ];
  for (const pattern of expPatterns) {
    const match = text.match(pattern);
    if (match && match[0]) {
      const clean = match[0].trim();
      if (clean.length > 5 && !experience.includes(clean)) {
        experience.push(clean);
      }
    }
  }

  // 4. Extract Projects
  const projects = [];
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let inProjectsSection = false;
  for (const line of lines) {
    if (/^(projects|personal projects|academic projects)/i.test(line)) {
      inProjectsSection = true;
      continue;
    }
    if (inProjectsSection) {
      if (/^(experience|education|skills|certifications|awards|summary)/i.test(line)) {
        inProjectsSection = false;
        break;
      }
      if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
        const item = line.replace(/^[•\-*]\s*/, '').trim();
        if (item.length > 5 && item.length < 120 && projects.length < 5) {
          projects.push(item);
        }
      }
    }
  }

  // 5. Extract Certifications
  const certifications = [];
  const certPatterns = [
    /certified\s+[^\n.,;]*/i,
    /certification[s]?:\s*[^\n.,;]*/i,
    /aws\s+certified[^\n.,;]*/i,
    /google\s+data\s+analytics[^\n.,;]*/i,
    /coursera\s+specialization[^\n.,;]*/i,
    /microsoft\s+certified[^\n.,;]*/i
  ];
  for (const pattern of certPatterns) {
    const match = text.match(pattern);
    if (match && match[0]) {
      const clean = match[0].trim();
      if (clean.length > 4 && !certifications.includes(clean)) {
        certifications.push(clean);
      }
    }
  }

  return {
    rawTextLength: text.length,
    skills: detectedSkills,
    education: education.slice(0, 4),
    experience: experience.slice(0, 4),
    projects: projects.slice(0, 5),
    certifications: certifications.slice(0, 4)
  };
}

function parseResumeText(text) {
  if (!text || typeof text !== 'string') {
    return { skills: [], education: [], experience: [], projects: [], certifications: [] };
  }
  const detectedSkills = [];
  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      if (!detectedSkills.includes(skill)) {
        detectedSkills.push(skill);
      }
    }
  }
  return {
    rawTextLength: text.length,
    skills: detectedSkills,
    education: [],
    experience: [],
    projects: [],
    certifications: []
  };
}

module.exports = {
  parseResume,
  parseResumeText,
  KNOWN_SKILLS
};
