const express = require('express');
const router = express.Router();
const { Jobs, SavedJobs, LearningProgresses, Users } = require('../models/store');
const { optionalAuth, authenticate } = require('../middleware/auth');
const { analyzeSkillGap } = require('../services/skillEngine');

// GET /api/jobs
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { title, location, workplaceType, jobType, experience, skill } = req.query;
    let jobs = await Jobs.find({});
    // Filter active jobs
    jobs = jobs.filter(j => !j.status || j.status === 'Active');

    // Apply filtering
    if (title) {
      const q = title.toLowerCase();
      jobs = jobs.filter(j => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q));
    }
    if (location) {
      const loc = location.toLowerCase();
      jobs = jobs.filter(j => j.location.toLowerCase().includes(loc));
    }
    if (workplaceType && workplaceType !== 'All') {
      jobs = jobs.filter(j => j.workplaceType.toLowerCase() === workplaceType.toLowerCase());
    }
    if (jobType && jobType !== 'All') {
      jobs = jobs.filter(j => j.jobType.toLowerCase() === jobType.toLowerCase());
    }
    if (experience && experience !== 'All') {
      jobs = jobs.filter(j => j.experience.toLowerCase().includes(experience.toLowerCase()));
    }
    if (skill) {
      const s = skill.toLowerCase();
      jobs = jobs.filter(j => 
        (j.requiredSkills || []).some(sk => sk.toLowerCase().includes(s)) ||
        (j.preferredSkills || []).some(sk => sk.toLowerCase().includes(s))
      );
    }

    // If user is authenticated, compute personalized Skill Match % for each job!
    let savedJobIds = [];
    let userSkills = [];
    let verifiedLearnings = [];

    if (req.user) {
      userSkills = req.user.skills || [];
      const saved = await SavedJobs.find({ userId: req.user._id });
      savedJobIds = saved.map(s => String(s.jobId));
      verifiedLearnings = await LearningProgresses.find({ userId: req.user._id, isCompleted: true });
    }

    const jobsWithScores = await Promise.all(jobs.map(async (j) => {
      let matchPercentage = 0;
      let matchedSkills = [];
      let missingSkills = [];

      if (req.user && userSkills.length > 0) {
        const analysis = await analyzeSkillGap(userSkills, j, verifiedLearnings);
        matchPercentage = analysis.matchPercentage;
        matchedSkills = analysis.matchedSkills;
        missingSkills = analysis.missingSkills;
      }

      return {
        ...j,
        matchPercentage,
        matchedSkillsCount: matchedSkills.length,
        missingSkillsCount: missingSkills.length,
        isSaved: savedJobIds.includes(String(j._id))
      };
    }));

    res.json({
      success: true,
      count: jobsWithScores.length,
      jobs: jobsWithScores
    });
  } catch (err) {
    console.error('Fetch jobs error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve jobs.' });
  }
});

// GET /api/jobs/saved/all
router.get('/saved/all', authenticate, async (req, res) => {
  try {
    const saved = await SavedJobs.find({ userId: req.user._id });
    const jobIds = saved.map(s => s.jobId);
    const jobs = await Promise.all(jobIds.map(id => Jobs.findById(id)));
    res.json({
      success: true,
      savedJobs: jobs.filter(Boolean)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch saved jobs.' });
  }
});

// GET /api/jobs/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const job = await Jobs.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    let analysis = null;
    let isSaved = false;

    if (req.user) {
      const userSkills = req.user.skills || [];
      const verifiedLearnings = await LearningProgresses.find({ userId: req.user._id, isCompleted: true });
      analysis = await analyzeSkillGap(userSkills, job, verifiedLearnings);

      const saved = await SavedJobs.findOne({ userId: req.user._id, jobId: job._id });
      isSaved = !!saved;
    }

    res.json({
      success: true,
      job,
      analysis,
      isSaved
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve job details.' });
  }
});

// POST /api/jobs/:id/save & /api/jobs/save/:id
const saveJobHandler = async (req, res) => {
  try {
    const jobId = req.params.id;
    const existing = await SavedJobs.findOne({ userId: req.user._id, jobId });
    if (existing) {
      return res.json({ success: true, message: 'Job already saved.', isSaved: true });
    }

    await SavedJobs.create({
      userId: req.user._id,
      jobId,
      savedAt: new Date()
    });

    res.json({ success: true, message: 'Job saved to your bookmarks.', isSaved: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save job.' });
  }
};
router.post('/:id/save', authenticate, saveJobHandler);
router.post('/save/:id', authenticate, saveJobHandler);

// DELETE /api/jobs/:id/save
router.delete('/:id/save', authenticate, async (req, res) => {
  try {
    const jobId = req.params.id;
    await SavedJobs.deleteOne({ userId: req.user._id, jobId });
    res.json({ success: true, message: 'Job removed from saved list.', isSaved: false });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to remove saved job.' });
  }
});

module.exports = router;
