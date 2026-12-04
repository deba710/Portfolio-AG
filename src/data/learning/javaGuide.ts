import type { LearningTopicGuide } from './types'

export const JAVA_GUIDE: LearningTopicGuide = {
  slug: 'java',
  skillId: 'java',
  code: 'LRN-01',
  title: 'Java Programming',
  subtitle: 'Platform-independent, strongly typed foundations for software engineering',
  category: 'Programming',
  focusLabel: 'Currently Learning',
  intro:
    'Java is my primary programming language in my first year of B.Tech CSE. I am using it to build disciplined habits around static typing, control flow, memory awareness, and Object-Oriented Programming—recording here what I understand clearly, what I am actively practising in code, and what lies next on my roadmap.',
  whatIHaveLearned: [
    'How JDK, JRE, and JVM work together from javac compilation to bytecode execution',
    'Primitive data types, reference types (String), type casting, and variable scoping',
    'Arithmetic, relational, and logical operators alongside if/else and switch control flow',
  ],
  currentlyPractising: [
    'Writing iterative logic with for, while, and enhanced for-each loops over 1D arrays',
    'Designing clean classes, object instances, and overloaded constructors',
    'Applying encapsulation with private fields, getters/setters, and access modifiers',
  ],
  whatIWillLearnNext: [
    'Deepening inheritance hierarchies, method overriding, and runtime polymorphism',
    'Abstract classes, interfaces, and exception handling (try / catch / custom exceptions)',
    'Java Collections Framework (ArrayList, HashMap) and file/stream I/O',
  ],
  sections: [
    {
      id: 'what-is-java',
      index: '01',
      title: 'What is Java?',
      status: 'learned',
      summary:
        'A general-purpose, class-based, strongly typed, and object-oriented language designed to run reliably across operating systems.',
      paragraphs: [
        'Created at Sun Microsystems in 1995 (and now stewarded by Oracle and the OpenJDK community), Java was designed around a straightforward promise: Write Once, Run Anywhere (WORA). Instead of compiling directly to CPU-specific machine instructions for a single OS, Java source files (.java) compile into platform-neutral bytecode (.class).',
        'Because every variable and method signature in Java has an explicit compile-time type, common mistakes are caught before a program even runs—which makes Java especially helpful when learning how large software systems stay predictable.',
      ],
      keyPoints: [
        'Statically & strongly typed: type mismatches are caught by the compiler early.',
        'Object-Oriented: programs are organized around classes and objects.',
        'Automatic memory management via Garbage Collection inside the JVM.',
      ],
    },
    {
      id: 'why-java-is-used',
      index: '02',
      title: 'Why is Java Used?',
      status: 'learned',
      summary:
        'Long-term backward compatibility, strict type safety, mature tooling, and high-throughput runtime performance.',
      paragraphs: [
        'Engineering teams rely on Java when systems must stay stable for years across large codebases. Its static type system makes refactoring safer, while the JVM’s Just-In-Time (JIT) compiler optimizes frequently executed code paths at runtime.',
        'For a student, Java also bridges academic fundamentals (algorithms, data structures, OOP) and practical industry software engineering without hiding core concepts like types or references.',
      ],
      keyPoints: [
        'Backwards compatibility across decades of Java LTS releases.',
        'Built-in concurrency primitives and rich standard library.',
        'Massive ecosystem of build tools, debuggers, and testing frameworks.',
      ],
    },
    {
      id: 'real-world-applications',
      index: '03',
      title: 'Real-World Applications',
      status: 'learned',
      summary:
        'Where Java runs in production today—from banking backends and Android ecosystems to developer tooling.',
      paragraphs: [
        'Even though I am currently writing small console programs and exercises, understanding where Java is used in industry motivates why learning its fundamentals properly matters.',
      ],
      comparisonCards: [
        {
          label: 'Enterprise & Banking Backends',
          badge: 'SERVER-SIDE',
          description:
            'Payment processors, clearing systems, and scalable microservices that demand strict reliability and transactional consistency.',
        },
        {
          label: 'Android Ecosystem',
          badge: 'MOBILE',
          description:
            'Core Android platform libraries and millions of existing mobile codebases rely heavily on Java alongside Kotlin.',
        },
        {
          label: 'Distributed Data & Tooling',
          badge: 'INFRASTRUCTURE',
          description:
            'Search engines, message brokers, and major IDEs / build tools run atop the JVM for cross-platform performance.',
        },
      ],
    },
    {
      id: 'jdk-jre-jvm',
      index: '04',
      title: 'Java Environment: JDK, JRE & JVM',
      status: 'learned',
      summary:
        'Understanding the three nested layers that turn human-readable .java source code into running instructions.',
      paragraphs: [
        'When setting up Java in VS Code, it is important to understand how the JDK, JRE, and JVM relate. Each layer wraps the next: JDK contains JRE plus developer tools, and JRE contains the JVM plus core runtime class libraries.',
      ],
      comparisonCards: [
        {
          label: 'JVM (Java Virtual Machine)',
          badge: 'EXECUTION ENGINE',
          description:
            'Reads compiled .class bytecode, verifies safety, translates/JIT-compiles instructions for the host OS/CPU, and runs garbage collection.',
        },
        {
          label: 'JRE (Java Runtime Environment)',
          badge: 'JVM + LIBRARIES',
          description:
            'Bundles the JVM with standard runtime classes (java.lang, java.util, etc.) required to run an already compiled Java program.',
        },
        {
          label: 'JDK (Java Development Kit)',
          badge: 'FULL DEV TOOLKIT',
          description:
            'Includes the JRE plus javac (compiler), javadoc, jar, and debugger tools needed to actually write and compile Java code.',
        },
      ],
      codeExamples: [
        {
          title: 'Compiling & Running from Terminal',
          filename: 'HelloJvm.java',
          language: 'java',
          code: `public class HelloJvm {
    public static void main(String[] args) {
        System.out.println("Compiled by javac -> Executed by JVM");
    }
}`,
          lineByLine: [
            {
              lines: 'Line 1',
              note: 'Declares a public class named HelloJvm; the filename must match HelloJvm.java.',
            },
            {
              lines: 'Line 2',
              note: 'Entry point method that the JVM invokes automatically when starting the program.',
            },
            {
              lines: 'Line 3',
              note: 'Calls System.out.println to print a line of text to standard output.',
            },
          ],
          expectedOutput: `$ javac HelloJvm.java\n$ java HelloJvm\nCompiled by javac -> Executed by JVM`,
        },
      ],
    },
    {
      id: 'variables-and-data-types',
      index: '05',
      title: 'Variables & Data Types',
      status: 'learned',
      summary:
        'Choosing between primitive value types and reference types, plus explicit vs implicit casting.',
      paragraphs: [
        'Java separates data into 8 primitive types (byte, short, int, long, float, double, char, boolean) stored directly as raw values, and reference types (like String, arrays, and custom objects) whose variables hold references to objects in memory.',
        'Narrowing a larger type (such as double to int) requires an explicit cast so you never lose fractional precision accidentally.',
      ],
      codeExamples: [
        {
          title: 'Primitive Types, String & Casting',
          filename: 'DataTypesDemo.java',
          language: 'java',
          code: `public class DataTypesDemo {
    public static void main(String[] args) {
        String student = "Debangan";
        int semester = 1;
        double cgpaGoal = 9.25;
        char gradeTarget = 'A';
        boolean activelyLearning = true;

        int roundedGoal = (int) cgpaGoal;

        System.out.println("Student: " + student + " | Sem: " + semester);
        System.out.println("Target Grade: " + gradeTarget + " | Active: " + activelyLearning);
        System.out.println("Exact: " + cgpaGoal + " | Cast to int: " + roundedGoal);
    }
}`,
          lineByLine: [
            {
              lines: 'Line 3',
              note: 'Declares a String reference variable storing immutable text.',
            },
            {
              lines: 'Lines 4–7',
              note: 'Declares primitive int, double (64-bit decimal), char (single UTF-16 character), and boolean values.',
            },
            {
              lines: 'Line 9',
              note: 'Explicit narrowing cast (int) truncates the .25 decimal part cleanly, yielding 9.',
            },
            {
              lines: 'Lines 11–13',
              note: 'Concatenates strings and primitives to inspect every stored value.',
            },
          ],
          expectedOutput: `Student: Debangan | Sem: 1\nTarget Grade: A | Active: true\nExact: 9.25 | Cast to int: 9`,
        },
      ],
    },
    {
      id: 'operators-and-conditionals',
      index: '06',
      title: 'Operators & Conditional Statements',
      status: 'learned',
      summary:
        'Combining arithmetic, relational, and logical operators to branch execution cleanly with if/else and switch.',
      paragraphs: [
        'Conditional statements let a program make decisions based on boolean expressions. Relational operators (<, >, ==, !=) compare values, while logical operators (&&, ||, !) combine multiple checks with short-circuit evaluation.',
      ],
      codeExamples: [
        {
          title: 'Attendance & Score Evaluator',
          filename: 'ConditionalsDemo.java',
          language: 'java',
          code: `public class ConditionalsDemo {
    public static void main(String[] args) {
        int score = 84;
        int attendancePct = 88;

        if (score >= 80 && attendancePct >= 75) {
            System.out.println("Status: Distinction Eligible");
        } else if (score >= 40 && attendancePct >= 75) {
            System.out.println("Status: Passed");
        } else {
            System.out.println("Status: Needs Review");
        }

        int labModule = 2;
        switch (labModule) {
            case 1 -> System.out.println("Lab Focus: Control Flow");
            case 2 -> System.out.println("Lab Focus: Loops & Arrays");
            default -> System.out.println("Lab Focus: General Practice");
        }
    }
}`,
          lineByLine: [
            {
              lines: 'Lines 3–4',
              note: 'Initializes integer score and attendance percentage variables.',
            },
            {
              lines: 'Lines 6–12',
              note: 'Evaluates both conditions with && (logical AND); first matching branch executes.',
            },
            {
              lines: 'Lines 14–19',
              note: 'Uses modern arrow switch syntax (no fall-through bugs) to select a lab focus.',
            },
          ],
          expectedOutput: `Status: Distinction Eligible\nLab Focus: Loops & Arrays`,
        },
      ],
    },
    {
      id: 'loops-and-arrays',
      index: '07',
      title: 'Loops & Arrays',
      status: 'practising',
      summary:
        'Iterating predictably over fixed-size indexed sequences using for, while, and enhanced for-each loops.',
      paragraphs: [
        'Arrays hold a fixed number of elements of the exact same type in contiguous indexed slots (0 to length - 1). Right now I am practising writing loop invariants carefully so I avoid off-by-one ArrayIndexOutOfBoundsException errors.',
      ],
      codeExamples: [
        {
          title: 'Computing Average & Highest Score in an Array',
          filename: 'ArrayStats.java',
          language: 'java',
          code: `public class ArrayStats {
    public static void main(String[] args) {
        int[] marks = {76, 89, 92, 68, 85};
        int sum = 0;
        int highest = marks[0];

        for (int i = 0; i < marks.length; i++) {
            sum += marks[i];
            if (marks[i] > highest) {
                highest = marks[i];
            }
        }

        double average = (double) sum / marks.length;
        System.out.println("Total: " + sum);
        System.out.println("Average: " + average);
        System.out.println("Highest: " + highest);
    }
}`,
          lineByLine: [
            {
              lines: 'Line 3',
              note: 'Creates and initializes a 5-element int array.',
            },
            {
              lines: 'Lines 4–5',
              note: 'Initializes accumulator sum to 0 and highest to the first element (marks[0]).',
            },
            {
              lines: 'Lines 7–12',
              note: 'Standard index-based for loop visits indices 0 through 4, accumulating sum and tracking max.',
            },
            {
              lines: 'Line 14',
              note: 'Casts sum to double before dividing so integer division does not drop decimals.',
            },
          ],
          expectedOutput: `Total: 410\nAverage: 82.0\nHighest: 92`,
        },
      ],
    },
    {
      id: 'classes-and-objects',
      index: '08',
      title: 'Classes & Objects',
      status: 'practising',
      summary:
        'Modeling real concepts as classes (blueprints) and instantiating independent objects in memory with new.',
      paragraphs: [
        'A class defines what attributes (fields) and behaviors (methods) a concept has, while an object is a concrete instance allocated on the heap using the new keyword. Each instance holds its own copy of instance fields.',
      ],
      codeExamples: [
        {
          title: 'Blueprint Class & Multiple Instances',
          filename: 'StudentCardApp.java',
          language: 'java',
          code: `class StudentProfile {
    String name;
    int year;

    void printBadge() {
        System.out.println(name + " — Year " + year + " CSE");
    }
}

public class StudentCardApp {
    public static void main(String[] args) {
        StudentProfile s1 = new StudentProfile();
        s1.name = "Debangan";
        s1.year = 1;

        StudentProfile s2 = new StudentProfile();
        s2.name = "Aarav";
        s2.year = 1;

        s1.printBadge();
        s2.printBadge();
    }
}`,
          lineByLine: [
            {
              lines: 'Lines 1–8',
              note: 'Defines the StudentProfile blueprint with two fields and one instance method.',
            },
            {
              lines: 'Lines 12–18',
              note: 'Allocates two distinct StudentProfile objects (s1 and s2) with independent state.',
            },
            {
              lines: 'Lines 20–21',
              note: 'Invokes printBadge() on each object; each reads its own name and year.',
            },
          ],
          expectedOutput: `Debangan — Year 1 CSE\nAarav — Year 1 CSE`,
        },
      ],
    },
    {
      id: 'constructors',
      index: '09',
      title: 'Constructors',
      status: 'practising',
      summary:
        'Initializing valid object state at creation time using parameterized and overloaded constructors with this.',
      paragraphs: [
        'Setting fields one-by-one after calling new leaves objects temporarily incomplete. Constructors run automatically during new ClassName(...) so objects start in a consistent state. Using this.field distinguishes instance fields from constructor parameters.',
      ],
      codeExamples: [
        {
          title: 'Constructor Overloading & this()',
          filename: 'CourseModuleDemo.java',
          language: 'java',
          code: `class CourseModule {
    String title;
    int credits;

    CourseModule(String title) {
        this(title, 4);
    }

    CourseModule(String title, int credits) {
        this.title = title;
        this.credits = credits;
    }

    void describe() {
        System.out.println(title + " (" + credits + " credits)");
    }
}

public class CourseModuleDemo {
    public static void main(String[] args) {
        CourseModule javaCourse = new CourseModule("Java Programming");
        CourseModule dsLab = new CourseModule("Problem Solving Lab", 2);

        javaCourse.describe();
        dsLab.describe();
    }
}`,
          lineByLine: [
            {
              lines: 'Lines 5–7',
              note: '1-argument constructor delegates to the 2-argument constructor via this(title, 4) for a default credit count.',
            },
            {
              lines: 'Lines 9–12',
              note: '2-argument constructor assigns parameters to instance fields using the this reference.',
            },
            {
              lines: 'Lines 21–22',
              note: 'Java picks the matching overloaded constructor based on the arguments passed.',
            },
          ],
          expectedOutput: `Java Programming (4 credits)\nProblem Solving Lab (2 credits)`,
        },
      ],
    },
    {
      id: 'encapsulation-and-access-modifiers',
      index: '10',
      title: 'Encapsulation & Access Modifiers',
      status: 'practising',
      summary:
        'Protecting internal state behind private fields, validating updates through public methods, and controlling package visibility.',
      paragraphs: [
        'Encapsulation keeps an object’s internal data safe from invalid mutations. Instead of letting external code directly assign a negative balance or corrupt state, we mark fields private and expose controlled methods.',
      ],
      comparisonCards: [
        {
          label: 'public',
          badge: 'EVERYWHERE',
          description: 'Accessible from any class across any package.',
        },
        {
          label: 'protected',
          badge: 'PACKAGE + SUBCLASSES',
          description: 'Accessible within the same package and by subclasses in other packages.',
        },
        {
          label: 'default (package-private)',
          badge: 'SAME PACKAGE',
          description: 'When no keyword is written; visible only to classes in the same package.',
        },
        {
          label: 'private',
          badge: 'CLASS ONLY',
          description: 'Strictly hidden outside the declaring class—core to encapsulation.',
        },
      ],
      codeExamples: [
        {
          title: 'Encapsulated Wallet with Guarded Deposit',
          filename: 'EncapsulationDemo.java',
          language: 'java',
          code: `class StudyWallet {
    private double balance;

    public StudyWallet(double initialAmount) {
        if (initialAmount >= 0) {
            this.balance = initialAmount;
        }
    }

    public void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        } else {
            System.out.println("Ignored invalid deposit: " + amount);
        }
    }

    public double getBalance() {
        return balance;
    }
}

public class EncapsulationDemo {
    public static void main(String[] args) {
        StudyWallet wallet = new StudyWallet(500.0);
        wallet.deposit(250.0);
        wallet.deposit(-40.0);
        System.out.println("Balance: " + wallet.getBalance());
    }
}`,
          lineByLine: [
            {
              lines: 'Line 2',
              note: 'Marks balance private so outside classes cannot assign wallet.balance = -999 directly.',
            },
            {
              lines: 'Lines 10–16',
              note: 'deposit() enforces a positive-amount rule before mutating state.',
            },
            {
              lines: 'Lines 18–20',
              note: 'Read-only getter exposes the current balance safely.',
            },
          ],
          expectedOutput: `Ignored invalid deposit: -40.0\nBalance: 750.0`,
        },
      ],
    },
    {
      id: 'inheritance-and-polymorphism',
      index: '11',
      title: 'Inheritance & Polymorphism',
      status: 'next',
      summary:
        'Sharing common behavior with extends and super, and overriding methods so one reference type dispatches specialized behavior.',
      paragraphs: [
        'Inheritance models an "is-a" relationship between a parent superclass and a child subclass. Polymorphism lets code hold a parent reference (like Shape) and call draw() or area()—while at runtime the JVM runs the exact overridden implementation of the actual object.',
        'I understand the concept and small examples, and I will practise designing clean hierarchies without overusing inheritance where composition fits better.',
      ],
      codeExamples: [
        {
          title: 'Method Overriding & Runtime Polymorphism',
          filename: 'PolymorphismDemo.java',
          language: 'java',
          code: `class Shape {
    String label;

    Shape(String label) {
        this.label = label;
    }

    double area() {
        return 0.0;
    }
}

class Rectangle extends Shape {
    double width;
    double height;

    Rectangle(double width, double height) {
        super("Rectangle");
        this.width = width;
        this.height = height;
    }

    @Override
    double area() {
        return width * height;
    }
}

public class PolymorphismDemo {
    public static void main(String[] args) {
        Shape s = new Rectangle(5.0, 3.0);
        System.out.println(s.label + " area: " + s.area());
    }
}`,
          lineByLine: [
            {
              lines: 'Line 13',
              note: 'Rectangle inherits fields and constructor contract from Shape using extends.',
            },
            {
              lines: 'Line 18',
              note: 'super("Rectangle") invokes the parent Shape constructor first.',
            },
            {
              lines: 'Lines 23–26',
              note: '@Override confirms we are replacing Shape.area() rather than accidentally misspelling it.',
            },
            {
              lines: 'Lines 31–32',
              note: 'Variable type is Shape, yet JVM dispatches Rectangle.area() dynamically at runtime.',
            },
          ],
          expectedOutput: `Rectangle area: 15.0`,
        },
      ],
    },
    {
      id: 'abstraction',
      index: '12',
      title: 'Abstraction (Abstract Classes & Interfaces)',
      status: 'next',
      summary:
        'Separating what a component does from how it does it via interface contracts and abstract base classes.',
      paragraphs: [
        'Abstraction hides low-level implementation details behind a clean contract. An interface declares capability methods (what must be supported), allowing multiple unrelated classes to implement the same behavior cleanly.',
        'Next on my Java roadmap is practising interfaces alongside exception handling and Collections so I can build multi-file console applications cleanly.',
      ],
      codeExamples: [
        {
          title: 'Interface Contract Example',
          filename: 'NotifierDemo.java',
          language: 'java',
          code: `interface Notifier {
    void send(String message);
}

class ConsoleNotifier implements Notifier {
    @Override
    public void send(String message) {
        System.out.println("[LOG] " + message);
    }
}

public class NotifierDemo {
    public static void main(String[] args) {
        Notifier notifier = new ConsoleNotifier();
        notifier.send("Java study guide loaded.");
    }
}`,
          lineByLine: [
            {
              lines: 'Lines 1–3',
              note: 'Declares an interface Notifier specifying a single required send() contract.',
            },
            {
              lines: 'Lines 5–10',
              note: 'ConsoleNotifier fulfills the contract using implements Notifier.',
            },
            {
              lines: 'Lines 14–15',
              note: 'Caller depends only on the Notifier abstraction, making future implementations easy to swap.',
            },
          ],
          expectedOutput: `[LOG] Java study guide loaded.`,
        },
      ],
    },
  ],
}
