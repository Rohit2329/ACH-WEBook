
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "ACH WEBook Backend is running!"
  });
});

// =====================================================
// DATABASE HEALTH CHECK
// =====================================================

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS database_time");

    res.json({
      status: "success",
      message: "Connected to ACH WEBook database!",
      database_time: result.rows[0].database_time
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      status: "error",
      message: "Database connection failed."
    });
  }
});

// =====================================================
// ARTICLES - GET ALL
// =====================================================

app.get("/api/articles", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        title,
        parent_id AS "parentId",
        category,
        kind,
        description,
        content,
        source,
        updated
      FROM articles
      ORDER BY title ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get articles error:", error);
    res.status(500).json({ message: "Unable to retrieve articles." });
  }
});

// =====================================================
// ARTICLES - CREATE
// =====================================================

app.post("/api/articles", async (req, res) => {
  try {
    const {
      id,
      title,
      parentId,
      category,
      kind,
      description,
      content,
      source,
      updated
    } = req.body;

    if (!id || !title) {
      return res.status(400).json({
        message: "Article ID and title are required."
      });
    }

    const result = await pool.query(
      `INSERT INTO articles
        (id, title, parent_id, category, kind, description,
         content, source, updated)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        id,
        title,
        parentId || null,
        category || null,
        kind || "article",
        description || "",
        content || "",
        source || "",
        updated || new Date().toISOString()
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create article error:", error);
    res.status(500).json({ message: "Unable to create article." });
  }
});

// =====================================================
// ARTICLES - UPDATE
// =====================================================

app.put("/api/articles/:id", async (req, res) => {
  try {
    const {
      title,
      parentId,
      category,
      kind,
      description,
      content,
      source,
      updated
    } = req.body;

    const result = await pool.query(
      `UPDATE articles
       SET title = $1,
           parent_id = $2,
           category = $3,
           kind = $4,
           description = $5,
           content = $6,
           source = $7,
           updated = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [
        title,
        parentId || null,
        category || null,
        kind || "article",
        description || "",
        content || "",
        source || "",
        updated || new Date().toISOString(),
        req.params.id
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Article not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update article error:", error);
    res.status(500).json({ message: "Unable to update article." });
  }
});

// =====================================================
// ARTICLES - DELETE
// =====================================================

app.delete("/api/articles/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM articles WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Article not found." });
    }

    res.json({
      status: "success",
      message: "Article deleted successfully."
    });
  } catch (error) {
    console.error("Delete article error:", error);
    res.status(500).json({ message: "Unable to delete article." });
  }
});

// =====================================================
// TEMPLATES - GET ALL
// =====================================================

app.get("/api/templates", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, title, description, usage, source, url
      FROM templates
      ORDER BY title ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get templates error:", error);
    res.status(500).json({ message: "Unable to retrieve templates." });
  }
});

// =====================================================
// TEMPLATES - CREATE
// =====================================================

app.post("/api/templates", async (req, res) => {
  try {
    const { title, description, usage, source, url } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Template title is required."
      });
    }

    const result = await pool.query(
      `INSERT INTO templates
        (title, description, usage, source, url)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [
        title,
        description || "",
        usage || "",
        source || "",
        url || ""
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create template error:", error);
    res.status(500).json({ message: "Unable to create template." });
  }
});

// =====================================================
// TEMPLATES - UPDATE
// =====================================================

app.put("/api/templates/:id", async (req, res) => {
  try {
    const { title, description, usage, source, url } = req.body;

    const result = await pool.query(
      `UPDATE templates
       SET title = $1,
           description = $2,
           usage = $3,
           source = $4,
           url = $5
       WHERE id = $6
       RETURNING *`,
      [
        title,
        description || "",
        usage || "",
        source || "",
        url || "",
        req.params.id
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Template not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update template error:", error);
    res.status(500).json({ message: "Unable to update template." });
  }
});

// =====================================================
// TEMPLATES - DELETE
// =====================================================

app.delete("/api/templates/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM templates WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Template not found." });
    }

    res.json({
      status: "success",
      message: "Template deleted successfully."
    });
  } catch (error) {
    console.error("Delete template error:", error);
    res.status(500).json({ message: "Unable to delete template." });
  }
});

// =====================================================
// CATEGORIES - GET ALL
// =====================================================

app.get("/api/categories", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT name, description, icon
      FROM categories
      ORDER BY name ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ message: "Unable to retrieve categories." });
  }
});

// =====================================================
// SERVER START
// =====================================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`ACH WEBook backend running on port ${PORT}`);
});
