const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// Curated Technical Test Question Bank
const testBank = [
  {
    id: 'sql',
    skill: 'SQL',
    title: 'SQL & Relational Databases Assessment',
    description: 'Test your proficiency in SQL queries, table joins, aggregate functions, subqueries, and indexing.',
    durationMinutes: 15,
    level: 'Intermediate',
    questions: [
      {
        id: 'sql-1',
        question: 'Which SQL clause is used to filter groups of rows returned by a GROUP BY clause?',
        options: [
          'WHERE',
          'HAVING',
          'ORDER BY',
          'FILTER'
        ],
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
        explanation: 'An INNER JOIN returns only rows where the join condition is met in both tables. A LEFT JOIN returns all records from the left table and matching rows from the right table (filling NULLs for non-matches).'
      },
      {
        id: 'sql-3',
        question: 'Which SQL aggregate function computes the total number of non-NULL values in a column?',
        options: [
          'SUM(column_name)',
          'COUNT(column_name)',
          'TOTAL(column_name)',
          'AVG(column_name)'
        ],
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
        options: [
          'DROP TABLE table_name;',
          'TRUNCATE TABLE table_name;',
          'REMOVE ALL FROM table_name;',
          'CLEAR TABLE table_name;'
        ],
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
        options: [
          'ROW_NUMBER()',
          'RANK()',
          'DENSE_RANK()',
          'NTILE()'
        ],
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
        options: [
          'CONTAINS',
          'EXISTS',
          'ANY_MATCH',
          'IN_LIST'
        ],
        correctAnswer: 1,
        explanation: 'EXISTS evaluates to TRUE as soon as the inner subquery returns at least one matching row.'
      }
    ]
  },
  {
    id: 'python',
    skill: 'Python',
    title: 'Python for Data Analysis & Programming',
    description: 'Evaluate core Python fundamentals, data structures, list comprehensions, lambda functions, and Pandas operations.',
    durationMinutes: 15,
    level: 'Intermediate',
    questions: [
      {
        id: 'py-1',
        question: 'Which of the following Python data types is IMMUTABLE?',
        options: [
          'List',
          'Dictionary',
          'Tuple',
          'Set'
        ],
        correctAnswer: 2,
        explanation: 'Tuples are immutable in Python; their elements cannot be modified, added, or removed after creation.'
      },
      {
        id: 'py-2',
        question: 'What does the expression [x**2 for x in range(5) if x % 2 == 0] evaluate to?',
        options: [
          '[0, 1, 4, 9, 16]',
          '[0, 4, 16]',
          '[1, 9]',
          '[4, 16]'
        ],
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
        explanation: '.loc accesses rows and columns by their labels/index names, while .iloc accesses them by integer position indices (0, 1, 2...).'
      },
      {
        id: 'py-4',
        question: 'What keyword is used in Python to create a generator function that produces values on-the-fly?',
        options: [
          'return',
          'yield',
          'generate',
          'produce'
        ],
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
        options: [
          '<class \'int\'>',
          '<class \'function\'>',
          '<class \'lambda\'>',
          '<class \'expression\'>'
        ],
        correctAnswer: 1,
        explanation: 'In Python, anonymous functions created with the lambda keyword are instances of the standard function class.'
      },
      {
        id: 'py-7',
        question: 'Which method efficiently merges two Pandas DataFrames based on a shared key column?',
        options: [
          'df1.append(df2)',
          'pd.merge(df1, df2, on=\'key\')',
          'df1.combine(df2)',
          'pd.concat_keys(df1, df2)'
        ],
        correctAnswer: 1,
        explanation: 'pd.merge() performs database-style joins on DataFrames matching on designated key column(s).'
      },
      {
        id: 'py-8',
        question: 'What is the time complexity of looking up a key in a standard Python dictionary on average?',
        options: [
          'O(1) - Constant time',
          'O(log n) - Logarithmic time',
          'O(n) - Linear time',
          'O(n^2) - Quadratic time'
        ],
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
          'A shallow copy constructs a new collection and populates it with references to the original child objects; a deep copy recursively copies all child objects.',
          'Shallow copies are only allowed for numeric data types.',
          'There is no difference in modern versions of Python.'
        ],
        correctAnswer: 1,
        explanation: 'copy.copy() creates a shallow copy where nested objects are referenced; copy.deepcopy() recursively duplicates all nested objects.'
      }
    ]
  },
  {
    id: 'powerbi',
    skill: 'Power BI',
    title: 'Power BI & Data Visualization Assessment',
    description: 'Assess business intelligence concepts, DAX measures, data modeling, star schemas, and dashboard design principles.',
    durationMinutes: 15,
    level: 'Intermediate',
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
        explanation: 'Calculated columns are computed row-by-row during data load and stored in the VertiPaq engine. Measures are calculated dynamically in response to slicers and visuals.'
      },
      {
        id: 'pbi-3',
        question: 'Which DAX function overrides or modifies the filter context of a calculation?',
        options: [
          'FILTER',
          'CALCULATE',
          'SUMX',
          'LOOKUPVALUE'
        ],
        correctAnswer: 1,
        explanation: 'CALCULATE() evaluates an expression under modified filter contexts and is the cornerstone of DAX modeling.'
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
        explanation: 'RELATED(Table[Column]) traverses an established relationship from the \'many\' side to fetch a value from the \'one\' side.'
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
        explanation: 'Power Query handles data ingestion, cleansing, transformation, and shaping (M language) before loading into the data model.'
      },
      {
        id: 'pbi-6',
        question: 'Why should bidirectional cross-filtering be used sparingly in Power BI models?',
        options: [
          'It is unsupported in Power BI Desktop.',
          'It can introduce performance degradation and ambiguous relationship paths that produce incorrect results.',
          'It limits charts to only 5 data points.',
          'It requires a Power BI Premium Per Capacity license.'
        ],
        correctAnswer: 1,
        explanation: 'Bidirectional filtering can create ambiguous relationship loops and cause severe query engine slowdowns.'
      },
      {
        id: 'pbi-7',
        question: 'Which DAX iterator function computes the sum of an expression evaluated for every row in a table?',
        options: [
          'SUM()',
          'SUMX()',
          'TOTAL()',
          'AGGREGATE()'
        ],
        correctAnswer: 1,
        explanation: 'SUMX(Table, Expression) is an iterator function that evaluates an expression for every row of a table and sums the results.'
      },
      {
        id: 'pbi-8',
        question: 'What is a KPI card visual typically used for in executive dashboards?',
        options: [
          'Displaying raw database logs line by line.',
          'Displaying a high-level metric value, target goal, and trend over time at a glance.',
          'Running custom Python machine learning scripts.',
          'Connecting to external REST APIs directly.'
        ],
        correctAnswer: 1,
        explanation: 'A KPI visual presents current performance compared against a defined target and historical trend indicator.'
      },
      {
        id: 'pbi-9',
        question: 'What is the function of Drillthrough in Power BI?',
        options: [
          'Exporting the underlying database into CSV files.',
          'Allowing users to right-click a data point to navigate to a focused detail page filtered specifically for that selection.',
          'Speeding up data refresh times by skipping transformations.',
          'Merging two unrelated data models together.'
        ],
        correctAnswer: 1,
        explanation: 'Drillthrough allows report consumers to navigate from high-level summaries into granular contextual reports.'
      },
      {
        id: 'pbi-10',
        question: 'What does the DAX expression DIVIDE(num, den, 0) achieve?',
        options: [
          'Divides two numbers and automatically rounds to the nearest integer.',
          'Safe division that gracefully returns 0 instead of throwing a divide-by-zero error if den is 0 or blank.',
          'Multiplies the numerator by 100.',
          'Performs modulo division.'
        ],
        correctAnswer: 1,
        explanation: 'DIVIDE() provides safe division with an optional alternate result (0 here) to prevent divide-by-zero errors.'
      }
    ]
  },
  {
    id: 'machine-learning',
    skill: 'Machine Learning',
    title: 'Machine Learning & Predictive Modeling',
    description: 'Test your understanding of supervised vs. unsupervised algorithms, evaluation metrics, overfitting, and model validation.',
    durationMinutes: 15,
    level: 'Intermediate',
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
        question: 'Which metric is best suited for evaluating a classification model with highly imbalanced classes (e.g., fraud detection where 99% of samples are legitimate)?',
        options: [
          'Overall Accuracy',
          'Precision, Recall, and F1-Score (or PR-AUC)',
          'Mean Squared Error (MSE)',
          'R-Squared (R²)'
        ],
        correctAnswer: 1,
        explanation: 'Accuracy is misleading on imbalanced datasets (a naive model predicting all non-fraud gets 99% accuracy). Precision, Recall, and F1-Score give true performance on the positive class.'
      },
      {
        id: 'ml-3',
        question: 'Which of the following is an UNSUPERVISED learning algorithm?',
        options: [
          'Linear Regression',
          'Random Forest Classifier',
          'K-Means Clustering',
          'Support Vector Machine (SVM)'
        ],
        correctAnswer: 2,
        explanation: 'K-Means clustering finds natural groupings in unlabeled data without target labels.'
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
        explanation: 'K-fold cross-validation divides the dataset into k folds, training and evaluating k times to ensure robust, unbiased validation.'
      },
      {
        id: 'ml-5',
        question: 'What is the difference between L1 (Lasso) and L2 (Ridge) regularization?',
        options: [
          'L1 adds the sum of absolute weights to the loss and can drive coefficients to exactly zero (feature selection); L2 adds the sum of squared weights and shrinks coefficients smoothly.',
          'L2 is only used for classification; L1 is only used for clustering.',
          'L1 increases the number of features, while L2 reduces them.',
          'There is no mathematical difference.'
        ],
        correctAnswer: 0,
        explanation: 'L1 (Lasso) penalizes absolute weights and induces sparsity (coefficients can become 0). L2 (Ridge) penalizes squared weights and shrinks them toward zero without zeroing out.'
      },
      {
        id: 'ml-6',
        question: 'What does the Confusion Matrix term "False Positive" represent?',
        options: [
          'A sample that is truly positive and correctly predicted positive.',
          'A sample that is truly negative but incorrectly predicted as positive.',
          'A sample that is truly positive but incorrectly predicted as negative.',
          'A sample with missing feature values.'
        ],
        correctAnswer: 1,
        explanation: 'A False Positive (Type I error) occurs when the actual ground truth is negative, but the model incorrectly classifies it as positive.'
      },
      {
        id: 'ml-7',
        question: 'Why is feature scaling (like StandardScaler or MinMaxScaler) critical for distance-based algorithms such as KNN and SVM?',
        options: [
          'Features with larger numerical scales will dominate distance metrics and skew the model predictions.',
          'It is required by the Python interpreter for syntax compliance.',
          'It converts continuous features into categorical strings.',
          'It prevents null values from being uploaded.'
        ],
        correctAnswer: 0,
        explanation: 'Algorithms based on Euclidean distance are sensitive to magnitude; unscaled features with large ranges disproportionately dominate the calculated distances.'
      },
      {
        id: 'ml-8',
        question: 'What is the primary difference between Bagging (e.g., Random Forest) and Boosting (e.g., XGBoost)?',
        options: [
          'Bagging trains models independently in parallel and averages their predictions; Boosting trains models sequentially, where each new model learns to correct the errors of previous models.',
          'Bagging is only for regression; Boosting is only for clustering.',
          'Boosting always trains in parallel across GPUs; Bagging only runs on a single CPU.',
          'Random Forest is a boosting model, while Gradient Boosting is a bagging model.'
        ],
        correctAnswer: 0,
        explanation: 'Bagging trains diverse independent base estimators in parallel and averages them. Boosting trains sequentially, assigning higher weights to previously misclassified observations.'
      },
      {
        id: 'ml-9',
        question: 'What does ROC-AUC measure in binary classification?',
        options: [
          'The exact accuracy at the 0.5 probability threshold.',
          'The model\'s capability to discriminate between positive and negative classes across all possible decision thresholds.',
          'The time required to train the model in seconds.',
          'The percentage of missing data in the target vector.'
        ],
        correctAnswer: 1,
        explanation: 'ROC-AUC measures the Area Under the Receiver Operating Characteristic curve, evaluating ranking and discriminatory power across all thresholds.'
      },
      {
        id: 'ml-10',
        question: 'What is data leakage (or target leakage) in machine learning?',
        options: [
          'When database credentials are exposed in open-source repositories.',
          'When information from the target or test set inadvertently influences model training, leading to unrealistically optimistic validation results.',
          'When training data contains duplicate rows.',
          'When a pipeline runs out of GPU memory.'
        ],
        correctAnswer: 1,
        explanation: 'Data leakage happens when features contain information that would not be legitimately available at inference time, distorting model generalization.'
      }
    ]
  },
  {
    id: 'webdev',
    skill: 'Web Development',
    title: 'Frontend & Full-Stack Web Development',
    description: 'Test your understanding of JavaScript ES6+, DOM manipulation, asynchronous programming, APIs, and modern CSS.',
    durationMinutes: 15,
    level: 'Intermediate',
    questions: [
      {
        id: 'web-1',
        question: 'What is the key difference between let, const, and var in modern JavaScript?',
        options: [
          'var is block-scoped, while let and const are function-scoped.',
          'let and const are block-scoped, while var is function-scoped; const also prevents reassigning the variable identifier.',
          'let is immutable; const is mutable.',
          'There is no difference in ES6+.'
        ],
        correctAnswer: 1,
        explanation: 'let and const respect block scope ({...}), unlike var which is function-scoped. const also prevents variable reassignment.'
      },
      {
        id: 'web-2',
        question: 'What does the JavaScript event loop do?',
        options: [
          'It iterates over arrays in synchronous for-loops.',
          'It monitors the Call Stack and Callback/Microtask Queue, pushing pending tasks to the stack when it becomes empty.',
          'It compiles JavaScript into machine code at runtime.',
          'It handles CSS style calculations on the GPU.'
        ],
        correctAnswer: 1,
        explanation: 'The event loop continuously checks if the Call Stack is empty, moving completed asynchronous callbacks and promises from queues into the stack.'
      },
      {
        id: 'web-3',
        question: 'What is the purpose of the async and await keywords in JavaScript?',
        options: [
          'They force code to run in multi-threaded worker threads.',
          'They allow writing asynchronous, Promise-based code in a clean, sequential, synchronous-looking style.',
          'They cancel running network requests after 5 seconds.',
          'They prevent any errors from ever being thrown.'
        ],
        correctAnswer: 1,
        explanation: 'async/await is syntactic sugar over Promises, enabling cleaner asynchronous code flow and easier error handling with try/catch.'
      },
      {
        id: 'web-4',
        question: 'Which HTTP status code signifies that the requested resource was successfully created on the server?',
        options: [
          '200 OK',
          '201 Created',
          '204 No Content',
          '301 Moved Permanently'
        ],
        correctAnswer: 1,
        explanation: 'HTTP 201 Created indicates that the request succeeded and resulted in the creation of a new resource.'
      },
      {
        id: 'web-5',
        question: 'What is CORS (Cross-Origin Resource Sharing) in web browsers?',
        options: [
          'A database protocol for synchronizing distributed servers.',
          'A security mechanism that allows or restricts web applications running at one origin from requesting resources from a different origin.',
          'A CSS preprocessor for compiling Sass files.',
          'A package manager alternative to npm.'
        ],
        correctAnswer: 1,
        explanation: 'CORS is a browser security standard using HTTP headers to tell browsers whether requests across different origins (domains/ports) are permitted.'
      },
      {
        id: 'web-6',
        question: 'How do you prevent a form submission from causing a full page reload in client-side JavaScript?',
        options: [
          'event.stopReload();',
          'event.preventDefault();',
          'event.cancelBubble();',
          'window.stop();'
        ],
        correctAnswer: 1,
        explanation: 'event.preventDefault() suppresses the default browser action, allowing single-page applications to handle submissions via JavaScript.'
      },
      {
        id: 'web-7',
        question: 'What is the main difference between localStorage and sessionStorage in the browser?',
        options: [
          'localStorage data persists until explicitly cleared; sessionStorage data is deleted when the browser tab or session is closed.',
          'localStorage can only store numbers; sessionStorage stores strings.',
          'sessionStorage can hold up to 500MB; localStorage holds 5MB.',
          'localStorage is sent with every HTTP request to the server.'
        ],
        correctAnswer: 0,
        explanation: 'localStorage persists indefinitely across browser restarts, whereas sessionStorage is cleared when the current tab/window is closed.'
      },
      {
        id: 'web-8',
        question: 'What is the difference between == and === in JavaScript?',
        options: [
          '== performs type coercion before comparison; === checks equality without type conversion (strict equality).',
          '=== checks memory pointers, while == checks value contents.',
          '== is used for numbers, while === is used for strings.',
          'They are completely identical in modern V8 engines.'
        ],
        correctAnswer: 0,
        explanation: '== compares after converting both operands to a common type; === requires both value and type to match identically.'
      },
      {
        id: 'web-9',
        question: 'What is the purpose of the CSS property display: flex; on a container?',
        options: [
          'It positions elements relative to the browser viewport only.',
          'It establishes a flexible box formatting context, enabling one-dimensional layout, alignment, and space distribution among child items.',
          'It converts all child elements into inline images.',
          'It disables responsive media queries.'
        ],
        correctAnswer: 1,
        explanation: 'Flexbox provides efficient layout and alignment of items in either rows or columns, adapting gracefully to different screen dimensions.'
      },
      {
        id: 'web-10',
        question: 'What does the Array.prototype.map() method return in JavaScript?',
        options: [
          'A single aggregated value calculated across all elements.',
          'A new array containing the results of calling the provided function on every element in the calling array.',
          'The original array mutated in place.',
          'A boolean indicating if all elements passed a test.'
        ],
        correctAnswer: 1,
        explanation: 'map() returns a brand new array populated with the results of applying the callback function to each element of the source array without mutating it.'
      }
    ]
  }
];

// GET /api/tests - List all available test modules
router.get('/', (req, res) => {
  const summaries = testBank.map(t => ({
    id: t.id,
    skill: t.skill,
    title: t.title,
    description: t.description,
    durationMinutes: t.durationMinutes,
    level: t.level,
    questionCount: t.questions.length
  }));

  res.json({
    success: true,
    tests: summaries
  });
});

// GET /api/tests/:testId - Get test questions (with student options)
router.get('/:testId', (req, res) => {
  const testId = req.params.testId.toLowerCase();
  const test = testBank.find(t => t.id === testId || t.skill.toLowerCase() === testId);

  if (!test) {
    return res.status(404).json({
      success: false,
      message: `Test for '${req.params.testId}' not found.`
    });
  }

  // Return questions with options (omit correctAnswer for integrity during active test)
  const clientQuestions = test.questions.map((q, idx) => ({
    id: q.id,
    index: idx,
    question: q.question,
    options: q.options
  }));

  res.json({
    success: true,
    test: {
      id: test.id,
      skill: test.skill,
      title: test.title,
      description: test.description,
      durationMinutes: test.durationMinutes,
      level: test.level,
      questionCount: test.questions.length,
      questions: clientQuestions
    }
  });
});

// POST /api/tests/submit - Submit test answers and calculate score
router.post('/submit', (req, res) => {
  try {
    const { testId, skill, answers = {}, timeSpentSeconds = 0 } = req.body;

    const test = testBank.find(t => t.id === (testId || '').toLowerCase() || t.skill.toLowerCase() === (skill || '').toLowerCase());

    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found.' });
    }

    let correctCount = 0;
    const totalQuestions = test.questions.length;
    const review = [];

    test.questions.forEach((q, idx) => {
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
        correctAnswer: q.correctAnswer,
        correctAnswerText: q.options[q.correctAnswer],
        isCorrect,
        explanation: q.explanation
      });
    });

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    const passed = scorePercentage >= 70;

    const result = {
      testId: test.id,
      skill: test.skill,
      title: test.title,
      totalQuestions,
      correctCount,
      incorrectCount: totalQuestions - correctCount,
      scorePercentage,
      passed,
      timeSpentSeconds,
      submittedAt: new Date().toISOString(),
      review
    };

    res.json({
      success: true,
      message: passed ? `Congratulations! You scored ${scorePercentage}% and verified your ${test.skill} skill.` : `You scored ${scorePercentage}%. Review explanations and recommended lessons below to bridge your skill gap.`,
      result
    });
  } catch (err) {
    console.error('Error submitting test:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = { router, testBank };
