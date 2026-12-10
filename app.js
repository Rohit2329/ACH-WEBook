const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STORE_KEY = "ach_webook_articles_v1";
const TEMPLATE_KEY = "ach_webook_templates_v1";
const API_URL = "http://127.0.0.1:3000/api";

// =====================================================
// CATEGORIES
// =====================================================

const categories = [
  {
    name: "ACH Fundamentals",
    desc: "Build knowledge of ACH concepts and terminology.",
    icon: "book-open"
  },
  {
    name: "Process Guides",
    desc: "Explore approved ACH process workflows.",
    icon: "workflow"
  },
  {
    name: "Templates & Resources",
    desc: "Access communication templates and resources.",
    icon: "files"
  }
];

// =====================================================
// STARTER TOPICS
// =====================================================

const starter = [
  {
    id: "login-issues",
    title: "Login Issue",
    category: "ACH Fundamentals",
    kind: "folder",
    description: "Login-related knowledge and support guides."
  },
  {
    id: "login-passcode-special",
    title: "Passcode Special",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    description: "Approved guidance for Passcode Special."
  },
  {
    id: "login-temporary-password",
    title: "Temporary Password",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    description: "Guidance for temporary password issues."
  },
  {
    id: "login-unable-to-login",
    title: "Unable to Log In",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    description: "Guidance for unable-to-login issues."
  },
  {
    id: "login-account-information",
    title: "Account Information",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    description: "Guidance for account information issues."
  },
  {
    id: "trace-number",
    title: "Trace Number",
    category: "Process Guides",
    kind: "folder",
    description: "Trace number request and tracking guides."
  },
  {
    id: "normal-trace-request",
    title: "Normal Trace Request",
    parentId: "trace-number",
    category: "Process Guides",
    description: "Guidance for normal trace requests."
  },
  {
    id: "unable-to-track-trace-number",
    title: "Unable to Track Trace Number",
    parentId: "trace-number",
    category: "Process Guides",
    description: "Guidance when a trace number cannot be tracked."
  },
  {
    id: "account-termination",
    title: "Account Termination",
    category: "Process Guides",
    kind: "folder",
    description: "Account termination knowledge and guidance."
  },
  {
    id: "termination",
    title: "Termination",
    parentId: "account-termination",
    category: "Process Guides",
    description: "Process knowledge for account termination."
  },
  {
    id: "account-change-form",
    title: "Account Change Form",
    category: "Process Guides",
    kind: "folder",
    description: "Account change form knowledge and guidance."
  },
  {
    id: "account-change-information",
    title: "Information",
    parentId: "account-change-form",
    category: "Process Guides",
    description: "Information and guidance for account change forms."
  },
  {
    id: "sec-code",
    title: "SEC Code",
    category: "ACH Fundamentals",
    kind: "folder",
    description: "Standard Entry Class code knowledge."
  },
  {
    id: "sec-code-information",
    title: "Information",
    parentId: "sec-code",
    category: "ACH Fundamentals",
    description: "Information and guidance about SEC codes."
  },
  {
    id: "adjust-pricing",
    title: "Adjust Pricing",
    category: "Process Guides",
    kind: "folder",
    description: "Pricing adjustment knowledge and guidance."
  },
  {
    id: "adjust-pricing-information",
    title: "Information",
    parentId: "adjust-pricing",
    category: "Process Guides",
    description: "Information and guidance for pricing adjustments."
  },
  {
    id: "reduce-deposit-day",
    title: "Reduce Deposit Day",
    category: "Process Guides",
    kind: "folder",
    description: "Reduce Deposit Day knowledge and guidance."
  },
  {
    id: "reduce-deposit-day-information",
    title: "Information",
    parentId: "reduce-deposit-day",
    category: "Process Guides",
    description: "Information and guidance for deposit-day changes."
  },
  {
    id: "rest-all",
    title: "Rest All",
    category: "Process Guides",
    kind: "folder",
    description: "Additional ACH topics created as needed."
  }
];

// =====================================================
// STORAGE
// =====================================================

function load(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : fallback;
  } catch {
    return fallback;
  }
}

let articles = [];
let templates = [];

function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(articles));
  localStorage.setItem(TEMPLATE_KEY, JSON.stringify(templates));
}

function mergeStarter(existing, defaults) {
  const result = [...existing];
  const ids = new Set(result.map(item => String(item.id)));

  defaults.forEach(item => {
    if (!ids.has(String(item.id))) {
      result.push({ ...item });
    }
  });

  return result;
}

// =====================================================
// DATABASE API
// =====================================================

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Database request failed.");
  }

  return data;
}

function normalizeArticle(article) {
  return {
    ...article,
    parentId: article.parentId ?? article.parent_id ?? null
  };
}

function normalizeTemplate(template) {
  return {
    ...template,
    usage: template.usage || ""
  };
}

// =====================================================
// LOAD DATABASE AND MIGRATE LOCAL DATA
// =====================================================

async function loadDatabaseData() {
  const localArticles = load(STORE_KEY, []);
  const localTemplates = load(TEMPLATE_KEY, []);

  try {
    let databaseArticles = await apiRequest("/articles");
    let databaseTemplates = await apiRequest("/templates");

    const articleIds = new Set(
      databaseArticles.map(item => String(item.id))
    );

    const articlesToMigrate = mergeStarter(localArticles, starter);

    for (const article of articlesToMigrate) {
      if (!articleIds.has(String(article.id))) {
        await apiRequest("/articles", {
          method: "POST",
          body: JSON.stringify({
            id: article.id,
            title: article.title,
            parentId: article.parentId || null,
            category: article.category || "",
            kind: article.kind || "article",
            description: article.description || "",
            content: article.content || "",
            source: article.source || "",
            updated: article.updated || "Not updated yet"
          })
        });

        articleIds.add(String(article.id));
      }
    }

    const templateTitles = new Set(
      databaseTemplates.map(item =>
        String(item.title).trim().toLowerCase()
      )
    );

    for (const template of localTemplates) {
      const title = String(template.title || "").trim();

      if (title && !templateTitles.has(title.toLowerCase())) {
        await apiRequest("/templates", {
          method: "POST",
          body: JSON.stringify({
            title,
            description: template.description || "",
            usage: template.usage || "",
            source: template.source || "",
            url: template.url || ""
          })
        });

        templateTitles.add(title.toLowerCase());
      }
    }

    databaseArticles = await apiRequest("/articles");
    databaseTemplates = await apiRequest("/templates");

    articles = databaseArticles.map(normalizeArticle);
    templates = databaseTemplates.map(normalizeTemplate);

    save();

    console.log("ACH WEBook connected to PostgreSQL.");

  } catch (error) {
    console.error("Database loading error:", error);

    articles = mergeStarter(localArticles, starter);
    templates = localTemplates;

    save();

    toast("Database unavailable. Using local backup.");
  }
}

// =====================================================
// DATABASE CREATE AND UPDATE HELPERS
// =====================================================

async function createArticleInDatabase(article) {
  const result = await apiRequest("/articles", {
    method: "POST",
    body: JSON.stringify(article)
  });

  return normalizeArticle(result);
}

async function updateArticleInDatabase(article) {
  const result = await apiRequest(
    `/articles/${encodeURIComponent(article.id)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        title: article.title,
        parentId: article.parentId || null,
        category: article.category || "",
        kind: article.kind || "article",
        description: article.description || "",
        content: article.content || "",
        source: article.source || "",
        updated: article.updated || new Date().toISOString()
      })
    }
  );

  return normalizeArticle(result);
}

async function createTemplateInDatabase(template) {
  const result = await apiRequest("/templates", {
    method: "POST",
    body: JSON.stringify({
      title: template.title,
      description: template.description || "",
      usage: template.usage || "",
      source: template.source || "",
      url: template.url || ""
    })
  });

  return normalizeTemplate(result);
}

// =====================================================
// HELPERS
// =====================================================

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function icon(name) {
  return `<i data-lucide="${name}"></i>`;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function toast(message) {
  const element = $("#toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  setTimeout(() => {
    element.classList.remove("show");
  }, 2600);
}

function categoryIcon(category) {
  return categories.find(item => item.name === category)?.icon || "folder";
}

function sortByTitle(items) {
  return [...items].sort((a, b) =>
    String(a.title || "").localeCompare(
      String(b.title || ""),
      undefined,
      { sensitivity: "base", numeric: true }
    )
  );
}

function makeId(title) {
  const slug = String(title)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "new-topic";

  return `${slug}-${Date.now()}`;
}

// =====================================================
// ARTICLE CONTENT
// =====================================================

function renderArticleContent(content) {
  if (!content || !content.trim()) {
    return `
      <div class="empty-inline">
        No process information has been added yet.
      </div>
    `;
  }

  return content.split("\n").map(line => {
    if (!line.trim()) {
      return `<div class="article-line">&nbsp;</div>`;
    }

    return `<div class="article-line">${esc(line)}</div>`;
  }).join("");
}

// =====================================================
// ARTICLE GUIDE EDITOR
// =====================================================

let editingArticleId = null;

function createArticleEditor() {
  if ($("#articleGuideEditor")) return;

  const style = document.createElement("style");

  style.textContent = `
    .guide-editor-overlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 15px;
      background: rgba(15, 23, 42, .7);
      overflow-y: auto;
    }

    .guide-editor-panel {
      width: 100%;
      max-width: 850px;
      max-height: 92vh;
      overflow-y: auto;
      padding: 25px;
      border-radius: 14px;
      background: white;
      color: #1e293b;
      box-shadow: 0 20px 60px rgba(0,0,0,.25);
    }

    .guide-editor-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin-bottom: 22px;
    }

    .guide-editor-header h2 {
      margin: 0;
      font-size: 23px;
    }

    .guide-editor-header p {
      color: #64748b;
      font-size: 13px;
    }

    .guide-editor-close {
      border: 0;
      border-radius: 8px;
      padding: 9px 13px;
      cursor: pointer;
      background: #f1f5f9;
      font-size: 18px;
    }

    .guide-field {
      margin-bottom: 20px;
    }

    .guide-field label {
      display: block;
      margin-bottom: 8px;
      color: #1746a2;
      font-size: 14px;
      font-weight: 700;
    }

    .guide-field textarea {
      width: 100%;
      min-height: 300px;
      box-sizing: border-box;
      padding: 14px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font: inherit;
      font-size: 14px;
      line-height: 1.7;
      resize: vertical;
    }

    .guide-field textarea:focus {
      outline: none;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37,99,235,.12);
    }

    .guide-editor-note {
      padding: 12px;
      margin-bottom: 20px;
      border-left: 4px solid #f97316;
      border-radius: 6px;
      background: #fff7ed;
      color: #9a3412;
      font-size: 13px;
      line-height: 1.5;
    }

    .guide-editor-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
    }

    .guide-editor-actions button,
    .guide-edit-button,
    .rest-add-button {
      border: 0;
      border-radius: 8px;
      padding: 11px 18px;
      cursor: pointer;
      font-weight: 600;
    }

    .guide-cancel {
      background: #e2e8f0;
      color: #334155;
    }

    .guide-save,
    .guide-edit-button,
    .rest-add-button {
      background: #2563eb;
      color: white;
    }

    .guide-edit-button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
    }

    .guide-edit-button:hover,
    .guide-save:hover,
    .rest-add-button:hover {
      background: #1d4ed8;
    }

    .rest-add-button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 18px;
    }

    .rest-topic-form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 13px;
    }

    .rest-topic-form .full {
      grid-column: 1 / -1;
    }

    .rest-topic-form input,
    .rest-topic-form select,
    .rest-topic-form textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 11px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font: inherit;
    }

    .rest-topic-form textarea {
      min-height: 85px;
      resize: vertical;
    }

    @media(max-width:600px) {
      .guide-editor-panel {
        padding: 17px;
      }

      .rest-topic-form {
        grid-template-columns: 1fr;
      }

      .rest-topic-form .full {
        grid-column: auto;
      }
    }
  `;

  document.head.appendChild(style);

  const modal = document.createElement("div");

  modal.id = "articleGuideEditor";
  modal.className = "guide-editor-overlay";
  modal.style.display = "none";

  modal.innerHTML = `
    <div class="guide-editor-panel">

      <div class="guide-editor-header">
        <div>
          <h2 id="guideEditorTitle">Edit Guide</h2>
          <p>Enter the complete process in one place.</p>
        </div>

        <button type="button"
          class="guide-editor-close"
          id="closeGuideEditor">✕</button>
      </div>

      <form id="guideEditorForm">

        <div class="guide-field">
          <label id="guideContentLabel" for="guideContent">
            HOW TO FOLLOW THE PROCESS
          </label>

          <textarea
            id="guideContent"
            name="content"
            placeholder="Enter the complete approved process here..."
          ></textarea>
        </div>

        <div class="guide-editor-note">
          Use only company-approved ACH process information.
          Do not save customer credentials, passwords, passcodes,
          or confidential customer information here.
        </div>

        <div class="guide-editor-actions">
          <button type="button"
            class="guide-cancel"
            id="cancelGuideEditor">Cancel</button>

          <button type="submit" class="guide-save">
            Save Changes
          </button>
        </div>

      </form>
    </div>
  `;

  document.body.appendChild(modal);

  $("#closeGuideEditor").addEventListener("click", closeArticleEditor);
  $("#cancelGuideEditor").addEventListener("click", closeArticleEditor);

  modal.addEventListener("click", event => {
    if (event.target === modal) closeArticleEditor();
  });

  $("#guideEditorForm").addEventListener("submit", saveArticleEditor);
}

function openArticleEditor(id) {
  const article = articles.find(item => String(item.id) === String(id));

  if (!article || article.kind === "folder") {
    toast("Unable to find this guide.");
    return;
  }

  createArticleEditor();

  editingArticleId = article.id;

  $("#guideEditorTitle").textContent = `Edit ${article.title}`;

  $("#guideContentLabel").textContent =
    `HOW TO FOLLOW THE PROCESS FOR ${article.title.toUpperCase()}`;

  $("#guideContent").value = article.content || "";

  $("#articleGuideEditor").style.display = "flex";
  document.body.style.overflow = "hidden";
}

function closeArticleEditor() {
  const modal = $("#articleGuideEditor");

  if (modal) modal.style.display = "none";

  document.body.style.overflow = "";
  editingArticleId = null;
}

// =====================================================
// SAVE ARTICLE EDITS TO POSTGRESQL
// =====================================================

async function saveArticleEditor(event) {
  event.preventDefault();

  const article = articles.find(
    item => String(item.id) === String(editingArticleId)
  );

  if (!article) {
    toast("Guide not found.");
    return;
  }

  const previousContent = article.content;
  const previousUpdated = article.updated;

  article.content = $("#guideContent").value.trim();
  article.updated = new Date().toISOString();

  try {
    const savedArticle = await updateArticleInDatabase(article);

    Object.assign(article, savedArticle);

    save();

    const id = article.id;

    closeArticleEditor();
    openArticle(id);

    renderHome();
    renderTopics();

    toast("Process guide saved successfully!");

  } catch (error) {
    article.content = previousContent;
    article.updated = previousUpdated;

    console.error("Article update error:", error);

    toast("Unable to save article. Please try again.");
  }
}

// =====================================================
// REST ALL TOPIC MODAL
// =====================================================

function createRestTopicModal() {
  if ($("#restTopicModal")) return;

  const modal = document.createElement("div");

  modal.id = "restTopicModal";
  modal.className = "guide-editor-overlay";
  modal.style.display = "none";

  modal.innerHTML = `
    <div class="guide-editor-panel">

      <div class="guide-editor-header">
        <div>
          <h2>Add New Rest All Topic</h2>
          <p>Create a new topic button inside Rest All.</p>
        </div>

        <button type="button"
          class="guide-editor-close"
          id="closeRestTopicModal">✕</button>
      </div>

      <form id="restTopicForm" class="rest-topic-form">

        <div class="full">
          <label for="restTopicTitle">Topic Name *</label>
          <input
            id="restTopicTitle"
            name="title"
            type="text"
            placeholder="Enter topic name"
            maxlength="90"
            required>
        </div>

        <div class="full">
          <label for="restTopicDescription">Description</label>
          <textarea
            id="restTopicDescription"
            name="description"
            placeholder="Enter a short description"></textarea>
        </div>

        <div class="full">
          <label for="restTopicCategory">Category</label>
          <select id="restTopicCategory" name="category">
            ${categories.map(category => `
              <option value="${esc(category.name)}">
                ${esc(category.name)}
              </option>
            `).join("")}
          </select>
        </div>

        <div class="guide-editor-note full">
          The new topic will automatically appear in A–Z order.
          It will have one simple process editor.
        </div>

        <div class="guide-editor-actions full">
          <button type="button"
            class="guide-cancel"
            id="cancelRestTopic">Cancel</button>

          <button type="submit" class="guide-save">
            Create Topic
          </button>
        </div>

      </form>
    </div>
  `;

  document.body.appendChild(modal);

  $("#closeRestTopicModal").addEventListener("click", closeRestTopicModal);
  $("#cancelRestTopic").addEventListener("click", closeRestTopicModal);

  modal.addEventListener("click", event => {
    if (event.target === modal) closeRestTopicModal();
  });

  $("#restTopicForm").addEventListener("submit", addRestTopic);
}

function openRestTopicModal() {
  createRestTopicModal();

  $("#restTopicForm").reset();
  $("#restTopicModal").style.display = "flex";

  document.body.style.overflow = "hidden";
  $("#restTopicTitle").focus();
}

function closeRestTopicModal() {
  const modal = $("#restTopicModal");

  if (modal) modal.style.display = "none";

  document.body.style.overflow = "";
}

// =====================================================
// ADD REST ALL TOPIC TO DATABASE
// =====================================================

async function addRestTopic(event) {
  event.preventDefault();

  const form = new FormData(event.target);

  const title = String(form.get("title") || "").trim();

  if (!title) {
    toast("Please enter a topic name.");
    return;
  }

  const duplicate = articles.some(article =>
    article.parentId === "rest-all" &&
    article.title.toLowerCase() === title.toLowerCase()
  );

  if (duplicate) {
    toast("A topic with this name already exists.");
    return;
  }

  const newArticle = {
    id: makeId(title),
    title,
    parentId: "rest-all",
    category: String(form.get("category") || "Process Guides"),
    kind: "article",
    description:
      String(form.get("description") || "").trim() ||
      `Knowledge and guidance for ${title}.`,
    content: "",
    source: "",
    updated: new Date().toISOString()
  };

  try {
    const savedArticle = await createArticleInDatabase(newArticle);

    articles.push(savedArticle);

    save();

    closeRestTopicModal();
    openArticle("rest-all");

    renderHome();
    renderTopics();

    toast("New topic saved successfully!");

  } catch (error) {
    console.error("Rest All topic error:", error);
    toast("Unable to save topic to database.");
  }
}

// =====================================================
// HOME PAGE
// =====================================================

function renderHome() {
  const grid = $("#categoryGrid");
  if (!grid) return;

  grid.innerHTML = categories.map(category => `
    <button class="category-card"
      data-category="${esc(category.name)}">

      <span class="cat-icon">${icon(category.icon)}</span>
      <strong>${esc(category.name)}</strong>
      <p>${esc(category.desc)}</p>

    </button>
  `).join("");

  const recent = articles
    .filter(article => !article.parentId)
    .slice()
    .reverse()
    .slice(0, 4);

  const recentList = $("#recentList");

  if (recentList) {
    recentList.innerHTML = recent.length
      ? recent.map(article => `
        <div class="recent-item">

          <span class="recent-icon">
            ${icon(categoryIcon(article.category))}
          </span>

          <div>
            <strong>${esc(article.title)}</strong>
            <small>${esc(article.category)}</small>
          </div>

          <button data-open="${esc(article.id)}">
            Open guide
          </button>

        </div>
      `).join("")
      : '<div class="empty-inline">No topics available.</div>';
  }

  refreshIcons();
}

// =====================================================
// TOPIC LIST AND SEARCH
// =====================================================

function renderTopics(filter = "all", query = "") {
  const grid = $("#topicGrid");
  if (!grid) return;

  const search = query.trim().toLowerCase();

  const visibleArticles = articles.filter(article => {
    const categoryMatch =
      filter === "all" || article.category === filter;

    const searchMatch = !search || [
      article.title,
      article.description,
      article.category,
      article.content
    ].join(" ").toLowerCase().includes(search);

    return categoryMatch && searchMatch &&
      (!article.parentId || Boolean(search));
  });

  grid.innerHTML = visibleArticles.length
    ? visibleArticles.map(article => {
      const isFolder = article.kind === "folder";

      return `
        <article class="topic-card"
          data-open="${esc(article.id)}"
          tabindex="0"
          role="button">

          <div class="card-top">
            <span class="cat-icon">
              ${icon(isFolder ? "folder-open" : categoryIcon(article.category))}
            </span>

            <span class="tag">${esc(article.category)}</span>
          </div>

          <h3>${esc(article.title)}</h3>
          <p>${esc(article.description)}</p>

          <div class="card-bottom">
            <span>${isFolder ? "Main topic" : "Knowledge guide"}</span>
            <b>
              ${isFolder ? "View subtopics" : "Read guide"}
              ${icon("arrow-up-right")}
            </b>
          </div>

        </article>
      `;
    }).join("")
    : '<div class="empty-inline">No matching topics found.</div>';

  refreshIcons();
}

// =====================================================
// OPEN FOLDER OR GUIDE
// =====================================================

function openArticle(id) {
  const article = articles.find(
    item => String(item.id) === String(id)
  );

  if (!article) return;

  showView("detail");

  const detail = $("#topicDetail");
  if (!detail) return;

  if (article.kind === "folder") {
    const children = sortByTitle(
      articles.filter(item => item.parentId === article.id)
    );

    const isRestAll = article.id === "rest-all";

    detail.innerHTML = `
      <div class="detail-head">
        <span class="tag">ACH Knowledge Section</span>
        <h1>${esc(article.title)}</h1>
        <p>${esc(article.description)}</p>
      </div>

      ${isRestAll ? `
        <button type="button"
          class="rest-add-button"
          id="addRestTopicButton">

          ${icon("plus")}
          Add Topic

        </button>
      ` : ""}

      <article class="detail-body">

        <h2>Available Subtopics</h2>

        <div class="topic-grid">

          ${children.length ? children.map(child => `
            <article class="topic-card"
              data-open="${esc(child.id)}"
              tabindex="0"
              role="button">

              <div class="card-top">
                <span class="cat-icon">${icon("file-text")}</span>
                <span class="tag">${esc(child.category)}</span>
              </div>

              <h3>${esc(child.title)}</h3>
              <p>${esc(child.description)}</p>

              <div class="card-bottom">
                <b>Open guide ${icon("arrow-up-right")}</b>
              </div>

            </article>
          `).join("") : `
            <div class="empty-inline">
              ${isRestAll
                ? "No additional topics yet. Click Add Topic to create your first one."
                : "No subtopics have been added yet."}
            </div>
          `}

        </div>
      </article>
    `;

    if (isRestAll) {
      $("#addRestTopicButton").addEventListener(
        "click",
        openRestTopicModal
      );
    }

  } else {
    const parent = article.parentId
      ? articles.find(item => item.id === article.parentId)
      : null;

    detail.innerHTML = `
      ${parent ? `
        <button class="btn btn-secondary"
          data-open="${esc(parent.id)}">
          ← Back to ${esc(parent.title)}
        </button>
      ` : ""}

      <div class="detail-head">
        <span class="tag">${esc(article.category)}</span>
        <h1>${esc(article.title)}</h1>
        <p>${esc(article.description)}</p>
      </div>

      <button type="button"
        class="guide-edit-button"
        id="editCurrentGuide">

        ${icon("edit")}
        Edit Process

      </button>

      <article class="detail-body">

        <h2>How to Follow the Process for ${esc(article.title)}</h2>

        <div class="article-content">
          ${renderArticleContent(article.content)}
        </div>

        <div class="source-note">
          Source / reference:
          ${esc(article.source || "Not specified")}
          · ${esc(article.updated || "Not updated yet")}
        </div>

      </article>
    `;

    $("#editCurrentGuide").addEventListener("click", () => {
      openArticleEditor(article.id);
    });
  }

  refreshIcons();
}

// =====================================================
// NAVIGATION
// =====================================================

function showView(view) {
  const views = ["home", "topics", "templates", "detail"];

  views.forEach(name => {
    const element = $(`#${name}View`);

    if (element) {
      element.classList.toggle("hidden", name !== view);
    }
  });

  $$(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.view === view
    );
  });

  const labels = {
    home: "Overview",
    topics: "ACH Topics",
    templates: "Templates",
    detail: "Topic Guide"
  };

  const crumb = $("#crumb");

  if (crumb) {
    crumb.textContent = labels[view] || "Overview";
  }

  const sidebar = $("#sidebar");
  if (sidebar) sidebar.classList.remove("open");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  if (view === "topics") {
    renderTopics(
      $("#categoryFilter")?.value || "all",
      $("#topicSearch")?.value || ""
    );
  }

  if (view === "templates") {
    renderTemplates();
  }

  refreshIcons();
}

// =====================================================
// TEMPLATES
// =====================================================

function renderTemplates() {
  const list = $("#templateList");
  if (!list) return;

  list.innerHTML = templates.length
    ? templates.map(template => `
      <div class="template-row">

        ${icon("file-text")}

        <div>
          <strong>${esc(template.title)}</strong>
          <p>
            ${esc(template.description)}
            · ${esc(template.source || "")}
          </p>
        </div>

        ${template.url ? `
          <a href="${esc(template.url)}"
            target="_blank"
            rel="noopener">
            Open file ↗
          </a>
        ` : ""}

      </div>
    `).join("")
    : '<div class="empty-inline">No templates have been added yet.</div>';

  refreshIcons();
}

// =====================================================
// ADMIN EDITOR
// =====================================================

function openEditor(tab = "article") {
  const modal = $("#editorModal");
  if (!modal) return;

  modal.classList.remove("hidden");
  setTab(tab);
  refreshIcons();
}

function closeEditor() {
  $("#editorModal")?.classList.add("hidden");
}

function setTab(tab) {
  $$(".tab").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tab === tab
    );
  });

  $("#articleForm")?.classList.toggle(
    "hidden",
    tab !== "article"
  );

  $("#templateForm")?.classList.toggle(
    "hidden",
    tab !== "template"
  );
}

// =====================================================
// SETUP
// =====================================================

function setup() {
  if ($("#categoryFilter")) {
    $("#categoryFilter").innerHTML =
      '<option value="all">All categories</option>' +
      categories.map(category => `
        <option value="${esc(category.name)}">
          ${esc(category.name)}
        </option>
      `).join("");
  }

  save();

  renderHome();
  renderTopics();
  renderTemplates();
  refreshIcons();

  $$("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
      showView(button.dataset.view);
    });
  });

  $("#categoryGrid")?.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    showView("topics");

    if ($("#categoryFilter")) {
      $("#categoryFilter").value = button.dataset.category;
    }

    renderTopics(
      button.dataset.category,
      $("#topicSearch")?.value || ""
    );
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-open]");

    if (button) {
      openArticle(button.dataset.open);
    }
  });

  document.addEventListener("keydown", event => {
    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target.matches(".topic-card")
    ) {
      event.preventDefault();
      openArticle(event.target.dataset.open);
    }
  });

  $("#topicSearch")?.addEventListener("input", () => {
    renderTopics(
      $("#categoryFilter")?.value || "all",
      $("#topicSearch").value
    );
  });

  $("#categoryFilter")?.addEventListener("change", () => {
    renderTopics(
      $("#categoryFilter").value,
      $("#topicSearch")?.value || ""
    );
  });

  $("#heroSearch")?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      showView("topics");

      if ($("#topicSearch")) {
        $("#topicSearch").value = event.target.value;
      }

      renderTopics("all", event.target.value);
    }
  });

  $("#adminToggle")?.addEventListener("click", () => {
    openEditor();
  });

  $("#topAdmin")?.addEventListener("click", () => {
    openEditor();
  });

  $("#closeEditor")?.addEventListener("click", closeEditor);

  $("#editorModal")?.addEventListener("click", event => {
    if (event.target === $("#editorModal")) {
      closeEditor();
    }
  });

  $$(".tab").forEach(button => {
    button.addEventListener("click", () => {
      setTab(button.dataset.tab);
    });
  });

  // ===================================================
  // ADD NEW TOP-LEVEL ARTICLE
  // ===================================================

  $("#articleForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const form = new FormData(event.target);

    const title = String(form.get("title") || "").trim();

    if (!title) {
      toast("Please enter a topic title.");
      return;
    }

    const newArticle = {
      id: makeId(title),
      title,
      parentId: null,
      category: String(form.get("category") || ""),
      kind: "article",
      description: String(form.get("description") || ""),
      content: String(form.get("content") || ""),
      source: String(form.get("source") || ""),
      updated: new Date().toISOString()
    };

    try {
      const savedArticle = await createArticleInDatabase(newArticle);

      articles.push(savedArticle);

      save();
      renderHome();
      renderTopics();

      event.target.reset();
      closeEditor();

      toast("New article saved successfully!");

    } catch (error) {
      console.error("Article creation error:", error);
      toast("Unable to save article to database.");
    }
  });

  // ===================================================
  // ADD TEMPLATE
  // ===================================================

  $("#templateForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const form = new FormData(event.target);

    const newTemplate = {
      title: String(form.get("title") || "").trim(),
      description: String(form.get("description") || ""),
      usage: String(form.get("usage") || ""),
      url: String(form.get("url") || ""),
      source: String(form.get("source") || "")
    };

    if (!newTemplate.title) {
      toast("Please enter a template title.");
      return;
    }

    try {
      const savedTemplate =
        await createTemplateInDatabase(newTemplate);

      templates.push(savedTemplate);

      save();
      renderTemplates();

      event.target.reset();
      closeEditor();

      toast("Template saved successfully!");

    } catch (error) {
      console.error("Template creation error:", error);
      toast("Unable to save template to database.");
    }
  });

  $("#addTemplateBtn")?.addEventListener("click", () => {
    openEditor("template");
  });

  $("#backToTopics")?.addEventListener("click", () => {
    showView("topics");
  });

  $("#menuToggle")?.addEventListener("click", () => {
    $("#sidebar")?.classList.toggle("open");
  });
}

// =====================================================
// START APPLICATION
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {
  await loadDatabaseData();
  setup();
});