const ROSTER_STORAGE_KEY = "tactica_roster_v1";
const FIELD_STORAGE_KEY = "tactica_field_state_v1";

const appShell = document.querySelector(".app-shell");
const toggleSidebar = document.querySelector("#toggleSidebar");
const pitch = document.querySelector("#pitch");
const playersLayer = document.querySelector("#playersLayer");
const menuButtons = document.querySelectorAll(".menu-item[data-panel]");
const formationButtons = document.querySelectorAll(".formation-option");

const rosterList = document.querySelector("#rosterList");
const newPlayerButton = document.querySelector("#newPlayerButton");
const playerFormModal = document.querySelector("#playerFormModal");
const playerForm = document.querySelector("#playerForm");
const playerFormTitle = document.querySelector("#playerFormTitle");
const playerIdInput = document.querySelector("#playerIdInput");
const playerNameInput = document.querySelector("#playerNameInput");
const playerNumberInput = document.querySelector("#playerNumberInput");
const playerPositionInput = document.querySelector("#playerPositionInput");
const playerAgeInput = document.querySelector("#playerAgeInput");
const playerFootInput = document.querySelector("#playerFootInput");

const assignmentModal = document.querySelector("#assignmentModal");
const assignmentCurrent = document.querySelector("#assignmentCurrent");
const assignmentList = document.querySelector("#assignmentList");
const removeAssignmentButton = document.querySelector("#removeAssignmentButton");

const defaultFieldPlayers = [
  { id: "slot-1", nombre: "", numero: 1, rol: "portero", x: 8, y: 50, assignedPlayerId: null },
  { id: "slot-2", nombre: "", numero: 2, rol: "defensa", x: 24, y: 18, assignedPlayerId: null },
  { id: "slot-3", nombre: "", numero: 3, rol: "defensa", x: 22, y: 39, assignedPlayerId: null },
  { id: "slot-4", nombre: "", numero: 4, rol: "defensa", x: 22, y: 61, assignedPlayerId: null },
  { id: "slot-5", nombre: "", numero: 5, rol: "defensa", x: 24, y: 82, assignedPlayerId: null },
  { id: "slot-6", nombre: "", numero: 6, rol: "mediocampista", x: 48, y: 18, assignedPlayerId: null },
  { id: "slot-7", nombre: "", numero: 7, rol: "mediocampista", x: 45, y: 39, assignedPlayerId: null },
  { id: "slot-8", nombre: "", numero: 8, rol: "mediocampista", x: 45, y: 61, assignedPlayerId: null },
  { id: "slot-9", nombre: "", numero: 9, rol: "mediocampista", x: 48, y: 82, assignedPlayerId: null },
  { id: "slot-10", nombre: "", numero: 10, rol: "delantero", x: 74, y: 40, assignedPlayerId: null },
  { id: "slot-11", nombre: "", numero: 11, rol: "delantero", x: 74, y: 60, assignedPlayerId: null }
];

let fieldPlayers = defaultFieldPlayers.map((player) => ({ ...player }));

const formations = {
  "4-4-2": [
    ["slot-1", 8, 50], ["slot-2", 24, 18], ["slot-3", 22, 39], ["slot-4", 22, 61], ["slot-5", 24, 82],
    ["slot-6", 48, 18], ["slot-7", 45, 39], ["slot-8", 45, 61], ["slot-9", 48, 82], ["slot-10", 74, 40], ["slot-11", 74, 60]
  ],
  "4-3-3": [
    ["slot-1", 8, 50], ["slot-2", 24, 18], ["slot-3", 22, 39], ["slot-4", 22, 61], ["slot-5", 24, 82],
    ["slot-6", 46, 30], ["slot-7", 43, 50], ["slot-8", 46, 70], ["slot-9", 73, 24], ["slot-10", 78, 50], ["slot-11", 73, 76]
  ],
  "4-2-3-1": [
    ["slot-1", 8, 50], ["slot-2", 24, 18], ["slot-3", 22, 39], ["slot-4", 22, 61], ["slot-5", 24, 82],
    ["slot-6", 42, 40], ["slot-7", 42, 60], ["slot-8", 60, 25], ["slot-9", 62, 50], ["slot-10", 60, 75], ["slot-11", 80, 50]
  ],
  "3-5-2": [
    ["slot-1", 8, 50], ["slot-2", 23, 30], ["slot-3", 21, 50], ["slot-4", 23, 70],
    ["slot-5", 47, 15], ["slot-6", 43, 34], ["slot-7", 41, 50], ["slot-8", 43, 66], ["slot-9", 47, 85],
    ["slot-10", 74, 40], ["slot-11", 74, 60]
  ],
  "3-4-3": [
    ["slot-1", 8, 50], ["slot-2", 23, 30], ["slot-3", 21, 50], ["slot-4", 23, 70],
    ["slot-5", 47, 20], ["slot-6", 43, 40], ["slot-7", 43, 60], ["slot-8", 47, 80],
    ["slot-9", 73, 24], ["slot-10", 78, 50], ["slot-11", 73, 76]
  ],
  "5-3-2": [
    ["slot-1", 8, 50], ["slot-2", 25, 14], ["slot-3", 22, 32], ["slot-4", 20, 50], ["slot-5", 22, 68], ["slot-6", 25, 86],
    ["slot-7", 47, 30], ["slot-8", 44, 50], ["slot-9", 47, 70], ["slot-10", 74, 40], ["slot-11", 74, 60]
  ]
};

let rosterPlayers = [];
let activeDrag = null;
let animationFrame = null;
let activeAssignmentSlotId = null;

const fieldStore = {
  load() {
    const saved = localStorage.getItem(FIELD_STORAGE_KEY);

    if (!saved) return;

    const savedSlots = JSON.parse(saved);

    fieldPlayers = defaultFieldPlayers.map((defaultSlot) => {
      const savedSlot = savedSlots.find((slot) => slot.id === defaultSlot.id);

      return savedSlot
        ? { ...defaultSlot, x: savedSlot.x, y: savedSlot.y, assignedPlayerId: savedSlot.assignedPlayerId }
        : { ...defaultSlot };
    });
  },

  save() {
    const fieldState = fieldPlayers.map((slot) => ({
      id: slot.id,
      x: slot.x,
      y: slot.y,
      assignedPlayerId: slot.assignedPlayerId
    }));

    localStorage.setItem(FIELD_STORAGE_KEY, JSON.stringify(fieldState));
  }
};

const rosterStore = {
  load() {
    const saved = localStorage.getItem(ROSTER_STORAGE_KEY);
    rosterPlayers = saved ? JSON.parse(saved) : [];
  },

  save() {
    localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(rosterPlayers));
  },

  create(data) {
    rosterPlayers.push({
      id: createId(),
      ...data
    });

    this.save();
  },

  update(id, data) {
    const player = this.getById(id);

    if (!player) return;

    Object.assign(player, data);
    this.save();
  },

  remove(id) {
    rosterPlayers = rosterPlayers.filter((player) => player.id !== id);

    fieldPlayers.forEach((slot) => {
      if (slot.assignedPlayerId === id) {
        slot.assignedPlayerId = null;
      }
    });

    this.save();
    fieldStore.save();
  },

  getById(id) {
    return rosterPlayers.find((player) => player.id === id);
  },

  isAssigned(id) {
    return fieldPlayers.some((slot) => slot.assignedPlayerId === id);
  },

  assignedSlot(id) {
    return fieldPlayers.find((slot) => slot.assignedPlayerId === id);
  }
};

const fieldService = {
  getSlot(id) {
    return fieldPlayers.find((slot) => slot.id === id);
  },

  updatePosition(id, x, y) {
    const slot = this.getSlot(id);

    if (!slot) return;

    slot.x = x;
    slot.y = y;
    fieldStore.save();
  },

  moveToFormation(name) {
    const formation = formations[name];

    if (!formation) return;

    formation.forEach(([id, x, y]) => {
      const slot = this.getSlot(id);

      if (!slot) return;

      slot.x = x;
      slot.y = y;
      fieldView.updatePosition(id, x, y);
    });

    fieldStore.save();
  },

  assignPlayer(slotId, rosterPlayerId) {
    const slot = this.getSlot(slotId);

    if (!slot) return;

    slot.assignedPlayerId = rosterPlayerId;
    fieldView.render();
    rosterView.render();
    fieldStore.save();
  },

  removeAssignment(slotId) {
    const slot = this.getSlot(slotId);

    if (!slot) return;

    slot.assignedPlayerId = null;
    fieldView.render();
    rosterView.render();
    fieldStore.save();
  }
};

const fieldView = {
  render() {
    playersLayer.innerHTML = "";

    fieldPlayers.forEach((slot) => {
      const assignedPlayer = rosterStore.getById(slot.assignedPlayerId);
      const number = assignedPlayer ? assignedPlayer.number : slot.numero;
      const name = assignedPlayer ? assignedPlayer.name : "";

      const element = document.createElement("button");
      element.type = "button";
      element.className = `player player--${slot.rol}`;
      element.dataset.slotId = slot.id;
      element.style.left = `${slot.x}%`;
      element.style.top = `${slot.y}%`;
      element.setAttribute("aria-label", name ? `${name}, número ${number}` : `Posición ${slot.numero}`);

      element.innerHTML = `
        <span class="player-number">${number}</span>
        ${name ? `<span class="player-name">${name}</span>` : ""}
      `;

      element.addEventListener("pointerdown", dragController.start);
      playersLayer.appendChild(element);
    });
  },

  getElement(id) {
    return playersLayer.querySelector(`[data-slot-id="${id}"]`);
  },

  updatePosition(id, x, y) {
    const element = this.getElement(id);

    if (!element) return;

    element.style.left = `${x}%`;
    element.style.top = `${y}%`;
  }
};

const rosterView = {
  render() {
    rosterList.innerHTML = "";

    if (rosterPlayers.length === 0) {
      rosterList.innerHTML = `<p class="empty-text">Todavía no hay jugadores registrados.</p>`;
      return;
    }

    rosterPlayers.forEach((player) => {
      const assigned = rosterStore.isAssigned(player.id);

      const card = document.createElement("article");
      card.className = `roster-card ${assigned ? "assigned" : ""}`;
      card.dataset.rosterCard = player.id;

      card.innerHTML = `
        <div class="roster-top">
          <div class="roster-identity">
            <div class="roster-name-line">
              <span class="roster-name">${player.name}</span>
              <span class="roster-number">#${player.number}</span>
            </div>
            <div class="roster-mini">${player.position} · ${player.age} años · ${player.foot}</div>
          </div>

          <div class="roster-actions">
            <button class="icon-action" type="button" title="Editar" data-edit-player="${player.id}">✎</button>
            <button class="icon-action delete" type="button" title="Eliminar" data-delete-player="${player.id}">−</button>
          </div>
        </div>

        <div class="roster-bottom">
          ${assigned ? `<span class="roster-badge">Asignado</span>` : ""}
          <div class="roster-detail">Posición principal: ${player.position}</div>
          <div class="roster-detail">Edad: ${player.age} años</div>
          <div class="roster-detail">Pie dominante: ${player.foot}</div>
        </div>

        <button class="expand-player" type="button" data-toggle-player="${player.id}">
          Ver detalles
        </button>
      `;

      rosterList.appendChild(card);
    });
  }
};

const playerFormController = {
  open(playerId = null) {
    const player = playerId ? rosterStore.getById(playerId) : null;

    playerFormTitle.textContent = player ? "Editar jugador" : "Nuevo jugador";
    playerIdInput.value = player ? player.id : "";
    playerNameInput.value = player ? player.name : "";
    playerNumberInput.value = player ? player.number : "";
    playerPositionInput.value = player ? player.position : "Defensa";
    playerAgeInput.value = player ? player.age : "";
    playerFootInput.value = player ? player.foot : "Derecho";

    openModal(playerFormModal);
  },

  save(event) {
    event.preventDefault();

    const data = {
      name: playerNameInput.value.trim(),
      number: Number(playerNumberInput.value),
      position: playerPositionInput.value,
      age: Number(playerAgeInput.value),
      foot: playerFootInput.value
    };

    if (!data.name) return;

    if (playerIdInput.value) {
      rosterStore.update(playerIdInput.value, data);
    } else {
      rosterStore.create(data);
    }

    closeModal(playerFormModal);
    rosterView.render();
    fieldView.render();
  }
};

const assignmentController = {
  open(slotId) {
    activeAssignmentSlotId = slotId;
    this.render();
    openModal(assignmentModal);
  },

  render() {
    const slot = fieldService.getSlot(activeAssignmentSlotId);
    const currentPlayer = slot ? rosterStore.getById(slot.assignedPlayerId) : null;

    assignmentCurrent.textContent = currentPlayer
      ? `Asignado actualmente: ${currentPlayer.name} (#${currentPlayer.number})`
      : "Esta posición no tiene jugador asignado.";

    removeAssignmentButton.disabled = !currentPlayer;
    assignmentList.innerHTML = "";

    if (rosterPlayers.length === 0) {
      assignmentList.innerHTML = `<p class="empty-text">Primero agrega jugadores a la plantilla.</p>`;
      return;
    }

    rosterPlayers.forEach((player) => {
      const assignedSlot = rosterStore.assignedSlot(player.id);
      const isCurrent = slot && slot.assignedPlayerId === player.id;
      const isAssignedElsewhere = assignedSlot && assignedSlot.id !== activeAssignmentSlotId;

      const option = document.createElement("button");
      option.type = "button";
      option.className = `assignment-option ${isCurrent ? "current" : ""}`;
      option.disabled = isAssignedElsewhere;
      option.dataset.assignPlayer = player.id;

      option.innerHTML = `
        <span class="assignment-info">
          <span class="assignment-name">${player.name} · #${player.number}</span>
          <span class="assignment-meta">${player.position} · ${player.age} años · ${player.foot}</span>
        </span>
        <span class="assignment-status">${isCurrent ? "Actual" : isAssignedElsewhere ? "Asignado" : "Libre"}</span>
      `;

      assignmentList.appendChild(option);
    });
  },

  assign(playerId) {
    if (!activeAssignmentSlotId) return;

    fieldService.assignPlayer(activeAssignmentSlotId, playerId);
    closeModal(assignmentModal);
    activeAssignmentSlotId = null;
  },

  remove() {
    if (!activeAssignmentSlotId) return;

    fieldService.removeAssignment(activeAssignmentSlotId);
    closeModal(assignmentModal);
    activeAssignmentSlotId = null;
  }
};

const dragController = {
  start(event) {
    const element = event.currentTarget;
    const slotId = element.dataset.slotId;
    const slot = fieldService.getSlot(slotId);

    if (!slot) return;

    element.setPointerCapture(event.pointerId);
    element.classList.add("is-dragging");

    activeDrag = {
      slot,
      element,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      nextX: slot.x,
      nextY: slot.y,
      moved: false
    };

    element.addEventListener("pointermove", dragController.move);
    element.addEventListener("pointerup", dragController.end);
    element.addEventListener("pointercancel", dragController.end);
  },

  move(event) {
    if (!activeDrag) return;

    const distance = Math.hypot(
      event.clientX - activeDrag.startClientX,
      event.clientY - activeDrag.startClientY
    );

    if (distance > 4) {
      activeDrag.moved = true;
    }

    const rect = pitch.getBoundingClientRect();
    activeDrag.nextX = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    activeDrag.nextY = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);

    if (!animationFrame) {
      animationFrame = requestAnimationFrame(dragController.update);
    }
  },

  update() {
    if (!activeDrag) {
      animationFrame = null;
      return;
    }

    activeDrag.element.style.left = `${activeDrag.nextX}%`;
    activeDrag.element.style.top = `${activeDrag.nextY}%`;
    animationFrame = null;
  },

  end() {
    if (!activeDrag) return;

    const { slot, element, nextX, nextY, pointerId, moved } = activeDrag;

    fieldService.updatePosition(slot.id, nextX, nextY);

    element.classList.remove("is-dragging");
    element.releasePointerCapture(pointerId);
    element.removeEventListener("pointermove", dragController.move);
    element.removeEventListener("pointerup", dragController.end);
    element.removeEventListener("pointercancel", dragController.end);

    activeDrag = null;

    if (!moved) {
      assignmentController.open(slot.id);
    }
  }
};

const interfaceController = {
  init() {
    toggleSidebar.addEventListener("click", this.toggleSidebar);

    menuButtons.forEach((button) => {
      button.addEventListener("click", this.switchPanel);
    });

    formationButtons.forEach((button) => {
      button.addEventListener("click", this.selectFormation);
    });

    newPlayerButton.addEventListener("click", () => playerFormController.open());
    playerForm.addEventListener("submit", playerFormController.save);

    rosterList.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-player]");
      const deleteButton = event.target.closest("[data-delete-player]");
      const toggleButton = event.target.closest("[data-toggle-player]");

      if (editButton) {
        playerFormController.open(editButton.dataset.editPlayer);
      }

      if (deleteButton) {
        rosterStore.remove(deleteButton.dataset.deletePlayer);
        rosterView.render();
        fieldView.render();
      }

      if (toggleButton) {
        const card = toggleButton.closest(".roster-card");
        const expanded = card.classList.toggle("expanded");

        toggleButton.textContent = expanded ? "Ocultar detalles" : "Ver detalles";
      }
    });

    assignmentList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-assign-player]");

      if (!button || button.disabled) return;

      assignmentController.assign(button.dataset.assignPlayer);
    });

    removeAssignmentButton.addEventListener("click", () => assignmentController.remove());

    document.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", () => {
        closeModal(document.querySelector(`#${button.dataset.closeModal}`));
      });
    });
  },

  toggleSidebar() {
    appShell.classList.toggle("sidebar-collapsed");

    const isCollapsed = appShell.classList.contains("sidebar-collapsed");
    toggleSidebar.setAttribute(
      "aria-label",
      isCollapsed ? "Expandir menú" : "Contraer menú"
    );
  },

  switchPanel(event) {
    const selectedPanel = event.currentTarget.dataset.panel;

    menuButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.panel === selectedPanel);
    });

    document.querySelectorAll(".sidebar-panel").forEach((panel) => {
      panel.classList.remove("active");
    });

    document.querySelector(`#${selectedPanel}Panel`).classList.add("active");
  },

  selectFormation(event) {
    const selectedButton = event.currentTarget;
    const formationName = selectedButton.dataset.formation;

    formationButtons.forEach((button) => button.classList.remove("active"));
    selectedButton.classList.add("active");

    fieldService.moveToFormation(formationName);
  }
};

function openModal(modal) {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `player-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

rosterStore.load();
fieldStore.load();
fieldView.render();
rosterView.render();
interfaceController.init();