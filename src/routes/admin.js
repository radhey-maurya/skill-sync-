const express = require('express');
const router = express.Router();
const { Users, Jobs, Skills, Courses, YouTubeResources, JobApplications } = require('../models/store');
const { authenticate, requireAdmin } = require('../middleware/auth');

// All routes here require Admin role
router.use(authenticate, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await Users.countDocuments();
    const totalJobs = await Jobs.countDocuments();
    const totalCourses = await Courses.countDocuments();
    const totalResources = await YouTubeResources.countDocuments();
    const totalApplications = await JobApplications.countDocuments();
    const totalSkills = await Skills.countDocuments();

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        totalCourses,
        totalResources,
        totalApplications,
        totalSkills
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve stats.' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { search } = req.query;
    let users = await Users.find({});
    if (search) {
      const q = search.toLowerCase();
      users = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    const safeUsers = users.map(u => {
      const copy = { ...u };
      delete copy.passwordHash;
      return copy;
    });
    res.json({ success: true, count: safeUsers.length, users: safeUsers });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
});

// PUT /api/admin/users/:id/disable
router.put('/users/:id/disable', async (req, res) => {
  try {
    const user = await Users.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const newDisabledState = !user.isDisabled;
    await Users.findByIdAndUpdate(req.params.id, { isDisabled: newDisabledState });

    res.json({
      success: true,
      message: `User account ${newDisabledState ? 'disabled' : 'enabled'} successfully.`,
      isDisabled: newDisabledState
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
});

// GET /api/admin/jobs
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Jobs.find({});
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch jobs.' });
  }
});

// POST /api/admin/jobs
router.post('/jobs', async (req, res) => {
  try {
    const { title, company, location, workplaceType, jobType, experience, salary, description, requiredSkills, preferredSkills, applicationUrl } = req.body;
    if (!title || !company || !description) {
      return res.status(400).json({ success: false, message: 'Title, company, and description are required.' });
    }

    const newJob = await Jobs.create({
      title,
      company,
      location: location || 'Remote',
      workplaceType: workplaceType || 'Remote',
      jobType: jobType || 'Full-time',
      experience: experience || '1-3 years',
      salary: salary || '',
      description,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : (requiredSkills ? requiredSkills.split(',').map(s => s.trim()) : []),
      preferredSkills: Array.isArray(preferredSkills) ? preferredSkills : (preferredSkills ? preferredSkills.split(',').map(s => s.trim()) : []),
      applicationUrl: applicationUrl || '',
      status: 'Active',
      createdAt: new Date()
    });

    res.status(201).json({ success: true, message: 'Job created successfully.', job: newJob });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create job.' });
  }
});

// PUT /api/admin/jobs/:id
router.put('/jobs/:id', async (req, res) => {
  try {
    const updated = await Jobs.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: 'Job updated successfully.', job: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update job.' });
  }
});

// DELETE /api/admin/jobs/:id
router.delete('/jobs/:id', async (req, res) => {
  try {
    await Jobs.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Job deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete job.' });
  }
});

// GET /api/admin/skills
router.get('/skills', async (req, res) => {
  try {
    const skills = await Skills.find({});
    res.json({ success: true, count: skills.length, skills });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch skills.' });
  }
});

// POST /api/admin/skills
router.post('/skills', async (req, res) => {
  try {
    const { name, category, description, importance, estimatedLearningDuration, topics } = req.body;
    if (!name || !category) {
      return res.status(400).json({ success: false, message: 'Name and category are required.' });
    }
    const newSkill = await Skills.create({
      name,
      category,
      description: description || '',
      importance: importance || 'Medium',
      estimatedLearningDuration: estimatedLearningDuration || '2 Weeks',
      topics: Array.isArray(topics) ? topics : (topics ? topics.split(',').map(t => t.trim()) : []),
      levels: ['Beginner', 'Intermediate', 'Advanced'],
      createdAt: new Date()
    });
    res.status(201).json({ success: true, message: 'Skill added successfully.', skill: newSkill });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add skill.' });
  }
});

// DELETE /api/admin/skills/:id
router.delete('/skills/:id', async (req, res) => {
  try {
    await Skills.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Skill deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete skill.' });
  }
});

// GET /api/admin/courses
router.get('/courses', async (req, res) => {
  try {
    const courses = await Courses.find({});
    res.json({ success: true, count: courses.length, courses });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
});

// POST /api/admin/courses
router.post('/courses', async (req, res) => {
  try {
    const { title, skill, category, level, duration, platform, description, url, rating } = req.body;
    if (!title || !skill || !category) {
      return res.status(400).json({ success: false, message: 'Title, skill, and category are required.' });
    }
    const newCourse = await Courses.create({
      title,
      skill,
      category,
      level: level || 'Beginner',
      duration: duration || '10 Hours',
      platform: platform || 'Online',
      description: description || '',
      url: url || 'https://coursera.org',
      rating: Number(rating) || 4.8,
      createdAt: new Date()
    });
    res.status(201).json({ success: true, message: 'Course added successfully.', course: newCourse });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add course.' });
  }
});

// DELETE /api/admin/courses/:id
router.delete('/courses/:id', async (req, res) => {
  try {
    await Courses.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Course deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete course.' });
  }
});

// GET /api/admin/resources
router.get('/resources', async (req, res) => {
  try {
    const resources = await YouTubeResources.find({});
    res.json({ success: true, count: resources.length, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch resources.' });
  }
});

// POST /api/admin/resources
router.post('/resources', async (req, res) => {
  try {
    const { videoId, title, channel, skill, topic, level, duration, thumbnail, description } = req.body;
    if (!videoId || !title || !skill) {
      return res.status(400).json({ success: false, message: 'VideoId, title, and skill are required.' });
    }
    const newResource = await YouTubeResources.create({
      videoId,
      title,
      channel: channel || 'Tech Channel',
      skill,
      topic: topic || 'Tutorial',
      level: level || 'Beginner',
      duration: duration || '20:00',
      thumbnail: thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      description: description || '',
      createdAt: new Date()
    });
    res.status(201).json({ success: true, message: 'YouTube resource created successfully.', resource: newResource });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create resource.' });
  }
});

// DELETE /api/admin/resources/:id
router.delete('/resources/:id', async (req, res) => {
  try {
    await YouTubeResources.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete resource.' });
  }
});

// GET /api/admin/applications (platform-level overview)
router.get('/applications', async (req, res) => {
  try {
    const apps = await JobApplications.find({});
    res.json({ success: true, count: apps.length, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch applications.' });
  }
});

module.exports = router;
