const modal = document.getElementById("modal");
const commandPalette = document.getElementById("commandPalette");
const input = document.getElementById("accountName");
const commandInput = document.getElementById("commandInput");
const accountsContainer = document.getElementById("accounts");
const detailView = document.getElementById("detailView");
const search = document.getElementById("search");
const commandList = document.getElementById("commandList");
const titlebarMinimize = document.getElementById("titlebarMinimize");
const titlebarMaximize = document.getElementById("titlebarMaximize");
const titlebarClose = document.getElementById("titlebarClose");

let accounts = [];
let selectedAccountId = null;
let modalMode = "create";

function openModal(mode = "create", account = null) {
  modalMode = mode;
  modal.classList.remove("hidden");
  const title = document.getElementById("modalTitle");
  const description = document.getElementById("modalDescription");
  const saveBtn = document.getElementById("saveBtn");

  if (mode === "rename") {
    title.textContent = "Rename workspace";
    description.textContent = "Update the display name for this communication workspace.";
    saveBtn.textContent = "Save";
    input.value = account ? account.name : "";
  } else {
    title.textContent = "Create workspace";
    description.textContent = "Give this communication workspace a clear name.";
    saveBtn.textContent = "Create";
    input.value = "";
  }

  setTimeout(() => input.focus(), 40);
}

function closeModal() {
  modal.classList.add("hidden");
  input.value = "";
}

function openCommandPalette() {
  commandPalette.classList.remove("hidden");
  commandInput.value = "";
  commandInput.focus();
  renderCommands("");
}

function closeCommandPalette() {
  commandPalette.classList.add("hidden");
}

async function createOrRenameAccount() {
  const name = input.value.trim();
  if (!name) return;

  if (modalMode === "rename") {
    const selected = accounts.find((account) => account.id === selectedAccountId);
    if (!selected) return;
    await window.api.renameAccount(selected.id, name);
  } else {
    await window.api.createAccount(name);
  }

  closeModal();
  await load();
}

async function launchAllAccounts() {
  for (const account of accounts) {
    await window.api.launchAccount(account.id);
    account.running = true;
  }
  await load();
}

async function launchAccount(account) {
  await window.api.launchAccount(account.id);
  account.running = true;
  await load();
}

async function deleteAccount(account) {
  if (!window.confirm(`Delete "${account.name}"?`)) return;
  await window.api.deleteAccount(account.id);
  if (selectedAccountId === account.id) {
    selectedAccountId = null;
  }
  await load();
}

function renderCommands(filter) {
  const value = filter.toLowerCase();
  const items = [
    ...accounts.filter((account) => account.name.toLowerCase().includes(value)).map((account) => ({
      title: account.name,
      subtitle: `Open ${account.profile}`,
      action: () => selectAccount(account.id)
    })),
    {
      title: "Launch all",
      subtitle: "Start every workspace",
      action: async () => {
        for (const account of accounts) {
          await window.api.launchAccount(account.id);
          account.running = true;
        }
        await load();
        closeCommandPalette();
      }
    },
    {
      title: "Create workspace",
      subtitle: "Add a new account",
      action: () => {
        openModal("create");
        closeCommandPalette();
      }
    }
  ];

  commandList.innerHTML = "";
  items.slice(0, 8).forEach((item) => {
    const button = document.createElement("button");
    button.className = "command-item";
    button.innerHTML = `<strong>${item.title}</strong><span>${item.subtitle}</span>`;
    button.addEventListener("click", () => {
      if (item.action) item.action();
    });
    commandList.appendChild(button);
  });
}

function renderDetail() {
  const account = accounts.find((item) => item.id === selectedAccountId);
  if (!account) {
    detailView.innerHTML = `
      <div class="empty-state">
        <div class="icon">✦</div>
        <h3>Create your first workspace</h3>
        <p>Launch a polished operations workspace for every account you manage and keep them organized in one place.</p>
        <div class="action-row">
          <button type="button" class="primary-btn" id="emptyNewBtn" data-action="open-create-modal">Create workspace</button>
        </div>
      </div>
    `;
    return;
  }

  detailView.innerHTML = `
    <div class="detail-view">
      <section class="hero-card">
        <div class="hero-copy">
          <h2>${account.name}</h2>
          <p>${account.profile} • Chrome profile</p>
        </div>
        <div class="hero-badge ${account.running ? "running" : "offline"}">${account.running ? "Running" : "Offline"}</div>
      </section>

      <div class="detail-grid">
        <section class="detail-card">
          <h4>Workspace overview</h4>
          <div class="value">${account.name}</div>
          <div class="subtext">A focused profile for communication operations with isolated Chrome state and persistent account settings.</div>
          <div class="action-row">
            <button class="primary-btn" id="openBtn">Open</button>
            <button class="secondary-btn" id="renameBtn">Rename</button>
            <button class="secondary-btn" id="deleteBtn">Delete</button>
            <button class="secondary-btn" id="folderBtn">Open Folder</button>
            <button class="secondary-btn" id="duplicateBtn">Duplicate</button>
          </div>
        </section>

        <section class="metric-card">
          <h4>Profile details</h4>
          <div class="metric-row"><span class="label">Status</span><span class="value">${account.running ? "Active" : "Standby"}</span></div>
          <div class="metric-row"><span class="label">Chrome profile</span><span class="value">${account.profile}</span></div>
          <div class="metric-row"><span class="label">Account id</span><span class="value">${account.id}</span></div>
          <div class="metric-row"><span class="label">Created</span><span class="value">${new Date(account.created || Date.now()).toLocaleDateString()}</span></div>
        </section>
      </div>

      <section class="detail-card">
        <h4>Recent activity</h4>
        <div class="subtext">Last opened • ${account.running ? "Workspace is currently active" : "Ready to launch when needed"}</div>
      </section>
    </div>
  `;

  document.getElementById("openBtn").addEventListener("click", () => launchAccount(account));
  document.getElementById("renameBtn").addEventListener("click", () => {
    selectedAccountId = account.id;
    openModal("rename", account);
  });
  document.getElementById("deleteBtn").addEventListener("click", async () => {
    await deleteAccount(account);
  });
  document.getElementById("duplicateBtn").addEventListener("click", async () => {
    await window.api.createAccount(`${account.name} Copy`);
    await load();
  });
  document.getElementById("folderBtn").addEventListener("click", async () => {
    await window.api.openProfileFolder(account.id);
  });
}

function renderAccounts() {
  const filter = search.value.toLowerCase();
  accountsContainer.innerHTML = "";

  const visible = accounts.filter((account) => account.name.toLowerCase().includes(filter));

  if (!visible.length) {
    accountsContainer.innerHTML = '<div class="empty-list">No workspaces match your search yet.</div>';
    return;
  }

  visible.forEach((account) => {
    const button = document.createElement("button");
    button.className = `account-card ${selectedAccountId === account.id ? "selected" : ""}`;
    button.innerHTML = `
      <div class="account-card-top">
        <div>
          <div class="account-card-title">${account.name}</div>
          <div class="account-card-subtitle">${account.profile}</div>
        </div>
        <div class="status-dot ${account.running ? "" : "offline"}"></div>
      </div>
      <div class="account-card-foot">
        <span>${account.running ? "Running" : "Offline"}</span>
        <span class="account-card-pill ${account.running ? "running" : ""}">${account.running ? "Open →" : "Standby"}</span>
      </div>
    `;

    button.addEventListener("click", () => selectAccount(account.id));
    accountsContainer.appendChild(button);
  });
}

function render() {
  renderAccounts();
  renderDetail();
  document.getElementById("statusAccounts").textContent = accounts.length;
  document.getElementById("statusRunning").textContent = accounts.filter((account) => account.running).length;
  document.getElementById("statusPath").textContent = "profiles/";
}

function selectAccount(id) {
  selectedAccountId = id;
  render();
}

async function updateMaximizeButton() {
  const isMaximized = await window.api.windowControls.isMaximized();
  titlebarMaximize.innerHTML = isMaximized
    ? '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1H9V7M7 3H1V9"></path></svg>'
    : '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7"></rect></svg>';
}

async function load() {
  accounts = await window.api.listAccounts();
  if (!selectedAccountId && accounts.length) {
    selectedAccountId = accounts[0].id;
  }
  render();
}

search.addEventListener("input", renderAccounts);

titlebarMinimize.addEventListener("click", () => window.api.windowControls.minimize());
titlebarMaximize.addEventListener("click", async () => {
  const maximized = await window.api.windowControls.maximize();
  titlebarMaximize.innerHTML = maximized
    ? '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1H9V7M7 3H1V9"></path></svg>'
    : '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7"></rect></svg>';
});
titlebarClose.addEventListener("click", () => window.api.windowControls.close());

const newBtn = document.getElementById("newBtn");
const cancelBtn = document.getElementById("cancelBtn");
const saveBtn = document.getElementById("saveBtn");

newBtn?.addEventListener("click", () => openModal("create"));
document.getElementById("launchAllBtn").addEventListener("click", launchAllAccounts);
document.getElementById("settingsBtn").addEventListener("click", () => window.alert("Settings are ready for future expansion."));
document.getElementById("shortcutHelp").addEventListener("click", () => openCommandPalette());
cancelBtn?.addEventListener("click", closeModal);
saveBtn?.addEventListener("click", createOrRenameAccount);

document.addEventListener("click", (event) => {
  const trigger = event.target instanceof Element ? event.target.closest("[data-action='open-create-modal']") : null;
  if (trigger) {
    openModal("create");
  }
});

input.addEventListener("keydown", async (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    await createOrRenameAccount();
  }
});

commandInput.addEventListener("input", (event) => renderCommands(event.target.value));
commandPalette.addEventListener("click", (event) => {
  if (event.target === commandPalette) {
    closeCommandPalette();
  }
});

window.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

window.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openCommandPalette();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "n") {
    event.preventDefault();
    openModal("create");
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
    event.preventDefault();
    if (accounts.length) {
      launchAllAccounts();
    }
  }
});

load();
updateMaximizeButton();