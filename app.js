
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// =====================================================
// GOOGLE SHEETS API
// =====================================================


const GOOGLE_SHEETS_API =
  "https://script.google.com/macros/s/AKfycbz9NNyyESqYHfAGiXG5aiJmprGid1yVYkjINWBkbspyXWYXqxeVx-4x4sT9XmEGpl-O/exec";


// =====================================================
// DEFAULT CATEGORIES
// =====================================================

const defaultCategories = [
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

let categories = [...defaultCategories];

let articles = [];
let templates = [];

// =====================================================
// STARTER TOPICS
// These appear even when Google Sheets is empty.
// Add company-approved information to Google Sheets.
// =====================================================

const starterArticles = [

  // ACH FUNDAMENTALS

  {
    id: "login-issues",
    title: "Login Issue",
    parentId: null,
    category: "ACH Fundamentals",
    kind: "folder",
    description: "Login-related knowledge and support guides.",
    content: ""
  },
  {
    id: "login-passcode-special",
    title: "Passcode Special",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    kind: "article",
    description: "Approved guidance for Passcode Special.",
    content: ""
  },
  {
    id: "login-temporary-password",
    title: "Temporary Password",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    kind: "article",
    description: "Guidance for temporary password issues.",
    content: ""
  },
  {
    id: "login-unable-to-login",
    title: "Unable to Log In",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    kind: "article",
    description: "Guidance for unable-to-login issues.",
    content: ""
  },
  {
    id: "login-account-information",
    title: "Account Information",
    parentId: "login-issues",
    category: "ACH Fundamentals",
    kind: "article",
    description: "Guidance for account information issues.",
    content: ""
  },
  {
    id: "sec-code",
    title: "SEC Code",
    parentId: null,
    category: "ACH Fundamentals",
    kind: "folder",
    description: "Standard Entry Class code knowledge.",
    content: ""
  },
  {
    id: "sec-code-information",
    title: "Information",
    parentId: "sec-code",
    category: "ACH Fundamentals",
    kind: "article",
    description: "Information and guidance about SEC codes.",
    content: ""
  },

  // PROCESS GUIDES

  {
    id: "trace-number",
    title: "Trace Number",
    parentId: null,
    category: "Process Guides",
    kind: "folder",
    description: "Trace number request and tracking guides.",
    content: ""
  },
  {
    id: "normal-trace-request",
    title: "Normal Trace Request",
    parentId: "trace-number",
    category: "Process Guides",
    kind: "article",
    description: "Guidance for normal trace requests.",
    content: ""
  },
  {
    id: "unable-to-track-trace-number",
    title: "Unable to Track Trace Number",
    parentId: "trace-number",
    category: "Process Guides",
    kind: "article",
    description: "Guidance when a trace number cannot be tracked.",
    content: ""
  },
  {
    id: "account-termination",
    title: "Account Termination",
    parentId: null,
    category: "Process Guides",
    kind: "folder",
    description: "Account termination knowledge and guidance.",
    content: ""
  },
  {
    id: "termination",
    title: "Termination",
    parentId: "account-termination",
    category: "Process Guides",
    kind: "article",
    description: "General account termination information.",
    content: ""
  },
  {
    id: "account-change-form",
    title: "Account Change Form",
    parentId: null,
    category: "Process Guides",
    kind: "folder",
    description: "Account change form knowledge and guidance.",
    content: ""
  },
  {
    id: "account-change-information",
    title: "Information",
    parentId: "account-change-form",
    category: "Process Guides",
    kind: "article",
    description: "Information about account change forms.",
    content: ""
  },
  {
    id: "adjust-pricing",
    title: "Adjust Pricing",
    parentId: null,
    category: "Process Guides",
    kind: "folder",
    description: "Pricing adjustment knowledge and guidance.",
    content: ""
  },
  {
    id: "adjust-pricing-information",
    title: "Information",
    parentId: "adjust-pricing",
    category: "Process Guides",
    kind: "article",
    description: "Information about pricing adjustments.",
    content: ""
  },
  {
    id: "reduce-deposit-day",
    title: "Reduce Deposit Day",
    parentId: null,
    category: "Process Guides",
    kind: "folder",
    description: "Deposit-day knowledge and guidance.",
    content: ""
  },
  {
    id: "reduce-deposit-day-information",
    title: "Information",
    parentId: "reduce-deposit-day",
    category: "Process Guides",
    kind: "article",
    description: "Information about deposit-day changes.",
    content: ""
  },
  {
    id: "rest-all",
    title: "Rest All",
    parentId: null,
    category: "Process Guides",
    kind: "folder",
    description: "Additional ACH topics and knowledge guides.",
    content: ""
  }
];

// =====================================================
// GOOGLE SHEETS REQUEST
// =====================================================

async function apiRequest(table) {
  const url =
    `${GOOGLE_SHEETS_API}?table=${encodeURIComponent(table)}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Google Sheets request failed: ${table}`);
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to load data.");
  }

  return Array.isArray(result.data) ? result.data : [];
}

// =====================================================
// NORMALIZE DATA
// =====================================================

function normalizeArticle(article) {
  const rawParentId = article.parentId ?? article.parent_id ?? null;

  return {
    ...article,
    id: String(article.id || ""),
    title: String(article.title || ""),
    parentId:
      rawParentId === null || rawParentId === ""
        ? null
        : String(rawParentId),
    category: String(article.category || "ACH Fundamentals"),
    kind: String(article.kind || "article").toLowerCase(),
    description: String(article.description || ""),
    content: String(article.content || ""),
    source: String(article.source || ""),
    updated: String(
      article.updated ||
      article.created_at ||
      "Not updated yet"
    )
  };
}

function normalizeTemplate(template) {
  return {
    ...template,
    id: String(template.id || ""),
    title: String(template.title || ""),
    description: String(template.description || ""),
    usage: String(template.usage || ""),
    url: String(template.url || ""),
    source: String(template.source || "")
  };
}

// =====================================================
// MERGE STARTER TOPICS WITH GOOGLE SHEETS
// GOOGLE SHEETS RECORDS TAKE PRIORITY BY ID
// =====================================================

function mergeArticles(databaseArticles) {
  const merged = new Map();

  starterArticles
    .map(normalizeArticle)
    .forEach(article => {
      merged.set(article.id, article);
    });

  databaseArticles
    .map(normalizeArticle)
    .filter(article => article.id)
    .forEach(article => {
      merged.set(article.id, article);
    });

  return [...merged.values()];
}

// =====================================================
// LOAD GOOGLE SHEETS DATA
// =====================================================

async function loadDatabaseData() {

  // Show starter topics immediately.
  articles = starterArticles.map(normalizeArticle);
  templates = [];

  try {

    const results = await Promise.allSettled([
      apiRequest("Articles"),
      apiRequest("Templates"),
      apiRequest("Categories")
    ]);

    // Articles
    if (results[0].status === "fulfilled") {
      articles = mergeArticles(results[0].value);
    } else {
      console.error("Articles could not load:", results[0].reason);
    }

    // Templates
    if (results[1].status === "fulfilled") {
      templates = results[1].value.map(normalizeTemplate);
    } else {
      console.error("Templates could not load:", results[1].reason);
    }

    // Categories
    if (results[2].status === "fulfilled") {
      const databaseCategories = results[2].value.map(category => ({
        name: String(category.name || ""),
        desc: String(category.description || category.desc || ""),
        icon: String(category.icon || "folder")
      })).filter(category => category.name);

      const categoryMap = new Map();

      defaultCategories.forEach(category => {
        categoryMap.set(category.name, category);
      });

      databaseCategories.forEach(category => {
        categoryMap.set(category.name, category);
      });

      categories = [...categoryMap.values()];
    }

    console.log("ACH WEBook loaded successfully.");
    console.log("Total topics:", articles.length);
    console.log("Total templates:", templates.length);
    console.log("Total categories:", categories.length);

    return true;

  } catch (error) {

    console.error("Google Sheets error:", error);

    // Keep starter topics if the database is unavailable.
    articles = starterArticles.map(normalizeArticle);

    return false;
  }
}

// =====================================================
// PUBLIC READ-ONLY WEBSITE
// =====================================================

function disablePublicEditing() {

  const elementsToHide = [
    "#adminToggle",
    "#topAdmin",
    "#addTemplateBtn",
    "#editorModal",
    "#articleForm",
    "#templateForm"
  ];

  elementsToHide.forEach(selector => {
    const element = $(selector);

    if (element) {
      element.style.display = "none";
    }
  });

  const style = document.createElement("style");

  style.textContent = `
    .public-readonly {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 20px;
      background: #e0f2fe;
      color: #075985;
      font-size: 12px;
      font-weight: 600;
    }

    .public-readonly i {
      width: 14px;
      height: 14px;
    }
  `;

  document.head.appendChild(style);
}

// =====================================================
// GENERAL HELPERS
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

function safeUrl(value) {
  try {
    const url = new URL(String(value));

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }

    return "";
  } catch {
    return "";
  }
}

function icon(name) {
  return `<i data-lucide="${esc(name)}"></i>`;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function toast(message) {
  const element = $("#toast");

  if (!element) {
    console.log(message);
    return;
  }

  element.textContent = message;
  element.classList.add("show");

  setTimeout(() => {
    element.classList.remove("show");
  }, 2600);
}

function categoryIcon(category) {
  return categories.find(
    item => item.name === category
  )?.icon || "folder";
}

function sortByTitle(items) {
  return [...items].sort((a, b) =>
    String(a.title || "").localeCompare(
      String(b.title || ""),
      undefined,
      {
        sensitivity: "base",
        numeric: true
      }
    )
  );
}

// =====================================================
// ARTICLE CONTENT
// =====================================================

function renderArticleContent(content) {
  if (!content || !String(content).trim()) {
    return `
      <div class="empty-inline">
        No process information has been added yet.
      </div>
    `;
  }

  return String(content)
    .split("\n")
    .map(line => {

      if (!line.trim()) {
        return `<div class="article-line">&nbsp;</div>`;
      }

      return `
        <div class="article-line">
          ${esc(line)}
        </div>
      `;
    })
    .join("");
}

// =====================================================
// HOME PAGE
// =====================================================

function renderHome() {

  const grid = $("#categoryGrid");

  if (grid) {

    grid.innerHTML = categories.map(category => `
      <button
        type="button"
        class="category-card"
        data-category="${esc(category.name)}">

        <span class="cat-icon">
          ${icon(category.icon)}
        </span>

        <strong>${esc(category.name)}</strong>

        <p>${esc(category.desc)}</p>

      </button>
    `).join("");
  }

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

          <button
            type="button"
            data-open="${esc(article.id)}">
            Open guide
          </button>

        </div>
      `).join("")
      : `
        <div class="empty-inline">
          No topics available yet.
        </div>
      `;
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
      filter === "all" ||
      article.category === filter;

    const searchMatch =
      !search ||
      [
        article.title,
        article.description,
        article.category,
        article.content
      ]
        .join(" ")
        .toLowerCase()
        .includes(search);

    return (
      categoryMatch &&
      searchMatch &&
      (!article.parentId || Boolean(search))
    );
  });

  grid.innerHTML = visibleArticles.length
    ? visibleArticles.map(article => {

        const isFolder = article.kind === "folder";

        return `
          <article
            class="topic-card"
            data-open="${esc(article.id)}"
            tabindex="0"
            role="button">

            <div class="card-top">

              <span class="cat-icon">
                ${icon(
                  isFolder
                    ? "folder-open"
                    : categoryIcon(article.category)
                )}
              </span>

              <span class="tag">
                ${esc(article.category)}
              </span>

            </div>

            <h3>${esc(article.title)}</h3>

            <p>${esc(article.description)}</p>

            <div class="card-bottom">

              <span>
                ${isFolder ? "Main topic" : "Knowledge guide"}
              </span>

              <b>
                ${isFolder ? "View subtopics" : "Read guide"}
                ${icon("arrow-up-right")}
              </b>

            </div>

          </article>
        `;
      }).join("")
    : `
      <div class="empty-inline">
        No matching topics found.
      </div>
    `;

  refreshIcons();
}

// =====================================================
// OPEN FOLDER OR GUIDE
// =====================================================

function openArticle(id) {

  const article = articles.find(
    item => String(item.id) === String(id)
  );

  if (!article) {
    toast("Topic not found.");
    return;
  }

  showView("detail");

  const detail = $("#topicDetail");

  if (!detail) return;

  // FOLDER VIEW

  if (article.kind === "folder") {

    const children = sortByTitle(
      articles.filter(
        item => String(item.parentId) === String(article.id)
      )
    );

    detail.innerHTML = `

      <div class="detail-head">

        <span class="tag">
          ACH Knowledge Section
        </span>

        <h1>${esc(article.title)}</h1>

        <p>${esc(article.description)}</p>

      </div>

      <article class="detail-body">

        <h2>Available Subtopics</h2>

        <div class="topic-grid">

          ${
            children.length
              ? children.map(child => `
                <article
                  class="topic-card"
                  data-open="${esc(child.id)}"
                  tabindex="0"
                  role="button">

                  <div class="card-top">

                    <span class="cat-icon">
                      ${icon("file-text")}
                    </span>

                    <span class="tag">
                      ${esc(child.category)}
                    </span>

                  </div>

                  <h3>${esc(child.title)}</h3>

                  <p>${esc(child.description)}</p>

                  <div class="card-bottom">
                    <b>
                      Open guide
                      ${icon("arrow-up-right")}
                    </b>
                  </div>

                </article>
              `).join("")
              : `
                <div class="empty-inline">
                  No subtopics have been added yet.
                </div>
              `
          }

        </div>

      </article>
    `;

  } else {

    // ARTICLE VIEW

    const parent = article.parentId
      ? articles.find(
          item => String(item.id) === String(article.parentId)
        )
      : null;

    detail.innerHTML = `

      ${
        parent
          ? `
            <button
              type="button"
              class="btn btn-secondary"
              data-open="${esc(parent.id)}">

              ← Back to ${esc(parent.title)}

            </button>
          `
          : ""
      }

      <div class="detail-head">

        <span class="tag">
          ${esc(article.category)}
        </span>

        <h1>${esc(article.title)}</h1>

        <p>${esc(article.description)}</p>

      </div>

      <div class="public-readonly">
        ${icon("eye")}
        Public read-only guide
      </div>

      <article class="detail-body">

        <h2>
          How to Follow the Process for
          ${esc(article.title)}
        </h2>

        <div class="article-content">
          ${renderArticleContent(article.content)}
        </div>

        <div class="source-note">

          Source / reference:
          ${esc(article.source || "Not specified")}

          ·

          ${esc(article.updated || "Not updated yet")}

        </div>

      </article>
    `;
  }

  refreshIcons();
}

// =====================================================
// NAVIGATION
// =====================================================

function showView(view) {

  const views = [
    "home",
    "topics",
    "templates",
    "detail"
  ];

  views.forEach(name => {

    const element = $(`#${name}View`);

    if (element) {
      element.classList.toggle(
        "hidden",
        name !== view
      );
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

  $("#sidebar")?.classList.remove("open");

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
    ? templates.map(template => {

        const url = safeUrl(template.url);

        return `
          <div class="template-row">

            ${icon("file-text")}

            <div>
              <strong>${esc(template.title)}</strong>

              <p>
                ${esc(template.description)}
                ${
                  template.source
                    ? " · " + esc(template.source)
                    : ""
                }
              </p>
            </div>

            ${
              url
                ? `
                  <a
                    href="${esc(url)}"
                    target="_blank"
                    rel="noopener noreferrer">
                    Open file ↗
                  </a>
                `
                : ""
            }

          </div>
        `;
      }).join("")
    : `
      <div class="empty-inline">
        No templates have been added yet.
      </div>
    `;

  refreshIcons();
}

// =====================================================
// CATEGORY FILTER
// =====================================================

function setupCategoryFilter() {

  const filter = $("#categoryFilter");

  if (!filter) return;

  filter.innerHTML = `
    <option value="all">
      All categories
    </option>
  ` + categories.map(category => `
    <option value="${esc(category.name)}">
      ${esc(category.name)}
    </option>
  `).join("");
}

// =====================================================
// EVENT LISTENERS
// =====================================================

function setup() {

  disablePublicEditing();

  setupCategoryFilter();

  renderHome();
  renderTopics();
  renderTemplates();

  refreshIcons();

  // NAVIGATION

  $$("[data-view]").forEach(button => {

    button.addEventListener("click", () => {
      showView(button.dataset.view);
    });
  });

  // CATEGORY CARDS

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

  // OPEN TOPICS

  document.addEventListener("click", event => {

    const button = event.target.closest("[data-open]");

    if (!button) return;

    openArticle(button.dataset.open);
  });

  // KEYBOARD NAVIGATION

  document.addEventListener("keydown", event => {

    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target.matches(".topic-card")
    ) {

      event.preventDefault();

      openArticle(event.target.dataset.open);
    }
  });

  // TOPIC SEARCH

  $("#topicSearch")?.addEventListener("input", () => {

    renderTopics(
      $("#categoryFilter")?.value || "all",
      $("#topicSearch").value
    );
  });

  // CATEGORY FILTER

  $("#categoryFilter")?.addEventListener("change", () => {

    renderTopics(
      $("#categoryFilter").value,
      $("#topicSearch")?.value || ""
    );
  });

  // HOME PAGE SEARCH

  $("#heroSearch")?.addEventListener("keydown", event => {

    if (event.key !== "Enter") return;

    showView("topics");

    if ($("#topicSearch")) {
      $("#topicSearch").value = event.target.value;
    }

    renderTopics("all", event.target.value);
  });

  // BACK TO TOPICS

  $("#backToTopics")?.addEventListener("click", () => {
    showView("topics");
  });

  // MOBILE MENU

  $("#menuToggle")?.addEventListener("click", () => {
    $("#sidebar")?.classList.toggle("open");
  });
}

// =====================================================
// START APPLICATION
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

  console.log("Starting ACH WEBook...");

  await loadDatabaseData();

  setup();

  console.log("ACH WEBook is ready.");
  console.log("Available ACH topics:", articles.length);

});
