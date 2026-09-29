const express = require('express');
const router = express.Router();
const { Courses } = require('../models/store');
const { optionalAuth } = require('../middleware/auth');

// GET /api/courses
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, skill, level, search, recommendedOnly } = req.query;
    let courses = await Courses.find({});

    if (category && category !== 'All') {
      courses = courses.filter(c => c.category.toLowerCase() === category.toLowerCase());
    }

    if (skill && skill !== 'All') {
      courses = courses.filter(c => c.skill.toLowerCase() === skill.toLowerCase());
    }

    if (level && level !== 'All') {
      courses = courses.filter(c => c.level.toLowerCase() === level.toLowerCase() || c.level === 'All Levels');
    }

    if (search) {
      const q = search.toLowerCase();
      courses = courses.filter(c => 
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.skill.toLowerCase().includes(q)
      );
    }

    // Flag courses relevant to user's missing skills if logged in
    let userMissingSkills = [];
    if (req.user && req.user.skills) {
      // Find missing skills relative to their preferred job role
      const knownUserSkills = (req.user.skills || []).map(s => s.name.toLowerCase());
      courses = courses.map(c => ({
        ...c,
        isRecommendedForGap: !knownUserSkills.includes(c.skill.toLowerCase())
      }));

      if (recommendedOnly === 'true') {
        courses = courses.filter(c => c.isRecommendedForGap);
      }
    }

    res.json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve courses.' });
  }
});

module.exports = router;
