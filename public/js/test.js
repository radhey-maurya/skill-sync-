// SkillSync Skill Assessment & Test Module
const testModule = {
  activeTest: null,
  currentQuestionIndex: 0,
  timerInterval: null,
  timeRemainingSeconds: 900, // 15 mins default
  testCategories: [],

  // Built-in question bank fallback for 100% offline & local reliability
  fallbackQuestionBank: {
    sql: {
      id: 'sql',
      skill: 'SQL',
      title: 'SQL & Relational Databases Assessment',
      description: 'Test your proficiency in SQL queries, table joins, aggregate functions, subqueries, and indexing.',
      durationMinutes: 15,
      questions: [
        {
          id: 'sql-1',
          question: 'Which SQL clause is used to filter groups of rows returned by a GROUP BY clause?',
          options: ['WHERE', 'HAVING', 'ORDER BY', 'FILTER'],
          correctAnswer: 1,
          explanation: 'HAVING filters aggregated groups created by GROUP BY, whereas WHERE filters individual rows before aggregation occurs.'
        },
        {
          id: 'sql-2',
          question: 'What is the main difference between an INNER JOIN and a LEFT JOIN in SQL?',
          options: [
            'INNER JOIN returns all rows from both tables, while LEFT JOIN returns only matching rows.',
            'INNER JOIN returns only rows with matching values in both tables; LEFT JOIN returns all rows from the left table and matched rows from the right table.',
            'LEFT JOIN is faster than INNER JOIN in every relational database.',
            'There is no difference; they are alternative syntax in ANSI SQL.'
          ],
          correctAnswer: 1,
          explanation: 'An INNER JOIN returns only rows where the join condition is met in both tables. A LEFT JOIN returns all records from the left table and matching rows from the right table.'
        },
        {
          id: 'sql-3',
          question: 'Which SQL aggregate function computes the total number of non-NULL values in a column?',
          options: ['SUM(column_name)', 'COUNT(column_name)', 'TOTAL(column_name)', 'AVG(column_name)'],
          correctAnswer: 1,
          explanation: 'COUNT(column_name) returns the count of non-NULL values in that specified column.'
        },
        {
          id: 'sql-4',
          question: 'Consider the query: SELECT dept_id, AVG(salary) FROM employees GROUP BY dept_id; What will this query output?',
          options: [
            'The average salary of all employees in the company.',
            'The average salary calculated separately for each unique department.',
            'The highest salary per department.',
            'A syntax error because AVG cannot be grouped.'
          ],
          correctAnswer: 1,
          explanation: 'GROUP BY dept_id partitions the employee records by department and computes the average salary for each group.'
        },
        {
          id: 'sql-5',
          question: 'What is the purpose of creating an INDEX on a table column?',
          options: [
            'To encrypt the sensitive data stored in that column.',
            'To significantly accelerate SELECT query search performance at the cost of additional storage and slower writes.',
            'To ensure that the column can never contain duplicate values.',
            'To automatically convert the column data type to integer.'
          ],
          correctAnswer: 1,
          explanation: 'An index builds an auxiliary lookup structure (like a B-Tree) to speed up row retrieval without scanning the entire table.'
        },
        {
          id: 'sql-6',
          question: 'Which SQL statement removes all rows from a table while preserving the table schema and usually executing faster than DELETE?',
          options: ['DROP TABLE table_name;', 'TRUNCATE TABLE table_name;', 'REMOVE ALL FROM table_name;', 'CLEAR TABLE table_name;'],
          correctAnswer: 1,
          explanation: 'TRUNCATE TABLE deallocates data pages directly, making it faster than row-by-row DELETE while keeping the table definition intact.'
        },
        {
          id: 'sql-7',
          question: 'What is a correlated subquery in SQL?',
          options: [
            'A subquery that can be run independently of the outer query.',
            'A subquery that references columns from the outer query and evaluates once for each candidate row processed by the outer query.',
            'A query that connects two databases over a network link.',
            'A subquery used strictly inside the FROM clause.'
          ],
          correctAnswer: 1,
          explanation: 'A correlated subquery depends on values from the current row of the outer query, evaluating once per outer row.'
        },
        {
          id: 'sql-8',
          question: 'Which window function assigns a sequential integer to rows within a partition starting at 1?',
          options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE()'],
          correctAnswer: 0,
          explanation: 'ROW_NUMBER() assigns a unique, continuous sequential integer starting at 1 to every row within its partition.'
        },
        {
          id: 'sql-9',
          question: 'What does ACID stand for in the context of database transactions?',
          options: [
            'Accuracy, Consistency, Integrity, Durability',
            'Atomicity, Consistency, Isolation, Durability',
            'Access, Control, Indexing, Delivery',
            'Authentication, Concurrency, Isolation, Determinism'
          ],
          correctAnswer: 1,
          explanation: 'ACID guarantees Atomicity (all or nothing), Consistency (valid state), Isolation (independent transactions), and Durability (survives crashes).'
        },
        {
          id: 'sql-10',
          question: 'Which SQL operator tests whether a subquery returns any rows?',
          options: ['CONTAINS', 'EXISTS', 'ANY_MATCH', 'IN_LIST'],
          correctAnswer: 1,
          explanation: 'EXISTS evaluates to TRUE as soon as the inner subquery returns at least one matching row.'
        }
      ]
    },
    python: {
      id: 'python',
      skill: 'Python',
      title: 'Python for Data Analysis & Programming',
      description: 'Evaluate core Python fundamentals, data structures, list comprehensions, lambda functions, and Pandas operations.',
      durationMinutes: 15,
      questions: [
        {
          id: 'py-1',
          question: 'Which of the following Python data types is IMMUTABLE?',
          options: ['List', 'Dictionary', 'Tuple', 'Set'],
          correctAnswer: 2,
          explanation: 'Tuples are immutable in Python; their elements cannot be modified, added, or removed after creation.'
        },
        {
          id: 'py-2',
          question: 'What does the expression [x**2 for x in range(5) if x % 2 == 0] evaluate to?',
          options: ['[0, 1, 4, 9, 16]', '[0, 4, 16]', '[1, 9]', '[4, 16]'],
          correctAnswer: 1,
          explanation: 'range(5) gives 0, 1, 2, 3, 4. Even numbers are 0, 2, 4. Their squares are 0, 4, 16.'
        },
        {
          id: 'py-3',
          question: 'In Pandas, what is the primary difference between .loc[] and .iloc[]?',
          options: [
            '.loc is label-based indexing, whereas .iloc is integer-position based indexing.',
            '.loc is for columns only; .iloc is for rows only.',
            '.iloc is deprecated in Pandas 2.0.',
            '.loc always creates a copy, while .iloc always creates a view.'
          ],
          correctAnswer: 0,
          explanation: '.loc accesses rows and columns by their labels/index names, while .iloc accesses them by integer position indices.'
        },
        {
          id: 'py-4',
          question: 'What keyword is used in Python to create a generator function that produces values on-the-fly?',
          options: ['return', 'yield', 'generate', 'produce'],
          correctAnswer: 1,
          explanation: 'yield pauses function execution and returns a value to the caller, producing an iterable generator without loading all data into memory at once.'
        },
        {
          id: 'py-5',
          question: 'What does df.dropna(subset=[\'email\']) do in a Pandas DataFrame?',
          options: [
            'Deletes the email column entirely.',
            'Drops only the rows where the \'email\' column has missing (NaN) values.',
            'Replaces all missing email values with empty strings.',
            'Throws a KeyError if any other columns have missing values.'
          ],
          correctAnswer: 1,
          explanation: 'The subset parameter limits dropna to check specific columns, so only rows with missing values in the \'email\' column are dropped.'
        },
        {
          id: 'py-6',
          question: 'What is the output of print(type(lambda x: x + 1))?',
          options: ['<class \'int\'>', '<class \'function\'>', '<class \'lambda\'>', '<class \'expression\'>'],
          correctAnswer: 1,
          explanation: 'In Python, anonymous functions created with the lambda keyword are instances of the standard function class.'
        },
        {
          id: 'py-7',
          question: 'Which method efficiently merges two Pandas DataFrames based on a shared key column?',
          options: ['df1.append(df2)', 'pd.merge(df1, df2, on=\'key\')', 'df1.combine(df2)', 'pd.concat_keys(df1, df2)'],
          correctAnswer: 1,
          explanation: 'pd.merge() performs database-style joins on DataFrames matching on designated key column(s).'
        },
        {
          id: 'py-8',
          question: 'What is the time complexity of looking up a key in a standard Python dictionary on average?',
          options: ['O(1) - Constant time', 'O(log n) - Logarithmic time', 'O(n) - Linear time', 'O(n^2) - Quadratic time'],
          correctAnswer: 0,
          explanation: 'Python dictionaries are implemented as hash tables, providing average O(1) time complexity for key lookups.'
        },
        {
          id: 'py-9',
          question: 'What is the purpose of the *args parameter in a Python function definition?',
          options: [
            'It forces all arguments to be passed as keyword arguments.',
            'It allows the function to accept any number of positional arguments as a tuple.',
            'It specifies that the arguments must be pointers.',
            'It automatically converts arguments to string format.'
          ],
          correctAnswer: 1,
          explanation: '*args captures any number of extra positional arguments into a tuple accessible inside the function.'
        },
        {
          id: 'py-10',
          question: 'What is the difference between shallow copy and deep copy in Python (using the copy module)?',
          options: [
            'A shallow copy copies objects recursively, while a deep copy only copies the outermost container.',
            'A shallow copy constructs a new collection and populates it with references to original child objects; a deep copy recursively duplicates all child objects.',
            'Shallow copies are only allowed for numeric data types.',
            'There is no difference in modern versions of Python.'
          ],
          correctAnswer: 1,
          explanation: 'copy.copy() creates a shallow copy where nested objects are referenced; copy.deepcopy() recursively duplicates all nested objects.'
        }
      ]
    },
    powerbi: {
      id: 'powerbi',
      skill: 'Power BI',
      title: 'Power BI & Data Visualization Assessment',
      description: 'Assess business intelligence concepts, DAX measures, data modeling, star schemas, and dashboard design principles.',
      durationMinutes: 15,
      questions: [
        {
          id: 'pbi-1',
          question: 'In Power BI data modeling, what is the recommended dimensional modeling schema architecture?',
          options: [
            'Snowflake Schema with deep normalization',
            'Star Schema with Fact and Dimension tables',
            'Single Flat Table with repeated text values',
            'Circular Cross-Filtered Graph Schema'
          ],
          correctAnswer: 1,
          explanation: 'The Star Schema is Microsoft\'s recommended best practice for Power BI, providing optimal performance and clean relationships.'
        },
        {
          id: 'pbi-2',
          question: 'What is the fundamental difference between a Calculated Column and a Measure in Power BI (DAX)?',
          options: [
            'A Calculated Column is evaluated at row context during data refresh and stored in memory; a Measure is calculated dynamically at query time based on user filter context.',
            'Measures consume hard disk storage; Calculated Columns do not.',
            'Calculated Columns can only use numeric formulas.',
            'Measures cannot be used in visual charts.'
          ],
          correctAnswer: 0,
          explanation: 'Calculated columns are computed row-by-row during data load and stored in memory. Measures are calculated dynamically based on visual filter context.'
        },
        {
          id: 'pbi-3',
          question: 'Which DAX function overrides or modifies the filter context of a calculation?',
          options: ['FILTER', 'CALCULATE', 'SUMX', 'LOOKUPVALUE'],
          correctAnswer: 1,
          explanation: 'CALCULATE() evaluates an expression under modified filter contexts and is the foundation of DAX.'
        },
        {
          id: 'pbi-4',
          question: 'What does the DAX function RELATED() do?',
          options: [
            'Fetches a column value from another related table through an existing one-to-many relationship.',
            'Computes the statistical correlation between two measures.',
            'Finds synonyms in a natural language query.',
            'Generates automated drill-through pages.'
          ],
          correctAnswer: 0,
          explanation: 'RELATED(Table[Column]) traverses an established relationship from the many side to fetch a value from the one side.'
        },
        {
          id: 'pbi-5',
          question: 'What is the primary role of Power Query in the Power BI workflow?',
          options: [
            'Visual formatting and color palette selection.',
            'Data Extraction, Transformation, and Loading (ETL) prior to the data model.',
            'Hosting reports on the cloud server.',
            'Writing SQL stored procedures on the source database.'
          ],
          correctAnswer: 1,
          explanation: 'Power Query handles data ingestion, cleansing, transformation, and shaping before loading into the data model.'
        }
      ]
    },
    'machine-learning': {
      id: 'machine-learning',
      skill: 'Machine Learning',
      title: 'Machine Learning & Predictive Modeling',
      description: 'Test your understanding of supervised vs. unsupervised algorithms, evaluation metrics, overfitting, and model validation.',
      durationMinutes: 15,
      questions: [
        {
          id: 'ml-1',
          question: 'What is overfitting in machine learning?',
          options: [
            'When a model performs exceptionally well on training data but fails to generalize to unseen test data.',
            'When a model cannot capture the underlying pattern in the training data at all.',
            'When the dataset contains too many rows for memory.',
            'When all predictions are always equal to 0.'
          ],
          correctAnswer: 0,
          explanation: 'Overfitting happens when a model learns noise and specific details of the training set rather than the underlying general trend.'
        },
        {
          id: 'ml-2',
          question: 'Which metric is best suited for evaluating a classification model with highly imbalanced classes?',
          options: [
            'Overall Accuracy',
            'Precision, Recall, and F1-Score (or PR-AUC)',
            'Mean Squared Error (MSE)',
            'R-Squared (R²)'
          ],
          correctAnswer: 1,
          explanation: 'Precision, Recall, and F1-Score evaluate true positive performance on the minority class without being skewed by majority true negatives.'
        },
        {
          id: 'ml-3',
          question: 'Which of the following is an UNSUPERVISED learning algorithm?',
          options: ['Linear Regression', 'Random Forest Classifier', 'K-Means Clustering', 'Support Vector Machine (SVM)'],
          correctAnswer: 2,
          explanation: 'K-Means clustering partitions unlabeled data points into distinct clusters based on similarity.'
        },
        {
          id: 'ml-4',
          question: 'What is the purpose of k-fold cross-validation?',
          options: [
            'To generate synthetic features from raw data.',
            'To assess model generalization and reduce variance in validation performance estimates by rotating train/validation splits.',
            'To speed up model training by discarding 80% of data.',
            'To replace hyperparameter tuning.'
          ],
          correctAnswer: 1,
          explanation: 'K-fold cross-validation rotates training and validation partitions to ensure robust, unbiased validation.'
        }
      ]
    }
  },

  async init() {
    const container = document.getElementById('test-view');
    if (!container) return;

    // Check if URL has a specific skill parameter (e.g. #test?skill=SQL)
    const hash = window.location.hash || '';
    const queryPart = hash.includes('?') ? hash.split('?')[1] : '';
    const urlParams = new URLSearchParams(queryPart);
    const targetSkill = urlParams.get('skill');

    // Check for saved in-progress test in LocalStorage
    const savedState = api.getTestState();

    if (targetSkill && (!savedState || savedState.skill.toLowerCase() !== targetSkill.toLowerCase())) {
      await this.startTest(targetSkill.toLowerCase());
      return;
    }

    if (savedState && savedState.questions && savedState.questions.length > 0) {
      if (savedState.submitted && savedState.result) {
        this.renderResult(savedState.result);
        return;
      }
      // Resume in-progress test from LocalStorage
      this.resumeTest(savedState);
      return;
    }

    // Default: Render the Test Hub selection screen
    await this.renderTestHub();
  },

  async renderTestHub() {
    this.stopTimer();
    const container = document.getElementById('test-view');
    if (!container) return;

    const testScores = api.getTestScores();

    // Default categories list
    const tests = [
      { id: 'sql', skill: 'SQL', title: 'SQL & Relational Databases', icon: '🗄️', duration: '15 Mins', questions: 10, level: 'Intermediate', desc: 'Master SELECT queries, complex JOINs, GROUP BY aggregations, window functions, and indexing.' },
      { id: 'python', skill: 'Python', title: 'Python for Data & Code', icon: '🐍', duration: '15 Mins', questions: 10, level: 'Intermediate', desc: 'Core data structures, list comprehensions, lambda functions, generators, and Pandas DataFrame manipulation.' },
      { id: 'powerbi', skill: 'Power BI', title: 'Power BI & Visualization', icon: '📊', duration: '15 Mins', questions: 10, level: 'Intermediate', desc: 'Star schema modeling, DAX measures, CALCULATE filtering, Power Query ETL, and executive dashboards.' },
      { id: 'machine-learning', skill: 'Machine Learning', title: 'Machine Learning & Models', icon: '🤖', duration: '15 Mins', questions: 10, level: 'Intermediate', desc: 'Supervised vs unsupervised algorithms, overfitting prevention, precision/recall, and cross-validation.' },
      { id: 'webdev', skill: 'Web Development', title: 'Web Development & APIs', icon: '🌐', duration: '15 Mins', questions: 10, level: 'Intermediate', desc: 'JavaScript ES6+, DOM events, asynchronous promises, REST APIs, and responsive layout styling.' }
    ];

    container.innerHTML = `
      <div class="container section-padding">
        <div class="section-header">
          <h2>SkillSync Technical Assessment Center</h2>
          <p>Verify your technical skills with targeted assessments, identify exact skill gaps, and get instant recommended video lessons.</p>
        </div>

        <!-- Assessment Hub Banner -->
        <div class="card mb-24" style="background:var(--bg-hero); border-color:var(--sky-blue-border); padding:24px 28px;">
          <div class="flex-between" style="flex-wrap:wrap; gap:16px;">
            <div>
              <span class="badge badge-match" style="margin-bottom:8px;">🎯 Skill Verification</span>
              <h3 style="font-size:1.5rem; color:var(--primary-deep-blue); margin-bottom:6px;">Ready to Test Your Knowledge?</h3>
              <p style="color:var(--text-muted); max-width:620px;">
                Passing score is <strong>70%</strong>. Your results and answers are saved in your browser localStorage, persisted across refreshes, and directly mapped to your Skill Gap roadmap.
              </p>
            </div>
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="background:#ffffff; border:1px solid var(--border-card); border-radius:var(--radius-md); padding:12px 18px; text-align:center;">
                <span style="font-size:1.6rem; font-weight:800; color:var(--primary-deep-blue); display:block;">${testScores.length}</span>
                <span style="font-size:0.8rem; color:var(--text-light); text-transform:uppercase; font-weight:700;">Completed Tests</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Available Tests Grid -->
        <h3 style="font-size:1.3rem; margin-bottom:16px; color:var(--primary-deep-blue);">Select an Assessment</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:20px; margin-bottom:36px;">
          ${tests.map(t => {
            const lastAttempt = testScores.find(s => (s.skill || '').toLowerCase() === t.skill.toLowerCase());
            return `
              <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; height:100%; transition:transform 0.2s, box-shadow 0.2s; border-radius:var(--radius-lg);">
                <div>
                  <div class="flex-between mb-12">
                    <div style="font-size:32px;">${t.icon}</div>
                    <span class="badge ${lastAttempt ? (lastAttempt.passed ? 'badge-match' : 'badge-gap') : 'badge-blue'}">
                      ${lastAttempt ? `${lastAttempt.scorePercentage}% ${lastAttempt.passed ? '✓ Passed' : '! Needs Practice'}` : t.level}
                    </span>
                  </div>
                  <h3 style="font-size:1.2rem; color:var(--primary-deep-blue); margin-bottom:8px;">${t.title}</h3>
                  <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:16px; line-height:1.5;">${t.desc}</p>
                </div>

                <div>
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:var(--text-light); margin-bottom:16px; border-top:1px solid var(--border-subtle); padding-top:12px;">
                    <span>⏱️ Duration: <strong>${t.duration}</strong></span>
                    <span>📝 Questions: <strong>${t.questions} Qs</strong></span>
                  </div>
                  <button class="btn btn-primary btn-block" onclick="testModule.startTest('${t.id}')">
                    ${lastAttempt ? '🔄 Retake Assessment' : 'Start Assessment →'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Past Test History (LocalStorage) -->
        ${testScores.length > 0 ? `
          <div class="card" style="padding:20px 24px;">
            <div class="flex-between mb-16">
              <h3 style="font-size:1.2rem; color:var(--primary-deep-blue);">Your Assessment History</h3>
              <button class="btn btn-outline btn-sm" onclick="testModule.clearHistory()">Clear History</button>
            </div>
            <div style="overflow-x:auto;">
              <table style="width:100%; border-collapse:collapse; font-size:0.9rem;">
                <thead>
                  <tr style="border-bottom:2px solid var(--border-subtle); text-align:left; color:var(--text-light);">
                    <th style="padding:10px 12px;">Skill</th>
                    <th style="padding:10px 12px;">Score</th>
                    <th style="padding:10px 12px;">Status</th>
                    <th style="padding:10px 12px;">Correct / Total</th>
                    <th style="padding:10px 12px;">Date</th>
                    <th style="padding:10px 12px; text-align:right;">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${testScores.map((s, idx) => `
                    <tr style="border-bottom:1px solid var(--border-subtle);">
                      <td style="padding:12px; font-weight:700; color:var(--primary-deep-blue);">${s.skill}</td>
                      <td style="padding:12px; font-weight:800; color:${s.passed ? 'var(--skill-match-green)' : 'var(--skill-gap-amber-dark)'};">${s.scorePercentage}%</td>
                      <td style="padding:12px;">
                        <span class="badge ${s.passed ? 'badge-match' : 'badge-gap'}">${s.passed ? '✓ Verified' : '! Gap Identified'}</span>
                      </td>
                      <td style="padding:12px;">${s.correctCount} / ${s.totalQuestions}</td>
                      <td style="padding:12px; color:var(--text-light);">${new Date(s.date).toLocaleDateString()}</td>
                      <td style="padding:12px; text-align:right;">
                        <button class="btn btn-outline btn-sm" style="padding:4px 10px; font-size:0.8rem;" onclick="testModule.viewSavedResult(${idx})">View Review</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  },

  async startTest(skillId) {
    const cleanId = (skillId || 'sql').toLowerCase();
    
    // Attempt to fetch from API or fallback to built-in question bank
    let testData = null;
    try {
      const res = await api.get(`/tests/${cleanId}`);
      if (res && res.test && res.test.questions && res.test.questions.length > 0) {
        testData = res.test;
      }
    } catch (e) {
      console.warn('API test fetch fallback to built-in bank:', e.message);
    }

    if (!testData || !testData.questions || testData.questions.length === 0) {
      testData = this.fallbackQuestionBank[cleanId] || this.fallbackQuestionBank.sql;
    }

    this.activeTest = {
      id: testData.id || cleanId,
      skill: testData.skill || 'SQL',
      title: testData.title || `${testData.skill} Assessment`,
      durationMinutes: testData.durationMinutes || 15,
      questions: testData.questions,
      answers: {},
      startedAt: Date.now(),
      submitted: false
    };

    this.currentQuestionIndex = 0;
    this.timeRemainingSeconds = (this.activeTest.durationMinutes || 15) * 60;

    // Persist active test state in LocalStorage
    this.saveStateToLocalStorage();

    // Start timer & render question
    this.startTimer();
    this.renderQuestionScreen();
  },

  resumeTest(savedState) {
    this.activeTest = savedState;
    this.currentQuestionIndex = savedState.currentQuestionIndex || 0;
    this.timeRemainingSeconds = savedState.timeRemainingSeconds || (15 * 60);

    this.startTimer();
    this.renderQuestionScreen();
  },

  saveStateToLocalStorage() {
    if (!this.activeTest) return;
    const state = {
      ...this.activeTest,
      currentQuestionIndex: this.currentQuestionIndex,
      timeRemainingSeconds: this.timeRemainingSeconds
    };
    api.setTestState(state);
  },

  startTimer() {
    this.stopTimer();
    this.timerInterval = setInterval(() => {
      this.timeRemainingSeconds--;
      this.updateTimerDisplay();

      if (this.timeRemainingSeconds % 5 === 0) {
        this.saveStateToLocalStorage();
      }

      if (this.timeRemainingSeconds <= 0) {
        this.stopTimer();
        api.showToast('Time is up! Submitting your test automatically...', 'warning');
        this.submitTest();
      }
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  updateTimerDisplay() {
    const timerElem = document.getElementById('test-timer-display');
    if (!timerElem) return;

    const mins = Math.floor(Math.max(0, this.timeRemainingSeconds) / 60);
    const secs = Math.max(0, this.timeRemainingSeconds) % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    timerElem.textContent = formatted;
    if (this.timeRemainingSeconds <= 120) {
      timerElem.style.color = '#ef4444';
      timerElem.style.borderColor = '#fca5a5';
    } else {
      timerElem.style.color = 'var(--primary-deep-blue)';
      timerElem.style.borderColor = 'var(--sky-blue-border)';
    }
  },

  renderQuestionScreen() {
    const container = document.getElementById('test-view');
    if (!container || !this.activeTest) return;

    const qList = this.activeTest.questions || [];
    const total = qList.length;
    if (total === 0) {
      this.renderTestHub();
      return;
    }

    const currentQ = qList[this.currentQuestionIndex] || qList[0];
    const selectedAnswer = this.activeTest.answers[currentQ.id] !== undefined
      ? this.activeTest.answers[currentQ.id]
      : (this.activeTest.answers[this.currentQuestionIndex] !== undefined ? this.activeTest.answers[this.currentQuestionIndex] : null);

    const answeredCount = Object.keys(this.activeTest.answers).length;
    const progressPct = Math.round(((this.currentQuestionIndex + 1) / total) * 100);

    const isFirst = this.currentQuestionIndex === 0;
    const isLast = this.currentQuestionIndex === total - 1;

    container.innerHTML = `
      <div class="container section-padding" style="max-width:880px;">
        <!-- Header Bar with Timer & Title -->
        <div class="card mb-20" style="padding:16px 20px; border-radius:var(--radius-lg); background:#ffffff;">
          <div class="flex-between" style="flex-wrap:wrap; gap:12px;">
            <div>
              <span class="badge badge-plan">${this.activeTest.skill} Assessment</span>
              <h2 style="font-size:1.35rem; color:var(--primary-deep-blue); margin-top:4px;">${this.activeTest.title}</h2>
            </div>

            <!-- Timer & Actions -->
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="display:flex; align-items:center; gap:6px; background:var(--sky-blue-light); border:1px solid var(--sky-blue-border); padding:6px 14px; border-radius:24px;">
                <span style="font-size:16px;">⏱️</span>
                <span id="test-timer-display" style="font-weight:800; font-size:1.1rem; color:var(--primary-deep-blue); font-family:monospace;">
                  --:--
                </span>
              </div>
              <button class="btn btn-outline btn-sm" onclick="testModule.cancelTest()" title="Quit Test">Exit</button>
            </div>
          </div>

          <!-- Progress Bar -->
          <div style="margin-top:16px;">
            <div class="flex-between" style="font-size:0.85rem; color:var(--text-light); margin-bottom:6px;">
              <span>Question <strong>${this.currentQuestionIndex + 1}</strong> of <strong>${total}</strong></span>
              <span><strong>${answeredCount}</strong> of <strong>${total}</strong> answered</span>
            </div>
            <div class="metric-progress-bar" style="height:6px;">
              <div class="progress-fill" style="width:${progressPct}%; background:var(--primary-deep-blue);"></div>
            </div>
          </div>
        </div>

        <!-- Question Palette / Quick Jump Dots -->
        <div class="card mb-20" style="padding:12px 18px; border-radius:var(--radius-md);">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:0.8rem; font-weight:700; color:var(--text-light); text-transform:uppercase; margin-right:4px;">Questions:</span>
            ${qList.map((q, idx) => {
              const hasAnswer = this.activeTest.answers[q.id] !== undefined || this.activeTest.answers[idx] !== undefined;
              const isCurrent = idx === this.currentQuestionIndex;
              let dotBg = '#f1f5f9';
              let dotColor = '#475569';
              let border = '1px solid #cbd5e1';

              if (hasAnswer) {
                dotBg = '#e0f2fe';
                dotColor = '#0369a1';
                border = '1px solid #7dd3fc';
              }
              if (isCurrent) {
                dotBg = 'var(--primary-deep-blue)';
                dotColor = '#ffffff';
                border = '1px solid var(--primary-deep-blue)';
              }

              return `
                <button type="button" onclick="testModule.goToQuestion(${idx})" style="width:32px; height:32px; border-radius:8px; background:${dotBg}; color:${dotColor}; border:${border}; font-weight:700; font-size:0.82rem; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all 0.15s ease;">
                  ${idx + 1}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Question Card -->
        <div class="card mb-24" style="padding:28px; border-radius:var(--radius-lg); box-shadow:var(--shadow-subtle);">
          <div style="font-size:0.85rem; font-weight:700; color:var(--sky-blue); text-transform:uppercase; margin-bottom:8px;">
            Question ${this.currentQuestionIndex + 1}
          </div>
          <h3 style="font-size:1.25rem; color:var(--text-main); line-height:1.6; margin-bottom:24px;">
            ${currentQ.question}
          </h3>

          <!-- Options List -->
          <div class="test-options-container" style="display:flex; flex-direction:column; gap:12px;">
            ${currentQ.options.map((opt, optIdx) => {
              const isSelected = selectedAnswer === optIdx;
              const letter = String.fromCharCode(65 + optIdx); // A, B, C, D
              return `
                <div class="test-option-item ${isSelected ? 'selected' : ''}" onclick="testModule.selectOption(${optIdx})" style="display:flex; align-items:center; gap:14px; padding:14px 18px; border:2px solid ${isSelected ? 'var(--primary-deep-blue)' : 'var(--border-card)'}; background:${isSelected ? 'var(--sky-blue-light)' : '#ffffff'}; border-radius:var(--radius-md); cursor:pointer; transition:all 0.15s ease;">
                  <div style="width:28px; height:28px; border-radius:50%; border:2px solid ${isSelected ? 'var(--primary-deep-blue)' : '#94a3b8'}; background:${isSelected ? 'var(--primary-deep-blue)' : '#ffffff'}; color:${isSelected ? '#ffffff' : '#64748b'}; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:0.85rem; flex-shrink:0;">
                    ${letter}
                  </div>
                  <div style="font-size:0.98rem; color:${isSelected ? 'var(--primary-deep-blue)' : 'var(--text-main)'}; font-weight:${isSelected ? '600' : '400'}; line-height:1.4;">
                    ${opt}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Navigation Buttons: Previous, Next, Submit -->
        <div class="flex-between" style="flex-wrap:wrap; gap:12px;">
          <button class="btn btn-outline" onclick="testModule.prevQuestion()" ${isFirst ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>
            ← Previous Question
          </button>

          <div style="display:flex; gap:12px;">
            ${!isLast ? `
              <button class="btn btn-primary" onclick="testModule.nextQuestion()">
                Next Question →
              </button>
            ` : ''}

            <button class="btn btn-primary" style="background:${isLast ? 'var(--skill-match-green)' : 'var(--primary-deep-blue)'}; border-color:${isLast ? 'var(--skill-match-green)' : 'var(--primary-deep-blue)'};" onclick="testModule.confirmSubmit()">
              ✓ Submit Assessment
            </button>
          </div>
        </div>
      </div>
    `;

    this.updateTimerDisplay();
  },

  selectOption(optIdx) {
    if (!this.activeTest) return;
    const currentQ = this.activeTest.questions[this.currentQuestionIndex];
    this.activeTest.answers[currentQ.id] = optIdx;
    this.activeTest.answers[this.currentQuestionIndex] = optIdx;

    // Immediately persist to LocalStorage
    this.saveStateToLocalStorage();

    // Re-render current question screen to reflect selection
    this.renderQuestionScreen();
  },

  nextQuestion() {
    if (!this.activeTest) return;
    if (this.currentQuestionIndex < this.activeTest.questions.length - 1) {
      this.currentQuestionIndex++;
      this.saveStateToLocalStorage();
      this.renderQuestionScreen();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  prevQuestion() {
    if (!this.activeTest) return;
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
      this.saveStateToLocalStorage();
      this.renderQuestionScreen();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  goToQuestion(idx) {
    if (!this.activeTest) return;
    if (idx >= 0 && idx < this.activeTest.questions.length) {
      this.currentQuestionIndex = idx;
      this.saveStateToLocalStorage();
      this.renderQuestionScreen();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  confirmSubmit() {
    if (!this.activeTest) return;
    const total = this.activeTest.questions.length;
    const answeredCount = Object.keys(this.activeTest.answers).filter(k => !isNaN(Number(k))).length || Object.keys(this.activeTest.answers).length;

    if (answeredCount < total) {
      const unanswered = total - answeredCount;
      if (!confirm(`You have ${unanswered} unanswered question(s). Are you sure you want to submit your assessment now?`)) {
        return;
      }
    }

    this.submitTest();
  },

  async submitTest() {
    this.stopTimer();
    if (!this.activeTest) return;

    const testId = this.activeTest.id;
    const skill = this.activeTest.skill;
    const answers = this.activeTest.answers;
    const timeSpentSeconds = ((this.activeTest.durationMinutes || 15) * 60) - Math.max(0, this.timeRemainingSeconds);

    let evaluationResult = null;

    // Try backend evaluation first
    try {
      const res = await api.post('/tests/submit', {
        testId,
        skill,
        answers,
        timeSpentSeconds
      });
      if (res && res.result) {
        evaluationResult = res.result;
      }
    } catch (e) {
      console.warn('Backend test evaluation error, falling back to local evaluation:', e.message);
    }

    // Local evaluation fallback (offline/localStorage resilience)
    if (!evaluationResult) {
      let correctCount = 0;
      const totalQuestions = this.activeTest.questions.length;
      const review = [];

      this.activeTest.questions.forEach((q, idx) => {
        const userAnswer = answers[q.id] !== undefined ? Number(answers[q.id]) : (answers[idx] !== undefined ? Number(answers[idx]) : -1);
        const isCorrect = userAnswer === q.correctAnswer;
        if (isCorrect) correctCount++;

        review.push({
          id: q.id,
          index: idx,
          question: q.question,
          options: q.options,
          userAnswer,
          userAnswerText: userAnswer >= 0 && q.options[userAnswer] ? q.options[userAnswer] : 'No answer selected',
          correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : 0,
          correctAnswerText: q.options[q.correctAnswer !== undefined ? q.correctAnswer : 0],
          isCorrect,
          explanation: q.explanation || 'Verified correct answer based on industry best practices.'
        });
      });

      const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
      const passed = scorePercentage >= 70;

      evaluationResult = {
        testId,
        skill,
        title: this.activeTest.title,
        totalQuestions,
        correctCount,
        incorrectCount: totalQuestions - correctCount,
        scorePercentage,
        passed,
        timeSpentSeconds,
        submittedAt: new Date().toISOString(),
        review
      };
    }

    // Save test score to LocalStorage history
    api.saveTestScore(evaluationResult);

    // Save submitted state to LocalStorage so refresh preserves the result
    this.activeTest.submitted = true;
    this.activeTest.result = evaluationResult;
    api.setTestState(this.activeTest);

    // Toast
    if (evaluationResult.passed) {
      api.showToast(`🎉 Passed with ${evaluationResult.scorePercentage}%! Skill verified.`, 'success');
    } else {
      api.showToast(`Score: ${evaluationResult.scorePercentage}%. Review answers & lessons below.`, 'warning');
    }

    // Render result screen
    this.renderResult(evaluationResult);
  },

  renderResult(res) {
    const container = document.getElementById('test-view');
    if (!container) return;

    const mins = Math.floor((res.timeSpentSeconds || 0) / 60);
    const secs = (res.timeSpentSeconds || 0) % 60;
    const timeFormatted = `${mins}m ${secs}s`;

    container.innerHTML = `
      <div class="container section-padding" style="max-width:880px;">
        <!-- Result Score Card -->
        <div class="card mb-24" style="background:#ffffff; border-radius:var(--radius-lg); padding:32px; text-align:center; box-shadow:var(--shadow-subtle);">
          <div style="font-size:48px; margin-bottom:12px;">${res.passed ? '🏆' : '📚'}</div>
          
          <span class="badge ${res.passed ? 'badge-match' : 'badge-gap'}" style="font-size:0.95rem; padding:6px 16px; margin-bottom:12px;">
            ${res.passed ? '✓ Skill Verified & Mastered' : '! Skill Gap Identified — Learning Required'}
          </span>

          <h2 style="font-size:2rem; color:var(--primary-deep-blue); margin-bottom:8px;">
            ${res.title || `${res.skill} Assessment`}
          </h2>
          <p style="color:var(--text-muted); font-size:1.05rem; margin-bottom:24px;">
            ${res.passed 
              ? `Outstanding performance! You successfully demonstrated mastery of ${res.skill}.`
              : `You scored ${res.scorePercentage}%. With focused practice and the recommended lessons below, you will close this skill gap quickly.`}
          </p>

          <!-- Score Metrics Row -->
          <div style="display:flex; justify-content:center; gap:20px; flex-wrap:wrap; margin-bottom:28px;">
            <div style="background:var(--bg-body); border:1px solid var(--border-card); border-radius:var(--radius-md); padding:16px 24px; min-width:140px;">
              <span style="font-size:2.2rem; font-weight:800; color:${res.passed ? 'var(--skill-match-green)' : 'var(--skill-gap-amber-dark)'}; display:block;">
                ${res.scorePercentage}%
              </span>
              <span style="font-size:0.8rem; color:var(--text-light); text-transform:uppercase; font-weight:700;">Final Score</span>
            </div>

            <div style="background:var(--bg-body); border:1px solid var(--border-card); border-radius:var(--radius-md); padding:16px 24px; min-width:140px;">
              <span style="font-size:2.2rem; font-weight:800; color:var(--skill-match-green); display:block;">
                ${res.correctCount} / ${res.totalQuestions}
              </span>
              <span style="font-size:0.8rem; color:var(--text-light); text-transform:uppercase; font-weight:700;">Correct Answers</span>
            </div>

            <div style="background:var(--bg-body); border:1px solid var(--border-card); border-radius:var(--radius-md); padding:16px 24px; min-width:140px;">
              <span style="font-size:2.2rem; font-weight:800; color:var(--primary-deep-blue); display:block;">
                ${timeFormatted}
              </span>
              <span style="font-size:0.8rem; color:var(--text-light); text-transform:uppercase; font-weight:700;">Time Taken</span>
            </div>
          </div>

          <!-- Action Buttons -->
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
            <button class="btn btn-outline" onclick="testModule.resetAndRetake('${res.testId || res.skill}')">
              🔄 Retake Assessment
            </button>
            <a href="#youtube" class="btn btn-primary" onclick="youtube.filterBySkill('${res.skill}')">
              📺 Watch Recommended ${res.skill} Lessons
            </a>
            <a href="#roadmap" class="btn btn-outline">
              📅 View Learning Roadmap
            </a>
            <button class="btn btn-outline" onclick="testModule.exitToHub()">
              All Assessments Hub
            </button>
          </div>
        </div>

        <!-- Detailed Question Review Accordion -->
        <h3 style="font-size:1.3rem; color:var(--primary-deep-blue); margin-bottom:16px;">
          Question-by-Question Detailed Review (${res.review ? res.review.length : 0} Questions)
        </h3>

        <div style="display:flex; flex-direction:column; gap:16px;">
          ${(res.review || []).map((q, idx) => {
            return `
              <div class="card" style="padding:20px; border-left:5px solid ${q.isCorrect ? 'var(--skill-match-green)' : 'var(--skill-gap-amber)'}; border-radius:var(--radius-md);">
                <div class="flex-between mb-8">
                  <span style="font-size:0.82rem; font-weight:700; color:var(--text-light); text-transform:uppercase;">
                    Question ${idx + 1}
                  </span>
                  <span class="badge ${q.isCorrect ? 'badge-match' : 'badge-gap'}">
                    ${q.isCorrect ? '✓ Correct' : '✕ Incorrect'}
                  </span>
                </div>

                <h4 style="font-size:1.05rem; color:var(--text-main); line-height:1.5; margin-bottom:14px;">
                  ${q.question}
                </h4>

                <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px; font-size:0.92rem;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-weight:700; color:${q.isCorrect ? 'var(--skill-match-green)' : '#ef4444'};">Your Answer:</span>
                    <span>${q.userAnswerText}</span>
                  </div>

                  ${!q.isCorrect ? `
                    <div style="display:flex; align-items:center; gap:8px;">
                      <span style="font-weight:700; color:var(--skill-match-green);">Correct Answer:</span>
                      <span>${q.correctAnswerText}</span>
                    </div>
                  ` : ''}
                </div>

                <!-- Explanation Box -->
                <div style="background:#f8fafc; border:1px solid var(--border-subtle); border-radius:6px; padding:10px 14px; font-size:0.88rem; color:var(--text-muted); line-height:1.5;">
                  <strong style="color:var(--primary-deep-blue); display:block; margin-bottom:2px;">Explanation:</strong>
                  ${q.explanation}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewSavedResult(historyIndex) {
    const history = api.getTestScores();
    const result = history[historyIndex];
    if (result) {
      this.renderResult(result);
    }
  },

  resetAndRetake(skillId) {
    api.clearTestState();
    this.startTest(skillId);
  },

  cancelTest() {
    if (confirm('Are you sure you want to exit this assessment? Your progress will remain saved in LocalStorage.')) {
      this.stopTimer();
      this.renderTestHub();
    }
  },

  exitToHub() {
    api.clearTestState();
    this.renderTestHub();
  },

  clearHistory() {
    if (confirm('Clear your past assessment history from LocalStorage?')) {
      api.storageRemove('skillsync_test_scores');
      api.showToast('Test history cleared.', 'info');
      this.renderTestHub();
    }
  }
};

window.testModule = testModule;
