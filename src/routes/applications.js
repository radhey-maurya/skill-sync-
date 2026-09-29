const express = require('express');
const router = express.Router();
const { JobApplications, Jobs } = require('../models/store');
const { authenticate } = require('../middleware/auth');

// GET /api/applications
router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query;
    let apps = await JobApplications.find({ userId: req.user._id });

    if (status && status !== 'All') {
      apps = apps.filter(a => a.status.toLowerCase() === status.toLowerCase());
    }

    // Sort by applied date descending
    apps.sort((a, b) => new Date(b.appliedDate || b.createdAt) - new Date(a.appliedDate || a.createdAt));

    res.json({
      success: true,
      count: apps.length,
      applications: apps
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve job applications.' });
  }
});

// POST /api/applications
router.post('/', authenticate, async (req, res) => {
  try {
    const { jobId, jobTitle, company, location, status, notes, applicationUrl, salary, appliedDate } = req.body;

    let finalTitle = jobTitle;
    let finalCompany = company;
    let finalLocation = location || '';
    let finalUrl = applicationUrl || '';

    if (jobId) {
      const job = await Jobs.findById(jobId);
      if (job) {
        finalTitle = finalTitle || job.title;
        finalCompany = finalCompany || job.company;
        finalLocation = finalLocation || job.location;
        finalUrl = finalUrl || job.applicationUrl;
      }
    }

    if (!finalTitle || !finalCompany) {
      return res.status(400).json({ success: false, message: 'Job title and company name are required.' });
    }

    const newApp = await JobApplications.create({
      userId: req.user._id,
      jobId: jobId || null,
      jobTitle: finalTitle,
      company: finalCompany,
      location: finalLocation,
      status: status || 'Applied',
      appliedDate: appliedDate ? new Date(appliedDate) : new Date(),
      notes: notes || '',
      applicationUrl: finalUrl,
      salary: salary || ''
    });

    res.status(201).json({
      success: true,
      message: 'Job application tracked successfully.',
      application: newApp
    });
  } catch (err) {
    console.error('Create application error:', err);
    res.status(500).json({ success: false, message: 'Failed to track job application.' });
  }
});

// PUT /api/applications/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { status, notes, appliedDate, applicationUrl, salary } = req.body;
    const appId = req.params.id;

    const existing = await JobApplications.findById(appId);
    if (!existing || String(existing.userId) !== String(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    const updateFields = {};
    if (status) updateFields.status = status;
    if (notes !== undefined) updateFields.notes = notes;
    if (appliedDate) updateFields.appliedDate = new Date(appliedDate);
    if (applicationUrl !== undefined) updateFields.applicationUrl = applicationUrl;
    if (salary !== undefined) updateFields.salary = salary;
    updateFields.updatedAt = new Date();

    const updated = await JobApplications.findByIdAndUpdate(appId, updateFields, { new: true });

    res.json({
      success: true,
      message: 'Application updated successfully.',
      application: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update application.' });
  }
});

// DELETE /api/applications/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const appId = req.params.id;
    const existing = await JobApplications.findById(appId);
    if (!existing || String(existing.userId) !== String(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    await JobApplications.findByIdAndDelete(appId);

    res.json({ success: true, message: 'Application deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete application.' });
  }
});

module.exports = router;
