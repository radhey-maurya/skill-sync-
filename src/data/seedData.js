// Seed data for SkillSync
const bcrypt = require('bcryptjs');

const skillsSeed = [
  {
    name: 'Python',
    category: 'Programming',
    description: 'General-purpose programming language widely used in data analysis, backend development, and AI/ML.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '4 Weeks',
    topics: ['Syntax & Basics', 'Data Structures (Lists, Dicts)', 'Functions & Modules', 'OOP in Python', 'File I/O & Exception Handling']
  },
  {
    name: 'SQL',
    category: 'Data Analytics',
    description: 'Standard language for storing, manipulating and retrieving data in relational databases.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '3 Weeks',
    topics: ['SQL Fundamentals', 'SELECT and WHERE', 'GROUP BY and Aggregations', 'JOIN (Inner, Left, Right)', 'Subqueries', 'CTE (Common Table Expressions)', 'Window Functions', 'SQL Projects', 'SQL Interview Practice']
  },
  {
    name: 'Pandas',
    category: 'Data Analytics',
    description: 'Fast, powerful, and flexible open source data analysis and manipulation tool for Python.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '2 Weeks',
    topics: ['DataFrames & Series', 'Data Indexing & Filtering', 'Handling Missing Values', 'Grouping & Aggregations', 'Merging & Joining DataFrames']
  },
  {
    name: 'Excel',
    category: 'Data Analytics',
    description: 'Spreadsheet software for calculations, data analysis, pivot tables, and visualization.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'Medium',
    estimatedLearningDuration: '2 Weeks',
    topics: ['VLOOKUP & XLOOKUP', 'Pivot Tables & Charts', 'Formulas & Functions', 'Data Validation', 'Conditional Formatting']
  },
  {
    name: 'Git',
    category: 'Software Engineering',
    description: 'Distributed version control system for tracking changes in source code during software development.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '1 Week',
    topics: ['Git Init & Commit', 'Branching & Merging', 'Resolving Merge Conflicts', 'GitHub Pull Requests', 'Rebase & Stash']
  },
  {
    name: 'Power BI',
    category: 'Data Analytics',
    description: 'Interactive data visualization software product developed by Microsoft with primary focus on business intelligence.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '3 Weeks',
    topics: ['Introduction to Power BI', 'Importing data & Data types', 'Basic visualizations', 'Power Query & Cleaning', 'Data modeling', 'DAX (Data Analysis Expressions)', 'Interactive Dashboards']
  },
  {
    name: 'Statistics',
    category: 'Data Science',
    description: 'Branch of mathematics dealing with data collection, analysis, interpretation, presentation, and organization.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '3 Weeks',
    topics: ['Descriptive Statistics', 'Probability Distributions', 'Hypothesis Testing & p-values', 'Confidence Intervals', 'A/B Testing Basics']
  },
  {
    name: 'Machine Learning',
    category: 'Machine Learning',
    description: 'Algorithms and statistical models that computer systems use to perform tasks without explicit instructions.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '6 Weeks',
    topics: ['Supervised Learning (Regression, Classification)', 'Unsupervised Learning (K-Means, PCA)', 'Model Evaluation & Metrics', 'Scikit-Learn Pipeline', 'Feature Engineering & Cross Validation']
  },
  {
    name: 'Tableau',
    category: 'Data Analytics',
    description: 'Visual analytics platform transforming the way we use data to solve problems.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'Medium',
    estimatedLearningDuration: '3 Weeks',
    topics: ['Tableau Workspace & Connections', 'Calculated Fields', 'Parameters & Filters', 'Dashboard Storytelling', 'Tableau LOD Expressions']
  },
  {
    name: 'JavaScript',
    category: 'Web Development',
    description: 'High-level, just-in-time compiled language that conforms to the ECMAScript specification.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '4 Weeks',
    topics: ['ES6+ Syntax & Scope', 'DOM Manipulation', 'Async/Await & Promises', 'Fetch API & REST', 'Closures & Prototypes']
  },
  {
    name: 'React',
    category: 'Web Development',
    description: 'Free and open-source front-end JavaScript library for building user interfaces based on components.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '4 Weeks',
    topics: ['JSX & Components', 'Props & State Management', 'Hooks (useState, useEffect, useMemo)', 'Routing with React Router', 'Context API & Redux Toolkit']
  },
  {
    name: 'Node.js',
    category: 'Web Development',
    description: 'Open-source, cross-platform JavaScript runtime environment executing JavaScript code outside a web browser.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'High',
    estimatedLearningDuration: '3 Weeks',
    topics: ['Node Event Loop & Modules', 'Express.js Routing & Middleware', 'REST API Architecture', 'JWT Authentication', 'Error Handling & Validation']
  },
  {
    name: 'Docker',
    category: 'Cloud',
    description: 'Set of platform as a service products using OS-level virtualization to deliver software in packages called containers.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'Medium',
    estimatedLearningDuration: '2 Weeks',
    topics: ['Dockerfiles & Image Building', 'Container Lifecycle Management', 'Docker Volumes & Networking', 'Docker Compose Multi-Container', 'Deploying to Cloud Registry']
  },
  {
    name: 'AWS',
    category: 'Cloud',
    description: 'Comprehensive, evolving cloud computing platform provided by Amazon.',
    levels: ['Beginner', 'Intermediate', 'Advanced'],
    importance: 'Medium',
    estimatedLearningDuration: '4 Weeks',
    topics: ['AWS IAM & Security', 'EC2 & S3 Basics', 'AWS Lambda Serverless', 'RDS & DynamoDB', 'CloudWatch & Monitoring']
  }
];

const jobsSeed = [
  {
    title: 'Data Analyst',
    company: 'Apex Analytics Corp',
    location: 'New York, NY',
    workplaceType: 'Hybrid',
    jobType: 'Full-time',
    experience: '1-3 years',
    salary: '$75,000 - $95,000 / year',
    description: 'Apex Analytics is looking for a data-driven Data Analyst to transform raw business data into actionable dashboards and strategic insights. You will collaborate with product, sales, and marketing teams to solve real-world problems.',
    responsibilities: [
      'Extract and transform data from complex relational databases using SQL.',
      'Design, build, and maintain executive Power BI and Excel dashboards.',
      'Perform exploratory data analysis and statistical testing to detect trends and anomalies.',
      'Collaborate with cross-functional stakeholders to translate business questions into analytical models.'
    ],
    requiredSkills: ['Python', 'SQL', 'Pandas', 'Power BI', 'Statistics', 'Machine Learning'],
    preferredSkills: ['Excel', 'Git', 'Tableau', 'AWS'],
    applicationUrl: 'https://careers.apexanalytics.example.com/apply/data-analyst'
  },
  {
    title: 'Junior Data Scientist',
    company: 'NeuralSphere AI',
    location: 'San Francisco, CA',
    workplaceType: 'Remote',
    jobType: 'Full-time',
    experience: '0-2 years',
    salary: '$90,000 - $115,000 / year',
    description: 'Join NeuralSphere as a Junior Data Scientist. You will build predictive algorithms, apply statistical models, and work on end-to-end machine learning pipelines.',
    responsibilities: [
      'Develop machine learning models for classification and forecasting.',
      'Cleanse and preprocess structured and unstructured data using Pandas and NumPy.',
      'Write clean, version-controlled Python code with Git.',
      'Communicate data science findings clearly through visualizations.'
    ],
    requiredSkills: ['Python', 'SQL', 'Pandas', 'Statistics', 'Machine Learning', 'Git'],
    preferredSkills: ['Docker', 'AWS', 'Power BI'],
    applicationUrl: 'https://neuralsphere.example.com/jobs/junior-ds'
  },
  {
    title: 'Frontend Developer',
    company: 'PixelCraft Studios',
    location: 'Austin, TX',
    workplaceType: 'Remote',
    jobType: 'Full-time',
    experience: '1-3 years',
    salary: '$80,000 - $105,000 / year',
    description: 'We are seeking an enthusiastic Frontend Developer skilled in modern JavaScript and React to craft lightning-fast, accessible user interfaces.',
    responsibilities: [
      'Translate Figma design mockups into pixel-perfect, responsive React components.',
      'Manage application state cleanly and optimize rendering performance.',
      'Integrate REST APIs and ensure robust error handling.',
      'Maintain automated unit tests and participate in code reviews.'
    ],
    requiredSkills: ['JavaScript', 'React', 'Git'],
    preferredSkills: ['Node.js', 'Docker'],
    applicationUrl: 'https://pixelcraft.example.com/careers/frontend'
  },
  {
    title: 'Full Stack Engineer',
    company: 'CloudFlow Tech',
    location: 'Seattle, WA',
    workplaceType: 'Hybrid',
    jobType: 'Full-time',
    experience: '2-4 years',
    salary: '$105,000 - $135,000 / year',
    description: 'CloudFlow Tech builds next-generation developer tooling. We need a Full Stack Engineer comfortable across React frontends and Node.js REST services.',
    responsibilities: [
      'Architect robust RESTful APIs in Node.js and Express.',
      'Develop responsive user interfaces using React and modern CSS.',
      'Containerize applications using Docker and deploy to AWS.',
      'Manage relational databases and write optimized SQL queries.'
    ],
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'SQL', 'Git'],
    preferredSkills: ['Docker', 'AWS', 'Python'],
    applicationUrl: 'https://cloudflow.example.com/openings/fullstack'
  },
  {
    title: 'Business Intelligence Analyst',
    company: 'MetroGlobal Logistics',
    location: 'Chicago, IL',
    workplaceType: 'On-site',
    jobType: 'Full-time',
    experience: '2-4 years',
    salary: '$70,000 - $88,000 / year',
    description: 'MetroGlobal is hiring a BI Analyst to lead data warehouse reporting, KPIs, and operational dashboards for supply chain performance.',
    responsibilities: [
      'Build end-to-end Power BI reports connecting to enterprise SQL databases.',
      'Write advanced DAX measures and clean data in Power Query.',
      'Work with logistics leaders to establish metrics and automated alerts.',
      'Audit data quality and document data dictionary definitions.'
    ],
    requiredSkills: ['SQL', 'Power BI', 'Excel'],
    preferredSkills: ['Python', 'Statistics', 'Tableau'],
    applicationUrl: 'https://metroglobal.example.com/apply/bi-analyst'
  },
  {
    title: 'Cloud DevOps Associate',
    company: 'Synthetix Cloud',
    location: 'Boston, MA',
    workplaceType: 'Remote',
    jobType: 'Full-time',
    experience: '1-3 years',
    salary: '$95,000 - $120,000 / year',
    description: 'Build CI/CD pipelines, containerize microservices, and automate infrastructure deployments across multi-region cloud environments.',
    responsibilities: [
      'Containerize services using Docker and manage deployments.',
      'Provision and configure cloud resources on AWS.',
      'Manage Git repositories and automate testing in CI/CD.',
      'Implement monitoring, metrics, and incident recovery workflows.'
    ],
    requiredSkills: ['Docker', 'AWS', 'Git', 'Python'],
    preferredSkills: ['Node.js', 'JavaScript'],
    applicationUrl: 'https://synthetix.example.com/careers/devops'
  }
];

const coursesSeed = [
  {
    title: 'Microsoft Power BI Desktop for Business Intelligence',
    skill: 'Power BI',
    category: 'Data Analytics',
    level: 'Beginner',
    duration: '15 Hours',
    platform: 'Udemy / Coursera',
    description: 'Master Power BI Desktop for data analysis. Learn Power Query, data modeling, DAX formulas, and building interactive enterprise dashboards.',
    url: 'https://www.coursera.org/learn/power-bi-desktop',
    rating: 4.8
  },
  {
    title: 'Complete SQL Bootcamp: Go from Zero to Hero',
    skill: 'SQL',
    category: 'SQL',
    level: 'All Levels',
    duration: '20 Hours',
    platform: 'Udemy',
    description: 'Learn SQL from scratch! Query databases, use GROUP BY, JOINs, subqueries, CTEs, and advanced window functions with PostgreSQL.',
    url: 'https://www.udemy.com/course/the-complete-sql-bootcamp/',
    rating: 4.9
  },
  {
    title: 'Practical Statistics for Data Scientists & Analysts',
    skill: 'Statistics',
    category: 'Data Science',
    level: 'Intermediate',
    duration: '18 Hours',
    platform: 'edX',
    description: 'Essential statistical methods: exploratory data analysis, sampling distributions, hypothesis testing, regression analysis, and experimental design.',
    url: 'https://www.edx.org/course/practical-statistics',
    rating: 4.7
  },
  {
    title: 'Machine Learning Specialization with Andrew Ng',
    skill: 'Machine Learning',
    category: 'Machine Learning',
    level: "  Intermediate",
    duration: '4 Weeks',
    platform: 'Coursera / DeepLearning.AI',
    description: 'Master fundamental machine learning concepts and how to apply them to build real-world AI applications with Python and Scikit-Learn.',
    url: 'https://www.coursera.org/specializations/machine-learning-introduction',
    rating: 4.9
  },
  {
    title: 'Python for Data Science and Machine Learning Bootcamp',
    skill: 'Python',
    category: 'Python',
    level: 'Beginner',
    duration: '25 Hours',
    platform: 'Udemy',
    description: 'Learn how to use NumPy, Pandas, Seaborn, Matplotlib, Plotly, Scikit-Learn, and Python for comprehensive data science pipelines.',
    url: 'https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/',
    rating: 4.8
  },
  {
    title: 'Data Analysis with Python and Pandas',
    skill: 'Pandas',
    category: 'Data Analytics',
    level: 'Beginner',
    duration: '10 Hours',
    platform: 'freeCodeCamp',
    description: 'Understand tabular data manipulation, cleaning, aggregation, time series analysis, and visualization directly with Python Pandas.',
    url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/',
    rating: 4.8
  },
  {
    title: 'The Complete React Developer Course',
    skill: 'React',
    category: 'Web Development',
    level: 'Intermediate',
    duration: '38 Hours',
    platform: 'Udemy',
    description: 'Build production-ready React apps with Hooks, Redux Toolkit, React Router, custom middleware, and responsive modern layouts.',
    url: 'https://www.udemy.com/course/react-2nd-edition/',
    rating: 4.8
  },
  {
    title: 'Node.js, Express, MongoDB & More: The Complete Bootcamp',
    skill: 'Node.js',
    category: 'Web Development',
    level: 'Intermediate',
    duration: '42 Hours',
    platform: 'Udemy',
    description: 'Master backend web development. Build fast and scalable RESTful APIs with Node.js, Express, MongoDB, Mongoose, and JWT authentication.',
    url: 'https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/',
    rating: 4.9
  },
  {
    title: 'Docker & Kubernetes: The Practical Guide',
    skill: 'Docker',
    category: 'Cloud',
    level: 'Beginner to Intermediate',
    duration: '23 Hours',
    platform: 'Academind',
    description: 'Learn Docker from scratch: containers, images, volumes, networking, Docker Compose, and deploying containerized applications.',
    url: 'https://academind.com/courses/docker-kubernetes',
    rating: 4.8
  },
  {
    title: 'AWS Certified Cloud Practitioner Ultimate Training',
    skill: 'AWS',
    category: 'Cloud',
    level: 'Beginner',
    duration: '14 Hours',
    platform: 'Coursera',
    description: 'Understand cloud computing fundamentals, key AWS services (EC2, S3, RDS, Lambda, IAM), billing, security, and cloud architecture.',
    url: 'https://www.coursera.org/learn/aws-cloud-practitioner',
    rating: 4.7
  },
  {
    title: 'Git Complete: The Definitive Step-by-Step Guide',
    skill: 'Git',
    category: 'Git/GitHub',
    level: 'All Levels',
    duration: '6 Hours',
    platform: 'Udemy',
    description: 'Understand Git branching, merging, rebasing, remote repository workflows, resolving merge conflicts, and GitHub collaboration best practices.',
    url: 'https://www.udemy.com/course/git-complete/',
    rating: 4.8
  },
  {
    title: 'Data Structures & Algorithms in Python / JavaScript',
    skill: 'DSA',
    category: 'DSA',
    level: 'Intermediate',
    duration: '30 Hours',
    platform: 'Coursera',
    description: 'Master binary search, linked lists, trees, graphs, sorting algorithms, and dynamic programming for technical coding interviews.',
    url: 'https://www.coursera.org/specializations/data-structures-algorithms',
    rating: 4.7
  }
];

const youtubeResourcesSeed = [
  // SQL Videos (All verified 200 OK)
  {
    videoId: 'zbMHLJ0dY4w',
    title: 'SQL Tutorial - Full Database Course for Beginners',
    channel: 'Edureka',
    skill: 'SQL',
    topic: 'SQL Fundamentals',
    level: 'Beginner',
    duration: '4:20:38',
    thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&auto=format&fit=crop&q=80',
    description: 'Master the core fundamentals of database management systems, relational tables, and basic queries.'
  },
  {
    videoId: '7S_tz1z_5bA',
    title: 'SQL SELECT and WHERE Clause Masterclass',
    channel: 'Programming with Mosh',
    skill: 'SQL',
    topic: 'SELECT and WHERE',
    level: 'Beginner',
    duration: '14:22',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
    description: 'Learn how to filter and query datasets efficiently using SELECT statements and complex WHERE conditions.'
  },
  {
    videoId: 'LXwfzIRD-Ds',
    title: 'SQL GROUP BY and HAVING Clause Explained',
    channel: 'Alex The Analyst',
    skill: 'SQL',
    topic: 'GROUP BY and Aggregations',
    level: 'Beginner',
    duration: '18:45',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    description: 'Master COUNT, SUM, AVG, MIN, MAX along with GROUP BY and HAVING clauses with practical examples.'
  },
  {
    videoId: '9yeOJ0ZMUYw',
    title: 'SQL JOINs Tutorial - Inner, Left, Right, Full Outer Joins',
    channel: 'Alex The Analyst',
    skill: 'SQL',
    topic: 'JOIN (Inner, Left, Right)',
    level: 'Intermediate',
    duration: '19:34',
    thumbnail: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&auto=format&fit=crop&q=80',
    description: 'Learn SQL JOINs with clear visual diagrams and step-by-step real database examples.'
  },
  {
    videoId: 'nJIEIzF7tDw',
    title: 'SQL Subqueries Tutorial - Nested & Correlated Queries',
    channel: 'techTFQ',
    skill: 'SQL',
    topic: 'Subqueries',
    level: 'Intermediate',
    duration: '22:15',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
    description: 'Understand scalar subqueries, correlated subqueries, and subqueries in SELECT, FROM, and WHERE clauses.'
  },
  {
    videoId: 'QNfnuK-1YYY',
    title: 'SQL CTE (Common Table Expressions) Tutorial',
    channel: 'techTFQ',
    skill: 'SQL',
    topic: 'CTE (Common Table Expressions)',
    level: 'Intermediate',
    duration: '16:50',
    thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
    description: 'Write readable, modular SQL queries using WITH clauses and CTEs to structure complex data pipelines.'
  },
  {
    videoId: 'Ww71knvhQ-s',
    title: 'SQL Window Functions Tutorial - ROW_NUMBER, RANK, DENSE_RANK',
    channel: 'techTFQ',
    skill: 'SQL',
    topic: 'Window Functions',
    level: 'Advanced',
    duration: '31:40',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
    description: 'Deep dive into OVER, PARTITION BY, LEAD, LAG, and ranking window functions with real interview problems.'
  },
  {
    videoId: 'qfyynHBFOsM',
    title: 'Real-World SQL Portfolio Project for Data Analysts',
    channel: 'Alex The Analyst',
    skill: 'SQL',
    topic: 'SQL Projects',
    level: 'Intermediate',
    duration: '45:10',
    thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
    description: 'Build an end-to-end data cleaning and exploratory analysis portfolio project using SQL.'
  },
  {
    videoId: '7mz73uXD9DA',
    title: 'Top SQL Interview Questions & Query Walkthroughs',
    channel: 'Luke Barousse',
    skill: 'SQL',
    topic: 'SQL Interview Practice',
    level: 'Intermediate',
    duration: '28:15',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    description: 'Practice the most commonly asked technical SQL interview questions with live coding walkthroughs.'
  },

  // Power BI Videos (All verified 200 OK)
  {
    videoId: 'AGrl-H87pRU',
    title: 'Power BI Full Course - Learn Power BI in 4 Hours',
    channel: 'Edureka',
    skill: 'Power BI',
    topic: 'Introduction to Power BI',
    level: 'Beginner',
    duration: '3:50:12',
    thumbnail: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80',
    description: 'Comprehensive introduction to Power BI interface, data loading, report creation, and visualizations.'
  },
  {
    videoId: 'TmhQCQr_DCA',
    title: 'Power BI Desktop & Power Query Tutorial for Beginners',
    channel: 'Kevin Stratvert',
    skill: 'Power BI',
    topic: 'Power Query & Cleaning',
    level: 'Beginner',
    duration: '24:30',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    description: 'Learn how to transform messy spreadsheets into clean, structured data models using Power Query.'
  },
  {
    videoId: 'PQ5lALdFHCU',
    title: 'DAX & Data Modeling in Power BI - Formulas and Measures',
    channel: 'Chandoo',
    skill: 'Power BI',
    topic: 'DAX (Data Analysis Expressions)',
    level: 'Intermediate',
    duration: '32:15',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80',
    description: 'Master CALCULATE, FILTER, RELATED, SUMX and time intelligence functions in DAX.'
  },
  {
    videoId: 'VaOhNqNtGGE',
    title: 'Build an Interactive Executive Sales Dashboard in Power BI',
    channel: 'Kevin Stratvert',
    skill: 'Power BI',
    topic: 'Interactive Dashboards',
    level: 'Intermediate',
    duration: '48:20',
    thumbnail: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&auto=format&fit=crop&q=80',
    description: 'Step-by-step project creating a dynamic, KPI-driven business intelligence dashboard with custom themes.'
  },

  // Statistics Videos (All verified 200 OK)
  {
    videoId: 'xxpc-HPKN28',
    title: 'Statistics for Data Science - Full University Course',
    channel: 'freeCodeCamp.org',
    skill: 'Statistics',
    topic: 'Descriptive Statistics',
    level: 'Beginner',
    duration: '8:15:00',
    thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&auto=format&fit=crop&q=80',
    description: 'Learn statistics in this complete course for beginners: mean, median, mode, standard deviation, and probability.'
  },
  {
    videoId: '0zZYBALbZgg',
    title: 'Hypothesis Testing and p-values Explained Clearly',
    channel: 'StatQuest with Josh Starmer',
    skill: 'Statistics',
    topic: 'Hypothesis Testing & p-values',
    level: 'Intermediate',
    duration: '15:20',
    thumbnail: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=600&auto=format&fit=crop&q=80',
    description: 'Never be confused by p-values, null hypotheses, and significance levels again.'
  },

  // Machine Learning Videos (All verified 200 OK)
  {
    videoId: 'i_LwzRVP7bg',
    title: 'Machine Learning for Everybody - Full Course',
    channel: 'freeCodeCamp.org',
    skill: 'Machine Learning',
    topic: 'Supervised Learning (Regression, Classification)',
    level: 'Beginner',
    duration: '3:53:00',
    thumbnail: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?w=600&auto=format&fit=crop&q=80',
    description: 'Learn Machine Learning with Python, TensorFlow, and Scikit-Learn in this hands-on course.'
  },
  {
    videoId: '7eh4d6sabA0',
    title: 'Machine Learning Classification Algorithms Visualized',
    channel: 'StatQuest with Josh Starmer',
    skill: 'Machine Learning',
    topic: 'Model Evaluation & Metrics',
    level: 'Intermediate',
    duration: '21:10',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    description: 'Understand confusion matrices, precision, recall, F1-score, ROC-AUC, and cross validation.'
  },

  // Python Videos (All verified 200 OK)
  {
    videoId: '_uQrJ0TkZlc',
    title: 'Python Tutorial for Beginners - Full Course',
    channel: 'Programming with Mosh',
    skill: 'Python',
    topic: 'Syntax & Basics',
    level: 'Beginner',
    duration: '6:14:07',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600&auto=format&fit=crop&q=80',
    description: 'Python tutorial for beginners! Learn Python programming from the ground up with interactive exercises.'
  },
  {
    videoId: 'rfscVS0vtbw',
    title: 'Python Functions & Modules Tutorial',
    channel: 'Corey Schafer',
    skill: 'Python',
    topic: 'Functions & Modules',
    level: 'Beginner',
    duration: '21:35',
    thumbnail: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&auto=format&fit=crop&q=80',
    description: 'Detailed explanation of writing modular functions, positional arguments, *args, **kwargs, and imports.'
  },

  // React & Web Development Videos (All verified 200 OK)
  {
    videoId: 'bMknfKXIFA8',
    title: 'React Course - Beginner\'s Tutorial for React JavaScript Library',
    channel: 'freeCodeCamp.org',
    skill: 'React',
    topic: 'JSX & Components',
    level: 'Beginner',
    duration: '11:55:00',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&auto=format&fit=crop&q=80',
    description: 'Comprehensive React course covering JSX, state, props, hooks, APIs, and modern frontend architecture.'
  },
  {
    videoId: 'fBNz5xF-Kx4',
    title: 'Node.js and Express.js Full Course - Build REST APIs',
    channel: 'freeCodeCamp.org',
    skill: 'Node.js',
    topic: 'Express.js Routing & Middleware',
    level: 'Intermediate',
    duration: '8:16:00',
    thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600&auto=format&fit=crop&q=80',
    description: 'Learn Node.js, Express, middleware, asynchronous patterns, and RESTful API architecture.'
  },

  // Additional Skills (Pandas, Excel, Git, Docker, AWS)
  {
    videoId: 'vmEHCJofslg',
    title: 'Pandas Data Analysis Tutorial - Full Course for Beginners',
    channel: 'Keith Galli',
    skill: 'Pandas',
    topic: 'DataFrames & Series',
    level: 'Beginner',
    duration: '1:00:20',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
    description: 'Learn how to read, filter, sort, group, and aggregate real-world data with Python Pandas.'
  },
  {
    videoId: 'Vl0H-qTclOg',
    title: 'Excel Tutorial for Beginners - Complete Spreadsheet Training',
    channel: 'freeCodeCamp.org',
    skill: 'Excel',
    topic: 'Formulas & Functions',
    level: 'Beginner',
    duration: '2:26:00',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    description: 'Master Excel spreadsheets, formulas, VLOOKUP, pivot tables, and data visualization.'
  },
  {
    videoId: 'RGOj5yH7evk',
    title: 'Git and GitHub for Beginners - Full Crash Course',
    channel: 'freeCodeCamp.org',
    skill: 'Git',
    topic: 'Git Init & Commit',
    level: 'Beginner',
    duration: '1:08:00',
    thumbnail: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=600&auto=format&fit=crop&q=80',
    description: 'Learn version control, git repositories, branching, merge conflicts, and GitHub collaboration.'
  },
  {
    videoId: 'fqMOX6JJhGo',
    title: 'Docker Full Course for Beginners',
    channel: 'freeCodeCamp.org',
    skill: 'Docker',
    topic: 'Dockerfiles & Image Building',
    level: 'Intermediate',
    duration: '2:10:00',
    thumbnail: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&auto=format&fit=crop&q=80',
    description: 'Understand containerization, Dockerfiles, container networking, and Docker Compose.'
  },
  {
    videoId: 'k1RI5locZE4',
    title: 'AWS Certified Cloud Practitioner Training',
    channel: 'Edureka',
    skill: 'AWS',
    topic: 'Cloud Fundamentals',
    level: 'Beginner',
    duration: '3:45:00',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    description: 'Learn Amazon Web Services core infrastructure, EC2, S3, RDS, IAM, and cloud architecture.'
  }
];

module.exports = {
  skillsSeed,
  jobsSeed,
  coursesSeed,
  youtubeResourcesSeed
};
