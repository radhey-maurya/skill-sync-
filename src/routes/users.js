const express = require('express');
const router = express.Router();
const { Users } = require('../models/store');
const { authenticate } = require('../middleware/auth');

// GET /api/users/profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await Users.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const safeUser = { ...user };
    delete safeUser.passwordHash;
    res.json({ success: true, user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
});

// PUT /api/users/profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const {
      name,
      phone,
      college,
      degree,
      graduationYear,
      careerGoal,
      preferredJobRole,
      preferredLocation,
      experience,
      projects,
      certifications,
      skills
    } = req.body;

    const updateData = {};
    if (name) updateData.name = name.trim();

    updateData.profile = {
      ...req.user.profile,
      phone: phone !== undefined ? phone : req.user.profile.phone,
      college: college !== undefined ? college : req.user.profile.college,
      degree: degree !== undefined ? degree : req.user.profile.degree,
      graduationYear: graduationYear !== undefined ? graduationYear : req.user.profile.graduationYear,
      careerGoal: careerGoal !== undefined ? careerGoal : req.user.profile.careerGoal,
      preferredJobRole: preferredJobRole !== undefined ? preferredJobRole : req.user.profile.preferredJobRole,
      preferredLocation: preferredLocation !== undefined ? preferredLocation : req.user.profile.preferredLocation,
      experience: experience !== undefined ? experience : req.user.profile.experience,
      projects: Array.isArray(projects) ? projects : req.user.profile.projects,
      certifications: Array.isArray(certifications) ? certifications : req.user.profile.certifications
    };

    if (Array.isArray(skills)) {
      updateData.skills = skills.map(s => {
        if (typeof s === 'string') return { name: s, level: 'Intermediate', source: 'profile' };
        return {
          name: s.name,
          level: s.level || 'Intermediate',
          source: s.source || 'profile'
        };
      });
    }

    const updatedUser = await Users.findByIdAndUpdate(req.user._id, updateData, { new: true });
    const safeUser = { ...updatedUser };
    delete safeUser.passwordHash;

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: safeUser
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

module.exports = router;
