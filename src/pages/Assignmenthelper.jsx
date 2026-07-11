import { useState } from "react";
import { T } from "../theme";
import { Card, Btn, Spinner } from "../components/UI";

// ── Question banks per subject ───────────────────────────────────────
const QUESTION_BANKS = {
  "Java Programming": {
    easy: [
      { q:"What is the difference between JDK, JRE, and JVM?", a:"JDK = Development Kit (compiler + JRE). JRE = Runtime Environment (JVM + libraries). JVM = Java Virtual Machine (executes bytecode)." },
      { q:"What are the 4 pillars of OOP in Java?", a:"Encapsulation, Inheritance, Polymorphism, Abstraction." },
      { q:"What is the difference between `==` and `.equals()` in Java?", a:"`==` compares references (memory addresses). `.equals()` compares content/values of objects." },
      { q:"What is the default value of an int variable in Java?", a:"0" },
      { q:"What is a constructor in Java?", a:"A constructor is a special method with the same name as the class, no return type, called automatically when an object is created." },
      { q:"What is the difference between `public`, `private`, and `protected` access modifiers?", a:"public = accessible everywhere, private = only within class, protected = within class and subclasses." },
      { q:"What is method overloading?", a:"Having multiple methods with the same name but different parameters in the same class." },
      { q:"What is the `static` keyword in Java?", a:"Static members belong to the class, not to individual objects. They can be accessed without creating an object." },
      { q:"What is an interface in Java?", a:"An interface is a blueprint with abstract methods (and default/static methods since Java 8). A class implements an interface." },
      { q:"What is the difference between `ArrayList` and `LinkedList`?", a:"ArrayList uses dynamic array (fast random access). LinkedList uses doubly linked list (fast insertion/deletion)." },
    ],
    medium: [
      { q:"Explain the concept of method overriding with an example.", a:"Overriding: subclass provides specific implementation of parent class method. Use @Override annotation. Runtime polymorphism." },
      { q:"What is the difference between `abstract class` and `interface`?", a:"Abstract class can have concrete methods, constructors, state. Interface only has abstract methods (pre-Java 8). A class extends one abstract class but implements multiple interfaces." },
      { q:"What is exception handling in Java? Explain try-catch-finally.", a:"try block contains code that may throw exception. catch block handles the exception. finally block always executes (cleanup code)." },
      { q:"What is the Collections Framework? Name 5 important classes.", a:"Collections Framework provides interfaces and classes for storing/manipulating groups of objects. Key classes: ArrayList, LinkedList, HashMap, HashSet, TreeMap." },
      { q:"Explain the concept of generics in Java.", a:"Generics allow type-safe code. E.g., ArrayList<String> ensures only strings are stored. Catches type errors at compile time." },
      { q:"What is the difference between `HashMap` and `TreeMap`?", a:"HashMap: unordered, O(1) average operations, allows null key. TreeMap: sorted by key, O(log n) operations, no null key." },
      { q:"What are lambda expressions in Java 8?", a:"Lambda expressions provide a concise way to represent functional interfaces. Syntax: (params) -> expression. E.g., list.forEach(x -> System.out.println(x))." },
      { q:"What is the `volatile` keyword in Java?", a:"volatile ensures that a variable's value is always read from main memory, not cached. Used in multithreading to prevent visibility issues." },
      { q:"Explain the Singleton design pattern.", a:"Singleton ensures only one instance of a class exists. Private constructor, static instance, static getInstance() method." },
      { q:"What is the difference between `Comparable` and `Comparator`?", a:"Comparable: natural ordering, implement in the class itself (compareTo). Comparator: custom ordering, external class or lambda (compare)." },
    ],
    hard: [
      { q:"Explain Java Memory Model and garbage collection.", a:"JVM memory: Heap (objects), Stack (method calls/local vars), Method Area (class metadata), PC Register. GC automatically reclaims unreferenced heap objects using algorithms like G1GC, CMS." },
      { q:"What are Java Streams? Write code to filter a list of numbers and get the sum of even numbers.", a:"Streams provide functional-style operations on collections. Code: list.stream().filter(n -> n%2==0).mapToInt(Integer::intValue).sum();" },
      { q:"Explain the Observer design pattern with a real-world example.", a:"Observer: subject maintains list of observers and notifies them of state changes. Example: Stock price updates notify multiple subscribers." },
      { q:"What is deadlock in Java? How do you prevent it?", a:"Deadlock: two threads hold locks the other needs. Prevention: avoid nested locks, use lock ordering, use tryLock() with timeout, avoid holding locks when calling external methods." },
      { q:"Explain functional interfaces and write a custom one.", a:"Functional interface has exactly one abstract method. @FunctionalInterface annotation. Example: @FunctionalInterface interface MathOp { int operate(int a, int b); } Usage: MathOp add = (a,b) -> a+b;" },
    ],
    mcq: [
      { q:"Which of the following is NOT a feature of Java?\nA) Platform independent\nB) Pointer arithmetic\nC) Object-oriented\nD) Multithreading", a:"Answer: B) Pointer arithmetic — Java does not support direct pointer manipulation." },
      { q:"What does JVM stand for?\nA) Java Variable Machine\nB) Java Virtual Machine\nC) Java Verified Model\nD) Just Virtual Machine", a:"Answer: B) Java Virtual Machine" },
      { q:"Which keyword is used to inherit a class in Java?\nA) implements\nB) extends\nC) inherits\nD) super", a:"Answer: B) extends" },
      { q:"What is the size of int in Java?\nA) 2 bytes\nB) 4 bytes\nC) 8 bytes\nD) Depends on OS", a:"Answer: B) 4 bytes — int is always 32 bits in Java regardless of platform." },
      { q:"Which exception is thrown when dividing by zero in Java?\nA) NullPointerException\nB) ArithmeticException\nC) DivisionException\nD) NumberFormatException", a:"Answer: B) ArithmeticException" },
    ],
  },
  "Python": {
    easy: [
      { q:"What is the difference between a list and a tuple in Python?", a:"List: mutable, uses [], can be modified. Tuple: immutable, uses (), cannot be modified after creation." },
      { q:"How do you declare a dictionary in Python? Give an example.", a:"student = {'name': 'Vaibhav', 'age': 22, 'grade': 'A'}" },
      { q:"What is the purpose of `__init__` method in Python?", a:"__init__ is the constructor method, called automatically when an object is created. Used to initialize object attributes." },
      { q:"What is list comprehension? Give an example.", a:"Concise way to create lists. Example: squares = [x**2 for x in range(10)] creates [0,1,4,9,16,25,36,49,64,81]" },
      { q:"What is the difference between `append()` and `extend()` in Python lists?", a:"append() adds a single element to the end. extend() adds all elements of an iterable to the list." },
    ],
    medium: [
      { q:"Explain decorators in Python with an example.", a:"Decorators are functions that modify other functions. @decorator syntax. Example: @timer decorator to measure function execution time." },
      { q:"What are generators in Python? How are they different from regular functions?", a:"Generators use `yield` instead of `return`. They generate values lazily (one at a time), saving memory. Used for large datasets." },
      { q:"Explain the concept of `*args` and `**kwargs`.", a:"*args: accepts variable number of positional arguments as tuple. **kwargs: accepts variable number of keyword arguments as dictionary." },
      { q:"What is the GIL in Python?", a:"Global Interpreter Lock: mutex that allows only one thread to execute Python bytecode at a time. Prevents true parallelism but ensures thread safety." },
      { q:"How does Python's garbage collection work?", a:"Python uses reference counting + cyclic garbage collector. When reference count drops to 0, object is freed. gc module handles circular references." },
    ],
    mcq: [
      { q:"Which of the following is used to define a function in Python?\nA) function\nB) def\nC) fun\nD) define", a:"Answer: B) def" },
      { q:"What is the output of: print(type([]))\nA) <class 'tuple'>\nB) <class 'list'>\nC) <class 'array'>\nD) <class 'set'>", a:"Answer: B) <class 'list'>" },
      { q:"Which method removes the last element from a list?\nA) remove()\nB) pop()\nC) delete()\nD) discard()", a:"Answer: B) pop()" },
    ],
  },
  "React JS": {
    easy: [
      { q:"What is React and why is it used?", a:"React is a JavaScript library by Facebook for building user interfaces. Used because: component-based, virtual DOM for performance, large ecosystem." },
      { q:"What is JSX?", a:"JSX (JavaScript XML) is a syntax extension that allows writing HTML-like code in JavaScript. It gets compiled to React.createElement() calls." },
      { q:"What is the difference between `props` and `state`?", a:"Props: passed from parent to child, read-only, immutable. State: managed within component, can be changed with setState/useState, triggers re-render." },
      { q:"What is the virtual DOM?", a:"Virtual DOM is a lightweight copy of the real DOM. React compares (diffs) virtual DOM with previous version and only updates what changed in the real DOM." },
      { q:"What is a functional component vs class component?", a:"Functional: JavaScript function, uses hooks. Class: extends React.Component, has lifecycle methods. Functional components are now preferred." },
    ],
    medium: [
      { q:"Explain React hooks. Name 5 important hooks.", a:"Hooks let functional components use state and lifecycle. Key hooks: useState (state), useEffect (side effects), useContext, useRef, useMemo." },
      { q:"What is the useEffect hook? When does it run?", a:"useEffect runs after render. [] = runs once on mount. [dependency] = runs when dependency changes. No array = runs after every render. Return function = cleanup." },
      { q:"Explain React Context API.", a:"Context provides a way to pass data through the component tree without prop drilling. createContext → Provider → useContext hook." },
      { q:"What is React Router and how does it work?", a:"React Router enables client-side routing. <BrowserRouter> wraps app, <Routes> contains <Route> elements, <Link> for navigation, useNavigate hook for programmatic navigation." },
      { q:"What are controlled vs uncontrolled components?", a:"Controlled: form data handled by React state (value + onChange). Uncontrolled: form data handled by DOM (useRef to access value)." },
    ],
    mcq: [
      { q:"Which hook is used to manage state in functional components?\nA) useProps\nB) useState\nC) useData\nD) useStore", a:"Answer: B) useState" },
      { q:"What does the second argument [] in useEffect([],) mean?\nA) Run every render\nB) Run only on mount\nC) Run never\nD) Run on unmount", a:"Answer: B) Run only on mount (empty dependency array)" },
    ],
  },
  "Database Management (SQL)": {
    easy: [
      { q:"What is the difference between DDL, DML, DCL, and TCL?", a:"DDL: CREATE, ALTER, DROP (structure). DML: SELECT, INSERT, UPDATE, DELETE (data). DCL: GRANT, REVOKE (permissions). TCL: COMMIT, ROLLBACK (transactions)." },
      { q:"What are the different types of JOINs in SQL?", a:"INNER JOIN: matching rows in both tables. LEFT JOIN: all left + matching right. RIGHT JOIN: all right + matching left. FULL OUTER JOIN: all rows from both." },
      { q:"What is normalization? Name the normal forms.", a:"Normalization removes data redundancy. 1NF: atomic values, no repeating groups. 2NF: no partial dependency. 3NF: no transitive dependency. BCNF: every determinant is a candidate key." },
      { q:"What is a primary key vs foreign key?", a:"Primary key: uniquely identifies each row, cannot be NULL. Foreign key: references primary key in another table, maintains referential integrity." },
      { q:"Write a SQL query to find the second highest salary.", a:"SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees); OR SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1;" },
    ],
    medium: [
      { q:"What are indexes in SQL? When should you use them?", a:"Indexes speed up data retrieval. Use when: column used in WHERE, JOIN, ORDER BY frequently. Avoid on: small tables, frequently updated columns. Types: clustered, non-clustered, composite." },
      { q:"Explain the difference between `WHERE` and `HAVING` clauses.", a:"WHERE filters rows before grouping (cannot use aggregate functions). HAVING filters groups after GROUP BY (can use aggregate functions like COUNT, SUM)." },
      { q:"What are stored procedures? Write an example.", a:"Stored procedures are precompiled SQL code stored in DB. CREATE PROCEDURE GetStudentsByBatch(@batchId INT) AS SELECT * FROM Students WHERE batchId = @batchId; EXEC GetStudentsByBatch 1;" },
      { q:"What is a transaction? Explain ACID properties.", a:"Transaction: unit of work that's either fully completed or rolled back. ACID: Atomicity (all or nothing), Consistency (valid state), Isolation (independent), Durability (permanent)." },
      { q:"Write a SQL query using window functions to rank students by score.", a:"SELECT name, score, RANK() OVER (ORDER BY score DESC) as rank FROM students; Other window functions: ROW_NUMBER(), DENSE_RANK(), LAG(), LEAD()." },
    ],
    mcq: [
      { q:"Which SQL clause is used to filter results of aggregate functions?\nA) WHERE\nB) HAVING\nC) FILTER\nD) GROUP", a:"Answer: B) HAVING" },
      { q:"Which normal form deals with transitive dependency?\nA) 1NF\nB) 2NF\nC) 3NF\nD) BCNF", a:"Answer: C) 3NF" },
    ],
  },
};

// ── Question generator ───────────────────────────────────────────────
function generateQuestions(subject, topic, difficulty, count, qtype) {
  const bank = QUESTION_BANKS[subject];
  let questions = [];

  if (bank) {
    let pool = [];
    if (difficulty === "Easy" || difficulty === "Mixed") pool = [...pool, ...(bank.easy||[])];
    if (difficulty === "Medium" || difficulty === "Mixed") pool = [...pool, ...(bank.medium||[])];
    if (difficulty === "Hard" || difficulty === "Mixed") pool = [...pool, ...(bank.hard||[])];
    if (qtype === "Multiple Choice (MCQ)" || qtype === "Mixed") pool = [...pool, ...(bank.mcq||[])];

    if (pool.length === 0) pool = [...(bank.easy||[]), ...(bank.medium||[])];

    // Shuffle and pick
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    questions = shuffled.slice(0, Math.min(count, shuffled.length));
  }

  // Generate additional generic questions if not enough
  while (questions.length < count) {
    const n = questions.length + 1;
    questions.push({
      q: `${topic || subject} — Question ${n}: Explain a key concept related to ${topic || subject} and provide a practical example.`,
      a: `Answer: This would cover core concepts of ${topic || subject}. Study your course material and practice with examples for complete understanding.`,
    });
  }

  // Format output
  let output = `📝 ${subject}${topic ? ` — ${topic}` : ""}\n`;
  output += `Difficulty: ${difficulty} | Type: ${qtype} | Total: ${count} questions\n`;
  output += "━".repeat(50) + "\n\n";

  questions.forEach((item, i) => {
    output += `${i + 1}. ${item.q}\n\n`;
    output += `   ✅ Answer: ${item.a}\n\n`;
    if (i < questions.length - 1) output += "─".repeat(40) + "\n\n";
  });

  output += "\n" + "━".repeat(50) + "\n";
  output += "Generated by EduTrack · MarvellousPortal";
  return output;
}

// ── Component ────────────────────────────────────────────────────────
const SUBJECTS = Object.keys(QUESTION_BANKS).concat([
  "Spring Boot","Data Structures & Algorithms","Mathematics",
  "Physics","Chemistry","English","Other"
]);
const DIFFICULTIES = ["Easy","Medium","Hard","Mixed"];
const QTYPES = ["Mixed","Multiple Choice (MCQ)","Short Answer","True/False"];

export default function AssignmentHelper({ batches }) {
  const [subject,   setSub]    = useState("");
  const [customSub, setCustom] = useState("");
  const [batch,     setBatch]  = useState("");
  const [difficulty,setDiff]   = useState("Mixed");
  const [qtype,     setQtype]  = useState("Mixed");
  const [count,     setCount]  = useState(10);
  const [topic,     setTopic]  = useState("");
  const [result,    setResult] = useState(null);
  const [loading,   setLoading]= useState(false);
  const [copied,    setCopied] = useState(false);
  const [tab,       setTab]    = useState("generate");
  const [history,   setHistory]= useState([]);

  async function generate() {
    const sub = subject === "Other" ? customSub : subject;
    if (!sub) return;
    setLoading(true); setResult(null);
    await new Promise(r => setTimeout(r, 800)); // simulate generation

    const text = generateQuestions(sub, topic, difficulty, count, qtype);
    setResult(text);
    setHistory(h => [{
      subject:sub, topic, difficulty, count, qtype,
      questions:text, date:new Date().toLocaleString("en-IN"),
    }, ...h].slice(0,15));
    setLoading(false);
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(result||"");
    setCopied(true); setTimeout(()=>setCopied(false),2000);
  }

  function printQuestions() {
    const sub = subject==="Other"?customSub:subject;
    const win = window.open("","_blank");
    win.document.write(`<!DOCTYPE html><html><head><title>${sub} Questions</title>
<style>body{font-family:'Segoe UI',Arial,sans-serif;padding:30px;max-width:800px;margin:0 auto;color:#0f172a}
h1{color:#1E40AF;font-size:22px}pre{white-space:pre-wrap;line-height:2;font-size:14px;font-family:inherit}
.footer{margin-top:20px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8}
</style></head><body>
<h1>📝 ${sub} Practice Questions</h1>
<pre>${result}</pre>
<div class="footer">EduTrack · MarvellousPortal · ${new Date().toLocaleDateString("en-IN")}</div>
</body></html>`);
    win.document.close(); win.focus();
    setTimeout(()=>win.print(),300);
  }

  const QUICK = [
    { sub:"Java Programming",  topic:"OOP Concepts"   },
    { sub:"React JS",          topic:"Hooks & State"  },
    { sub:"Database Management (SQL)", topic:"SQL Joins" },
    { sub:"Python",            topic:"Functions"      },
    { sub:"Java Programming",  topic:"Collections"    },
    { sub:"React JS",          topic:"Components"     },
  ];

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>📝 AI Assignment Helper</h2>
          <p style={{ color:T.muted, fontSize:13 }}>Generate practice questions instantly — completely free! ✅</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant={tab==="generate"?"primary":"ghost"} onClick={()=>setTab("generate")}>⚡ Generate</Btn>
          <Btn variant={tab==="history"?"primary":"ghost"} onClick={()=>setTab("history")}>
            📚 History {history.length>0&&`(${history.length})`}
          </Btn>
        </div>
      </div>

      {/* Free badge */}
      <div style={{ background:T.greenLight, border:`1px solid ${T.green}33`,
        borderRadius:10, padding:"10px 14px", fontSize:13, color:T.green,
        display:"flex", alignItems:"center", gap:8, fontWeight:500 }}>
        ✅ <strong>100% Free</strong> — Uses built-in question banks for Java, Python, React, SQL and more. No API key needed!
      </div>

      {tab==="generate" && (
        <div style={{ display:"grid", gridTemplateColumns:"320px 1fr", gap:"1.5rem", alignItems:"start" }}>
          <Card style={{ padding:"1.25rem", display:"flex", flexDirection:"column", gap:12 }}>
            <div style={{ fontWeight:700, fontSize:15, color:T.text }}>⚙️ Configure</div>

            <div>
              <label style={S.label}>Subject *</label>
              <select value={subject} onChange={e=>setSub(e.target.value)} style={S.select}>
                <option value="">— Select subject —</option>
                {SUBJECTS.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {subject==="Other" && (
              <div>
                <label style={S.label}>Custom Subject</label>
                <input value={customSub} onChange={e=>setCustom(e.target.value)}
                  placeholder="Enter subject name" style={S.input} />
              </div>
            )}

            <div>
              <label style={S.label}>Topic / Chapter</label>
              <input value={topic} onChange={e=>setTopic(e.target.value)}
                placeholder="e.g. OOP, Arrays, SQL Joins…" style={S.input} />
            </div>

            <div>
              <label style={S.label}>Batch (optional)</label>
              <select value={batch} onChange={e=>setBatch(e.target.value)} style={S.select}>
                <option value="">General</option>
                {batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div>
                <label style={S.label}>Difficulty</label>
                <select value={difficulty} onChange={e=>setDiff(e.target.value)} style={S.select}>
                  {DIFFICULTIES.map(d=><option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Count</label>
                <select value={count} onChange={e=>setCount(+e.target.value)} style={S.select}>
                  {[5,10,15,20].map(n=><option key={n} value={n}>{n} Qs</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={S.label}>Question Type</label>
              <select value={qtype} onChange={e=>setQtype(e.target.value)} style={S.select}>
                {QTYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>

            <button onClick={generate}
              disabled={loading||!subject||(subject==="Other"&&!customSub)}
              style={{
                height:42, fontWeight:700, fontSize:14, border:"none",
                borderRadius:10, cursor:!subject?"not-allowed":"pointer",
                background:!subject?T.muted:`linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`,
                color:"#fff", display:"flex", alignItems:"center",
                justifyContent:"center", gap:8, marginTop:4,
              }}>
              {loading?"⏳ Generating…":"⚡ Generate Questions"}
            </button>

            {/* Quick topics */}
            <div>
              <div style={{ fontSize:11, color:T.muted, fontWeight:600,
                textTransform:"uppercase", letterSpacing:".05em", marginBottom:6 }}>Quick start</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
                {QUICK.map((qt,i)=>(
                  <button key={i} onClick={()=>{setSub(qt.sub);setTopic(qt.topic);}} style={{
                    background:T.primaryLight, color:T.primary, border:"none",
                    padding:"3px 9px", borderRadius:20, fontSize:11, cursor:"pointer", fontWeight:500,
                  }}>{qt.topic}</button>
                ))}
              </div>
            </div>
          </Card>

          <div>
            {loading ? (
              <Card style={{ padding:"4rem 2rem" }}>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:44, marginBottom:12 }}>📝</div>
                  <div style={{ fontWeight:700, fontSize:16, marginBottom:8 }}>Generating {count} questions…</div>
                  <div style={{ color:T.muted, fontSize:13, marginBottom:20 }}>{difficulty} · {subject==="Other"?customSub:subject}</div>
                  <Spinner />
                </div>
              </Card>
            ) : result ? (
              <Card>
                <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
                  display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontWeight:700, fontSize:15 }}>{subject==="Other"?customSub:subject}</span>
                    {topic && <span style={{ color:T.muted, fontSize:13 }}>· {topic}</span>}
                    <span style={{ background:T.primaryLight, color:T.primary,
                      fontSize:11, padding:"2px 8px", borderRadius:6, fontWeight:700 }}>{difficulty}</span>
                    <span style={{ background:T.greenLight, color:T.green,
                      fontSize:11, padding:"2px 8px", borderRadius:6, fontWeight:700 }}>{count} Qs</span>
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <Btn variant="ghost" size="sm" onClick={copyToClipboard}>{copied?"✅ Copied!":"📋 Copy"}</Btn>
                    <Btn variant="ghost" size="sm" onClick={printQuestions}>🖨️ Print</Btn>
                    <Btn variant="ghost" size="sm" onClick={()=>setResult(null)}>✕</Btn>
                  </div>
                </div>
                <div style={{ padding:"1.25rem", whiteSpace:"pre-wrap", fontSize:14,
                  lineHeight:2, color:T.text, maxHeight:540, overflowY:"auto", fontFamily:"inherit" }}>
                  {result}
                </div>
              </Card>
            ) : (
              <Card style={{ padding:"4rem 2rem" }}>
                <div style={{ textAlign:"center", color:T.muted }}>
                  <div style={{ fontSize:52, marginBottom:12 }}>📝</div>
                  <div style={{ fontWeight:700, fontSize:17, color:T.text, marginBottom:8 }}>Ready to generate!</div>
                  <div style={{ fontSize:13, maxWidth:300, margin:"0 auto", lineHeight:1.7 }}>
                    Select subject and click Generate. Questions with answers are created instantly — no internet needed!
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {tab==="history" && (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {history.length===0 ? (
            <Card style={{ padding:"3rem", textAlign:"center", color:T.muted }}>
              <div style={{ fontSize:40, marginBottom:10 }}>📚</div>
              <div style={{ fontWeight:700, color:T.text }}>No history yet</div>
            </Card>
          ) : history.map((h,i)=>(
            <Card key={i}>
              <div style={{ padding:"12px 1.25rem", borderBottom:`1px solid ${T.border}`,
                display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <span style={{ fontWeight:700 }}>{h.subject}</span>
                  {h.topic && <span style={{ color:T.muted, fontSize:13 }}>· {h.topic}</span>}
                  <span style={{ background:T.primaryLight, color:T.primary,
                    fontSize:11, padding:"2px 8px", borderRadius:6, fontWeight:700 }}>{h.difficulty}</span>
                  <span style={{ background:T.greenLight, color:T.green,
                    fontSize:11, padding:"2px 8px", borderRadius:6, fontWeight:700 }}>{h.count} Qs</span>
                </div>
                <span style={{ fontSize:11, color:T.muted }}>{h.date}</span>
              </div>
              <div style={{ padding:"10px 1.25rem", whiteSpace:"pre-wrap", fontSize:13,
                maxHeight:140, overflowY:"auto", color:T.text }}>
                {h.questions.slice(0,300)}…
              </div>
              <div style={{ padding:"10px 1.25rem", borderTop:`1px solid ${T.border}`, display:"flex", gap:8 }}>
                <Btn variant="ghost" size="sm" onClick={()=>{setResult(h.questions);setSub(h.subject);setTab("generate");}}>👁 View</Btn>
                <Btn variant="ghost" size="sm" onClick={()=>navigator.clipboard.writeText(h.questions)}>📋 Copy</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

const S = {
  label:  { display:"block", fontSize:12, fontWeight:600, color:"#475569", marginBottom:5 },
  input:  { width:"100%", height:40, border:`1.5px solid #E2E8F0`, borderRadius:9,
    padding:"0 12px", fontSize:14, color:"#0F172A", background:"#fff", outline:"none", fontFamily:"inherit" },
  select: { width:"100%", height:40, border:`1.5px solid #E2E8F0`, borderRadius:9,
    padding:"0 12px", fontSize:14, color:"#0F172A", background:"#fff",
    cursor:"pointer", outline:"none", fontFamily:"inherit" },
};