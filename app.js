const toolListEl = document.querySelector("#tool-list");
const toolViewEl = document.querySelector("#tool-view");
const searchEl = document.querySelector("#tool-search");
const template = document.querySelector("#tool-card-template");
const navTabs = [...document.querySelectorAll(".nav-tab")];

const usageLimits = {
  humanizer: {
    key: "convertly.humanizerUses",
    limit: 3,
    name: "AI Humanizer",
    unit: "humanizations",
  },
  pdfInspector: {
    key: "convertly.pdfInspectorUses",
    limit: 5,
    name: "PDF Inspector",
    unit: "PDF inspections",
  },
};

const units = {
  length: {
    label: "Length",
    base: "meter",
    values: {
      meter: 1,
      kilometer: 1000,
      centimeter: 0.01,
      millimeter: 0.001,
      mile: 1609.344,
      yard: 0.9144,
      foot: 0.3048,
      inch: 0.0254,
    },
  },
  weight: {
    label: "Weight",
    base: "gram",
    values: {
      gram: 1,
      kilogram: 1000,
      milligram: 0.001,
      pound: 453.59237,
      ounce: 28.349523125,
      stone: 6350.29318,
    },
  },
  data: {
    label: "Data",
    base: "byte",
    values: {
      byte: 1,
      kilobyte: 1024,
      megabyte: 1048576,
      gigabyte: 1073741824,
      terabyte: 1099511627776,
    },
  },
  temperature: {
    label: "Temperature",
    base: "celsius",
    values: {
      celsius: "celsius",
      fahrenheit: "fahrenheit",
      kelvin: "kelvin",
    },
  },
};

const tools = [
  {
    id: "word-counter",
    category: "text",
    icon: "Aa",
    title: "Word Counter",
    summary: "Characters, words, sentences, reading time",
    description: "Measure text length, density, and estimated reading time for copy, ads, and articles.",
    render: renderWordCounter,
  },
  {
    id: "case-converter",
    category: "text",
    icon: "Tt",
    title: "Case Converter",
    summary: "Uppercase, title case, snake case, slug",
    description: "Convert pasted text into publishing, coding, and URL-friendly formats.",
    render: renderCaseConverter,
  },
  {
    id: "ai-checker",
    category: "text",
    icon: "AI",
    title: "AI Checker",
    summary: "Heuristic AI writing signal scan",
    description: "Scan text for repetitive structure, generic phrasing, and low sentence variation signals.",
    render: renderAiChecker,
  },
  {
    id: "ai-humanizer",
    category: "text",
    icon: "Hu",
    title: "AI Humanizer",
    summary: "Make stiff copy clearer and more natural",
    description: "Rewrite robotic text into a more direct, varied, and reader-friendly draft.",
    render: renderAiHumanizer,
  },
  {
    id: "unit-converter",
    category: "units",
    icon: "m",
    title: "Unit Converter",
    summary: "Length, weight, data, temperature",
    description: "Convert common units with instant precision controls.",
    render: renderUnitConverter,
  },
  {
    id: "percentage-calculator",
    category: "calc",
    icon: "%",
    title: "Percentage Calculator",
    summary: "Percent of, change, increase, discount",
    description: "Calculate percentage values, changes, increases, and sale prices.",
    render: renderPercentageCalculator,
  },
  {
    id: "loan-calculator",
    category: "calc",
    icon: "$",
    title: "Loan Calculator",
    summary: "Monthly payment and total interest",
    description: "Estimate monthly payments, interest totals, and total repayment.",
    render: renderLoanCalculator,
  },
  {
    id: "tip-calculator",
    category: "calc",
    icon: "+",
    title: "Tip Split Calculator",
    summary: "Bill, tip, split, per-person total",
    description: "Split a bill quickly with adjustable tip and party size.",
    render: renderTipCalculator,
  },
  {
    id: "pdf-inspector",
    category: "pdf",
    icon: "PDF",
    title: "PDF Inspector",
    summary: "File size, page guess, metadata flags",
    description: "Check PDF file size, version, and a lightweight page count estimate in the browser.",
    render: renderPdfInspector,
  },
  {
    id: "seo-preview",
    category: "seo",
    icon: "SEO",
    title: "SERP Preview",
    summary: "Title and meta description checks",
    description: "Preview a Google-style search snippet and score title and description lengths.",
    render: renderSeoPreview,
  },
  {
    id: "keyword-density",
    category: "seo",
    icon: "KW",
    title: "Keyword Density",
    summary: "Top terms, density, total words",
    description: "Find repeated terms and rough keyword density from pasted page copy.",
    render: renderKeywordDensity,
  },
];

let activeCategory = "text";
let activeToolId = "word-counter";

function setCategory(category) {
  activeCategory = category;
  const categoryTools = filteredTools();
  if (!categoryTools.some((tool) => tool.id === activeToolId)) {
    activeToolId = categoryTools[0]?.id || tools[0].id;
  }
  renderShell();
}

function filteredTools() {
  const query = searchEl.value.trim().toLowerCase();
  return tools.filter((tool) => {
    const matchesCategory = tool.category === activeCategory;
    const haystack = `${tool.title} ${tool.summary} ${tool.description}`.toLowerCase();
    return matchesCategory && (!query || haystack.includes(query));
  });
}

function renderShell() {
  navTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.target === activeCategory);
  });

  const visibleTools = filteredTools();
  toolListEl.innerHTML = "";

  visibleTools.forEach((tool) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.tool = tool.id;
    node.classList.toggle("active", tool.id === activeToolId);
    node.querySelector(".tool-icon").textContent = tool.icon;
    node.querySelector("strong").textContent = tool.title;
    node.querySelector("small").textContent = tool.summary;
    node.addEventListener("click", () => {
      activeToolId = tool.id;
      renderShell();
    });
    toolListEl.append(node);
  });

  const selected = tools.find((tool) => tool.id === activeToolId) || visibleTools[0] || tools[0];
  selected.render(selected);
}

function page(tool, body, aside = "") {
  toolViewEl.innerHTML = `
    <header class="tool-header">
      <div>
        <span class="pill">${labelForCategory(tool.category)}</span>
        <h2>${tool.title}</h2>
        <p>${tool.description}</p>
      </div>
    </header>
    <div class="tool-layout">
      <div class="panel">${body}</div>
      <aside class="result-panel">${aside}</aside>
    </div>
  `;
}

function labelForCategory(category) {
  return {
    text: "Text tools",
    units: "Unit converters",
    calc: "Calculators",
    pdf: "PDF tools",
    seo: "SEO checkers",
  }[category];
}

function renderWordCounter(tool) {
  page(
    tool,
    `<div class="controls">
      <label for="text-input">Text</label>
      <textarea id="text-input" placeholder="Paste or type text here"></textarea>
      <div class="button-row">
        <button class="ghost-button" type="button" data-action="sample">Sample</button>
        <button class="ghost-button" type="button" data-action="copy">Copy</button>
        <button class="ghost-button" type="button" data-action="clear">Clear</button>
      </div>
    </div>`,
    `<div class="stats" id="text-stats"></div>`
  );

  const input = document.querySelector("#text-input");
  const stats = document.querySelector("#text-stats");
  const sample =
    "Online calculators win when they are fast, specific, and easy to trust. A focused tool page can answer a search query in seconds.";

  function update() {
    const value = input.value;
    const words = value.trim().match(/\b[\w'-]+\b/g) || [];
    const sentences = value.trim().match(/[^.!?]+[.!?]+/g) || (value.trim() ? [value] : []);
    const reading = Math.max(1, Math.ceil(words.length / 225));
    stats.innerHTML = statGrid([
      ["Words", words.length],
      ["Characters", value.length],
      ["Characters without spaces", value.replace(/\s/g, "").length],
      ["Sentences", value.trim() ? sentences.length : 0],
      ["Paragraphs", value.trim() ? value.trim().split(/\n+/).length : 0],
      ["Reading time", `${reading} min`],
    ]);
  }

  input.addEventListener("input", update);
  document.querySelector("[data-action='sample']").addEventListener("click", () => {
    input.value = sample;
    update();
  });
  document.querySelector("[data-action='clear']").addEventListener("click", () => {
    input.value = "";
    update();
  });
  document.querySelector("[data-action='copy']").addEventListener("click", () => copyText(input.value));
  update();
}

function renderCaseConverter(tool) {
  page(
    tool,
    `<div class="controls">
      <label for="case-input">Text</label>
      <textarea id="case-input" placeholder="Paste text to convert"></textarea>
      <div class="button-row">
        <button class="ghost-button" type="button" data-case="upper">Upper</button>
        <button class="ghost-button" type="button" data-case="lower">Lower</button>
        <button class="ghost-button" type="button" data-case="title">Title</button>
        <button class="ghost-button" type="button" data-case="sentence">Sentence</button>
        <button class="ghost-button" type="button" data-case="snake">Snake</button>
        <button class="ghost-button" type="button" data-case="slug">Slug</button>
      </div>
    </div>`,
    `<label for="case-output">Converted</label>
    <textarea id="case-output" readonly></textarea>
    <div class="button-row">
      <button class="action-button" type="button" data-copy-output>Copy</button>
    </div>`
  );

  const input = document.querySelector("#case-input");
  const output = document.querySelector("#case-output");
  const converters = {
    upper: (text) => text.toUpperCase(),
    lower: (text) => text.toLowerCase(),
    title: (text) => text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()),
    sentence: (text) => text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (char) => char.toUpperCase()),
    snake: (text) => wordsOnly(text).join("_"),
    slug: (text) => wordsOnly(text).join("-"),
  };

  document.querySelectorAll("[data-case]").forEach((button) => {
    button.addEventListener("click", () => {
      output.value = converters[button.dataset.case](input.value);
    });
  });
  document.querySelector("[data-copy-output]").addEventListener("click", () => copyText(output.value));
}

function renderAiChecker(tool) {
  page(
    tool,
    `<div class="controls">
      <label for="ai-check-input">Text to check</label>
      <textarea id="ai-check-input" placeholder="Paste the text you want to analyze"></textarea>
      <div class="button-row">
        <button class="ghost-button" type="button" data-ai-sample>Sample</button>
        <button class="ghost-button" type="button" data-ai-clear>Clear</button>
      </div>
    </div>`,
    `<div class="fields">
      <div class="notice">This is a writing-pattern scan, not proof that text was or was not written by AI.</div>
      <div>
        <span class="field-label">AI-like signal</span>
        <div class="scorebar danger-score"><span id="ai-score-bar"></span></div>
      </div>
      <div class="stats" id="ai-check-stats"></div>
      <div class="insight-list" id="ai-check-insights"></div>
    </div>`
  );

  const input = document.querySelector("#ai-check-input");
  const stats = document.querySelector("#ai-check-stats");
  const insights = document.querySelector("#ai-check-insights");
  const bar = document.querySelector("#ai-score-bar");
  const sample =
    "In today's digital landscape, businesses must leverage innovative solutions to enhance productivity and streamline workflows. Furthermore, this comprehensive approach enables organizations to unlock their full potential and achieve sustainable growth. It is important to note that effective implementation can significantly improve overall outcomes.";

  function update() {
    const analysis = analyzeAiSignals(input.value);
    bar.style.width = `${analysis.score}%`;
    stats.innerHTML = statGrid([
      ["Signal", `${analysis.score}%`],
      ["Confidence", analysis.confidence],
      ["Words", analysis.wordCount],
      ["Avg sentence", `${analysis.avgSentenceLength} words`],
      ["Sentence variation", `${analysis.variation}%`],
      ["Generic phrases", analysis.genericHits],
    ]);
    insights.innerHTML = analysis.insights.map((item) => `<div class="insight">${item}</div>`).join("");
  }

  input.addEventListener("input", update);
  document.querySelector("[data-ai-sample]").addEventListener("click", () => {
    input.value = sample;
    update();
  });
  document.querySelector("[data-ai-clear]").addEventListener("click", () => {
    input.value = "";
    update();
  });
  update();
}

function renderAiHumanizer(tool) {
  page(
    tool,
    `<div class="fields">
      <label for="humanizer-input">Original text</label>
      <textarea id="humanizer-input" placeholder="Paste stiff, repetitive, or AI-sounding copy"></textarea>
      <div class="row">
        <div>
          <label for="humanizer-style">Tone</label>
          <select id="humanizer-style">
            <option value="clear">Clear</option>
            <option value="casual">Casual</option>
            <option value="professional">Professional</option>
          </select>
        </div>
        <div>
          <label for="humanizer-strength">Rewrite strength</label>
          <select id="humanizer-strength">
            <option value="light">Light</option>
            <option value="medium" selected>Medium</option>
            <option value="strong">Strong</option>
          </select>
        </div>
      </div>
      <div class="button-row">
        <button class="action-button" type="button" data-humanize>Humanize</button>
        <button class="ghost-button" type="button" data-humanizer-sample>Sample</button>
      </div>
    </div>`,
    `<div class="fields">
      <div id="humanizer-usage"></div>
      <label for="humanizer-output">Humanized draft</label>
      <textarea id="humanizer-output" readonly></textarea>
      <div class="button-row">
        <button class="action-button" type="button" data-humanizer-copy>Copy</button>
      </div>
      <div class="notice">Review the draft before publishing so it still matches your meaning and voice.</div>
    </div>`
  );

  const input = document.querySelector("#humanizer-input");
  const output = document.querySelector("#humanizer-output");
  const style = document.querySelector("#humanizer-style");
  const strength = document.querySelector("#humanizer-strength");
  const usage = document.querySelector("#humanizer-usage");
  const humanizeButton = document.querySelector("[data-humanize]");
  const sampleButton = document.querySelector("[data-humanizer-sample]");
  const sample =
    "In today's fast-paced digital landscape, it is essential to leverage effective tools in order to streamline your workflow and enhance productivity. This comprehensive solution is designed to provide users with a seamless experience.";

  function syncGate() {
    renderUsageGate(usage, usageLimits.humanizer, [humanizeButton, sampleButton]);
  }

  function run() {
    if (!input.value.trim()) {
      output.value = "";
      return;
    }
    if (!spendUse(usageLimits.humanizer)) {
      output.value = "";
      syncGate();
      return;
    }
    output.value = humanizeText(input.value, style.value, strength.value);
    syncGate();
  }

  humanizeButton.addEventListener("click", run);
  sampleButton.addEventListener("click", () => {
    input.value = sample;
    run();
  });
  document.querySelector("[data-humanizer-copy]").addEventListener("click", () => copyText(output.value));
  syncGate();
}

function renderUnitConverter(tool) {
  page(
    tool,
    `<div class="fields">
      <div class="row">
        <div>
          <label for="unit-category">Category</label>
          <select id="unit-category"></select>
        </div>
        <div>
          <label for="unit-precision">Decimals</label>
          <input id="unit-precision" type="number" min="0" max="10" value="4">
        </div>
      </div>
      <div class="three-row">
        <div>
          <label for="unit-amount">Amount</label>
          <input id="unit-amount" type="number" value="1" step="any">
        </div>
        <div>
          <label for="unit-from">From</label>
          <select id="unit-from"></select>
        </div>
        <div>
          <label for="unit-to">To</label>
          <select id="unit-to"></select>
        </div>
      </div>
    </div>`,
    `<div class="stats" id="unit-result"></div>`
  );

  const category = document.querySelector("#unit-category");
  const from = document.querySelector("#unit-from");
  const to = document.querySelector("#unit-to");
  const amount = document.querySelector("#unit-amount");
  const precision = document.querySelector("#unit-precision");
  const result = document.querySelector("#unit-result");

  category.innerHTML = Object.entries(units).map(([key, value]) => option(key, value.label)).join("");

  function fillUnits() {
    const unitKeys = Object.keys(units[category.value].values);
    from.innerHTML = unitKeys.map((key) => option(key, titleize(key))).join("");
    to.innerHTML = unitKeys.map((key) => option(key, titleize(key))).join("");
    to.value = unitKeys[1] || unitKeys[0];
    convert();
  }

  function convert() {
    const value = Number(amount.value || 0);
    const converted = convertUnit(value, category.value, from.value, to.value);
    const rounded = round(converted, Number(precision.value || 0));
    result.innerHTML = statGrid([
      ["Converted value", rounded],
      ["Formula", `${value} ${from.value} = ${rounded} ${to.value}`],
    ]);
  }

  [category, from, to, amount, precision].forEach((input) => input.addEventListener("input", convert));
  category.addEventListener("change", fillUnits);
  fillUnits();
}

function renderPercentageCalculator(tool) {
  page(
    tool,
    `<div class="fields">
      <div class="row">
        <div>
          <label for="pct-value">Value</label>
          <input id="pct-value" type="number" value="20" step="any">
        </div>
        <div>
          <label for="pct-base">Base</label>
          <input id="pct-base" type="number" value="200" step="any">
        </div>
      </div>
      <div class="row">
        <div>
          <label for="pct-old">Old value</label>
          <input id="pct-old" type="number" value="80" step="any">
        </div>
        <div>
          <label for="pct-new">New value</label>
          <input id="pct-new" type="number" value="100" step="any">
        </div>
      </div>
    </div>`,
    `<div class="stats" id="pct-result"></div>`
  );

  const inputs = [...document.querySelectorAll("input")];
  const result = document.querySelector("#pct-result");
  function update() {
    const value = number("#pct-value");
    const base = number("#pct-base");
    const oldValue = number("#pct-old");
    const newValue = number("#pct-new");
    const percentOf = (value / 100) * base;
    const share = base ? (value / base) * 100 : 0;
    const change = oldValue ? ((newValue - oldValue) / oldValue) * 100 : 0;
    result.innerHTML = statGrid([
      [`${value}% of ${base}`, round(percentOf, 2)],
      [`${value} is what % of ${base}`, `${round(share, 2)}%`],
      ["Percent change", `${round(change, 2)}%`],
      ["Difference", round(newValue - oldValue, 2)],
    ]);
  }
  inputs.forEach((input) => input.addEventListener("input", update));
  update();
}

function renderLoanCalculator(tool) {
  page(
    tool,
    `<div class="fields">
      <div>
        <label for="loan-principal">Loan amount</label>
        <input id="loan-principal" type="number" value="250000" min="0" step="1000">
      </div>
      <div class="row">
        <div>
          <label for="loan-rate">Annual interest rate</label>
          <input id="loan-rate" type="number" value="6.5" min="0" step="0.01">
        </div>
        <div>
          <label for="loan-years">Term in years</label>
          <input id="loan-years" type="number" value="30" min="1" step="1">
        </div>
      </div>
    </div>`,
    `<div class="stats" id="loan-result"></div>`
  );

  const inputs = [...document.querySelectorAll("input")];
  const result = document.querySelector("#loan-result");
  function update() {
    const principal = number("#loan-principal");
    const rate = number("#loan-rate") / 100 / 12;
    const months = number("#loan-years") * 12;
    const payment = rate === 0 ? principal / months : principal * (rate * (1 + rate) ** months) / ((1 + rate) ** months - 1);
    const total = payment * months;
    result.innerHTML = statGrid([
      ["Monthly payment", currency(payment)],
      ["Total interest", currency(total - principal)],
      ["Total repayment", currency(total)],
      ["Payments", months],
    ]);
  }
  inputs.forEach((input) => input.addEventListener("input", update));
  update();
}

function renderTipCalculator(tool) {
  page(
    tool,
    `<div class="fields">
      <div>
        <label for="bill-total">Bill total</label>
        <input id="bill-total" type="number" value="86.40" min="0" step="0.01">
      </div>
      <div class="row">
        <div>
          <label for="tip-rate">Tip percentage</label>
          <input id="tip-rate" type="number" value="20" min="0" step="1">
        </div>
        <div>
          <label for="split-count">People</label>
          <input id="split-count" type="number" value="4" min="1" step="1">
        </div>
      </div>
    </div>`,
    `<div class="stats" id="tip-result"></div>`
  );

  const inputs = [...document.querySelectorAll("input")];
  const result = document.querySelector("#tip-result");
  function update() {
    const bill = number("#bill-total");
    const tipRate = number("#tip-rate");
    const people = Math.max(1, number("#split-count"));
    const tip = bill * (tipRate / 100);
    const total = bill + tip;
    result.innerHTML = statGrid([
      ["Tip amount", currency(tip)],
      ["Total bill", currency(total)],
      ["Per person", currency(total / people)],
      ["Tip per person", currency(tip / people)],
    ]);
  }
  inputs.forEach((input) => input.addEventListener("input", update));
  update();
}

function renderPdfInspector(tool) {
  page(
    tool,
    `<div class="file-drop">
      <div>
        <label for="pdf-file">PDF file</label>
        <input id="pdf-file" type="file" accept="application/pdf,.pdf">
      </div>
    </div>`,
    `<div class="fields">
      <div id="pdf-usage"></div>
      <div class="stats" id="pdf-result">${statGrid([
      ["File", "Waiting"],
      ["Size", "-"],
      ["PDF version", "-"],
      ["Page estimate", "-"],
      ])}</div>
    </div>`
  );

  const fileInput = document.querySelector("#pdf-file");
  const result = document.querySelector("#pdf-result");
  const usage = document.querySelector("#pdf-usage");

  function syncGate() {
    renderUsageGate(usage, usageLimits.pdfInspector, [fileInput]);
  }

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    if (!spendUse(usageLimits.pdfInspector)) {
      result.innerHTML = proResult("PDF Inspector");
      syncGate();
      fileInput.value = "";
      return;
    }
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const text = new TextDecoder("latin1").decode(bytes.slice(0, Math.min(bytes.length, 2_000_000)));
    const version = text.match(/%PDF-(\d\.\d)/)?.[1] || "Unknown";
    const pageMatches = text.match(/\/Type\s*\/Page\b/g) || [];
    result.innerHTML = statGrid([
      ["File", file.name],
      ["Size", formatBytes(file.size)],
      ["PDF version", version],
      ["Page estimate", pageMatches.length || "Unknown"],
    ]);
    syncGate();
  });
  syncGate();
}

function renderSeoPreview(tool) {
  page(
    tool,
    `<div class="fields">
      <div>
        <label for="seo-title">Title tag</label>
        <input id="seo-title" maxlength="120" value="Online Percentage Calculator - Fast, Free, Accurate">
      </div>
      <div>
        <label for="seo-url">URL</label>
        <input id="seo-url" value="https://convertly.example/calculators/percentage-calculator">
      </div>
      <div>
        <label for="seo-description">Meta description</label>
        <textarea id="seo-description">Calculate percentages, percent change, discounts, increases, and what percent one number is of another.</textarea>
      </div>
    </div>`,
    `<div class="fields">
      <div class="panel serp">
        <div class="serp-title" id="serp-title"></div>
        <div class="serp-url" id="serp-url"></div>
        <div id="serp-description"></div>
      </div>
      <div>
        <span class="field-label">SEO length score</span>
        <div class="scorebar"><span id="seo-score"></span></div>
      </div>
      <div class="stats" id="seo-stats"></div>
    </div>`
  );

  const inputs = [...document.querySelectorAll("input, textarea")];
  function update() {
    const title = document.querySelector("#seo-title").value;
    const url = document.querySelector("#seo-url").value;
    const description = document.querySelector("#seo-description").value;
    const titleScore = rangeScore(title.length, 45, 60);
    const descScore = rangeScore(description.length, 120, 155);
    const score = Math.round((titleScore + descScore) / 2);
    document.querySelector("#serp-title").textContent = title || "Untitled page";
    document.querySelector("#serp-url").textContent = url || "https://example.com";
    document.querySelector("#serp-description").textContent = description || "Meta description preview";
    document.querySelector("#seo-score").style.width = `${score}%`;
    document.querySelector("#seo-stats").innerHTML = statGrid([
      ["Title characters", title.length],
      ["Description characters", description.length],
      ["Score", `${score}%`],
      ["Slug", slugify(title || "untitled-page")],
    ]);
  }
  inputs.forEach((input) => input.addEventListener("input", update));
  update();
}

function renderKeywordDensity(tool) {
  page(
    tool,
    `<div class="fields">
      <label for="kw-copy">Page copy</label>
      <textarea id="kw-copy">Free online unit converter for length, weight, data, and temperature. Convert units instantly in your browser.</textarea>
    </div>`,
    `<div class="stats" id="kw-stats"></div>
    <div id="kw-list" class="fields" style="margin-top: 14px;"></div>`
  );

  const input = document.querySelector("#kw-copy");
  const stats = document.querySelector("#kw-stats");
  const list = document.querySelector("#kw-list");
  function update() {
    const words = wordsOnly(input.value).filter((word) => word.length > 2 && !stopWords.has(word));
    const counts = words.reduce((map, word) => map.set(word, (map.get(word) || 0) + 1), new Map());
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    stats.innerHTML = statGrid([
      ["Total words", words.length],
      ["Unique terms", counts.size],
    ]);
    list.innerHTML = top
      .map(([word, count]) => `<div class="stat"><strong>${word}</strong><span>${count} uses, ${round((count / words.length) * 100, 2)}% density</span></div>`)
      .join("");
  }
  input.addEventListener("input", update);
  update();
}

function statGrid(items) {
  return items.map(([label, value]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`).join("");
}

function option(value, label) {
  return `<option value="${value}">${label}</option>`;
}

function wordsOnly(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) || [];
}

function slugify(text) {
  return wordsOnly(text).join("-");
}

function titleize(text) {
  return text.replace(/(^|_|\s)\w/g, (match) => match.toUpperCase()).replace(/_/g, " ");
}

function number(selector) {
  return Number(document.querySelector(selector).value || 0);
}

function round(value, places) {
  if (!Number.isFinite(value)) return 0;
  return Number(value.toFixed(places));
}

function currency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value || 0);
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${round(bytes / 1024 ** index, 2)} ${units[index]}`;
}

function convertUnit(value, category, from, to) {
  if (category === "temperature") return convertTemperature(value, from, to);
  const values = units[category].values;
  return (value * values[from]) / values[to];
}

function convertTemperature(value, from, to) {
  const celsius = from === "fahrenheit" ? (value - 32) * (5 / 9) : from === "kelvin" ? value - 273.15 : value;
  if (to === "fahrenheit") return celsius * (9 / 5) + 32;
  if (to === "kelvin") return celsius + 273.15;
  return celsius;
}

function analyzeAiSignals(text) {
  const sentences = splitSentences(text);
  const words = wordsOnly(text);
  const uniqueRatio = words.length ? new Set(words).size / words.length : 0;
  const lengths = sentences.map((sentence) => wordsOnly(sentence).length).filter(Boolean);
  const avgSentenceLength = lengths.length ? lengths.reduce((sum, value) => sum + value, 0) / lengths.length : 0;
  const variation = sentenceVariation(lengths);
  const genericHits = aiPhraseHits(text);
  const transitionHits = transitionPhraseHits(text);
  const punctuationTypes = new Set((text.match(/[;:!?-]/g) || []).map((item) => item)).size;

  let score = 0;
  if (words.length < 30) score += 10;
  if (avgSentenceLength >= 18 && avgSentenceLength <= 28) score += 18;
  if (variation < 34 && sentences.length > 2) score += 22;
  if (uniqueRatio < 0.52 && words.length > 60) score += 12;
  score += Math.min(24, genericHits * 6);
  score += Math.min(12, transitionHits * 4);
  if (punctuationTypes <= 1 && text.length > 240) score += 8;
  score = Math.min(98, Math.max(0, Math.round(score)));

  const insights = [];
  if (!text.trim()) {
    insights.push("Paste text to see the AI-like writing signals.");
  } else {
    if (genericHits) insights.push("Several generic AI-style phrases appear in the text.");
    if (variation < 34 && sentences.length > 2) insights.push("Sentence lengths are very even, which can make writing feel machine-polished.");
    if (uniqueRatio < 0.52 && words.length > 60) insights.push("Word variety is low for the length of the text.");
    if (transitionHits) insights.push("The text leans on formal connector phrases.");
    if (!genericHits && variation >= 34 && uniqueRatio >= 0.52) insights.push("The text has decent variation and few obvious generic phrases.");
  }

  return {
    avgSentenceLength: round(avgSentenceLength, 1),
    confidence: words.length < 80 ? "Low" : words.length < 180 ? "Medium" : "Higher",
    genericHits,
    insights,
    score,
    variation: round(variation, 0),
    wordCount: words.length,
  };
}

function humanizeText(text, style, strength) {
  if (!text.trim()) return "";
  const rewritten = text
    .split(/\n{2,}/)
    .map((paragraph) => humanizeParagraph(paragraph, style, strength))
    .join("\n\n");
  return rewritten.replace(/\s+([,.!?;:])/g, "$1").replace(/[ \t]{2,}/g, " ").trim();
}

function humanizeParagraph(paragraph, style, strength) {
  const sentences = splitSentences(paragraph);
  const transformed = sentences.map((sentence, index) => {
    let next = replaceRoboticPhrases(sentence);
    next = simplifySentence(next, strength);
    next = tuneTone(next, style);
    if (strength === "strong" && index % 3 === 1) next = addHumanLead(next, style);
    return next;
  });
  return transformed.join(" ");
}

function replaceRoboticPhrases(sentence) {
  const replacements = [
    [/in today's fast-paced digital landscape/gi, "today"],
    [/in today's digital landscape/gi, "today"],
    [/it is important to note that/gi, "notably,"],
    [/it is essential to/gi, "you need to"],
    [/in order to/gi, "to"],
    [/leverage/gi, "use"],
    [/utilize/gi, "use"],
    [/streamline/gi, "simplify"],
    [/enhance/gi, "improve"],
    [/robust/gi, "reliable"],
    [/comprehensive solution/gi, "complete tool"],
    [/seamless experience/gi, "smooth experience"],
    [/unlock their full potential/gi, "do better work"],
    [/sustainable growth/gi, "steady growth"],
    [/overall outcomes/gi, "results"],
    [/furthermore,/gi, "also,"],
    [/moreover,/gi, "plus,"],
  ];
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), sentence);
}

function simplifySentence(sentence, strength) {
  let next = sentence.trim();
  if (strength === "light") return next;
  next = next.replace(/\bthat are designed to\b/gi, "that");
  next = next.replace(/\bwhich allows users to\b/gi, "so users can");
  next = next.replace(/\bcan help to\b/gi, "can");
  next = next.replace(/\bprovide users with\b/gi, "give users");
  if (strength === "strong" && wordsOnly(next).length > 24) {
    next = next.replace(/,\s+(and|while|which|because)\s+/i, ". ");
  }
  return restoreSentenceCase(next);
}

function tuneTone(sentence, style) {
  if (style === "casual") {
    return sentence
      .replace(/\byou need to\b/gi, "you can")
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bit is\b/gi, "it's");
  }
  if (style === "professional") {
    return sentence
      .replace(/\bplus,\b/gi, "also,")
      .replace(/\byou can\b/gi, "teams can")
      .replace(/\bdon't\b/gi, "do not");
  }
  return sentence;
}

function addHumanLead(sentence, style) {
  const leads = style === "casual" ? ["In practice, ", "A nice bonus: "] : ["In practice, ", "For most teams, "];
  const lead = leads[sentence.length % leads.length];
  return sentence.match(/^(in practice|for most teams|a nice bonus)/i) ? sentence : `${lead}${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`;
}

function restoreSentenceCase(sentence) {
  return sentence.replace(/(^\s*[a-z])/, (match) => match.toUpperCase());
}

function splitSentences(text) {
  return text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((sentence) => sentence.trim()).filter(Boolean) || [];
}

function sentenceVariation(lengths) {
  if (lengths.length < 2) return 0;
  const average = lengths.reduce((sum, value) => sum + value, 0) / lengths.length;
  const variance = lengths.reduce((sum, value) => sum + (value - average) ** 2, 0) / lengths.length;
  return Math.min(100, (Math.sqrt(variance) / Math.max(1, average)) * 100);
}

function aiPhraseHits(text) {
  const phrases = [
    "digital landscape",
    "leverage",
    "streamline",
    "enhance productivity",
    "unlock",
    "comprehensive",
    "seamless",
    "robust",
    "sustainable growth",
    "it is important to note",
    "in conclusion",
    "furthermore",
    "moreover",
  ];
  const lower = text.toLowerCase();
  return phrases.reduce((count, phrase) => count + (lower.includes(phrase) ? 1 : 0), 0);
}

function transitionPhraseHits(text) {
  const phrases = ["furthermore", "moreover", "additionally", "therefore", "consequently", "in conclusion"];
  const lower = text.toLowerCase();
  return phrases.reduce((count, phrase) => count + (lower.includes(phrase) ? 1 : 0), 0);
}

function getUsedCount(limit) {
  return Math.max(0, Number(localStorage.getItem(limit.key) || 0));
}

function getRemainingUses(limit) {
  return Math.max(0, limit.limit - getUsedCount(limit));
}

function spendUse(limit) {
  const used = getUsedCount(limit);
  if (used >= limit.limit) return false;
  localStorage.setItem(limit.key, String(used + 1));
  return true;
}

function renderUsageGate(container, limit, gatedControls = []) {
  const used = getUsedCount(limit);
  const remaining = getRemainingUses(limit);
  const exhausted = remaining <= 0;

  gatedControls.forEach((control) => {
    control.disabled = exhausted;
  });

  container.innerHTML = exhausted
    ? `<div class="pro-card">
        <span class="pill">Pro feature</span>
        <h3>${limit.name} is locked</h3>
        <p>You used all ${limit.limit} free ${limit.unit}. Upgrade to Pro to keep using this tool without limits.</p>
        <a class="action-button" href="#pro">Upgrade to Pro</a>
      </div>`
    : `<div class="usage-card">
        <strong>${remaining} free ${remaining === 1 ? "use" : "uses"} left</strong>
        <span>${used} of ${limit.limit} ${limit.unit} used. Pro unlocks unlimited access.</span>
      </div>`;
}

function proResult(toolName) {
  return `<div class="stat locked-stat">
    <strong>Pro</strong>
    <span>${toolName} needs Pro after the free limit.</span>
  </div>`;
}

function rangeScore(value, min, max) {
  if (value >= min && value <= max) return 100;
  const distance = value < min ? min - value : value - max;
  return Math.max(0, 100 - distance * 4);
}

function copyText(text) {
  if (!text) return;
  navigator.clipboard?.writeText(text);
}

const stopWords = new Set([
  "the",
  "and",
  "for",
  "you",
  "your",
  "with",
  "that",
  "this",
  "from",
  "are",
  "into",
  "one",
  "all",
  "can",
  "our",
  "use",
  "free",
]);

navTabs.forEach((tab) => {
  tab.addEventListener("click", () => setCategory(tab.dataset.target));
});

searchEl.addEventListener("input", () => {
  const visible = filteredTools();
  if (visible.length && !visible.some((tool) => tool.id === activeToolId)) activeToolId = visible[0].id;
  renderShell();
});

document.querySelector("#tool-count").textContent = tools.length;
renderShell();
