//app.js
// ===== 1. Données : catégories + commandes (avec descriptions) =====

// Le conteneur final des catégories chargées depuis le fichier JSON
let categories = {};

// Fonction pour analyser automatiquement le danger d'une commande
function autoDanger(cmd) {
  const c = cmd.toLowerCase();

  // 🔴 ROUGE — Danger critique
  if (
    c.includes("rm -rf") ||
    c.includes("kill -9") ||
    c.includes("pkill") ||
    c.includes("docker rmi") ||
    c.includes("docker rm ") || // note l'espace pour éviter docker rm -f <id>
    c.startsWith("shutdown") ||
    c.startsWith("reboot") ||
    c.startsWith("mkfs") ||
    c.startsWith("dd ") ||
    c.includes("wipe")
  ) {
    return "red";
  }

  // 🟠 ORANGE — Danger élevé
  if (
    c.startsWith("kill ") ||
    c.includes("docker stop") ||
    c.includes("pm2 stop") ||
    c.includes("systemctl stop") ||
    c.includes("service stop") ||
    c.includes("truncate") ||
    c.includes("chmod 777") ||
    c.includes("chown root")
  ) {
    return "orange";
  }

  // 🟡 JAUNE — Attention renforcée
  if (
    c.includes("docker restart") ||
    c.includes("pm2 restart") ||
    c.includes("git reset --hard") ||
    c.includes("git clean -fd") ||
    c.includes("systemctl restart") ||
    c.includes("npm uninstall -g") ||
    c.includes("npm install -g")
  ) {
    return "yellow";
  }

  // 🟢 SAFE — sans risque
  return "safe";
}

// Chargement du fichier JSON contenant les catégories + commandes
async function loadCommands() {
  const response = await fetch("./commands.json");
  const data = await response.json();

  // Construction de l'objet "categories" avec détection automatique du danger
  categories = {};

  Object.entries(data).forEach(([categoryName, commands]) => {
    categories[categoryName] = commands.map(cmdObj => ({
      ...cmdObj,
      danger: autoDanger(cmdObj.cmd)
    }));
  });

  // Met à jour les catégories du select
  renderCategorySelect();

  // Affiche la cheatsheet complète
  renderCheatsheet();
}


async function validateAndExecute(cmd, dangerLevel) {

  // Niveau 1 : Safe
  if (dangerLevel === "safe") {
    return executeCommand(cmd);
  }

  // Niveau 2 : Jaune
  if (dangerLevel === "yellow") {
    if (confirm("⚠️ Cette commande nécessite votre attention.\n\nVoulez-vous continuer ?")) {
      return executeCommand(cmd);
    }
    return;
  }

  // Niveau 3 : Orange
  if (dangerLevel === "orange") {
    if (confirm("🟠 ATTENTION : Cette commande peut modifier votre système.\n\nÊtes-vous sûr de vouloir l'exécuter ?")) {
      return executeCommand(cmd);
    }
    return;
  }

  // Niveau 4 : Rouge
  if (dangerLevel === "red") {
    const check = prompt("🛑 DANGER : Cette commande peut SUPPRIMER des données ou endommager votre système.\n\nTapez EXACTEMENT : OUI JE COMPRENDS");

    if (check === "OUI JE COMPRENDS") {
      return executeCommand(cmd);
    } else {
      alert("Commande annulée.");
    }
    return;
  }
}

function autoDanger(cmd) {
  const c = cmd.toLowerCase();

  // 🔴 ROUGE — Danger critique
  if (
    c.includes("rm -rf") ||
    c.includes("kill -9") ||
    c.includes("pkill") ||
    c.includes("docker rmi") ||
    c.includes("docker rm") ||
    c.startsWith("shutdown") ||
    c.startsWith("reboot") ||
    c.startsWith("mkfs") ||
    c.startsWith("dd ")
  ) {
    return "red";
  }

  // 🟠 ORANGE — Danger élevé
  if (
    c.startsWith("kill ") ||
    c.includes("docker stop") ||
    c.includes("pm2 stop") ||
    c.includes("systemctl stop") ||
    c.includes("service stop") ||
    c.includes("chmod 777") ||
    c.includes("chown root")
  ) {
    return "orange";
  }

  // 🟡 JAUNE — Attention
  if (
    c.includes("docker restart") ||
    c.includes("pm2 restart") ||
    c.includes("git reset --hard") ||
    c.includes("git clean -fd") ||
    c.includes("systemctl restart") ||
    c.includes("npm uninstall -g")
  ) {
    return "yellow";
  }

  // 🟢 SAFE
  return "safe";
}



// ===== 2. Etat global (categories expansées, recherche, historique terminal) =====

let expandedCategories = new Set();  // Par défaut, on mettra la première catégorie dedans
let searchQuery = "";

// Historique du terminal
const commandHistory = [];
let historyIndex = -1;

// ===== 3. Helpers DOM =====

function $(id) {
    return document.getElementById(id);
}

// ===== 4. Rendu des catégories et de la cheatsheet =====

function renderCategorySelect() {
    const select = $("new-category");
    select.innerHTML = "";
    Object.keys(categories).forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
    });
}

function renderCheatsheet() {
    const container = $("cheatsheet");
    container.innerHTML = "";

    const entries = Object.entries(categories);

    entries.forEach(([cat, cmds], index) => {
        const card = document.createElement("div");
        card.className = "category";

        // Header
        const header = document.createElement("div");
        header.className = "category-header";
        header.dataset.category = cat;

        const titleSpan = document.createElement("span");
        titleSpan.className = "category-title";
        titleSpan.textContent = cat;

        const metaDiv = document.createElement("div");
        metaDiv.className = "category-meta";

        const countSpan = document.createElement("span");
        countSpan.className = "category-count";
        countSpan.textContent = cmds.length + " cmd";

        metaDiv.appendChild(countSpan);

        header.appendChild(titleSpan);
        header.appendChild(metaDiv);

        card.appendChild(header);

        // Body
        const body = document.createElement("div");
        body.className = "category-body";

        // Filtrage des commandes par recherche
        const filteredCmds = cmds.filter(c => {
            if (!searchQuery) return true;
            const q = searchQuery.toLowerCase();
            return (
                c.cmd.toLowerCase().includes(q) ||
                (c.desc && c.desc.toLowerCase().includes(q))
            );
        });

        const table = document.createElement("table");
        table.className = "category-table";

        // Header du tableau
        table.innerHTML = `
        <thead>
        </thead>
        <tbody></tbody>
        `;

        const tbody = table.querySelector("tbody");

        // Lignes
        filteredCmds.forEach(c => {
        const tr = document.createElement("tr");

        // Ligne du tableau
        tr.innerHTML = `
            <td>
            <button 
                class="exec-btn exec-${c.danger || "safe"}"
                data-cmd="${c.cmd}"
                data-danger="${c.danger || "safe"}"
            >
                Exécuter
            </button>
            </td>
            <td class="td_label">${c.cmd}</td>
            <td class="td_description">${c.desc}</td>
        `;

        tbody.appendChild(tr);
        });


        body.appendChild(table);
        body.style.display = "block";

        card.appendChild(body);
        container.appendChild(card);
    });
}

// ===== 5. Terminal : exécution, clear, historique =====

async function executeCommand(cmd) {
    if (!cmd) return;

    const output = $("terminal-output");

    // Affiche la commande saisie
    const line = document.createElement("div");
    line.className = "cmd-line";
    line.textContent = "" + cmd;
    output.appendChild(line);

    // Ajout historique
    commandHistory.push(cmd);
    historyIndex = commandHistory.length;

    // Scroll bas
    output.scrollTop = output.scrollHeight;

    try {
        const res = await fetch("http://localhost:5050/run", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ command: cmd })
        });

        const data = await res.json();
        const pre = document.createElement("pre");
        pre.textContent = data.output || "";
        output.appendChild(pre);
    } catch (err) {
        const pre = document.createElement("pre");
        pre.textContent = "Erreur lors de l'appel au backend: " + err.message;
        output.appendChild(pre);
    }

    output.scrollTop = output.scrollHeight;
}

function clearTerminal() {
    $("terminal-output").innerHTML = "";
}

// ===== 6. Initialisation & Events =====

function initEvents() {
    // Clic sur une commande
    document.addEventListener("click", e => {
        const cmdRow = e.target.closest(".cmd-row");
        if (cmdRow && cmdRow.dataset.cmd) {
            executeCommand(cmdRow.dataset.cmd);
        }
    });

    // Bouton Exécuter
    $("run-btn").addEventListener("click", () => {
        const cmdInput = $("command-input");
        const cmd = cmdInput.value.trim();
        executeCommand(cmd);
        cmdInput.value = "";
    });

    // Bouton Clear
    $("clear-btn").addEventListener("click", () => {
        clearTerminal();
    });

    // Terminal input : Enter + historique ↑ / ↓
    $("command-input").addEventListener("keydown", e => {
        const cmdInput = e.target;
        if (e.key === "Enter") {
            e.preventDefault();
            const cmd = cmdInput.value.trim();
            executeCommand(cmd);
            cmdInput.value = "";
        } else if (e.key === "ArrowUp") {
            if (commandHistory.length > 0) {
                historyIndex = Math.max(0, historyIndex - 1);
                cmdInput.value = commandHistory[historyIndex] || "";
            }
            e.preventDefault();
        } else if (e.key === "ArrowDown") {
            if (commandHistory.length > 0) {
                historyIndex = Math.min(commandHistory.length, historyIndex + 1);
                if (historyIndex === commandHistory.length) {
                    cmdInput.value = "";
                } else {
                    cmdInput.value = commandHistory[historyIndex] || "";
                }
            }
            e.preventDefault();
        }
    });

    // Recherche
    $("search-input").addEventListener("input", e => {
        searchQuery = e.target.value;
        renderCheatsheet();
    });

    // Ajout de commande
    $("add-command-form").addEventListener("submit", e => {
        e.preventDefault();
        const cmd = $("new-cmd").value.trim();
        const desc = $("new-desc").value.trim();
        const cat = $("new-category").value;

        if (!cmd || !desc || !cat) return;

        if (!categories[cat]) {
            categories[cat] = [];
        }

        categories[cat].push({ cmd, desc });

        // Réinit form
        $("new-cmd").value = "";
        $("new-desc").value = "";
        renderCheatsheet();
    });

    // Capter le clic sur les boutons d'exécution
    document.addEventListener("click", e => {
        const btn = e.target.closest(".exec-btn");
        if (btn) {
            const cmd = btn.dataset.cmd;
            const danger = btn.dataset.danger;
            validateAndExecute(cmd, danger);
        }
    });

}

// ===== 7. Démarrage =====

function init() {
    loadCommands();
    renderCategorySelect();
    renderCheatsheet();
    initEvents();
}

document.addEventListener("DOMContentLoaded", init);
