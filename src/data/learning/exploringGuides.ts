import type { LearningTopicGuide } from './types'

export const EXPLORING_GUIDES: LearningTopicGuide[] = [
  {
    slug: 'sql',
    skillId: 'sql-fundamentals',
    code: 'EXP-01',
    title: 'SQL Fundamentals',
    subtitle: 'Querying, filtering, and organizing structured relational tables',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    intro:
      'I am starting to explore SQL to understand how applications store, filter, and retrieve structured records reliably rather than keeping everything in temporary memory.',
    whatIHaveLearned: [
      'How relational tables organize data into typed columns and row records',
      'Basic SELECT, FROM, WHERE, and ORDER BY query structure',
    ],
    currentlyPractising: [
      'Writing simple queries to filter and sort sample student/course datasets',
      'Understanding PRIMARY KEY and FOREIGN KEY relationships',
    ],
    whatIWillLearnNext: [
      'INNER JOIN and LEFT JOIN across multiple related tables',
      'Aggregate functions (COUNT, AVG) with GROUP BY and HAVING',
    ],
    sections: [
      {
        id: 'select-and-where',
        index: '01',
        title: 'Reading & Filtering Data (SELECT / WHERE)',
        status: 'learned',
        summary: 'Retrieving only the exact columns and rows an application needs.',
        paragraphs: [
          'SQL (Structured Query Language) declares what data you want rather than writing manual loops over files. Learning to write explicit column lists instead of SELECT * keeps queries predictable.',
        ],
        codeExamples: [
          {
            title: 'Querying & Sorting Student Modules',
            filename: 'basics.sql',
            language: 'sql',
            code: `SELECT module_code, title, status
FROM study_modules
WHERE category = 'Currently Learning'
ORDER BY module_code ASC;`,
            lineByLine: [
              { lines: 'Line 1', note: 'Selects three explicit columns from the table.' },
              { lines: 'Line 2', note: 'Specifies the target relational table.' },
              { lines: 'Line 3', note: 'Filters rows matching the active category.' },
              { lines: 'Line 4', note: 'Sorts matching rows ascending by module_code.' },
            ],
            expectedOutput: `LRN-01 | Java | Currently Learning\nLRN-02 | Object-Oriented Programming | Currently Learning`,
          },
        ],
      },
      {
        id: 'joins-and-aggregates',
        index: '02',
        title: 'Relationships & Joins (Roadmap)',
        status: 'next',
        summary: 'Combining normalized tables cleanly without duplicating data.',
        paragraphs: [
          'Next I want to practise linking separate tables (for example, students and enrolled courses) using foreign keys and JOIN clauses.',
        ],
      },
    ],
  },
  {
    slug: 'databases',
    skillId: 'database-concepts',
    code: 'EXP-02',
    title: 'Database Concepts',
    subtitle: 'Data persistence, schemas, keys, and integrity foundations',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    intro:
      'Beyond writing individual SQL queries, I am exploring the core concepts behind databases—why schemas exist, how keys prevent broken links, and how persistent storage backs real applications.',
    whatIHaveLearned: [
      'Difference between volatile in-memory variables and durable disk persistence',
      'Role of primary keys to uniquely identify every record',
    ],
    currentlyPractising: [
      'Sketching small entity-relationship tables for student practice ideas',
    ],
    whatIWillLearnNext: [
      'Normalization basics (1NF, 2NF, 3NF) to reduce duplicate data',
      'How indexes speed up lookups and basic transaction ACID ideas',
    ],
    sections: [
      {
        id: 'schemas-and-keys',
        index: '01',
        title: 'Schemas, Primary Keys & Foreign Keys',
        status: 'learned',
        summary: 'Enforcing data accuracy at the storage layer instead of hoping inputs are valid.',
        paragraphs: [
          'A database schema defines types, NOT NULL constraints, and unique identifiers. Primary keys guarantee every row is uniquely addressable, while foreign keys keep cross-table references valid.',
        ],
        comparisonCards: [
          {
            label: 'Primary Key',
            badge: 'IDENTITY',
            description: 'Uniquely identifies each row in a table (never null, never duplicated).',
          },
          {
            label: 'Foreign Key',
            badge: 'RELATIONSHIP',
            description: 'Links a row in one table to an existing primary key in another table.',
          },
        ],
      },
      {
        id: 'normalization-and-acid',
        index: '02',
        title: 'Normalization & Transactions (Next)',
        status: 'next',
        summary: 'Avoiding update anomalies and ensuring multi-step writes succeed together.',
        paragraphs: [
          'As I study backend development, learning how transactions prevent partial failures (for example, debiting one account without crediting another) is high on my list.',
        ],
      },
    ],
  },
  {
    slug: 'backend',
    skillId: 'backend-dev',
    code: 'EXP-03',
    title: 'Backend Development',
    subtitle: 'Server responsibilities, input validation, security, and request lifecycles',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    intro:
      'I am exploring backend development to understand what happens after a user submits a form or clicks a button—how servers receive requests, protect secret keys, validate input, and return structured responses.',
    whatIHaveLearned: [
      'Client vs server boundary: why secrets and API keys must never live in browser JS',
      'Why servers must re-validate and sanitize every incoming payload',
    ],
    currentlyPractising: [
      'Reading request/response lifecycles like the /api/contact endpoint in this portfolio',
      'Understanding environment variables (.env) and rate limiting basics',
    ],
    whatIWillLearnNext: [
      'Building small REST backends from scratch and connecting them to a SQL database',
      'Authentication fundamentals (sessions, hashing passwords safely)',
    ],
    sections: [
      {
        id: 'client-vs-server',
        index: '01',
        title: 'The Client–Server Security Boundary',
        status: 'learned',
        summary: 'Anything shipped to the browser is public; sensitive logic and secrets belong on the server.',
        paragraphs: [
          'Even if frontend JavaScript validates an email or hides a button, anyone can send raw HTTP requests directly to an API endpoint. That is why validation, sanitization, rate limiting, and secret API keys must always reside on the server.',
        ],
        keyPoints: [
          'Never embed private API keys in frontend bundles.',
          'Validate and sanitize every field server-side before forwarding or storing it.',
          'Return clear, honest status codes without leaking internal stack traces.',
        ],
      },
      {
        id: 'request-lifecycle',
        index: '02',
        title: 'Tracing an HTTP Request Handler',
        status: 'practising',
        summary: 'Method check → rate limit → input validation → service call → structured JSON response.',
        paragraphs: [
          'Studying clean layered handlers—where HTTP parsing, validation, and external service providers stay separated behind interfaces—shows how maintainable backends stay testable.',
        ],
        codeExamples: [
          {
            title: 'Conceptual Layered Request Flow',
            filename: 'request-flow.txt',
            language: 'text',
            code: `1. Verify HTTP method (POST only; otherwise 405)
2. Check IP rate limit (reject excess with 429)
3. Validate & sanitize payload (400 if invalid)
4. Delegate to provider-independent service
5. Return explicit JSON status (200 live/demo or 502 error)`,
            lineByLine: [
              { lines: 'Steps 1–2', note: 'Rejects unsupported methods and abusive traffic early.' },
              { lines: 'Step 3', note: 'Ensures only clean, bounded data reaches business logic.' },
              { lines: 'Steps 4–5', note: 'Keeps external providers swappable without touching route code.' },
            ],
            expectedOutput: `HTTP 200 OK { "ok": true, "mode": "demo" }`,
          },
        ],
      },
    ],
  },
  {
    slug: 'api',
    skillId: 'api-fundamentals',
    code: 'EXP-04',
    title: 'API Fundamentals',
    subtitle: 'HTTP methods, JSON contracts, status codes, and client-server communication',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    intro:
      'APIs are the contracts connecting interfaces, servers, and external services. I am exploring how HTTP requests, JSON payloads, and meaningful status codes allow systems written in different languages to talk reliably.',
    whatIHaveLearned: [
      'Core HTTP methods (GET for reading, POST for creating/submitting, PUT/PATCH, DELETE)',
      'Reading common status code groups (2xx success, 4xx client error, 5xx server error)',
    ],
    currentlyPractising: [
      'Inspecting JSON request/response payloads in browser DevTools Network tab',
      'Handling loading, success, and failure states gracefully in frontend callers',
    ],
    whatIWillLearnNext: [
      'Designing clean REST resource endpoints and testing APIs systematically',
      'Pagination, query filtering, and API authentication headers',
    ],
    sections: [
      {
        id: 'http-and-status-codes',
        index: '01',
        title: 'HTTP Methods & Status Codes',
        status: 'learned',
        summary: 'Communicating intent and outcome clearly across every request.',
        paragraphs: [
          'HTTP status codes give clients an immediate machine-readable signal of what happened—whether input was invalid (400), rate-limited (429), missing (404), or processed (200).',
        ],
        comparisonCards: [
          {
            label: '200 / 201 OK',
            badge: 'SUCCESS',
            description: 'Request succeeded; response body carries requested data or confirmation.',
          },
          {
            label: '400 Bad Request',
            badge: 'CLIENT ERROR',
            description: 'Validation failed—return helpful per-field error details.',
          },
          {
            label: '429 Too Many Requests',
            badge: 'RATE LIMIT',
            description: 'Client exceeded request quota; respect Retry-After headers.',
          },
          {
            label: '502 / 500 Server Error',
            badge: 'SERVER ERROR',
            description: 'Upstream or internal failure; surface a safe fallback message.',
          },
        ],
      },
      {
        id: 'json-contracts',
        index: '02',
        title: 'JSON Contracts & Fetch Handling',
        status: 'practising',
        summary: 'Sending structured JSON and handling timeouts or offline errors cleanly.',
        paragraphs: [
          'Practising how a frontend calls an API endpoint with Content-Type: application/json, guards against hanging requests with AbortController, and never fakes success when a call fails.',
        ],
        codeExamples: [
          {
            title: 'Structured JSON POST Request',
            filename: 'api-call.js',
            language: 'javascript',
            code: `const response = await fetch('/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, email, subject, message }),
});

const data = await response.json();`,
            lineByLine: [
              { lines: 'Line 2', note: 'Uses POST because the request submits new message data.' },
              { lines: 'Line 3', note: 'Declares JSON media type so the server parses the body properly.' },
              { lines: 'Line 7', note: 'Parses structured JSON feedback for the UI.' },
            ],
            expectedOutput: `{ "ok": true, "mode": "demo", "code": "DEMO_MODE" }`,
          },
        ],
      },
    ],
  },
]
