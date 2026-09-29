const express = require('express');
const router = express.Router();
const fs = require('fs');
const upload = require('../middleware/upload');
const { authenticate } = require('../middleware/auth');
const { parseResume } = require('../services/resumeParser');
const { Users } = require('../models/store');

// POST /api/resume/upload
router.post('/upload', authenticate, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF, DOCX, or TXT file.' });
    }

    const filePath = req.file.path;
    const extracted = await parseResume(filePath);

    // Prepare updated skills list: merge existing manual skills with detected resume skills without duplicates
    const existingSkills = req.user.skills || [];
    const skillMap = new Map();

    existingSkills.forEach(s => skillMap.set(s.name.toLowerCase(), s));

    extracted.skills.forEach(sName => {
      const key = sName.toLowerCase();
      if (!skillMap.has(key)) {
        skillMap.set(key, {
          name: sName,
          level: 'Intermediate',
          source: 'resume'
        });
      }
    });

    const updatedSkills = Array.from(skillMap.values());

    const resumeRecord = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      extractedData: {
        skills: extracted.skills,
        education: extracted.education,
        experience: extracted.experience,
        projects: extracted.projects,
        certifications: extracted.certifications
      },
      uploadedAt: new Date()
    };

    // Update user record
    await Users.findByIdAndUpdate(req.user._id, {
      resume: resumeRecord,
      skills: updatedSkills
    });

    res.json({
      success: true,
      message: 'Resume analyzed and skills extracted successfully.',
      resume: resumeRecord,
      detectedSkills: extracted.skills,
      allSkills: updatedSkills
    });
  } catch (err) {
    console.error('Resume upload error:', err);
    res.status(500).json({ success: false, message: 'Error processing resume file: ' + err.message });
  }
});

// POST /api/resume/raw-text (Pasted or raw text resume extraction)
router.post('/raw-text', authenticate, async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText || typeof resumeText !== 'string') {
      return res.status(400).json({ success: false, message: 'Please provide resumeText content.' });
    }
    const { parseResumeText } = require('../services/resumeParser');
    const extracted = parseResumeText(resumeText);

    const existingSkills = req.user.skills || [];
    const skillMap = new Map();
    existingSkills.forEach(s => skillMap.set(s.name.toLowerCase(), s));

    extracted.skills.forEach(sName => {
      const key = sName.toLowerCase();
      if (!skillMap.has(key)) {
        skillMap.set(key, {
          name: sName,
          level: 'Intermediate',
          source: 'resume'
        });
      }
    });

    const updatedSkills = Array.from(skillMap.values());
    const resumeRecord = {
      filename: 'pasted_resume.txt',
      originalName: 'Pasted Resume Text',
      extractedData: extracted,
      uploadedAt: new Date()
    };

    await Users.findByIdAndUpdate(req.user._id, {
      resume: resumeRecord,
      skills: updatedSkills
    });

    res.json({
      success: true,
      message: 'Resume text parsed and skills detected successfully.',
      extractedSkills: extracted.skills,
      allSkills: updatedSkills
    });
  } catch (err) {
    console.error('Resume raw-text error:', err);
    res.status(500).json({ success: false, message: 'Error parsing resume text.' });
  }
});

// GET /api/resume
router.get('/', authenticate, async (req, res) => {
  try {
    const user = await Users.findById(req.user._id);
    if (!user || !user.resume || !user.resume.filename) {
      return res.json({ success: true, resume: null });
    }
    res.json({
      success: true,
      resume: user.resume,
      skills: user.skills
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve resume info.' });
  }
});

// DELETE /api/resume
router.delete('/', authenticate, async (req, res) => {
  try {
    const user = await Users.findById(req.user._id);
    if (user && user.resume && user.resume.path && fs.existsSync(user.resume.path)) {
      try {
        fs.unlinkSync(user.resume.path);
      } catch (e) {}
    }

    // Keep profile skills, but remove resume data
    await Users.findByIdAndUpdate(req.user._id, {
      resume: null
    });

    res.json({ success: true, message: 'Resume deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete resume.' });
  }
});

module.exports = router;
