const https = require('https');
const { YouTubeResources, Skills } = require('../models/store');

/**
 * Detect skill and topic from a video title or description
 */
async function detectSkillFromVideoTitle(videoTitle = '', videoDescription = '') {
  const combined = `${videoTitle} ${videoDescription}`.toLowerCase();
  const allSkills = await Skills.find({});

  let bestSkillMatch = null;
  let bestTopicMatch = null;

  for (const skill of allSkills) {
    const sName = skill.name.toLowerCase();
    // Test if skill name appears in the title
    const skillRegex = new RegExp(`\\b${sName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (skillRegex.test(combined)) {
      bestSkillMatch = skill.name;

      // Now check if any of the skill's topics are mentioned
      if (skill.topics && skill.topics.length > 0) {
        for (const topic of skill.topics) {
          const tClean = topic.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
          const words = tClean.split(' ').filter(w => w.length > 2);
          for (const word of words) {
            if (combined.includes(word)) {
              bestTopicMatch = topic;
              break;
            }
          }
          if (bestTopicMatch) break;
        }
      }
      break;
    }
  }

  // Fallbacks if not recognized directly in skill list
  if (!bestSkillMatch) {
    if (combined.includes('sql') || combined.includes('postgres') || combined.includes('query')) {
      bestSkillMatch = 'SQL';
      bestTopicMatch = combined.includes('join') ? 'JOIN' : (combined.includes('window') ? 'Window Functions' : 'SQL Fundamentals');
    } else if (combined.includes('python')) {
      bestSkillMatch = 'Python';
      bestTopicMatch = combined.includes('pandas') ? 'Data Manipulation' : 'Functions & Modules';
    } else if (combined.includes('power bi') || combined.includes('powerbi') || combined.includes('dax')) {
      bestSkillMatch = 'Power BI';
      bestTopicMatch = combined.includes('dax') ? 'DAX' : 'Introduction to Power BI';
    } else if (combined.includes('react')) {
      bestSkillMatch = 'React';
      bestTopicMatch = 'JSX & Components';
    }
  }

  return {
    detectedSkill: bestSkillMatch || 'General Technical Skill',
    detectedTopic: bestTopicMatch || 'Foundations & Best Practices',
    confidence: bestSkillMatch ? 'High' : 'Low'
  };
}

/**
 * Recommends videos personalized by user's skill gaps and completed learning progress
 */
async function getPersonalizedVideos({ missingSkills = [], completedTopics = [], level = 'All' }) {
  const allVideos = await YouTubeResources.find({});

  if (!missingSkills || missingSkills.length === 0) {
    // Return top rated videos if no gaps specified
    return allVideos.slice(0, 10);
  }

  // Filter and sort videos based on missing skills
  const normalizedMissing = missingSkills.map(s => s.toLowerCase().trim());
  const normalizedCompleted = completedTopics.map(t => t.toLowerCase().trim());

  const gapVideos = [];
  const otherVideos = [];

  for (const video of allVideos) {
    const isGapSkill = normalizedMissing.includes(video.skill.toLowerCase().trim());
    const isTopicCompleted = normalizedCompleted.some(ct => 
      video.topic.toLowerCase().includes(ct) || ct.includes(video.topic.toLowerCase())
    );

    if (isGapSkill) {
      // Prioritize uncompleted topics!
      gapVideos.push({
        ...video,
        isGapRelated: true,
        isCompleted: isTopicCompleted,
        priority: isTopicCompleted ? 1 : 2 // 2 = uncompleted topic, higher priority
      });
    } else {
      otherVideos.push({
        ...video,
        isGapRelated: false,
        isCompleted: isTopicCompleted,
        priority: 0
      });
    }
  }

  // Sort: highest priority first (uncompleted missing skill videos first)
  gapVideos.sort((a, b) => b.priority - a.priority);

  return [...gapVideos, ...otherVideos];
}

/**
 * Searches YouTube via official API if key provided, else searches local repository
 */
async function searchYouTubeVideos(query, skill = '', topic = '') {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (apiKey && apiKey.trim() !== '') {
    try {
      const q = encodeURIComponent(`${skill} ${topic} ${query} tutorial course`.trim());
      const apiUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${q}&maxResults=8&type=video&key=${apiKey}`;

      const data = await fetchJson(apiUrl);
      if (data && data.items && data.items.length > 0) {
        return data.items.map(item => ({
          videoId: item.id.videoId,
          title: item.snippet.title,
          channel: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
          skill: skill || 'General',
          topic: topic || 'Tutorial',
          duration: 'Approx. 20m',
          url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
          description: item.snippet.description
        }));
      }
    } catch (e) {
      console.warn('YouTube API call failed, falling back to curated library:', e.message);
    }
  }

  // Curated database search fallback
  const all = await YouTubeResources.find({});
  const qLower = (query || '').toLowerCase();
  const sLower = (skill || '').toLowerCase();
  const tLower = (topic || '').toLowerCase();

  return all.filter(v => {
    if (sLower && v.skill.toLowerCase() !== sLower) return false;
    if (tLower && !v.topic.toLowerCase().includes(tLower) && !tLower.includes(v.topic.toLowerCase())) return false;
    if (qLower) {
      const titleMatch = v.title.toLowerCase().includes(qLower);
      const descMatch = (v.description || '').toLowerCase().includes(qLower);
      const topicMatch = v.topic.toLowerCase().includes(qLower);
      return titleMatch || descMatch || topicMatch;
    }
    return true;
  });
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

module.exports = {
  detectSkillFromVideoTitle,
  getPersonalizedVideos,
  searchYouTubeVideos
};
