// ── Data ──────────────────────────────────────────────────────────────────────

const data = {
  xml: {
    iocLabel: "ClassPathXmlApplicationContext",
    iocFile:  "📄 beans.xml",
    constructor: {
      beanId: "studentConstructor",
      studentId: 101, name: "Alice", course: "Computer Science", year: 2,
      overridden: []
    },
    setter: {
      beanId: "studentSetter",
      studentId: 102, name: "Bob", course: "Mechanical Engineering", year: 3,
      overridden: ["course", "year"],
      original: { course: "Electronics", year: 1 }
    }
  },
  annotation: {
    iocLabel: "AnnotationConfigApplicationContext",
    iocFile:  "🏷️ AppConfig.class",
    constructor: {
      beanId: "@Component Student",
      studentId: 101, name: "Alice", course: "Computer Science", year: 2,
      overridden: []
    },
    setter: {
      beanId: "@Component Student (after setters)",
      studentId: 101, name: "Alice", course: "Data Science", year: 4,
      overridden: ["course", "year"],
      original: { course: "Computer Science", year: 2 }
    }
  }
};

const snippets = {
  xml: {
    config: `<!-- beans.xml -->
<beans xmlns="http://www.springframework.org/schema/beans" ...>

  <!-- Constructor Injection -->
  <bean id="studentConstructor" class="com.student.Student">
    <constructor-arg value="101" type="int"/>
    <constructor-arg value="Alice"            type="String"/>
    <constructor-arg value="Computer Science" type="String"/>
    <constructor-arg value="2"   type="int"/>
  </bean>

  <!-- Constructor + Setter Injection -->
  <bean id="studentSetter" class="com.student.Student">
    <constructor-arg value="102"         type="int"/>
    <constructor-arg value="Bob"         type="String"/>
    <constructor-arg value="Electronics" type="String"/>
    <constructor-arg value="1"           type="int"/>
    <!-- Setter overrides -->
    <property name="course" value="Mechanical Engineering"/>
    <property name="year"   value="3"/>
  </bean>

</beans>`,
    pojo: `// Student.java
public class Student {
    private int    studentId;
    private String name;
    private String course;
    private int    year;

    // Constructor Injection
    public Student(int studentId, String name,
                   String course, int year) {
        this.studentId = studentId;
        this.name      = name;
        this.course    = course;
        this.year      = year;
    }

    // Setter Injection
    public void setCourse(String course) { this.course = course; }
    public void setYear(int year)        { this.year   = year;   }
}`,
    main: `// MainXML.java
ClassPathXmlApplicationContext ctx =
    new ClassPathXmlApplicationContext("beans.xml");

Student s1 = (Student) ctx.getBean("studentConstructor");
Student s2 = (Student) ctx.getBean("studentSetter");

System.out.println(s1);
System.out.println(s2);
ctx.close();`
  },
  annotation: {
    config: `// AppConfig.java
@Configuration
@ComponentScan(basePackages = "com.student")
public class AppConfig { }`,
    pojo: `// Student.java
@Component
public class Student {
    private int    studentId;
    private String name;
    private String course;
    private int    year;

    // Constructor Injection via @Value
    public Student(
        @Value("101") int    studentId,
        @Value("Alice")      String name,
        @Value("Computer Science") String course,
        @Value("2") int      year) {
        this.studentId = studentId;
        this.name      = name;
        this.course    = course;
        this.year      = year;
    }

    // Setter Injection
    public void setCourse(String course) { this.course = course; }
    public void setYear(int year)        { this.year   = year;   }
}`,
    main: `// MainAnnotation.java
AnnotationConfigApplicationContext ctx =
    new AnnotationConfigApplicationContext(AppConfig.class);

Student student = ctx.getBean(Student.class);
System.out.println(student); // Constructor Injection

// Setter Injection
student.setCourse("Data Science");
student.setYear(4);
System.out.println(student);
ctx.close();`
  }
};

// ── State ─────────────────────────────────────────────────────────────────────

let activeConfig    = 'xml';
let activeInjection = 'constructor';
let activeCodeTab   = 'config';

// ── Render ────────────────────────────────────────────────────────────────────

function renderIoC() {
  const cfg = data[activeConfig];
  document.getElementById('ioc-label').textContent = cfg.iocLabel;
  document.getElementById('ioc-file').textContent  = cfg.iocFile;
}

function renderCards() {
  const cfg  = data[activeConfig];
  const bean = cfg[activeInjection];
  const section = document.getElementById('cards-section');

  const isConstructor = activeInjection === 'constructor';
  const badgeClass    = isConstructor ? 'badge-constructor' : 'badge-setter';
  const badgeText     = isConstructor ? '🔧 Constructor Injection' : '✏️ Setter Injection';
  const cardClass     = isConstructor ? '' : 'setter-card';

  const fields = ['studentId', 'name', 'course', 'year'];

  const fieldRows = fields.map(f => {
    const isOverridden = bean.overridden && bean.overridden.includes(f);
    const valClass = isOverridden ? 'field-val overridden' : 'field-val';
    let display = bean[f];
    let tooltip = '';
    if (isOverridden) {
      tooltip = ` title="Was: ${bean.original[f]}"`;
    }
    return `<li class="field-item">
      <span class="field-key">${f}</span>
      <span class="${valClass}"${tooltip}>${display}</span>
    </li>`;
  }).join('');

  // Show two cards for setter (before + after)
  let html = '';
  if (!isConstructor && bean.original) {
    const beforeRows = fields.map(f => {
      const wasOverridden = bean.overridden.includes(f);
      return `<li class="field-item">
        <span class="field-key">${f}</span>
        <span class="field-val">${wasOverridden ? bean.original[f] : bean[f]}</span>
      </li>`;
    }).join('');

    html += `
    <div class="card">
      <span class="card-badge badge-constructor">🔧 After Constructor</span>
      <h3>${bean.beanId}</h3>
      <ul class="field-list">${beforeRows}</ul>
    </div>`;
  }

  html += `
  <div class="card ${cardClass}">
    <span class="card-badge ${badgeClass}">${badgeText}</span>
    <h3>${bean.beanId}</h3>
    <ul class="field-list">${fieldRows}</ul>
  </div>`;

  section.innerHTML = html;
}

function renderFlow() {
  const isConstructor = activeInjection === 'constructor';
  const isXml         = activeConfig === 'xml';

  const steps = isConstructor
    ? [
        { icon: '📄', label: isXml ? 'beans.xml' : 'AppConfig.java', sub: 'Configuration' },
        { icon: '🏭', label: 'IoC Container', sub: 'Reads bean def', highlight: true },
        { icon: '🔧', label: 'Constructor', sub: 'All 4 args injected', highlight: true },
        { icon: '🎓', label: 'Student Bean', sub: 'Ready to use' }
      ]
    : [
        { icon: '📄', label: isXml ? 'beans.xml' : 'AppConfig.java', sub: 'Configuration' },
        { icon: '🏭', label: 'IoC Container', sub: 'Reads bean def', highlight: true },
        { icon: '🔧', label: 'Constructor', sub: 'Base values set' },
        { icon: '✏️', label: 'Setters', sub: 'course & year overridden', highlight: true },
        { icon: '🎓', label: 'Student Bean', sub: 'Ready to use' }
      ];

  const html = steps.map((s, i) => {
    const arrow = i < steps.length - 1 ? '<span class="flow-arrow">→</span>' : '';
    return `
      <div class="flow-step ${s.highlight ? 'highlight' : ''}">
        <span class="step-icon">${s.icon}</span>
        <div class="step-label">${s.label}</div>
        <div class="step-sub">${s.sub}</div>
      </div>${arrow}`;
  }).join('');

  document.getElementById('flow-diagram').innerHTML = html;
}

function renderCode() {
  const snippet = snippets[activeConfig][activeCodeTab];
  document.getElementById('code-display').textContent = snippet;
}

function renderAll() {
  renderIoC();
  renderCards();
  renderFlow();
  renderCode();
}

// ── Switch handlers ───────────────────────────────────────────────────────────

function switchConfig(cfg) {
  activeConfig = cfg;
  document.getElementById('btn-xml').classList.toggle('active', cfg === 'xml');
  document.getElementById('btn-annotation').classList.toggle('active', cfg === 'annotation');
  renderAll();
}

function switchInjection(type) {
  activeInjection = type;
  document.getElementById('tab-constructor').classList.toggle('active', type === 'constructor');
  document.getElementById('tab-setter').classList.toggle('active', type === 'setter');
  renderCards();
  renderFlow();
}

function switchCodeTab(tab) {
  activeCodeTab = tab;
  ['config', 'pojo', 'main'].forEach(t => {
    document.getElementById('ctab-' + t).classList.toggle('active', t === tab);
  });
  renderCode();
}

// ── Init ──────────────────────────────────────────────────────────────────────
renderAll();
