const express = require('express');
const router = express.Router();
const { YouTubeResources, SavedVideos, LearningPlans, LearningProgresses, Jobs } = require('../models/store');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { searchYouTubeVideos, getPersonalizedVideos, detectSkillFromVideoTitle } = require('../services/youtubeService');
const { analyzeSkillGap } = require('../services/skillEngine');

// GET /api/youtube/search
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { q, skill, topic } = req.query;
    const videos = await searchYouTubeVideos(q, skill, topic);
    res.json({ success: true, count: videos.length, videos });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to search YouTube videos.' });
  }
});

// GET /api/youtube/recommendations
// Fetches videos tied to user's missing skills from their active skill gaps
router.get('/recommendations', authenticate, async (req, res) => {
  try {
    const plan = await LearningPlans.findOne({ userId: req.user._id });
    let missingSkills = plan ? plan.missingSkills : [];

    if (!missingSkills || missingSkills.length === 0) {
      const defaultJob = (await Jobs.find({}))[0];
      const analysis = await analyzeSkillGap(req.user.skills || [], defaultJob);
      missingSkills = analysis.missingSkills.map(s => s.name);
    }

    const progresses = await LearningProgresses.find({ userId: req.user._id });
    const completedTopics = [];
    progresses.forEach(p => {
      (p.completedTopics || []).forEach(t => completedTopics.push(t));
    });

    const videos = await getPersonalizedVideos({
      missingSkills,
      completedTopics
    });

    res.json({
      success: true,
      missingSkills,
      count: videos.length,
      videos
    });
  } catch (err) {
    console.error('YouTube recommendations error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch recommendations.' });
  }
});

// GET /api/youtube/saved
// Returns Saved, Started/Continue Learning, and Completed videos
router.get('/saved', authenticate, async (req, res) => {
  try {
    const all = await SavedVideos.find({ userId: req.user._id });
    const saved = all.filter(v => v.status === 'Saved');
    const inProgress = all.filter(v => v.status === 'Started');
    const completed = all.filter(v => v.status === 'Completed');

    res.json({
      success: true,
      totalCount: all.length,
      saved,
      inProgress,
      completed,
      all
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve saved videos.' });
  }
});

// POST /api/youtube/save
router.post('/save', authenticate, async (req, res) => {
  try {
    const { videoId, title, channel, thumbnail, skill, topic, duration } = req.body;

    if (!videoId || !title) {
      return res.status(400).json({ success: false, message: 'Video ID and title are required.' });
    }

    const existing = await SavedVideos.findOne({ userId: req.user._id, videoId });
    if (existing) {
      return res.json({ success: true, message: 'Video already saved in your library.', video: existing });
    }

    const newSaved = await SavedVideos.create({
      userId: req.user._id,
      videoId,
      title,
      channel: channel || 'Educational Channel',
      thumbnail: thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      skill: skill || 'General Skill',
      topic: topic || 'Tutorial',
      duration: duration || '15m',
      status: 'Saved',
      addedDate: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Video saved successfully to your library!',
      video: newSaved
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save video.' });
  }
});

// PUT /api/youtube/:id/progress
// Updates status: 'Saved' | 'Started' | 'Completed'
router.put('/:id/progress', authenticate, async (req, res) => {
  try {
    const { status, skill, topic } = req.body;
    const videoId = req.params.id;

    let saved = await SavedVideos.findOne({ userId: req.user._id, videoId });
    if (!saved) {
      // Auto-save if not previously saved
      saved = await SavedVideos.create({
        userId: req.user._id,
        videoId,
        title: req.body.title || 'YouTube Video Lesson',
        channel: req.body.channel || '',
        thumbnail: req.body.thumbnail || '',
        skill: skill || 'General',
        topic: topic || '',
        status: status || 'Started',
        addedDate: new Date()
      });
    } else {
      const update = { status };
      if (status === 'Completed') update.completedDate = new Date();
      saved = await SavedVideos.findByIdAndUpdate(saved._id, update);
    }

    // If marked Completed, update LearningProgress for that skill & topic
    if (status === 'Completed' && skill) {
      let prog = await LearningProgresses.findOne({ userId: req.user._id, skillName: skill });
      if (!prog) {
        prog = await LearningProgresses.create({
          userId: req.user._id,
          skillName: skill,
          completedTopics: topic ? [topic] : [],
          completedVideos: [videoId],
          totalTopics: 6,
          progressPercentage: 17,
          isCompleted: false
        });
      } else {
        const topics = prog.completedTopics || [];
        const videos = prog.completedVideos || [];
        if (topic && !topics.includes(topic)) topics.push(topic);
        if (!videos.includes(videoId)) videos.push(videoId);

        const total = prog.totalTopics || 6;
        const pct = Math.min(100, Math.round((topics.length / total) * 100));

        await LearningProgresses.findByIdAndUpdate(prog._id, {
          completedTopics: topics,
          completedVideos: videos,
          progressPercentage: pct,
          isCompleted: pct >= 100,
          lastUpdated: new Date()
        });
      }
    }

    res.json({
      success: true,
      message: `Video marked as ${status}.`,
      video: saved
    });
  } catch (err) {
    console.error('Update video progress error:', err);
    res.status(500).json({ success: false, message: 'Failed to update video status.' });
  }
});

// DELETE /api/youtube/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const videoId = req.params.id;
    await SavedVideos.deleteOne({ userId: req.user._id, videoId });
    res.json({ success: true, message: 'Video removed from saved list.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to remove saved video.' });
  }
});

// POST /api/youtube/detect
// Endpoint called by SkillSync YouTube Browser Extension to detect skills and check user's skill gaps
router.post('/detect', optionalAuth, async (req, res) => {
  try {
    const { videoTitle, videoDescription, videoId } = req.body;

    const detection = await detectSkillFromVideoTitle(videoTitle, videoDescription);

    let isSkillGap = false;
    let skillGapDetails = null;
    let savedStatus = null;

    if (req.user) {
      // Check user's active missing skills
      const plan = await LearningPlans.findOne({ userId: req.user._id });
      const missingSkills = plan ? (plan.missingSkills || []) : [];

      isSkillGap = missingSkills.some(ms => 
        ms.toLowerCase().trim() === detection.detectedSkill.toLowerCase().trim()
      );

      if (isSkillGap) {
        skillGapDetails = `This video teaches ${detection.detectedSkill} (${detection.detectedTopic}), which directly addresses a missing skill in your ${plan ? plan.targetJob : 'career'} plan.`;
      }

      // Check if video is already saved
      const saved = videoId ? await SavedVideos.findOne({ userId: req.user._id, videoId }) : null;
      if (saved) savedStatus = saved.status;
    }

    res.json({
      success: true,
      detectedSkill: detection.detectedSkill,
      detectedTopic: detection.detectedTopic,
      confidence: detection.confidence,
      isSkillGap,
      skillGapDetails,
      savedStatus
    });
  } catch (err) {
    console.error('Extension detect error:', err);
    res.status(500).json({ success: false, message: 'Error analyzing video metadata.' });
  }
});

module.exports = router;
