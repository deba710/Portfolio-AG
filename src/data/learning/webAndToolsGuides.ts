import type { LearningTopicGuide } from './types'

export const WEB_AND_TOOLS_GUIDES: LearningTopicGuide[] = [
  {
    slug: 'oop',
    skillId: 'oop',
    code: 'CS-01',
    title: 'Object-Oriented Programming',
    subtitle: 'Organizing programs around cohesive state, behavior, and clear boundaries',
    category: 'Computer science',
    focusLabel: 'Currently Learning',
    intro:
      'Alongside Java syntax, I am learning Object-Oriented Programming so my code moves beyond single giant main() methods into clean, modular abstractions that mirror real entities.',
    whatIHaveLearned: [
      'Difference between a class blueprint and an object instance in memory',
      'Encapsulating fields behind private visibility and validated methods',
      'How constructors establish valid initial object state',
    ],
    currentlyPractising: [
      'Breaking small console problems into interacting classes',
      'Choosing clear method responsibilities and avoiding public mutable fields',
    ],
    whatIWillLearnNext: [
      'Composition vs inheritance trade-offs in multi-class programs',
      'Polymorphic interfaces and basic design patterns',
    ],
    sections: [
      {
        id: 'mental-model',
        index: '01',
        title: 'Classes, State & Responsibility',
        status: 'learned',
        summary: 'Bundling related data and behavior together while keeping invariants safe.',
        paragraphs: [
          'Procedural scripts work well for tiny tasks, but once data and rules grow, passing raw arrays and variables everywhere gets fragile. OOP groups an entity’s state (fields) and allowed operations (methods) inside one boundary.',
        ],
        keyPoints: [
          'Cohesion: each class should model one clear responsibility.',
          'Invariants: methods enforce rules so object data never becomes invalid.',
        ],
      },
      {
        id: 'four-pillars',
        index: '02',
        title: 'The Four Pillars in Practice',
        status: 'practising',
        summary: 'Encapsulation, Inheritance, Polymorphism, and Abstraction at a beginner-honest level.',
        paragraphs: [
          'Right now I practise Encapsulation daily in Java exercises, and I am beginning to connect Inheritance, Polymorphism, and Abstraction to real code rather than memorizing textbook definitions.',
        ],
        comparisonCards: [
          {
            label: 'Encapsulation',
            badge: 'PRACTISING',
            description: 'Hide internal fields with private and expose safe operations.',
          },
          {
            label: 'Abstraction',
            badge: 'EXPLORING',
            description: 'Depend on what an object can do (interfaces) instead of internal details.',
          },
          {
            label: 'Inheritance',
            badge: 'EXPLORING',
            description: 'Reuse shared structure carefully via is-a parent-child relationships.',
          },
          {
            label: 'Polymorphism',
            badge: 'UP NEXT',
            description: 'Treat specialized subclasses uniformly through a shared parent contract.',
          },
        ],
        codeExamples: [
          {
            title: 'Cohesive Task Item Class',
            filename: 'StudyTask.java',
            language: 'java',
            code: `public class StudyTask {
    private final String title;
    private boolean done;

    public StudyTask(String title) {
        this.title = title;
        this.done = false;
    }

    public void markDone() {
        this.done = true;
    }

    public String statusLine() {
        return (done ? "[x] " : "[ ] ") + title;
    }
}`,
            lineByLine: [
              {
                lines: 'Lines 2–3',
                note: 'State is encapsulated as private so external callers must use markDone().',
              },
              {
                lines: 'Lines 5–8',
                note: 'Constructor guarantees every task starts with a title and done = false.',
              },
              {
                lines: 'Lines 14–16',
                note: 'Formats object state cleanly for console output without exposing raw fields.',
              },
            ],
            expectedOutput: `[ ] Practise Java loops\n[x] Practise Java loops`,
          },
        ],
      },
    ],
  },
  {
    slug: 'fundamentals',
    skillId: 'prog-fundamentals',
    code: 'CS-02',
    title: 'Programming Fundamentals',
    subtitle: 'Problem decomposition, dry-run tracing, control flow, and clean logic',
    category: 'Computer science',
    focusLabel: 'Currently Learning',
    intro:
      'Before any framework or syntax shortcut, solid programming comes down to breaking a problem into small predictable steps, tracing variables by hand, and handling edge cases calmly.',
    whatIHaveLearned: [
      'Breaking tasks into inputs, processing steps, and outputs before writing code',
      'Tracing variable values through loops and conditional branches on paper',
    ],
    currentlyPractising: [
      'Writing small single-purpose functions and methods with clear names',
      'Testing edge cases like empty arrays, zero, and boundary conditions',
    ],
    whatIWillLearnNext: [
      'Recursion basics, time/space complexity intuition, and foundational data structures',
    ],
    sections: [
      {
        id: 'decomposition',
        index: '01',
        title: 'Problem Decomposition & Dry-Run Tracing',
        status: 'learned',
        summary: 'Thinking through state transitions before touching the keyboard.',
        paragraphs: [
          'Walking through a loop iteration by iteration on paper reveals off-by-one bugs and wrong accumulator initialization immediately.',
        ],
        codeExamples: [
          {
            title: 'Two-Pointer Palindrome Check (Dry-Run Friendly)',
            filename: 'PalindromeCheck.java',
            language: 'java',
            code: `public class PalindromeCheck {
    static boolean isPalindrome(String text) {
        int left = 0;
        int right = text.length() - 1;
        while (left < right) {
            if (text.charAt(left) != text.charAt(right)) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isPalindrome("level"));
        System.out.println(isPalindrome("java"));
    }
}`,
            lineByLine: [
              { lines: 'Lines 3–4', note: 'Starts two index pointers at the outer ends of the string.' },
              { lines: 'Lines 5–11', note: 'Compares inward pair-by-pair; returns false immediately on mismatch.' },
              { lines: 'Line 12', note: 'Returns true only if every mirrored pair matched.' },
            ],
            expectedOutput: `true\nfalse`,
          },
        ],
      },
      {
        id: 'edge-cases',
        index: '02',
        title: 'Boundary Discipline & Complexity Intuition',
        status: 'practising',
        summary: 'Checking empty inputs, single-element cases, and loop bounds intentionally.',
        paragraphs: [
          'Practising writing defensive boundary checks first so small helper methods never crash on empty or unexpected inputs.',
        ],
      },
    ],
  },
  {
    slug: 'javascript',
    skillId: 'js-fundamentals',
    code: 'PRG-02',
    title: 'JavaScript Fundamentals',
    subtitle: 'Adding logic, events, and dynamic behavior inside the browser',
    category: 'Programming',
    focusLabel: 'Currently Learning',
    intro:
      'While HTML structures content and CSS shapes layout, JavaScript brings interactivity to life. I am focusing on solid language fundamentals before leaning heavily on abstractions.',
    whatIHaveLearned: [
      'let vs const declarations, primitive types, arrays, and plain objects',
      'Writing reusable functions, arrow syntax, and array iteration basics',
      'Selecting DOM nodes and responding to click/input events',
    ],
    currentlyPractising: [
      'Form validation logic and clean event listener management',
      'Using fetch() with async/await to read JSON responses safely',
    ],
    whatIWillLearnNext: [
      'Closures, scope nuances, and modular ES imports',
      'Error handling patterns in asynchronous browser workflows',
    ],
    sections: [
      {
        id: 'variables-functions',
        index: '01',
        title: 'Values, Functions & Immutability Habits',
        status: 'learned',
        summary: 'Defaulting to const, avoiding accidental globals, and writing pure helper functions.',
        paragraphs: [
          'Unlike Java, JavaScript is dynamically typed—variables can hold any value at runtime. That flexibility makes quick UI prototyping fast, while demanding careful discipline around null/undefined checks and strict equality (===).',
        ],
        keyPoints: [
          'Prefer const by default; use let only when reassignment is genuinely needed.',
          'Always use === instead of == to avoid surprising type coercion.',
        ],
      },
      {
        id: 'dom-and-events',
        index: '02',
        title: 'DOM Manipulation & Events',
        status: 'practising',
        summary: 'Updating visible UI state cleanly when a user interacts with inputs or buttons.',
        paragraphs: [
          'Practising how to query elements cleanly, attach event listeners, prevent default form reloads when validating locally, and update textContent safely (avoiding innerHTML for untrusted user strings).',
        ],
        codeExamples: [
          {
            title: 'Interactive Character Counter Helper',
            filename: 'counter.js',
            language: 'javascript',
            code: `const input = document.querySelector('#note');
const countLabel = document.querySelector('#count');

if (input && countLabel) {
  input.addEventListener('input', () => {
    const length = input.value.trim().length;
    countLabel.textContent = \`\${length} characters\`;
  });
}`,
            lineByLine: [
              {
                lines: 'Lines 1–2',
                note: 'Queries the textarea and counter span safely from the DOM.',
              },
              {
                lines: 'Line 4',
                note: 'Guards against null elements before attaching an event listener.',
              },
              {
                lines: 'Lines 5–8',
                note: 'Updates textContent on every input event without risking XSS.',
              },
            ],
            expectedOutput: `18 characters`,
          },
        ],
      },
      {
        id: 'async-basics',
        index: '03',
        title: 'Async Basics & Fetch',
        status: 'next',
        summary: 'Understanding Promises, async/await, and graceful network failure handling.',
        paragraphs: [
          'As I explore APIs and backends, understanding how fetch() returns a Promise—and why checking response.ok plus catching network errors matters—is a key bridge between frontend and server.',
        ],
      },
    ],
  },
  {
    slug: 'html',
    skillId: 'html',
    code: 'WEB-01',
    title: 'HTML & Semantic Structure',
    subtitle: 'Accessible document outlines, landmarks, and well-structured forms',
    category: 'Web development',
    focusLabel: 'Currently Learning',
    intro:
      'HTML is more than wrapping everything in <div> tags. I am learning to treat markup as the accessible foundation of every webpage—giving browsers, keyboards, and screen readers clear meaning.',
    whatIHaveLearned: [
      'Document head metadata, heading hierarchy (h1–h6), and semantic landmarks',
      'Accessible forms with explicit <label for="..."> associations and input types',
    ],
    currentlyPractising: [
      'Using <header>, <main>, <section>, <article>, and <footer> purposefully',
      'Adding ARIA attributes only where native semantics need extra clarity',
    ],
    whatIWillLearnNext: [
      'Native validation constraints, dialog patterns, and media optimization',
    ],
    sections: [
      {
        id: 'semantic-landmarks',
        index: '01',
        title: 'Semantic Landmarks & Hierarchy',
        status: 'learned',
        summary: 'Structuring content so every element communicates its role.',
        paragraphs: [
          'Semantic elements like <nav>, <main>, <article>, and <footer> make code vastly easier to read and allow assistive technologies to jump directly between sections.',
        ],
      },
      {
        id: 'accessible-forms',
        index: '02',
        title: 'Forms & Input Semantics',
        status: 'practising',
        summary: 'Pairing labels, required attributes, and error descriptions properly.',
        paragraphs: [
          'Practising real form patterns—explicit label bindings, appropriate input types like type="email", and linking validation feedback via aria-describedby.',
        ],
        codeExamples: [
          {
            title: 'Semantic Contact Field Markup',
            filename: 'form-snippet.html',
            language: 'html',
            code: `<label for="email">Email Address</label>
<input
  id="email"
  name="email"
  type="email"
  autocomplete="email"
  required
/>`,
            lineByLine: [
              {
                lines: 'Line 1',
                note: 'Binds the visible label to #email so clicking the label focuses the input.',
              },
              {
                lines: 'Lines 5–7',
                note: 'Provides email keyboard hints on mobile and native browser validation.',
              },
            ],
            expectedOutput: `(Accessible email input bound to "Email Address" label)`,
          },
        ],
      },
    ],
  },
  {
    slug: 'css',
    skillId: 'css',
    code: 'WEB-02',
    title: 'CSS Layout & Responsive Styling',
    subtitle: 'Flexbox, CSS Grid, fluid typography, and purposeful visual hierarchy',
    category: 'Web development',
    focusLabel: 'Currently Learning',
    intro:
      'CSS is where layout logic meets visual restraint. I am practising how to align elements cleanly across screen sizes without fragile fixed widths or magic numbers.',
    whatIHaveLearned: [
      'Box model (margin, border, padding, box-sizing: border-box)',
      '1D alignment with Flexbox and 2D layout tracks with CSS Grid',
      'CSS custom properties (variables) for consistent color & font tokens',
    ],
    currentlyPractising: [
      'Fluid sizing using clamp() and mobile-first responsive breakpoints',
      'Subtle transitions, focus-visible rings, and prefers-reduced-motion respect',
    ],
    whatIWillLearnNext: [
      'Container queries and cleaner component-level layout composition',
    ],
    sections: [
      {
        id: 'flexbox-and-grid',
        index: '01',
        title: 'Flexbox & CSS Grid',
        status: 'learned',
        summary: 'Choosing Flexbox for row/column distribution and Grid for structured two-axis layouts.',
        paragraphs: [
          'Understanding when to reach for display: flex (buttons, nav bars, stacked card internals) versus display: grid (multi-column responsive matrices and editorial page grids) eliminates most CSS layout frustration.',
        ],
      },
      {
        id: 'fluid-typography',
        index: '02',
        title: 'Fluid Typography & Custom Properties',
        status: 'practising',
        summary: 'Scaling headings smoothly between mobile and desktop without jarring jumps.',
        paragraphs: [
          'Practising clamp(min, preferred, max) alongside root design tokens so dark surfaces, warm contrast ink, and spacing stay consistent across pages.',
        ],
        codeExamples: [
          {
            title: 'Responsive Grid + Fluid Scale',
            filename: 'layout.css',
            language: 'css',
            code: `:root {
  --surface: #0b0b10;
  --accent: #d4a373;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}`,
            lineByLine: [
              {
                lines: 'Lines 1–4',
                note: 'Defines reusable color variables on :root.',
              },
              {
                lines: 'Lines 6–10',
                note: 'Creates a responsive grid that wraps automatically when space narrows below 260px.',
              },
            ],
            expectedOutput: `(Cards flow automatically into 1, 2, or 3 columns based on container width)`,
          },
        ],
      },
    ],
  },
  {
    slug: 'vscode',
    skillId: 'vscode',
    code: 'TLS-01',
    title: 'VS Code Workflow',
    subtitle: 'Organizing projects, integrated terminal habits, and debugging basics',
    category: 'Tools',
    focusLabel: 'Daily Tool',
    intro:
      'VS Code is my daily coding environment for Java exercises, HTML/CSS/JS experiments, and navigating larger project directories comfortably.',
    whatIHaveLearned: [
      'Integrated terminal navigation, multi-file search, and keyboard shortcuts',
      'Using language extensions and live diagnostics to spot syntax errors early',
    ],
    currentlyPractising: [
      'Stepping through code with breakpoints instead of relying solely on print statements',
      'Keeping clean workspace folder structures and formatting rules',
    ],
    whatIWillLearnNext: [
      'Custom launch configurations for Java debugging and task automation',
    ],
    sections: [
      {
        id: 'editor-discipline',
        index: '01',
        title: 'Workspace Navigation & Diagnostics',
        status: 'learned',
        summary: 'Moving fast with Ctrl+P, integrated terminal, and inline problem markers.',
        paragraphs: [
          'Using Ctrl+P to jump to files directly and reading the Problems panel before running code saves huge amounts of trial-and-error time.',
        ],
      },
      {
        id: 'debugging-habits',
        index: '02',
        title: 'Breakpoints & Integrated Terminal',
        status: 'practising',
        summary: 'Inspecting variable values step-by-step during loops and method calls.',
        paragraphs: [
          'Practising placing breakpoints inside Java loops and frontend scripts so I can observe exact variable states rather than guessing.',
        ],
        codeExamples: [
          {
            title: 'Everyday Terminal Checks in VS Code',
            filename: 'terminal.sh',
            language: 'bash',
            code: `java -version
javac Main.java && java Main
git status`,
            lineByLine: [
              { lines: 'Line 1', note: 'Verifies the active JDK version inside the workspace terminal.' },
              { lines: 'Line 2', note: 'Compiles and executes a Java file in one clean step.' },
              { lines: 'Line 3', note: 'Checks modified files before committing.' },
            ],
            expectedOutput: `openjdk version "25..."\nMain executed cleanly\nOn branch main`,
          },
        ],
      },
    ],
  },
  {
    slug: 'git',
    skillId: 'git',
    code: 'TLS-02',
    title: 'Git Version Control',
    subtitle: 'Tracking snapshots safely, reading diffs, and working with branches',
    category: 'Tools',
    focusLabel: 'Daily Tool',
    intro:
      'Learning Git early prevents losing working code and builds confidence to experiment freely—knowing I can inspect diffs or revert cleanly at any moment.',
    whatIHaveLearned: [
      'Initializing repositories, staging changes (git add), and writing clear commit messages',
      'Inspecting working tree changes with git status and git diff',
    ],
    currentlyPractising: [
      'Creating feature branches for isolated experiments and merging cleanly',
      'Using .gitignore to keep build artifacts and secret .env files out of history',
    ],
    whatIWillLearnNext: [
      'Resolving merge conflicts calmly and interactive rebase basics',
    ],
    sections: [
      {
        id: 'snapshot-workflow',
        index: '01',
        title: 'Working Tree → Staging → Commit',
        status: 'learned',
        summary: 'Understanding Git’s three-area model so commits stay focused and intentional.',
        paragraphs: [
          'Rather than dumping 30 unrelated edits into one "update" commit, staging specific files lets each commit tell a clear story of one change.',
        ],
        codeExamples: [
          {
            title: 'Clean Daily Commit Flow',
            filename: 'git-flow.sh',
            language: 'bash',
            code: `git status
git add src/data/portfolio.ts
git commit -m "Update learning notes for Java loops"`,
            lineByLine: [
              { lines: 'Line 1', note: 'Reviews untracked and modified files before staging.' },
              { lines: 'Line 2', note: 'Stages only the intended file into the index.' },
              { lines: 'Line 3', note: 'Records an atomic commit with a clear present-tense summary.' },
            ],
            expectedOutput: `[main 4a91c2e] Update learning notes for Java loops\n 1 file changed`,
          },
        ],
      },
      {
        id: 'branching-safety',
        index: '02',
        title: 'Branching & .gitignore Discipline',
        status: 'practising',
        summary: 'Isolating new work on branches and protecting secrets like .env from ever being tracked.',
        paragraphs: [
          'Practising switching branches cleanly with git switch -c and double-checking .gitignore rules whenever adding environment variables or dependencies.',
        ],
      },
    ],
  },
  {
    slug: 'github',
    skillId: 'github',
    code: 'TLS-03',
    title: 'GitHub & Open Collaboration',
    subtitle: 'Remote repositories, README documentation, and pull request workflows',
    category: 'Tools',
    focusLabel: 'Daily Tool',
    intro:
      'GitHub (@deba710) is where I host my code exercises, practise clear project READMEs, and prepare for team collaborations and hackathons.',
    whatIHaveLearned: [
      'Connecting local Git repositories to GitHub remotes and pushing commits',
      'Writing clear Markdown READMEs explaining how to run a project',
    ],
    currentlyPractising: [
      'Organizing repositories cleanly with .gitignore and .env.example templates',
      'Opening pull requests and reviewing diffs before merging',
    ],
    whatIWillLearnNext: [
      'Contributing small fixes to student/open-source repositories and GitHub Actions basics',
    ],
    sections: [
      {
        id: 'remote-sync',
        index: '01',
        title: 'Pushing & Syncing Remotes',
        status: 'learned',
        summary: 'Keeping local work backed up and synchronized with origin.',
        paragraphs: [
          'Understanding origin, upstream tracking branches, and pulling remote updates before pushing keeps collaborative work smooth.',
        ],
        codeExamples: [
          {
            title: 'Linking & Pushing to a Remote Repository',
            filename: 'github-sync.sh',
            language: 'bash',
            code: `git remote -v
git push -u origin main`,
            lineByLine: [
              { lines: 'Line 1', note: 'Confirms which GitHub remote URL is configured as origin.' },
              { lines: 'Line 2', note: 'Pushes local main branch and sets upstream tracking.' },
            ],
            expectedOutput: `origin  https://github.com/deba710/portfolio.git (fetch)\nBranch 'main' set up to track 'origin/main'.`,
          },
        ],
      },
      {
        id: 'prs-and-docs',
        index: '02',
        title: 'Documentation & Pull Requests',
        status: 'practising',
        summary: 'Treating clear documentation and honest commit histories as part of engineering.',
        paragraphs: [
          'Practising documenting setup steps, environment templates (.env.example), and clear descriptions so teammates can clone and run a repo on the first try.',
        ],
      },
    ],
  },
]
