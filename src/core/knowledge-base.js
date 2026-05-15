import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class KnowledgeBase {
  constructor(dbPath) {
    this.dbPath = dbPath || path.join(__dirname, "../../data/knowledge-base.db");
    this.db = null;
    this.initialized = false;
  }

  init() {
    try {
      this.db = new Database(this.dbPath);
      this.db.pragma("journal_mode = WAL");
      this.createTables();
      this.initialized = true;
      console.log(`✅ Knowledge Base initialized at ${this.dbPath}`);
    } catch (error) {
      console.error("Failed to initialize knowledge base:", error.message);
      throw error;
    }
  }

  createTables() {
    // Solution diagrams table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS solution_diagrams (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        diagram_content TEXT NOT NULL,
        architecture_type TEXT,
        technologies TEXT,
        use_cases TEXT,
        constraints TEXT,
        pros TEXT,
        cons TEXT,
        year_created INTEGER,
        preview_image TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Pattern library
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS patterns (
        id TEXT PRIMARY KEY,
        pattern_name TEXT NOT NULL UNIQUE,
        category TEXT,
        description TEXT,
        when_to_use TEXT,
        implementation_notes TEXT,
        related_diagrams TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Project contexts
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        team_size INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Project scope history
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS project_scope_history (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        scope_description TEXT NOT NULL,
        requirements TEXT,
        constraints TEXT,
        version INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id)
      )
    `);

    // Architecture versions
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS architecture_versions (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        version_number INTEGER,
        architecture_summary TEXT NOT NULL,
        approved BOOLEAN DEFAULT 0,
        feedback_count INTEGER DEFAULT 0,
        approved_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id)
      )
    `);

    // Feedback and refinements
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS feedback_log (
        id TEXT PRIMARY KEY,
        architecture_id TEXT,
        project_id TEXT NOT NULL,
        feedback_text TEXT NOT NULL,
        feedback_type TEXT,
        approved BOOLEAN DEFAULT 0,
        resolution TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id),
        FOREIGN KEY (architecture_id) REFERENCES architecture_versions(id)
      )
    `);

    // Learned patterns from successful projects
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS learned_lessons (
        id TEXT PRIMARY KEY,
        architecture_id TEXT,
        project_id TEXT NOT NULL,
        lesson_category TEXT,
        lesson_text TEXT NOT NULL,
        effectiveness_score INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id),
        FOREIGN KEY (architecture_id) REFERENCES architecture_versions(id)
      )
    `);

    // Conversation sessions
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS conversation_sessions (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        session_title TEXT,
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        ended_at DATETIME,
        message_count INTEGER DEFAULT 0,
        FOREIGN KEY (project_id) REFERENCES projects(id)
      )
    `);

    // Create indexes for performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_diagrams_type ON solution_diagrams(architecture_type);
      CREATE INDEX IF NOT EXISTS idx_diagrams_year ON solution_diagrams(year_created);
      CREATE INDEX IF NOT EXISTS idx_projects_created ON projects(created_at);
      CREATE INDEX IF NOT EXISTS idx_feedback_project ON feedback_log(project_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_project ON conversation_sessions(project_id);
    `);
  }

  addSolutionDiagram(diagram) {
    const stmt = this.db.prepare(`
      INSERT INTO solution_diagrams 
      (id, title, description, diagram_content, architecture_type, technologies, use_cases, constraints, pros, cons, year_created)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      diagram.id,
      diagram.title,
      diagram.description,
      diagram.diagramContent,
      diagram.architectureType,
      JSON.stringify(diagram.technologies || []),
      JSON.stringify(diagram.useCases || []),
      JSON.stringify(diagram.constraints || []),
      JSON.stringify(diagram.pros || []),
      JSON.stringify(diagram.cons || []),
      diagram.yearCreated || new Date().getFullYear()
    );

    return diagram.id;
  }

  findSimilarDiagrams(requirements, limit = 5) {
    const stmt = this.db.prepare(`
      SELECT * FROM solution_diagrams 
      ORDER BY 
        CASE 
          WHEN description LIKE ? THEN 1
          WHEN use_cases LIKE ? THEN 2
          ELSE 3
        END,
        year_created DESC
      LIMIT ?
    `);

    const searchTerm = `%${requirements}%`;
    return stmt.all(searchTerm, searchTerm, limit);
  }

  getDiagramsByType(architectureType, limit = 10) {
    const stmt = this.db.prepare(`
      SELECT * FROM solution_diagrams 
      WHERE architecture_type = ?
      ORDER BY year_created DESC
      LIMIT ?
    `);

    return stmt.all(architectureType, limit);
  }

  getAllPatterns() {
    const stmt = this.db.prepare(`
      SELECT * FROM patterns ORDER BY created_at DESC
    `);

    return stmt.all();
  }

  getProjectById(projectId) {
    const stmt = this.db.prepare(`
      SELECT * FROM projects WHERE id = ?
    `);

    return stmt.get(projectId);
  }

  createProject(id, name, description) {
    const stmt = this.db.prepare(`
      INSERT INTO projects (id, name, description)
      VALUES (?, ?, ?)
    `);

    stmt.run(id, name, description);
    return id;
  }

  getScopeHistory(projectId) {
    const stmt = this.db.prepare(`
      SELECT * FROM project_scope_history
      WHERE project_id = ?
      ORDER BY version DESC
    `);

    return stmt.all(projectId);
  }

  recordFeedback(projectId, architectureId, feedback) {
    const { v4: uuidv4 } = await import("uuid");
    const feedbackId = uuidv4();

    const stmt = this.db.prepare(`
      INSERT INTO feedback_log (id, project_id, architecture_id, feedback_text)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(feedbackId, projectId, architectureId, feedback);
    return feedbackId;
  }

  recordArchitecture(projectId, version, summary, approved = false) {
    const { v4: uuidv4 } = await import("uuid");
    const archId = uuidv4();

    const stmt = this.db.prepare(`
      INSERT INTO architecture_versions 
      (id, project_id, version_number, architecture_summary, approved)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(archId, projectId, version, summary, approved ? 1 : 0);
    return archId;
  }

  recordLesson(projectId, architectureId, category, lesson, score = 5) {
    const { v4: uuidv4 } = await import("uuid");
    const lessonId = uuidv4();

    const stmt = this.db.prepare(`
      INSERT INTO learned_lessons 
      (id, project_id, architecture_id, lesson_category, lesson_text, effectiveness_score)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(lessonId, projectId, architectureId, category, lesson, score);
    return lessonId;
  }

  getKnowledgeBaseSummary() {
    const diagramCount = this.db
      .prepare("SELECT COUNT(*) as count FROM solution_diagrams")
      .get().count;

    const patternCount = this.db
      .prepare("SELECT COUNT(*) as count FROM patterns")
      .get().count;

    const projectCount = this.db
      .prepare("SELECT COUNT(*) as count FROM projects")
      .get().count;

    const architectureCount = this.db
      .prepare("SELECT COUNT(*) as count FROM architecture_versions")
      .get().count;

    const recentDiagrams = this.db
      .prepare(
        "SELECT id, title, year_created FROM solution_diagrams ORDER BY created_at DESC LIMIT 5"
      )
      .all();

    return {
      totalDiagrams: diagramCount,
      totalPatterns: patternCount,
      totalProjects: projectCount,
      totalArchitectures: architectureCount,
      recentDiagrams,
    };
  }

  close() {
    if (this.db) {
      this.db.close();
      this.initialized = false;
    }
  }
}
