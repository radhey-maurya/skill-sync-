const express = require('express');
const router = express.Router();
const { LearningPlans, LearningProgresses, Jobs, Skills } = require('../models/store');
const { authenticate } = require('../middleware/auth');
const { generateRoadmapFromGaps, analyzeSkillGap } = require('../services/skillEngine');

// POST /api/learning-plan
// Create a new personalized roadmap based on selected job & actual skill gap
router.post('/', authenticate, async (req, res) => {
  try {
    const { jobId, timeframe = '1 Month', customMissingSkills } = req.body;

    let targetJob = null;
    if (jobId) {
      targetJob = await Jobs.findById(jobId);
    }
    if (!targetJob) {
      const all = await Jobs.find({});
      targetJob = all.find(j => j.title === 'Data Analyst') || all[0];
    }

    let missingSkills = customMissingSkills;

    if (!missingSkills || missingSkills.length === 0) {
      const userSkills = req.user.skills || [];
      const analysis = await analyzeSkillGap(userSkills, targetJob);
      missingSkills = analysis.missingSkills.map(s => s.name);
    }

    if (!missingSkills || missingSkills.length === 0) {
      missingSkills = ['Data Analysis Projects', 'Advanced SQL', 'Career Interview Prep'];
    }

    const roadmapData = await generateRoadmapFromGaps(missingSkills, timeframe, targetJob.title);

    // Delete previous active plan or archive
    const existing = await LearningPlans.findOne({ userId: req.user._id });
    let plan;

    if (existing) {
      plan = await LearningPlans.findByIdAndUpdate(existing._id, {
        targetJob: targetJob.title,
        targetJobId: targetJob._id,
        missingSkills,
        timeframe,
        weeks: roadmapData.weeks,
        dailyTasks: roadmapData.dailyTasks,
        progress: 0,
        updatedAt: new Date()
      });
    } else {
      plan = await LearningPlans.create({
        userId: req.user._id,
        targetJob: targetJob.title,
        targetJobId: targetJob._id,
        missingSkills,
        timeframe,
        weeks: roadmapData.weeks,
        dailyTasks: roadmapData.dailyTasks,
        progress: 0,
        createdAt: new Date()
      });
    }

    // Initialize or update LearningProgress records for each missing skill
    for (const skillName of missingSkills) {
      const existingProg = await LearningProgresses.findOne({ userId: req.user._id, skillName });
      if (!existingProg) {
        await LearningProgresses.create({
          userId: req.user._id,
          skillName,
          completedTopics: [],
          completedVideos: [],
          totalTopics: 6,
          progressPercentage: 0,
          isCompleted: false,
          verifiedInSkillMatch: false
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Personalized learning roadmap generated successfully.',
      plan
    });
  } catch (err) {
    console.error('Create learning plan error:', err);
    res.status(500).json({ success: false, message: 'Failed to create learning plan.' });
  }
});

// GET /api/learning-plan
router.get('/', authenticate, async (req, res) => {
  try {
    let plan = await LearningPlans.findOne({ userId: req.user._id });

    // If no plan yet, auto-create one for default job (e.g. Data Analyst)
    if (!plan) {
      const defaultJob = (await Jobs.find({}))[0];
      const userSkills = req.user.skills || [];
      const analysis = await analyzeSkillGap(userSkills, defaultJob);
      const missingSkills = analysis.missingSkills.map(s => s.name);

      const roadmapData = await generateRoadmapFromGaps(missingSkills, '1 Month', defaultJob.title);
      plan = await LearningPlans.create({
        userId: req.user._id,
        targetJob: defaultJob.title,
        targetJobId: defaultJob._id,
        missingSkills,
        timeframe: '1 Month',
        weeks: roadmapData.weeks,
        dailyTasks: roadmapData.dailyTasks,
        progress: 0,
        createdAt: new Date()
      });
    }

    const progresses = await LearningProgresses.find({ userId: req.user._id });

    res.json({
      success: true,
      plan,
      progresses
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve learning plan.' });
  }
});

// PUT /api/learning-progress
// Toggle task/topic completion and re-calculate progress percentage
router.put('/', authenticate, async (req, res) => {
  try {
    const { taskId, completed, skillName, topicName, videoId } = req.body;

    const plan = await LearningPlans.findOne({ userId: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'No active learning plan found.' });
    }

    let totalTasksCount = 0;
    let completedTasksCount = 0;

    // Update weekly tasks
    if (plan.weeks) {
      plan.weeks.forEach(w => {
        if (w.tasks) {
          w.tasks.forEach(t => {
            totalTasksCount++;
            if (taskId && t.id === taskId) {
              t.completed = (completed !== undefined) ? completed : !t.completed;
            }
            if (t.completed) completedTasksCount++;
          });
        }
      });
    }

    // Update daily tasks
    if (plan.dailyTasks && taskId) {
      plan.dailyTasks.forEach(dt => {
        if (dt.topic === topicName || (dt.videoId && dt.videoId === videoId)) {
          dt.status = completed ? 'Completed' : 'Not Started';
        }
      });
    }

    const overallProgress = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
    plan.progress = overallProgress;

    await LearningPlans.findByIdAndUpdate(plan._id, {
      weeks: plan.weeks,
      dailyTasks: plan.dailyTasks,
      progress: overallProgress,
      updatedAt: new Date()
    });

    // Update individual skill progress
    let skillProgressRecord = null;
    if (skillName) {
      let prog = await LearningProgresses.findOne({ userId: req.user._id, skillName });
      if (!prog) {
        prog = await LearningProgresses.create({
          userId: req.user._id,
          skillName,
          completedTopics: [],
          completedVideos: [],
          totalTopics: 6,
          progressPercentage: 0,
          isCompleted: false
        });
      }

      let topics = prog.completedTopics || [];
      let videos = prog.completedVideos || [];

      if (completed) {
        if (topicName && !topics.includes(topicName)) topics.push(topicName);
        if (videoId && !videos.includes(videoId)) videos.push(videoId);
      } else {
        if (topicName) topics = topics.filter(t => t !== topicName);
        if (videoId) videos = videos.filter(v => v !== videoId);
      }

      const totalTopics = prog.totalTopics || 6;
      const skillPct = Math.min(100, Math.round((topics.length / totalTopics) * 100));
      const isCompleted = skillPct >= 100;

      skillProgressRecord = await LearningProgresses.findByIdAndUpdate(prog._id, {
        completedTopics: topics,
        completedVideos: videos,
        progressPercentage: skillPct,
        isCompleted,
        lastUpdated: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Progress updated successfully.',
      overallProgress,
      plan,
      skillProgress: skillProgressRecord
    });
  } catch (err) {
    console.error('Update progress error:', err);
    res.status(500).json({ success: false, message: 'Failed to update learning progress.' });
  }
});

// POST /api/learning-plan/add-video
// Adds a YouTube video directly into a roadmap topic
router.post('/add-video', authenticate, async (req, res) => {
  try {
    const { videoId, title, skill, topic } = req.body;
    const plan = await LearningPlans.findOne({ userId: req.user._id });
    if (!plan) return res.status(404).json({ success: false, message: 'No learning plan found.' });

    // Find suitable week to attach
    let attached = false;
    if (plan.weeks) {
      for (const week of plan.weeks) {
        if (week.title.toLowerCase().includes(skill.toLowerCase()) || !attached) {
          week.tasks.push({
            id: `task-custom-${Date.now()}`,
            text: `Watch & Practice: ${title}`,
            skill,
            topic: topic || 'Video Lesson',
            completed: false,
            videoId,
            videoTitle: title,
            videoUrl: `https://www.youtube.com/watch?v=${videoId}`
          });
          attached = true;
          break;
        }
      }
    }

    await LearningPlans.findByIdAndUpdate(plan._id, { weeks: plan.weeks });

    res.json({
      success: true,
      message: `Video "${title}" added to your ${skill} learning roadmap!`,
      plan
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add video to roadmap.' });
  }
});

module.exports = router;
