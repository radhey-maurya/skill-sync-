const express = require('express');
const router = express.Router();
const { Jobs, LearningProgresses, Users } = require('../models/store');
const { authenticate } = require('../middleware/auth');
const { analyzeSkillGap } = require('../services/skillEngine');

// POST /api/skill-analysis
router.post('/', authenticate, async (req, res) => {
  try {
    const { jobId, jobTitle } = req.body;

    let targetJob = null;
    if (jobId) {
      targetJob = await Jobs.findById(jobId);
    } else if (jobTitle) {
      targetJob = await Jobs.findOne({ title: jobTitle });
    }

    if (!targetJob) {
      // Default fallback to first active job
      const all = await Jobs.find({ status: 'Active' });
      targetJob = all[0];
    }

    if (!targetJob) {
      return res.status(404).json({ success: false, message: 'No job available for analysis.' });
    }

    const userSkills = req.user.skills || [];
    const verifiedLearnings = await LearningProgresses.find({ userId: req.user._id, isCompleted: true });

    const analysis = await analyzeSkillGap(userSkills, targetJob, verifiedLearnings);

    res.json({
      success: true,
      analysis,
      userSkills,
      job: targetJob
    });
  } catch (err) {
    console.error('Skill analysis error:', err);
    res.status(500).json({ success: false, message: 'Failed to perform skill analysis.' });
  }
});

// GET /api/skill-analysis/:jobId
router.get('/:jobId', authenticate, async (req, res) => {
  try {
    const targetJob = await Jobs.findById(req.params.jobId);
    if (!targetJob) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const userSkills = req.user.skills || [];
    const verifiedLearnings = await LearningProgresses.find({ userId: req.user._id, isCompleted: true });

    const analysis = await analyzeSkillGap(userSkills, targetJob, verifiedLearnings);

    res.json({
      success: true,
      analysis,
      job: targetJob
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to perform skill analysis.' });
  }
});

// POST /api/skill-analysis/re-analyze
// Re-calculates skills using updated profile, completed verified learning topics/assessments, and resume info
router.post('/re-analyze', authenticate, async (req, res) => {
  try {
    const { jobId } = req.body;
    const user = await Users.findById(req.user._id);

    // Get all completed learning modules
    const completedProgresses = await LearningProgresses.find({ userId: user._id, isCompleted: true });

    // Identify which skills have been verified by completing all required topics and exercises
    const verifiedSkillNames = completedProgresses
      .filter(p => p.progressPercentage >= 100)
      .map(p => p.skillName);

    // Merge into user verified skills without artificial inflation
    const currentSkills = user.skills || [];
    const skillMap = new Map();
    currentSkills.forEach(s => skillMap.set(s.name.toLowerCase().trim(), s));

    let newVerifiedCount = 0;
    for (const vSkill of verifiedSkillNames) {
      const key = vSkill.toLowerCase().trim();
      if (!skillMap.has(key)) {
        skillMap.set(key, {
          name: vSkill,
          level: 'Intermediate',
          source: 'verified',
          verifiedAt: new Date()
        });
        newVerifiedCount++;
      } else {
        const existing = skillMap.get(key);
        if (existing.source !== 'verified') {
          existing.source = 'verified';
          existing.verifiedAt = new Date();
          newVerifiedCount++;
        }
      }
    }

    const updatedUserSkills = Array.from(skillMap.values());
    await Users.findByIdAndUpdate(user._id, { skills: updatedUserSkills });

    // Target job for recalculation
    let targetJob = null;
    if (jobId) targetJob = await Jobs.findById(jobId);
    if (!targetJob) {
      targetJob = await Jobs.findOne({ title: user.profile.preferredJobRole }) || (await Jobs.find({}))[0];
    }

    const reAnalysis = await analyzeSkillGap(updatedUserSkills, targetJob, completedProgresses);

    res.json({
      success: true,
      message: `Re-analysis completed. ${newVerifiedCount} skill(s) verified through completed learning courses & practice.`,
      analysis: reAnalysis,
      updatedSkills: updatedUserSkills,
      verifiedSkills: verifiedSkillNames
    });
  } catch (err) {
    console.error('Re-analysis error:', err);
    res.status(500).json({ success: false, message: 'Failed to re-analyze skills.' });
  }
});

module.exports = router;
