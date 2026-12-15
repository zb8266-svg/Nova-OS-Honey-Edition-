const BUILD_VERSION = "2026-12-15.1";

const desktop = document.getElementById("desktop");
const startup = document.getElementById("startup");
const windowArea = document.getElementById("window-area");
const startMenu = document.getElementById("start-menu");
const taskbarApps = document.getElementById("taskbar-apps");

let topWindow = 20;
let windowCount = 0;
const openWindows = new Map();

const appInfo = {
  files: { title: "📁 My Files", icon: "📁" },
  notes: { title: "📝 Notes", icon: "📝" },
  calculator: { title: "🧮 Calculator", icon: "🧮" },
  photos: { title: "🌼 Photos", icon: "🌼" },
  media: { title: "🎵 Media Player", icon: "🎵" },
  pdf: { title: "📄 PDF Viewer", icon: "📄" },
  games: { title: "🎮 Games", icon: "🎮" },
  settings: { title: "⚙️ Settings", icon: "⚙️" }
};

// Start screen
window.addEventListener("load", () => {
  setTimeout(() => {
    startup.style.opacity = "0";

    setTimeout(() => {
      startup.style.display = "none";
      desktop.style.display = "block";
    }, 700);
  }, 2000);

  updateClock();
  setInterval(updateClock, 1000);
  checkForUpdates();
  setInterval(checkForUpdates, 45000);
});

function updateClock() {
  const now = new Date();

  document.getElementById("clock").textContent =
    now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

  document.getElementById("desktop-date").textContent =
    now.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric"
    });
}

// Start menu
document.getElementById("start-button").addEventListener("click", () => {
  startMenu.classList.toggle("hidden");
});

// Open apps from desktop or Start menu
document.querySelectorAll("[data-app]").forEach(button => {
  button.addEventListener("click", () => {
    openApp(button.dataset.app);
    startMenu.classList.add("hidden");
  });
});

// Create app windows
function openApp(appName) {
  if (!appInfo[appName]) return;

  // Bring an already-open app to the front
  if (openWindows.has(appName)) {
    const existing = openWindows.get(appName);
    existing.classList.remove("window-minimized");
    existing.style.zIndex = ++topWindow;
    return;
  }

  windowCount++;

  const win = document.createElement("section");
  win.className = "app-window";
  win.dataset.app = appName;
  win.style.zIndex = ++topWindow;

  const offset = (windowCount % 6) * 25;
  win.style.left = `calc(20% + ${offset}px)`;
  win.style.top = `calc(12% + ${offset}px)`;

  win.innerHTML = `
    <div class="window-titlebar">
      <div class="window-title">${appInfo[appName].title}</div>
      <div class="window-controls">
        <button class="minimize" title="Minimize">−</button>
        <button class="maximize" title="Maximize">□</button>
        <button class="close" title="Close">×</button>
      </div>
    </div>
    <div class="window-content">
      ${getAppContent(appName)}
    </div>
  `;

  windowArea.appendChild(win);
  openWindows.set(appName, win);

  // Window controls
  win.querySelector(".close").addEventListener("click", () => {
    win.remove();
    openWindows.delete(appName);
    removeTaskbarButton(appName);
  });

  win.querySelector(".minimize").addEventListener("click", () => {
    win.classList.add("window-minimized");
  });

  win.querySelector(".maximize").addEventListener("click", () => {
    win.classList.toggle("window-maximized");
  });

  win.addEventListener("mousedown", () => {
    win.style.zIndex = ++topWindow;
  });

  makeDraggable(win);
  addTaskbarButton(appName);
  setupApp(appName, win);
}

// Window dragging
function makeDraggable(win) {
  const bar = win.querySelector(".window-titlebar");

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originalX = 0;
  let originalY = 0;

  bar.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return;
    if (win.classList.contains("window-maximized")) return;

    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    originalX = win.offsetLeft;
    originalY = win.offsetTop;

    bar.setPointerCapture(event.pointerId);
  });

  bar.addEventListener("pointermove", event => {
    if (!dragging) return;

    const newX = originalX + event.clientX - startX;
    const newY = originalY + event.clientY - startY;

    win.style.left = Math.max(0, Math.min(
      newX,
      window.innerWidth - 100
    )) + "px";

    win.style.top = Math.max(0, Math.min(
      newY,
      window.innerHeight - 100
    )) + "px";
  });

  bar.addEventListener("pointerup", () => {
    dragging = false;
  });

  bar.addEventListener("pointercancel", () => {
    dragging = false;
  });
}

// Taskbar buttons
function addTaskbarButton(appName) {
  if (document.getElementById("task-" + appName)) return;

  const button = document.createElement("button");
  button.className = "taskbar-app";
  button.id = "task-" + appName;
  button.textContent = appInfo[appName].icon + " " + appName;

  button.addEventListener("click", () => {
    const win = openWindows.get(appName);
    if (!win) return;

    win.classList.remove("window-minimized");
    win.style.zIndex = ++topWindow;
  });

  taskbarApps.appendChild(button);
}

function removeTaskbarButton(appName) {
  const button = document.getElementById("task-" + appName);
  if (button) button.remove();
}

// App content
function getAppContent(appName) {
  switch (appName) {

    case "files":
      return `
        <h2>📁 My Files</h2>
        <p>Open files from your device.</p>
        <input type="file" id="file-picker" multiple>
        <div id="file-list" class="file-list">
          <div class="file-item">🍯 Choose a file to get started!</div>
        </div>
        <p><small>Files are opened locally in your browser.</small></p>
      `;

    case "notes":
      return `
        <h2>📝 My Notes</h2>
        <p>Write down your thoughts and ideas!</p>
        <textarea id="notes-area" placeholder="Write something sweet..."></textarea>
        <button class="app-button" id="save-notes">💾 Save Notes</button>
        <span id="notes-status"></span>
      `;

    case "calculator":
      return `
        <h2>🧮 Honey Calculator</h2>
        <input id="calc-display" class="calculator-display"
          type="text" value="0" readonly>
        <div class="calculator-grid">
          <button data-calc="C">C</button>
          <button data-calc="(">(</button>
          <button data-calc=")">)</button>
          <button data-calc="/">÷</button>

          <button data-calc="7">7</button>
          <button data-calc="8">8</button>
          <button data-calc="9">9</button>
          <button data-calc="*">×</button>

          <button data-calc="4">4</button>
          <button data-calc="5">5</button>
          <button data-calc="6">6</button>
          <button data-calc="-">−</button>

          <button data-calc="1">1</button>
          <button data-calc="2">2</button>
          <button data-calc="3">3</button>
          <button data-calc="+">+</button>

          <button data-calc="0">0</button>
          <button data-calc=".">.</button>
          <button data-calc="back">⌫</button>
          <button data-calc="=">=</button>
        </div>
      `;

    case "photos":
      return `
        <h2>🌼 Photo Viewer</h2>
        <p>Choose an image from your device.</p>
        <input type="file" id="photo-picker" accept="image/*">
        <img id="photo-preview" class="preview-image"
          alt="Your selected image will appear here">
      `;

    case "media":
      return `
        <h2>🎵 Media Player</h2>
        <p>Choose an audio or video file.</p>
        <input type="file" id="media-picker"
          accept="audio/*,video/*">
        <div id="media-preview"></div>
      `;

    case "pdf":
      return `
        <h2>📄 PDF Viewer</h2>
        <p>Choose a PDF file from your device.</p>
        <input type="file" id="pdf-picker" accept=".pdf,application/pdf">
        <div id="pdf-preview"></div>
      `;

    case "games":
      return `
        <h2>🎮 Games</h2>
        <p>Add a game hosted on a website you trust.</p>
        <input type="url" id="game-url"
          placeholder="Paste a game URL here">
        <button class="app-button" id="launch-game">
          🚀 Open Game
        </button>
        <p><small>Some school networks may block external games.</small></p>
        <div id="game-message"></div>
        <div id="game-frame"></div>
      `;

    case "settings":
      return `
        <h2>⚙️ Settings</h2>
        <h3>🍯 Nova OS Theme</h3>
        <p>Your cozy honey-and-flowers theme is active!</p>
        <button class="app-button" id="theme-reset">
          🌼 Restore Theme
        </button>
        <h3>🖥️ Wallpaper</h3>
        <p>Choose a background color.</p>
        <select id="wallpaper-choice">
          <option value="default">Honey Garden</option>
          <option value="pink">Pastel Pink</option>
          <option value="yellow">Honey Yellow</option>
          <option value="green">Spring Meadow</option>
        </select>
        <p><small>Your wallpaper choice is saved on this device.</small></p>
      `;

    default:
      return "<p>App not found.</p>";
  }
}

// Set up individual app controls
function setupApp(appName, win) {
  const content = win.querySelector(".window-content");

  if (appName === "files") {
    const picker = content.querySelector("#file-picker");
    const list = content.querySelector("#file-list");

    picker.addEventListener("change", () => {
      list.innerHTML = "";

      [...picker.files].forEach(file => {
        const item = document.createElement("div");
        item.className = "file-item";
        item.textContent = "📄 " + file.name +
          " (" + formatBytes(file.size) + ")";
        list.appendChild(item);
      });
    });
  }

  if (appName === "notes") {
    const textarea = content.querySelector("#notes-area");
    const status = content.querySelector("#notes-status");

    textarea.value = localStorage.getItem("nova-notes") || "";

    content.querySelector("#save-notes").addEventListener("click", () => {
      localStorage.setItem("nova-notes", textarea.value);
      status.textContent = " Saved! 🍯";
    });
  }

  if (appName === "calculator") {
    setupCalculator(content);
  }

  if (appName === "photos") {
    const picker = content.querySelector("#photo-picker");
    const preview = content.querySelector("#photo-preview");

    picker.addEventListener("change", () => {
      const file = picker.files[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      preview.src = url;
      preview.onload = () => URL.revokeObjectURL(url);
    });
  }

  if (appName === "media") {
    const picker = content.querySelector("#media-picker");
    const preview = content.querySelector("#media-preview");

    picker.addEventListener("change", () => {
      const file = picker.files[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith("video");

      preview.innerHTML = "";

      const player = document.createElement(isVideo ? "video" : "audio");
      player.src = url;
      player.controls = true;
      player.className = "preview-media";

      if (isVideo) player.style.maxHeight = "260px";

      preview.appendChild(player);
    });
  }

  if (appName === "pdf") {
    const picker = content.querySelector("#pdf-picker");
    const preview = content.querySelector("#pdf-preview");

    picker.addEventListener("change", () => {
      const file = picker.files[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      preview.innerHTML = "";

      const frame = document.createElement("iframe");
      frame.src = url;
      frame.title = "PDF preview";
      frame.style.width = "100%";
      frame.style.height = "300px";
      frame.style.border = "1px solid #e7c99c";
      frame.style.borderRadius = "10px";

      preview.appendChild(frame);
    });
  }

  if (appName === "games") {
    content.querySelector("#launch-game").addEventListener("click", () => {
      const urlInput = content.querySelector("#game-url");
      const message = content.querySelector("#game-message");
      const frameArea = content.querySelector("#game-frame");

      let url;

      try {
        url = new URL(urlInput.value.trim());
      } catch {
        message.textContent = "Please enter a valid website address.";
        return;
      }

      if (url.protocol !== "https:") {
        message.textContent = "Please use a secure HTTPS website.";
        return;
      }

      message.textContent =
        "If the game does not load, the website may block embedding.";

      frameArea.innerHTML = "";

      const frame = document.createElement("iframe");
      frame.src = url.href;
      frame.title = "Game window";
      frame.style.width = "100%";
      frame.style.height = "230px";
      frame.style.border = "1px solid #e7c99c";
      frame.style.borderRadius = "10px";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");

      frameArea.appendChild(frame);
    });
  }

  if (appName === "settings") {
    const choice = content.querySelector("#wallpaper-choice");

    choice.value = localStorage.getItem("nova-wallpaper") || "default";
    applyWallpaper(choice.value);

    choice.addEventListener("change", () => {
      localStorage.setItem("nova-wallpaper", choice.value);
      applyWallpaper(choice.value);
    });

    content.querySelector("#theme-reset").addEventListener("click", () => {
      localStorage.setItem("nova-wallpaper", "default");
      choice.value = "default";
      applyWallpaper("default");
    });
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " bytes";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

// Wallpaper choices
function applyWallpaper(choice) {
  const backgrounds = {
    default: "linear-gradient(145deg, #f9e9b7, #f5d7c9 55%, #d9e7b8)",
    pink: "linear-gradient(145deg, #ffe5ee, #f7cbdc, #fff0e5)",
    yellow: "linear-gradient(145deg, #fff1b8, #f5d779, #f9e9b7)",
    green: "linear-gradient(145deg, #e4edc9, #c9dfb8, #f8e8b2)"
  };

  desktop.style.background = backgrounds[choice] || backgrounds.default;
}

// Calculator with basic arithmetic
function setupCalculator(content) {
  const display = content.querySelector("#calc-display");
  const buttons = content.querySelectorAll("[data-calc]");

  let expression = "";

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const value = button.dataset.calc;

      if (value === "C") {
        expression = "";
        display.value = "0";
        return;
      }

      if (value === "back") {
        expression = expression.slice(0, -1);
        display.value = expression || "0";
        return;
      }

      if (value === "=") {
        try {
          const result = calculate(expression);
          expression = String(result);
          display.value = expression;
        } catch {
          expression = "";
          display.value = "Error";
        }
        return;
      }

      if ("0123456789.+-*/()".includes(value)) {
        expression += value;
        display.value = expression;
      }
    });
  });
}

// Safe calculator parser: no eval or Function
function calculate(input) {
  if (!input || !/^[0-9+\-*/().\s]+$/.test(input)) {
    throw new Error("Invalid expression");
  }

  const tokens = input.match(/\d*\.?\d+|[()+\-*/]/g);
  if (!tokens) throw new Error("Invalid expression");

  let position = 0;

  function expression() {
    let value = term();

    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const next = term();
      value = operator === "+" ? value + next : value - next;
    }

    return value;
  }

  function term() {
    let value = factor();

    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const next = factor();

      if (operator === "/" && next === 0) {
        throw new Error("Cannot divide by zero");
      }

      value = operator === "*" ? value * next : value / next;
    }

    return value;
  }

  function factor() {
    const token = tokens[position++];

    if (token === "-") return -factor();
    if (token === "+") return factor();

    if (token === "(") {
      const value = expression();

      if (tokens[position++] !== ")") {
        throw new Error("Missing closing parenthesis");
      }

      return value;
    }

    const number = Number(token);
    if (!Number.isFinite(number)) throw new Error("Invalid number");

    return number;
  }

  const result = expression();

  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid expression");
  }

  return Number(result.toFixed(8));
}

// Automatic update check
async function checkForUpdates() {
  try {
    const response = await fetch(
      location.pathname + "?update-check=" + Date.now(),
      { cache: "no-store" }
    );

    if (!response.ok) return;

    const html = await response.text();
    const match = html.match(
      /<meta\s+name=["']nova-build["']\s+content=["']([^"']+)["']/i
    );

    if (!match || match[1] === BUILD_VERSION) return;

    const confirmed = confirm(
      "A new Nova OS update is available. Reload now? Unsaved changes may be lost."
    );

    if (confirmed) {
      location.reload();
    }
  } catch {
    // Update checks can fail if the network is unavailable.
  }
}
