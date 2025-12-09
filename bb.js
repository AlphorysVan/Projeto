const STORAGE_KEY = "agenda_avisos_v1";

let avisos = [];

// elementos
const form = document.querySelector("#aviso-form");
const idEl = document.querySelector("#aviso-id");
const titleEl = document.querySelector("#title");
const descEl = document.querySelector("#description");
const dateEl = document.querySelector("#date");
const timeEl = document.querySelector("#time");
const recEl = document.querySelector("#recipients");
const priEl = document.querySelector("#priority");
const tbody = document.querySelector("#table-body");

const filterDate = document.querySelector("#filter-date");
const filterRecipient = document.querySelector("#filter-recipient");
const noData = document.querySelector("#no-data");

// inicialização
load();
render();

// salvar aviso
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = idEl.value || crypto.randomUUID();

  const aviso = {
    id,
    title: titleEl.value.trim(),
    description: descEl.value.trim(),
    date: dateEl.value,
    time: timeEl.value,
    recipients: recEl.value.split(",").map(s => s.trim()).filter(Boolean),
    priority: priEl.value,
    createdAt: new Date().toISOString()
  };

  const exists = avisos.find(a => a.id === id);
  if (exists) {
    avisos = avisos.map(a => a.id === id ? aviso : a);
  } else {
    avisos.push(aviso);
  }

  save();
  resetForm();
  render();
});

// reset form
document.querySelector("#reset-btn").addEventListener("click", resetForm);
function resetForm() {
  idEl.value = "";
  form.reset();
  priEl.value = "normal";
}

// render tabela
function render() {
  const fDate = filterDate.value;
  const fRec = filterRecipient.value.toLowerCase();

  const filtered = avisos.filter((a) => {
    if (fDate && a.date !== fDate) return false;
    if (fRec) {
      const match =
        a.title.toLowerCase().includes(fRec) ||
        a.description.toLowerCase().includes(fRec) ||
        a.recipients.join(" ").toLowerCase().includes(fRec);
      if (!match) return false;
    }
    return true;
  });

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    noData.style.display = "block";
    return;
  }
  noData.style.display = "none";

  filtered.forEach((a) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><strong>${a.title}</strong><br><small>${a.description}</small></td>
      <td>${a.date || "-"} ${a.time || ""}</td>
      <td>${a.recipients.join(", ")}</td>
      <td>${renderPriority(a.priority)}</td>
      <td>
        <button class="ghost small" onclick="edit('${a.id}')">Editar</button>
        <button class="ghost small" style="color:red" onclick="removeAviso('${a.id}')">Apagar</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

function renderPriority(p) {
  if (p === "low") return `<span class="badge low">Baixa</span>`;
  if (p === "high") return `<span class="badge high">Alta</span>`;
  return `<span class="badge">Normal</span>`;
}

function edit(id) {
  const a = avisos.find((x) => x.id === id);
  if (!a) return;

  idEl.value = a.id;
  titleEl.value = a.title;
  descEl.value = a.description;
  dateEl.value = a.date;
  timeEl.value = a.time;
  recEl.value = a.recipients.join(", ");
  priEl.value = a.priority;
}

function removeAviso(id) {
  if (!confirm("Apagar este aviso?")) return;
  avisos = avisos.filter((a) => a.id !== id);
  save();
  render();
}

// filtros
filterDate.addEventListener("change", render);
filterRecipient.addEventListener("input", () => setTimeout(render, 200));

// salvar no navegador
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(avisos));
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) avisos = JSON.parse(raw);
}

// exportar CSV
document.querySelector("#export-btn").addEventListener("click", () => {
  if (avisos.length === 0) return alert("Não há avisos para exportar.");

  const rows = [
    ["Título", "Descrição", "Data", "Hora", "Destinatários", "Prioridade", "Criado Em"]
  ];

  avisos.forEach((a) => {
    rows.push([
      a.title,
      a.description,
      a.date,
      a.time,
      a.recipients.join("; "),
      a.priority,
      a.createdAt
    ]);
  });

  const csv = rows.map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "avisos.csv";
  a.click();
});

// apagar todos
document.querySelector("#clear-all").addEventListener("click", () => {
  if (!confirm("Deseja apagar todos os avisos?")) return;
  avisos = [];
  save();
  render();
});
