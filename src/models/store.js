// Unified Data Store Layer with MongoDB/Mongoose + Automatic Resilient Fallback
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// Mongoose Models
const User = require('./User');
const Skill = require('./Skill');
const Job = require('./Job');
const JobApplication = require('./JobApplication');
const Course = require('./Course');
const LearningPlan = require('./LearningPlan');
const YouTubeResource = require('./YouTubeResource');
const SavedVideo = require('./SavedVideo');
const LearningProgress = require('./LearningProgress');
const SavedJob = require('./SavedJob');

const { skillsSeed, jobsSeed, coursesSeed, youtubeResourcesSeed } = require('../data/seedData');

// Local storage path for fallback
const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

// In-memory data store structure
let localData = {
  users: [],
  skills: [],
  jobs: [],
  applications: [],
  courses: [],
  learningPlans: [],
  youtubeResources: [],
  savedVideos: [],
  learningProgress: [],
  savedJobs: []
};

// Helper: Ensure data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Load local database from file if available
function loadLocalData() {
  ensureDataDir();
  if (fs.existsSync(DATA_FILE)) {
    try {
      const content = fs.readFileSync(DATA_FILE, 'utf8');
      localData = JSON.parse(content);
    } catch (err) {
      console.warn('Could not read existing local data file, initializing fresh store:', err.message);
    }
  }
}

// Save local database to disk
function saveLocalData() {
  ensureDataDir();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(localData, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving local data file:', err.message);
  }
}

function generateId() {
  try {
    return new mongoose.Types.ObjectId().toString();
  } catch (e) {
    return Date.now().toString(16) + Math.random().toString(16).substring(2, 14);
  }
}

// Check if Mongoose is actively connected (disabled by default for local standalone mode)
function isMongoConnected() {
  return process.env.ENABLE_MONGODB === 'true' && mongoose.connection && mongoose.connection.readyState === 1;
}

// Seed initial database (works for both Mongoose and local fallback)
async function seedDefaultData() {
  const demoAccountsEnabled = process.env.NODE_ENV !== 'production' && process.env.DEMO_ACCOUNTS_ENABLED === 'true';
  const demoUserEmail = demoAccountsEnabled && process.env.DEMO_USER_EMAIL ? process.env.DEMO_USER_EMAIL.toLowerCase() : null;
  const demoUserPassword = process.env.DEMO_USER_PASSWORD || '';
  const demoAdminEmail = null; // Never seed a predictable administrator account.
  const demoAdminPassword = '';

  const userPasswordHash = demoUserEmail ? await bcrypt.hash(demoUserPassword, 10) : null;
  const adminPasswordHash = null;

  if (isMongoConnected()) {
    try {
      const skillsCount = await Skill.countDocuments();
      if (skillsCount === 0) {
        await Skill.insertMany(skillsSeed);
        console.log(`[MongoDB] Seeded ${skillsSeed.length} skills.`);
      }

      const jobsCount = await Job.countDocuments();
      if (jobsCount === 0) {
        await Job.insertMany(jobsSeed);
        console.log(`[MongoDB] Seeded ${jobsSeed.length} jobs.`);
      }

      const coursesCount = await Course.countDocuments();
      if (coursesCount === 0) {
        await Course.insertMany(coursesSeed);
        console.log(`[MongoDB] Seeded ${coursesSeed.length} courses.`);
      }

      const youtubeCount = await YouTubeResource.countDocuments();
      if (youtubeCount === 0) {
        await YouTubeResource.insertMany(youtubeResourcesSeed);
        console.log(`[MongoDB] Seeded ${youtubeResourcesSeed.length} YouTube resources.`);
      }

      // Check Demo User
      let demoUser = demoUserEmail ? await User.findOne({ email: demoUserEmail }) : null;
      if (demoUserEmail && !demoUser) {
        demoUser = await User.create({
          name: 'Alex Morgan',
          email: demoUserEmail,
          passwordHash: userPasswordHash,
          role: 'User',
          profile: {
            phone: '+1 (555) 234-5678',
            college: 'State University of Technology',
            degree: 'B.S. in Computer Science',
            graduationYear: '2025',
            careerGoal: 'Become a Senior Data Analyst & Analytics Engineer',
            preferredJobRole: 'Data Analyst',
            preferredLocation: 'Remote',
            experience: '1 year as Junior Analyst Intern working with SQL reports and Excel pivots.',
            projects: [
              'E-commerce Sales Dashboard in Excel & Pandas',
              'Customer Churn Exploration with Python & SQL'
            ],
            certifications: [
              'Google Data Analytics Professional Certificate',
              'Python for Everybody Specialization'
            ]
          },
          skills: [
            { name: 'Python', level: 'Intermediate', source: 'resume' },
            { name: 'SQL', level: 'Intermediate', source: 'resume' },
            { name: 'Pandas', level: 'Intermediate', source: 'resume' },
            { name: 'Excel', level: 'Advanced', source: 'profile' },
            { name: 'Git', level: 'Beginner', source: 'profile' }
          ],
          resume: {
            filename: 'alex_morgan_resume.pdf',
            originalName: 'Alex_Morgan_Data_Analyst_Resume.pdf',
            extractedData: {
              skills: ['Python', 'SQL', 'Pandas', 'Excel', 'Git'],
              education: ['B.S. Computer Science - State University (2025)'],
              experience: ['Junior Data Analyst Intern at Quantico Inc (1 Year)'],
              projects: ['E-Commerce Revenue Analysis using Python & SQL'],
              certifications: ['Google Data Analytics Certificate']
            },
            uploadedAt: new Date()
          }
        });
        console.log('[MongoDB] Seeded demo user: ' + demoUserEmail);
      }

      // Check Demo Admin
      let demoAdmin = demoAdminEmail ? await User.findOne({ email: demoAdminEmail }) : null;
      if (demoAdminEmail && !demoAdmin) {
        demoAdmin = await User.create({
          name: 'SkillSync Administrator',
          email: demoAdminEmail,
          passwordHash: adminPasswordHash,
          role: 'Admin',
          profile: {
            preferredJobRole: 'Platform Administrator'
          },
          skills: [{ name: 'System Architecture', level: 'Advanced', source: 'profile' }]
        });
        console.log('[MongoDB] Seeded demo admin: ' + demoAdminEmail);
      }

      // Seed initial job application for demo user if none exists
      if (demoUser) {
        const appsCount = await JobApplication.countDocuments({ userId: demoUser._id });
        if (appsCount === 0) {
          const sampleJob = await Job.findOne({ title: 'Data Analyst' });
          if (sampleJob) {
            await JobApplication.create({
              userId: demoUser._id,
              jobId: sampleJob._id,
              jobTitle: sampleJob.title,
              company: sampleJob.company,
              location: sampleJob.location,
              status: 'Applied',
              appliedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
              notes: 'First round interview scheduled for next week.',
              applicationUrl: sampleJob.applicationUrl
            });
          }
        }

        // Seed initial learning progress
        const progCount = await LearningProgress.countDocuments({ userId: demoUser._id });
        if (progCount === 0) {
          await LearningProgress.create({
            userId: demoUser._id,
            skillName: 'SQL',
            completedTopics: ['SQL Fundamentals', 'SELECT and WHERE', 'GROUP BY and Aggregations'],
            completedVideos: ['HXV3zeRR3h4', '7S_tz1z_5bA', '0r5jFndxfl0'],
            totalTopics: 9,
            progressPercentage: 62,
            isCompleted: false,
            verifiedInSkillMatch: false
          });
        }
      }
    } catch (err) {
      console.error('Error during MongoDB seeding:', err.message);
    }
  } else {
    // Local memory/file seeding
    loadLocalData();

    if (!localData.skills || localData.skills.length === 0) {
      localData.skills = skillsSeed.map(s => ({ _id: generateId(), ...s, createdAt: new Date() }));
    }

    if (!localData.jobs || localData.jobs.length === 0) {
      localData.jobs = jobsSeed.map(j => ({ _id: generateId(), ...j, createdAt: new Date() }));
    }

    if (!localData.courses || localData.courses.length === 0) {
      localData.courses = coursesSeed.map(c => ({ _id: generateId(), ...c, createdAt: new Date() }));
    }

    if (!localData.youtubeResources || localData.youtubeResources.length === 0) {
      localData.youtubeResources = youtubeResourcesSeed.map(y => ({
        _id: generateId(),
        ...y,
        url: `https://www.youtube.com/watch?v=${y.videoId}`,
        createdAt: new Date()
      }));
    }

    // Demo User
    let demoUser = demoUserEmail ? localData.users.find(u => u.email === demoUserEmail) : null;
    if (demoUserEmail && !demoUser) {
      demoUser = {
        _id: generateId(),
        name: 'Alex Morgan',
        email: demoUserEmail,
        passwordHash: userPasswordHash,
        role: 'User',
        profile: {
          phone: '+1 (555) 234-5678',
          college: 'State University of Technology',
          degree: 'B.S. in Computer Science',
          graduationYear: '2025',
          careerGoal: 'Become a Senior Data Analyst & Analytics Engineer',
          preferredJobRole: 'Data Analyst',
          preferredLocation: 'Remote',
          experience: '1 year as Junior Analyst Intern working with SQL reports and Excel pivots.',
          projects: [
            'E-commerce Sales Dashboard in Excel & Pandas',
            'Customer Churn Exploration with Python & SQL'
          ],
          certifications: [
            'Google Data Analytics Professional Certificate',
            'Python for Everybody Specialization'
          ]
        },
        skills: [
          { name: 'Python', level: 'Intermediate', source: 'resume' },
          { name: 'SQL', level: 'Intermediate', source: 'resume' },
          { name: 'Pandas', level: 'Intermediate', source: 'resume' },
          { name: 'Excel', level: 'Advanced', source: 'profile' },
          { name: 'Git', level: 'Beginner', source: 'profile' }
        ],
        resume: {
          filename: 'alex_morgan_resume.pdf',
          originalName: 'Alex_Morgan_Data_Analyst_Resume.pdf',
          extractedData: {
            skills: ['Python', 'SQL', 'Pandas', 'Excel', 'Git'],
            education: ['B.S. Computer Science - State University (2025)'],
            experience: ['Junior Data Analyst Intern at Quantico Inc (1 Year)'],
            projects: ['E-Commerce Revenue Analysis using Python & SQL'],
            certifications: ['Google Data Analytics Certificate']
          },
          uploadedAt: new Date()
        },
        createdAt: new Date()
      };
      localData.users.push(demoUser);
    }

    // Demo Admin
    let demoAdmin = demoAdminEmail ? localData.users.find(u => u.email === demoAdminEmail) : null;
    if (demoAdminEmail && !demoAdmin) {
      demoAdmin = {
        _id: generateId(),
        name: 'SkillSync Administrator',
        email: demoAdminEmail,
        passwordHash: adminPasswordHash,
        role: 'Admin',
        profile: {
          preferredJobRole: 'Platform Administrator'
        },
        skills: [{ name: 'System Architecture', level: 'Advanced', source: 'profile' }],
        createdAt: new Date()
      };
      localData.users.push(demoAdmin);
    }

    // Default applications
    if (demoUser && (!localData.applications || localData.applications.length === 0)) {
      const targetJob = localData.jobs.find(j => j.title === 'Data Analyst') || localData.jobs[0];
      if (targetJob) {
        localData.applications = [{
          _id: generateId(),
          userId: demoUser._id,
          jobId: targetJob._id,
          jobTitle: targetJob.title,
          company: targetJob.company,
          location: targetJob.location,
          status: 'Applied',
          appliedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          notes: 'Completed technical take-home assessment. Awaiting feedback.',
          applicationUrl: targetJob.applicationUrl,
          createdAt: new Date()
        }];
      }
    }

    // Default learning progress
    if (demoUser && (!localData.learningProgress || localData.learningProgress.length === 0)) {
      localData.learningProgress = [{
        _id: generateId(),
        userId: demoUser._id,
        skillName: 'Power BI',
        completedTopics: ['Introduction to Power BI', 'Importing data & Data types'],
        completedVideos: ['AGrl-H87pRU'],
        totalTopics: 7,
        progressPercentage: 28,
        isCompleted: false,
        verifiedInSkillMatch: false,
        lastUpdated: new Date()
      }];
    }

    saveLocalData();
    console.log('[LocalStore] Initialized and seeded local file storage successfully.');
  }
}

// Generic collection abstraction that bridges Mongoose & Local Store seamlessly
function createCollectionAdapter(collectionName, MongooseModel) {
  return {
    async find(query = {}) {
      if (isMongoConnected()) {
        return MongooseModel.find(query).lean ? MongooseModel.find(query).lean() : MongooseModel.find(query);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      return list.filter(item => matchQuery(item, query));
    },

    async findOne(query = {}) {
      if (isMongoConnected()) {
        return MongooseModel.findOne(query);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      const found = list.find(item => matchQuery(item, query));
      return found ? cloneObj(found) : null;
    },

    async findById(id) {
      if (isMongoConnected()) {
        return MongooseModel.findById(id);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      const found = list.find(item => String(item._id) === String(id));
      return found ? cloneObj(found) : null;
    },

    async create(data) {
      if (isMongoConnected()) {
        return MongooseModel.create(data);
      }
      loadLocalData();
      const newItem = {
        _id: generateId(),
        ...data,
        createdAt: data.createdAt || new Date()
      };
      if (!localData[collectionName]) localData[collectionName] = [];
      localData[collectionName].push(newItem);
      saveLocalData();
      return cloneObj(newItem);
    },

    async findByIdAndUpdate(id, update, options = {}) {
      if (isMongoConnected()) {
        return MongooseModel.findByIdAndUpdate(id, update, { new: true, ...options });
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      const index = list.findIndex(item => String(item._id) === String(id));
      if (index === -1) return null;

      const current = list[index];
      const updatedFields = update.$set ? { ...update.$set } : { ...update };
      delete updatedFields.$set;
      
      const merged = { ...current, ...updatedFields, updatedAt: new Date() };
      list[index] = merged;
      saveLocalData();
      return cloneObj(merged);
    },

    async updateOne(query, update) {
      if (isMongoConnected()) {
        return MongooseModel.updateOne(query, update);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      const item = list.find(it => matchQuery(it, query));
      if (!item) return { modifiedCount: 0 };
      const updatedFields = update.$set ? update.$set : update;
      Object.assign(item, updatedFields, { updatedAt: new Date() });
      saveLocalData();
      return { modifiedCount: 1 };
    },

    async deleteOne(query) {
      if (isMongoConnected()) {
        return MongooseModel.deleteOne(query);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      const index = list.findIndex(it => matchQuery(it, query));
      if (index === -1) return { deletedCount: 0 };
      list.splice(index, 1);
      saveLocalData();
      return { deletedCount: 1 };
    },

    async findByIdAndDelete(id) {
      if (isMongoConnected()) {
        return MongooseModel.findByIdAndDelete(id);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      const index = list.findIndex(item => String(item._id) === String(id));
      if (index === -1) return null;
      const removed = list.splice(index, 1)[0];
      saveLocalData();
      return removed;
    },

    async countDocuments(query = {}) {
      if (isMongoConnected()) {
        return MongooseModel.countDocuments(query);
      }
      loadLocalData();
      const list = localData[collectionName] || [];
      return list.filter(item => matchQuery(item, query)).length;
    }
  };
}

function matchQuery(item, query) {
  for (const key of Object.keys(query)) {
    if (key === '_id') {
      if (String(item._id) !== String(query._id)) return false;
      continue;
    }
    if (query[key] && typeof query[key] === 'object' && query[key].$regex) {
      const regex = new RegExp(query[key].$regex, query[key].$options || '');
      if (!regex.test(item[key] || '')) return false;
      continue;
    }
    if (query[key] && typeof query[key] === 'object' && query[key].$in) {
      if (!query[key].$in.includes(item[key])) return false;
      continue;
    }
    if (item[key] !== query[key]) {
      return false;
    }
  }
  return true;
}

function cloneObj(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Export repository adapters mapped to the prompt database models
module.exports = {
  isMongoConnected,
  seedDefaultData,
  Users: createCollectionAdapter('users', User),
  Skills: createCollectionAdapter('skills', Skill),
  Jobs: createCollectionAdapter('jobs', Job),
  JobApplications: createCollectionAdapter('applications', JobApplication),
  Courses: createCollectionAdapter('courses', Course),
  LearningPlans: createCollectionAdapter('learningPlans', LearningPlan),
  YouTubeResources: createCollectionAdapter('youtubeResources', YouTubeResource),
  SavedVideos: createCollectionAdapter('savedVideos', SavedVideo),
  LearningProgresses: createCollectionAdapter('learningProgress', LearningProgress),
  SavedJobs: createCollectionAdapter('savedJobs', SavedJob),
  rawModels: {
    User,
    Skill,
    Job,
    JobApplication,
    Course,
    LearningPlan,
    YouTubeResource,
    SavedVideo,
    LearningProgress,
    SavedJob
  }
};
