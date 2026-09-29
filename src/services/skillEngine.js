const { Skills, YouTubeResources, Courses } = require('../models/store');

/**
 * Calculates skill matching and gap between a user's known skills and a job's requirements
 * @param {Array<string|Object>} userSkills - Array of skill strings or { name, level, source }
 * @param {Object} job - Job object containing requiredSkills and preferredSkills
 * @param {Array<Object>} verifiedLearnings - Skills completed and validated via roadmap/assessments
 */
async function analyzeSkillGap(userSkills = [], job, verifiedLearnings = []) {
  const normalizedUserSkills = new Map();

  userSkills.forEach(s => {
    const name = typeof s === 'string' ? s : s.name;
    const level = (typeof s === 'object' && s.level) ? s.level : 'Intermediate';
    const source = (typeof s === 'object' && s.source) ? s.source : 'profile';
    if (name) {
      normalizedUserSkills.set(name.toLowerCase().trim(), {
        name,
        level,
        source
      });
    }
  });

  // Also include verified learnings that have been certified through roadmap completion
  verifiedLearnings.forEach(vl => {
    if (vl.isCompleted && vl.verifiedInSkillMatch) {
      normalizedUserSkills.set(vl.skillName.toLowerCase().trim(), {
        name: vl.skillName,
        level: 'Intermediate',
        source: 'verified'
      });
    }
  });

  const required = job.requiredSkills || [];
  const preferred = job.preferredSkills || [];

  const matchedSkills = [];
  const missingSkills = [];

  // Fetch all known skills metadata for detailed descriptions and topics
  const allSkillsMeta = await Skills.find({});
  const metaMap = new Map();
  allSkillsMeta.forEach(m => metaMap.set(m.name.toLowerCase().trim(), m));

  for (const reqSkill of required) {
    const key = reqSkill.toLowerCase().trim();
    if (normalizedUserSkills.has(key)) {
      const userSkill = normalizedUserSkills.get(key);
      matchedSkills.push({
        name: reqSkill,
        userLevel: userSkill.level,
        source: userSkill.source,
        status: 'matched'
      });
    } else {
      const meta = metaMap.get(key) || {
        category: 'Technical',
        levels: ['Beginner', 'Intermediate'],
        importance: 'High',
        estimatedLearningDuration: '3 Weeks',
        topics: [`${reqSkill} Fundamentals`, `${reqSkill} Core Concepts`, `${reqSkill} Practical Project`]
      };

      missingSkills.push({
        name: reqSkill,
        currentLevel: 'Beginner / Not Started',
        requiredLevel: 'Intermediate',
        importance: meta.importance || 'High',
        estimatedLearningDuration: meta.estimatedLearningDuration || '3 Weeks',
        topics: meta.topics || [],
        description: meta.description || `Key industry skill required for ${job.title}`,
        status: 'missing'
      });
    }
  }

  // Calculate Match Percentage: Matched Required / Total Required * 100
  const totalRequired = required.length;
  const matchPercentage = totalRequired > 0 
    ? Math.round((matchedSkills.length / totalRequired) * 100) 
    : 0;

  // Analyze preferred skills as bonus information
  const preferredMatched = [];
  const preferredMissing = [];
  for (const pref of preferred) {
    const key = pref.toLowerCase().trim();
    if (normalizedUserSkills.has(key)) {
      preferredMatched.push(pref);
    } else {
      preferredMissing.push(pref);
    }
  }

  return {
    jobId: job._id,
    jobTitle: job.title,
    company: job.company,
    totalRequiredSkills: totalRequired,
    matchedCount: matchedSkills.length,
    missingCount: missingSkills.length,
    matchPercentage,
    matchedSkills, // Used for GREEN UI
    missingSkills, // Used for AMBER/ORANGE UI
    preferredMatched,
    preferredMissing,
    disclaimer: 'This score is presented strictly as informational matching data based on detected skills vs. job listing requirements.'
  };
}

/**
 * Generates a tailored weekly and daily roadmap from actual missing skills
 */
async function generateRoadmapFromGaps(missingSkillNames, timeframe = '1 Month', targetJobTitle = 'Selected Role') {
  const weeks = [];
  const dailyTasks = [];
  const allSkillsMeta = await Skills.find({});
  const metaMap = new Map();
  allSkillsMeta.forEach(m => metaMap.set(m.name.toLowerCase().trim(), m));

  const allVideos = await YouTubeResources.find({});

  // Determine number of weeks based on timeframe
  let totalWeeks = 4;
  if (timeframe === '1 Week') totalWeeks = 1;
  else if (timeframe === '2 Weeks') totalWeeks = 2;
  else if (timeframe === '1 Month') totalWeeks = 4;
  else if (timeframe === '3 Months') totalWeeks = 12;
  else if (timeframe === '6 Months') totalWeeks = 24;

  let taskCounter = 1;
  let dayCounter = 1;

  for (let w = 1; w <= totalWeeks; w++) {
    // Distribute missing skills across weeks
    const currentSkillName = missingSkillNames[(w - 1) % (missingSkillNames.length || 1)] || 'Career Fundamentals';
    const meta = metaMap.get(currentSkillName.toLowerCase().trim()) || {
      topics: ['Fundamentals', 'Data Handling', 'Advanced Patterns', 'Project Build']
    };

    const topicIndex = (w - 1) % meta.topics.length;
    const currentTopic = meta.topics[topicIndex] || `${currentSkillName} Core Concepts`;

    // Find relevant YouTube video for this specific skill and topic
    const relatedVideo = allVideos.find(v => 
      v.skill.toLowerCase() === currentSkillName.toLowerCase() &&
      (v.topic.toLowerCase().includes(currentTopic.toLowerCase()) || currentTopic.toLowerCase().includes(v.topic.toLowerCase()))
    ) || allVideos.find(v => v.skill.toLowerCase() === currentSkillName.toLowerCase()) || null;

    const weekTitle = `Week ${w} — ${currentSkillName}: ${currentTopic}`;
    const weekDescription = `Master ${currentTopic} to bridge your skill gap for ${targetJobTitle}.`;

    const weekTasks = [
      {
        id: `task-${taskCounter++}`,
        text: `Watch: ${relatedVideo ? relatedVideo.title : `${currentSkillName} ${currentTopic} Video Tutorial`}`,
        skill: currentSkillName,
        topic: currentTopic,
        completed: false,
        videoId: relatedVideo ? relatedVideo.videoId : null,
        videoTitle: relatedVideo ? relatedVideo.title : null,
        videoUrl: relatedVideo ? `https://www.youtube.com/watch?v=${relatedVideo.videoId}` : null
      },
      {
        id: `task-${taskCounter++}`,
        text: `Hands-on Practice: Build a micro-exercise applying ${currentTopic}`,
        skill: currentSkillName,
        topic: currentTopic,
        completed: false
      },
      {
        id: `task-${taskCounter++}`,
        text: `Review documentation and solve 2 challenge scenarios in ${currentSkillName}`,
        skill: currentSkillName,
        topic: currentTopic,
        completed: false
      }
    ];

    weeks.push({
      weekNumber: w,
      title: weekTitle,
      description: weekDescription,
      tasks: weekTasks
    });

    // Generate daily tasks for this week (5 active study days per week)
    const skillVideos = allVideos.filter(v => v.skill.toLowerCase() === currentSkillName.toLowerCase());
    for (let d = 1; d <= 5; d++) {
      if (dayCounter > (totalWeeks * 7)) break;
      const subtopic = meta.topics[(topicIndex + d - 1) % meta.topics.length] || `${currentTopic} Step ${d}`;
      
      // Select topic-specific video for this daily task
      const dayVideo = skillVideos.find(v => 
        v.topic && (v.topic.toLowerCase().includes(subtopic.toLowerCase()) || subtopic.toLowerCase().includes(v.topic.toLowerCase()))
      ) || (skillVideos.length > 0 ? skillVideos[(topicIndex + d - 1) % skillVideos.length] : relatedVideo);

      dailyTasks.push({
        dayNumber: dayCounter++,
        title: `Day ${dayCounter - 1}: ${currentSkillName} - ${subtopic}`,
        learn: `${currentSkillName} ${subtopic}`,
        watch: dayVideo ? dayVideo.title : `${currentSkillName} Video Walkthrough`,
        practice: `Implement ${subtopic} with a clean code snippet or mini project`,
        skill: currentSkillName,
        topic: subtopic,
        status: 'Not Started',
        videoId: dayVideo ? dayVideo.videoId : null,
        videoUrl: dayVideo ? `https://www.youtube.com/watch?v=${dayVideo.videoId}` : null
      });
    }
  }

  return {
    timeframe,
    targetJobTitle,
    weeks,
    dailyTasks,
    totalTasks: taskCounter - 1
  };
}

module.exports = {
  analyzeSkillGap,
  generateRoadmapFromGaps
};
