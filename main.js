/**
 * Ciudad en movimiento — Lógica compartida para Segmento Usuarios y Segmento Conductor
 * Cambio de segmento mediante el logo del auto.
 */

document.addEventListener("DOMContentLoaded", () => {
  const segment = document.body.getAttribute("data-segment") || "usuarios";

  // =========================================================================
  // MÓDULO COMPARTIDO: LECTURA POR VOZ Y CAMPANA DE ALERTAS DEL SISTEMA
  // =========================================================================
  const sharedState = {
    voiceEnabled: false,
    voiceVolume: 0.8,
    alerts: [
      {
        id: 1,
        type: "Estado del sistema",
        time: "Hace 2 min",
        message: "Sistema operativo. Sincronización de paraderos, rutas y horarios activa.",
        unread: true
      },
      {
        id: 2,
        type: "Alerta vial (Demo)",
        time: "Hace 5 min",
        message: "Demora leve de 4 min en Av. 28 de Julio por mantenimiento preventivo.",
        unread: true
      }
    ]
  };

  const btnVoiceToggle = document.getElementById("btn-voice-toggle");
  const voiceVolumeSlider = document.getElementById("voice-volume");
  const volumeValueBadge = document.getElementById("volume-value");

  const btnBell = document.getElementById("btn-bell");
  const alertBadge = document.getElementById("alert-badge");
  const alertsPanel = document.getElementById("alerts-panel");
  const alertsList = document.getElementById("alerts-list");
  const btnClearAlerts = document.getElementById("btn-clear-alerts");
  const btnSimulateAlert = document.getElementById("btn-simulate-alert");

  function speakText(text) {
    if (!sharedState.voiceEnabled) return;
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.volume = sharedState.voiceVolume;
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  function renderAlerts() {
    if (!alertsList || !alertBadge) return;
    const unreadCount = sharedState.alerts.filter((a) => a.unread).length;
    alertBadge.textContent = String(unreadCount);
    alertBadge.setAttribute("data-count", String(unreadCount));

    alertsList.innerHTML = "";
    sharedState.alerts.forEach((alert) => {
      const li = document.createElement("li");
      li.className = `alert-item ${alert.unread ? "is-unread" : ""}`;
      li.innerHTML = `
        <div class="alert-item-top">
          <span class="alert-type">${alert.type}</span>
          <span class="alert-time">${alert.time}</span>
        </div>
        <p class="alert-msg">${alert.message}</p>
      `;
      alertsList.appendChild(li);
    });
  }

  function pushSystemAlert(type, message) {
    sharedState.alerts.unshift({
      id: Date.now(),
      type,
      time: "Ahora mismo",
      message,
      unread: true
    });
    renderAlerts();
    if (btnBell) {
      btnBell.classList.remove("has-new");
      void btnBell.offsetWidth;
      btnBell.classList.add("has-new");
    }
    speakText(`Nueva notificación del sistema. ${type}: ${message}`);
  }

  if (btnVoiceToggle && voiceVolumeSlider && volumeValueBadge) {
    btnVoiceToggle.addEventListener("click", () => {
      sharedState.voiceEnabled = !sharedState.voiceEnabled;
      btnVoiceToggle.setAttribute("aria-pressed", String(sharedState.voiceEnabled));
      if (sharedState.voiceEnabled) {
        const intro =
          segment === "conductor"
            ? "Modo Conductor activo. A la izquierda tienes tus rutas detalladas y a la derecha el asistente para organizar rutas y horarios."
            : "Modo Usuarios activo. Selecciona una fecha disponible en el calendario para comenzar.";
        speakText(`Lectura por voz activada al ${Math.round(sharedState.voiceVolume * 100)} por ciento. ${intro}`);
      } else if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    });

    voiceVolumeSlider.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      sharedState.voiceVolume = val / 100;
      volumeValueBadge.textContent = `${val}%`;
      if (sharedState.voiceEnabled && val > 0) {
        speakText(`Volumen ajustado al ${val} por ciento.`);
      }
    });
  }

  if (btnBell && alertsPanel) {
    btnBell.addEventListener("click", () => {
      const isOpen = btnBell.getAttribute("aria-expanded") === "true";
      btnBell.setAttribute("aria-expanded", String(!isOpen));
      alertsPanel.hidden = isOpen;
    });

    if (btnClearAlerts) {
      btnClearAlerts.addEventListener("click", () => {
        sharedState.alerts.forEach((a) => {
          a.unread = false;
        });
        renderAlerts();
      });
    }

    if (btnSimulateAlert) {
      btnSimulateAlert.addEventListener("click", () => {
        pushSystemAlert(
          "Falla de sistema detectada",
          "Unidad #14 en ruta troncal reporta desvío temporal. Se asignó unidad de respaldo sin demora."
        );
      });
    }

    document.addEventListener("click", (e) => {
      if (!alertsPanel.hidden && !e.target.closest(".notification-wrapper")) {
        alertsPanel.hidden = true;
        btnBell.setAttribute("aria-expanded", "false");
      }
    });
  }

  renderAlerts();

  // =========================================================================
  // LÓGICA ESPECÍFICA 1: SEGMENTO USUARIOS (index.html)
  // =========================================================================
  if (segment === "usuarios") {
    const MONTHS_DATA = [
      {
        year: 2026,
        monthIndex: 5,
        label: "Junio 2026",
        availableDays: [2, 4, 5, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 25, 26, 28, 30]
      },
      {
        year: 2026,
        monthIndex: 6,
        label: "Julio 2026",
        availableDays: [1, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 21, 22, 24, 26, 29, 31]
      }
    ];

    const WEEKDAYS_ES = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado"
    ];

    const ZONES_DATA = [
      {
        id: "parque-exposicion",
        name: "Parque de la Exposición",
        address: "Av. 28 de Julio s/n, Cercado de Lima — Paradero Paseo Colón",
        description: "Zona cultural y céntrica con conexión directa a corredores viales, ciclovías y paraderos troncales.",
        image: "assets/images/zona-parque-exposicion.svg"
      },
      {
        id: "ovalo-miraflores",
        name: "Óvalo Miraflores",
        address: "Av. José Larco cdra. 4, Miraflores — Frente al Parque Kennedy",
        description: "Nodo urbano de alta frecuencia con acceso rápido a buses expresos, taxis autorizados y micromovilidad.",
        image: "assets/images/zona-miraflores.svg"
      },
      {
        id: "plaza-san-martin",
        name: "Plaza San Martín",
        address: "Av. Nicolás de Piérola cdra. 9, Centro Histórico de Lima",
        description: "Punto estratégico peatonal y de transbordo hacia las principales avenidas del centro de la ciudad.",
        image: "assets/images/zona-centro-historico.svg"
      },
      {
        id: "centro-financiero",
        name: "Centro Financiero San Isidro",
        address: "Av. Javier Prado Este cdra. 24, San Isidro — Estación Canaval y Moreyra",
        description: "Corredor empresarial con paraderos integrados para transporte masivo y rutas alimentadoras.",
        image: "assets/images/zona-san-isidro.svg"
      }
    ];

    const TRANSPORTS_DATA = [
      {
        id: "mototaxi",
        name: "Mototaxi",
        fare: "S/ 3.50 (Demo)",
        eta: "Llegada en 3 min · Ideal tramos cortos",
        icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M5 16H19L17 9H9L5 16Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="18" r="2" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="18" r="2" stroke="currentColor" stroke-width="2"/><path d="M12 9V5H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
      },
      {
        id: "bus-metropolitano",
        name: "Bus Metropolitano",
        fare: "S/ 3.20 (Demo)",
        eta: "Frecuencia cada 5 min · Carril exclusivo",
        icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><rect x="4" y="4" width="16" height="14" rx="3" stroke="currentColor" stroke-width="2"/><path d="M4 11H20" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="15" r="1.2" fill="currentColor"/><circle cx="16" cy="15" r="1.2" fill="currentColor"/><path d="M7 18V20M17 18V20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
      },
      {
        id: "corredor-urbano",
        name: "Bus Corredor Azul",
        fare: "S/ 2.35 (Demo)",
        eta: "Frecuencia cada 7 min · Ruta troncal",
        icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><rect x="3" y="5" width="18" height="13" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M3 10H21M9 5V10M15 5V10" stroke="currentColor" stroke-width="2"/><circle cx="7.5" cy="18" r="2" fill="currentColor"/><circle cx="16.5" cy="18" r="2" fill="currentColor"/></svg>`
      },
      {
        id: "bus-alimentador",
        name: "Bus Alimentador",
        fare: "S/ 1.50 (Demo)",
        eta: "Frecuencia cada 8 min · Conexión zonal",
        icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><rect x="5" y="4" width="14" height="14" rx="2" stroke="currentColor" stroke-width="2"/><path d="M5 12H19" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="15" r="1" fill="currentColor"/><circle cx="15.5" cy="15" r="1" fill="currentColor"/></svg>`
      },
      {
        id: "colectivo-autorizado",
        name: "Van / Colectivo Urbano",
        fare: "S/ 4.00 (Demo)",
        eta: "Salida inmediata · 12 asientos",
        icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M3 15V9C3 7.9 3.9 7 5 7H15L20 11V15H3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="16" r="2" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="16" r="2" stroke="currentColor" stroke-width="2"/></svg>`
      },
      {
        id: "bici-electrica",
        name: "Bicicleta Eléctrica",
        fare: "S/ 2.00 (Demo)",
        eta: "Disponible en estación · Cero emisiones",
        icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><circle cx="6.5" cy="16.5" r="3.5" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="16.5" r="3.5" stroke="currentColor" stroke-width="2"/><path d="M6.5 16.5L10.5 9.5H14.5L17.5 16.5M10.5 9.5L13.5 16.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      }
    ];

    const userState = {
      currentMonthIdx: 0,
      activeStep: "horarios",
      unlocked: { horarios: true, mapas: false, transportes: false },
      selectedDate: null,
      selectedZone: null,
      selectedTransport: null
    };

    const tabs = {
      horarios: document.getElementById("tab-horarios"),
      mapas: document.getElementById("tab-mapas"),
      transportes: document.getElementById("tab-transportes")
    };

    const panels = {
      horarios: document.getElementById("panel-horarios"),
      mapas: document.getElementById("panel-mapas"),
      transportes: document.getElementById("panel-transportes")
    };

    const flowFeedbackText = document.getElementById("flow-feedback-text");
    const calendarMonthLabel = document.getElementById("calendar-month-label");
    const calendarGrid = document.getElementById("calendar-grid");
    const btnPrevMonth = document.getElementById("btn-prev-month");
    const btnNextMonth = document.getElementById("btn-next-month");
    const summarySelectedDate = document.getElementById("summary-selected-date");
    const summaryAvailableDays = document.getElementById("summary-available-days");
    const horariosNextWrap = document.getElementById("horarios-next-wrap");
    const btnGoMapas = document.getElementById("btn-go-mapas");

    const zonesGrid = document.getElementById("zones-grid");
    const summarySelectedMap = document.getElementById("summary-selected-map");
    const summarySelectedAddress = document.getElementById("summary-selected-address");
    const mapasNextWrap = document.getElementById("mapas-next-wrap");
    const btnGoTransportes = document.getElementById("btn-go-transportes");

    const transportsGrid = document.getElementById("transports-grid");
    const finalTransport = document.getElementById("final-transport");
    const finalDate = document.getElementById("final-date");
    const finalMap = document.getElementById("final-map");
    const reserveHelperText = document.getElementById("reserve-helper-text");
    const btnReservar = document.getElementById("btn-reservar");

    const reserveModal = document.getElementById("reserve-modal");
    const modalDetails = document.getElementById("modal-details");
    const btnCloseModal = document.getElementById("btn-close-modal");

    function pad2(n) {
      return String(n).padStart(2, "0");
    }

    function unlockStep(stepKey) {
      if (userState.unlocked[stepKey]) return;
      userState.unlocked[stepKey] = true;

      const tab = tabs[stepKey];
      tab.classList.remove("is-locked");
      tab.classList.add("is-unlocked", "just-unlocked");
      tab.setAttribute("aria-disabled", "false");

      const iconEl = document.getElementById(`icon-${stepKey}`);
      const tagEl = document.getElementById(`tag-${stepKey}`);
      if (iconEl) iconEl.textContent = stepKey === "mapas" ? "2" : "3";
      if (tagEl) tagEl.textContent = "Disponible";
    }

    function setActiveStep(stepKey) {
      if (!userState.unlocked[stepKey]) {
        const reqMsg =
          stepKey === "mapas"
            ? "Primero selecciona una fecha en el calendario de Horarios para desbloquear Mapas."
            : "Primero selecciona una zona en el apartado de Mapas para desbloquear Transportes.";
        flowFeedbackText.textContent = reqMsg;
        speakText(reqMsg);
        return;
      }

      userState.activeStep = stepKey;

      Object.keys(tabs).forEach((key) => {
        const isCurrent = key === stepKey;
        const tab = tabs[key];
        const panel = panels[key];
        const tagEl = document.getElementById(`tag-${key}`);

        tab.classList.toggle("is-active", isCurrent);
        tab.setAttribute("aria-selected", String(isCurrent));
        panel.hidden = !isCurrent;
        panel.classList.toggle("is-visible", isCurrent);

        if (userState.unlocked[key] && tagEl) {
          if (isCurrent) {
            tagEl.textContent = "Activo";
          } else if (
            (key === "horarios" && userState.selectedDate) ||
            (key === "mapas" && userState.selectedZone)
          ) {
            tagEl.textContent = "Listo";
          } else {
            tagEl.textContent = "Disponible";
          }
        }
      });

      if (stepKey === "horarios") {
        flowFeedbackText.textContent = userState.selectedDate
          ? `Fecha elegida: ${userState.selectedDate.formatted} (${userState.selectedDate.weekday}). Puedes continuar a Mapas.`
          : "Paso 1 de 3: Selecciona una fecha disponible en el calendario para desbloquear Mapas.";
      } else if (stepKey === "mapas") {
        flowFeedbackText.textContent = userState.selectedZone
          ? `Zona elegida: ${userState.selectedZone.name}. Puedes continuar a Transportes.`
          : "Paso 2 de 3: Elige una zona en el recuadro para desbloquear Transportes.";
      } else {
        flowFeedbackText.textContent = "Paso 3 de 3: Selecciona el tipo de transporte y confirma tu reserva en la esquina inferior.";
      }
    }

    Object.keys(tabs).forEach((key) => {
      tabs[key].addEventListener("click", () => setActiveStep(key));
    });

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => setActiveStep(btn.getAttribute("data-goto")));
    });

    btnGoMapas.addEventListener("click", () => setActiveStep("mapas"));
    btnGoTransportes.addEventListener("click", () => setActiveStep("transportes"));

    function renderCalendar() {
      const monthObj = MONTHS_DATA[userState.currentMonthIdx];
      calendarMonthLabel.textContent = monthObj.label;
      btnPrevMonth.disabled = userState.currentMonthIdx === 0;
      btnNextMonth.disabled = userState.currentMonthIdx === MONTHS_DATA.length - 1;

      const firstDayOfMonth = new Date(monthObj.year, monthObj.monthIndex, 1).getDay();
      const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
      const daysInMonth = new Date(monthObj.year, monthObj.monthIndex + 1, 0).getDate();

      calendarGrid.innerHTML = "";
      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement("div");
        empty.className = "cal-empty";
        empty.setAttribute("aria-hidden", "true");
        calendarGrid.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const isAvailable = monthObj.availableDays.includes(day);
        const isSelected =
          userState.selectedDate &&
          userState.selectedDate.day === day &&
          userState.selectedDate.monthIndex === monthObj.monthIndex &&
          userState.selectedDate.year === monthObj.year;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cal-day ${isSelected ? "is-selected" : ""}`;
        btn.textContent = String(day);
        btn.disabled = !isAvailable;

        const dateObj = new Date(monthObj.year, monthObj.monthIndex, day);
        const weekday = WEEKDAYS_ES[dateObj.getDay()];
        const formatted = `${pad2(day)}/${pad2(monthObj.monthIndex + 1)}/${monthObj.year}`;

        btn.setAttribute(
          "aria-label",
          `${day} de ${monthObj.label}, ${weekday}${isAvailable ? ", disponible" : ", no disponible"}`
        );
        btn.setAttribute("aria-pressed", String(Boolean(isSelected)));

        if (isAvailable) {
          btn.addEventListener("click", () => {
            userState.selectedDate = {
              day,
              monthIndex: monthObj.monthIndex,
              year: monthObj.year,
              formatted,
              weekday
            };
            tabs.horarios.classList.add("is-completed");
            unlockStep("mapas");
            renderCalendar();
            updateHorariosSummary();
            updateFinalSummary();
            flowFeedbackText.textContent = `Fecha ${formatted} (${weekday}) seleccionada. Apartado Mapas desbloqueado automáticamente.`;
            speakText(`Fecha seleccionada: ${formatted}, ${weekday}. Apartado Mapas desbloqueado.`);
          });
        }
        calendarGrid.appendChild(btn);
      }

      summaryAvailableDays.textContent = `${monthObj.availableDays.length} días disponibles en ${monthObj.label}: ${monthObj.availableDays.join(", ")}`;
    }

    function updateHorariosSummary() {
      if (userState.selectedDate) {
        summarySelectedDate.textContent = `${userState.selectedDate.formatted} (${userState.selectedDate.weekday})`;
        summarySelectedDate.classList.remove("is-pending");
        horariosNextWrap.hidden = false;
      } else {
        summarySelectedDate.textContent = "Ninguna fecha elegida aún";
        summarySelectedDate.classList.add("is-pending");
        horariosNextWrap.hidden = true;
      }
    }

    btnPrevMonth.addEventListener("click", () => {
      if (userState.currentMonthIdx > 0) {
        userState.currentMonthIdx--;
        renderCalendar();
      }
    });

    btnNextMonth.addEventListener("click", () => {
      if (userState.currentMonthIdx < MONTHS_DATA.length - 1) {
        userState.currentMonthIdx++;
        renderCalendar();
      }
    });

    function renderZones() {
      zonesGrid.innerHTML = "";
      ZONES_DATA.forEach((zone) => {
        const isSelected = userState.selectedZone && userState.selectedZone.id === zone.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `zone-card ${isSelected ? "is-selected" : ""}`;
        card.setAttribute("role", "radio");
        card.setAttribute("aria-checked", String(Boolean(isSelected)));

        card.innerHTML = `
          <div class="zone-img-wrap">
            <img src="${zone.image}" alt="Ilustración de ${zone.name}" loading="lazy">
          </div>
          <div class="zone-body">
            <div class="zone-title-row">
              <h3 class="zone-name">${zone.name}</h3>
              <span class="zone-badge">${isSelected ? "Seleccionado" : "Elegir zona"}</span>
            </div>
            <p class="zone-desc">${zone.description}</p>
          </div>
        `;

        card.addEventListener("click", () => {
          userState.selectedZone = zone;
          tabs.mapas.classList.add("is-completed");
          unlockStep("transportes");
          renderZones();
          updateMapasSummary();
          updateFinalSummary();
          flowFeedbackText.textContent = `Mapa seleccionado: ${zone.name}. Apartado Transportes desbloqueado automáticamente.`;
          speakText(`Mapa seleccionado: ${zone.name}. Dirección: ${zone.address}. Apartado Transportes desbloqueado.`);
        });

        zonesGrid.appendChild(card);
      });
    }

    function updateMapasSummary() {
      if (userState.selectedZone) {
        summarySelectedMap.textContent = userState.selectedZone.name;
        summarySelectedMap.classList.remove("is-pending");
        summarySelectedAddress.textContent = userState.selectedZone.address;
        mapasNextWrap.hidden = false;
      } else {
        summarySelectedMap.textContent = "Selecciona una zona arriba";
        summarySelectedMap.classList.add("is-pending");
        summarySelectedAddress.textContent = "—";
        mapasNextWrap.hidden = true;
      }
    }

    function renderTransports() {
      transportsGrid.innerHTML = "";
      TRANSPORTS_DATA.forEach((item) => {
        const isSelected = userState.selectedTransport && userState.selectedTransport.id === item.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `transport-card ${isSelected ? "is-selected" : ""}`;
        card.setAttribute("role", "radio");
        card.setAttribute("aria-checked", String(Boolean(isSelected)));

        card.innerHTML = `
          <div class="transport-top">
            <div class="transport-icon-box" aria-hidden="true">${item.icon}</div>
            <span class="transport-fare">${item.fare}</span>
          </div>
          <h3 class="transport-name">${item.name}</h3>
          <p class="transport-meta">${item.eta}</p>
        `;

        card.addEventListener("click", () => {
          userState.selectedTransport = item;
          tabs.transportes.classList.add("is-completed");
          renderTransports();
          updateFinalSummary();
          speakText(
            `Transporte: ${item.name}. Fecha: ${userState.selectedDate.formatted} ${userState.selectedDate.weekday}. Mapa: ${userState.selectedZone.name}. Presiona Reservar en la esquina inferior.`
          );
        });

        transportsGrid.appendChild(card);
      });
    }

    function updateFinalSummary() {
      if (userState.selectedDate) {
        finalDate.textContent = `${userState.selectedDate.formatted} ${userState.selectedDate.weekday}`;
        finalDate.classList.add("is-ready");
      } else {
        finalDate.textContent = "—";
        finalDate.classList.remove("is-ready");
      }

      if (userState.selectedZone) {
        finalMap.textContent = userState.selectedZone.name;
        finalMap.classList.add("is-ready");
      } else {
        finalMap.textContent = "—";
        finalMap.classList.remove("is-ready");
      }

      if (userState.selectedTransport) {
        finalTransport.textContent = userState.selectedTransport.name;
        finalTransport.classList.remove("is-pending");
        finalTransport.classList.add("is-ready");
      } else {
        finalTransport.textContent = "Selecciona un vehículo arriba";
        finalTransport.classList.add("is-pending");
        finalTransport.classList.remove("is-ready");
      }

      const readyToReserve = Boolean(
        userState.selectedDate && userState.selectedZone && userState.selectedTransport
      );
      btnReservar.disabled = !readyToReserve;
      reserveHelperText.textContent = readyToReserve
        ? "Todo listo. Presiona el botón Reservar en la esquina inferior para confirmar."
        : "Selecciona un tipo de transporte para habilitar la reserva.";
    }

    btnReservar.addEventListener("click", () => {
      if (!userState.selectedDate || !userState.selectedZone || !userState.selectedTransport) return;

      modalDetails.innerHTML = `
        <div><strong>Transporte:</strong> ${userState.selectedTransport.name}</div>
        <div><strong>Fecha:</strong> ${userState.selectedDate.formatted} ${userState.selectedDate.weekday}</div>
        <div><strong>Mapa:</strong> ${userState.selectedZone.name}</div>
        <div><strong>Dirección:</strong> ${userState.selectedZone.address}</div>
      `;
      reserveModal.hidden = false;
      btnCloseModal.focus();

      pushSystemAlert(
        "Reserva confirmada",
        `Transporte: ${userState.selectedTransport.name} · Fecha: ${userState.selectedDate.formatted} ${userState.selectedDate.weekday} · Mapa: ${userState.selectedZone.name}.`
      );
    });

    btnCloseModal.addEventListener("click", () => {
      reserveModal.hidden = true;
      btnReservar.focus();
    });

    reserveModal.addEventListener("click", (e) => {
      if (e.target === reserveModal) reserveModal.hidden = true;
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!reserveModal.hidden) reserveModal.hidden = true;
        if (alertsPanel && !alertsPanel.hidden) {
          alertsPanel.hidden = true;
          btnBell.setAttribute("aria-expanded", "false");
        }
      }
    });

    renderCalendar();
    updateHorariosSummary();
    renderZones();
    updateMapasSummary();
    renderTransports();
    updateFinalSummary();
  }

  // =========================================================================
  // LÓGICA ESPECÍFICA 2: SEGMENTO CONDUCTOR (pages/conductor.html)
  // =========================================================================
  if (segment === "conductor") {
    const INITIAL_DRIVER_ROUTES = [
      {
        id: "R-01",
        name: "Parque de la Exposición → Óvalo Miraflores",
        schedule: "07:30 – 09:15",
        frequency: "Salida puntual · Turno Mañana",
        vehicle: "Bus Corredor Azul (Unidad #104)",
        status: "En curso",
        stops: "Av. 28 de Julio → Av. Arequipa cdra. 18 → Parque Kennedy → Óvalo Miraflores",
        highlighted: false
      },
      {
        id: "R-02",
        name: "Plaza San Martín → Centro Financiero San Isidro",
        schedule: "10:00 – 11:45",
        frequency: "Ventana media · Alta demanda",
        vehicle: "Bus Metropolitano (Unidad #208)",
        status: "Programada",
        stops: "Plaza San Martín → Estación Central → Av. Javier Prado Este cdra. 24",
        highlighted: false
      },
      {
        id: "R-03",
        name: "Circuito Alimentador Cercado — Miraflores",
        schedule: "13:30 – 15:30",
        frequency: "Turno Tarde · Circuito continuo",
        vehicle: "Van / Colectivo Urbano (Unidad #312)",
        status: "Programada",
        stops: "Paradero Paseo Colón → Av. Petit Thouars → Óvalo Miraflores",
        highlighted: false
      }
    ];

    const driverState = {
      filter: "todas",
      routes: JSON.parse(JSON.stringify(INITIAL_DRIVER_ROUTES)),
      messages: [
        {
          sender: "bot",
          text: "Hola, soy tu asistente de Ciudad en movimiento. Puedo organizar tus horarios, priorizar rutas con menor congestión o agregar nuevos turnos en tu panel izquierdo.",
          time: "Ahora"
        }
      ]
    };

    const routesListEl = document.getElementById("driver-routes-list");
    const kpiTotalRoutes = document.getElementById("kpi-total-routes");
    const kpiScheduleWindow = document.getElementById("kpi-schedule-window");
    const kpiSyncStatus = document.getElementById("kpi-sync-status");
    const driverFeedbackText = document.getElementById("driver-feedback-text");

    const chatMessagesEl = document.getElementById("chatbot-messages");
    const chatForm = document.getElementById("chatbot-form");
    const chatInput = document.getElementById("chatbot-input");
    const btnResetChat = document.getElementById("btn-reset-chat");

    function renderDriverRoutes() {
      const visibleRoutes =
        driverState.filter === "todas"
          ? driverState.routes
          : driverState.routes.filter((r) => r.status === driverState.filter);

      kpiTotalRoutes.textContent = `${driverState.routes.length} rutas`;
      if (driverState.routes.length > 0) {
        const firstStart = driverState.routes[0].schedule.split("–")[0].trim();
        const lastEnd = driverState.routes[driverState.routes.length - 1].schedule.split("–")[1]?.trim() || "17:00";
        kpiScheduleWindow.textContent = `${firstStart} – ${lastEnd}`;
      }

      routesListEl.innerHTML = "";
      visibleRoutes.forEach((route) => {
        const card = document.createElement("article");
        card.className = `driver-route-card ${route.highlighted ? "is-highlighted" : ""}`;
        const isActive = route.status === "En curso";

        card.innerHTML = `
          <div class="route-card-top">
            <div class="route-code-title">
              <span class="route-code">${route.id}</span>
              <h3 class="route-name">${route.name}</h3>
            </div>
            <span class="route-status-pill ${isActive ? "is-active-route" : ""}">${route.status}</span>
          </div>
          <div class="route-meta-grid">
            <div class="route-meta-item"><strong>Horario:</strong> ${route.schedule}</div>
            <div class="route-meta-item"><strong>Unidad:</strong> ${route.vehicle}</div>
          </div>
          <div class="route-stops">
            <strong>Paraderos detallados:</strong> ${route.stops}
          </div>
          <div class="route-actions-row">
            <button type="button" class="btn-route-sm" data-action="toggle-status" data-id="${route.id}">
              ${isActive ? "Marcar como Programada" : "Iniciar ruta ahora"}
            </button>
            <button type="button" class="btn-route-sm" data-action="ask-bot" data-id="${route.id}">
              Ajustar con asistente
            </button>
          </div>
        `;

        routesListEl.appendChild(card);
      });

      routesListEl.querySelectorAll("[data-action='toggle-status']").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-id");
          driverState.routes.forEach((r) => {
            r.highlighted = r.id === id;
            if (r.id === id) {
              r.status = r.status === "En curso" ? "Programada" : "En curso";
            }
          });
          kpiSyncStatus.textContent = "Actualizado";
          renderDriverRoutes();
          driverFeedbackText.textContent = `Estado de ruta ${id} actualizado en tu panel de rutas detalladas.`;
        });
      });

      routesListEl.querySelectorAll("[data-action='ask-bot']").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-id");
          const target = driverState.routes.find((r) => r.id === id);
          if (target) {
            processDriverChatCommand(`Optimizar horario de ${target.id} (${target.name})`);
          }
        });
      });
    }

    function renderChatMessages() {
      chatMessagesEl.innerHTML = "";
      driverState.messages.forEach((m) => {
        const div = document.createElement("div");
        div.className = `chat-msg ${m.sender === "user" ? "is-user" : "is-bot"}`;
        div.innerHTML = `
          <span>${m.text}</span>
          <span class="chat-msg-time">${m.time}</span>
        `;
        chatMessagesEl.appendChild(div);
      });
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }

    function getCurrentTimeStr() {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    }

    function processDriverChatCommand(rawText) {
      const cleanText = rawText.trim();
      if (!cleanText) return;

      const timeStr = getCurrentTimeStr();
      driverState.messages.push({ sender: "user", text: cleanText, time: timeStr });

      const lower = cleanText.toLowerCase();
      let botReply = "";

      if (lower.includes("agregar") || lower.includes("nueva ruta") || lower.includes("+ ruta")) {
        const timeMatch = cleanText.match(/(\d{1,2}:\d{2})/);
        const startHour = timeMatch ? timeMatch[1] : "15:45";
        const newNum = driverState.routes.length + 1;
        const newCode = `R-0${newNum}`;
        const zoneLabel = lower.includes("miraflores")
          ? "Óvalo Miraflores → Centro San Isidro"
          : lower.includes("san martín") || lower.includes("san martin")
            ? "Plaza San Martín → Parque de la Exposición"
            : "Parque de la Exposición → Corredor Central";

        driverState.routes.forEach((r) => (r.highlighted = false));
        driverState.routes.push({
          id: newCode,
          name: zoneLabel,
          schedule: `${startHour} – 17:15`,
          frequency: "Agregada por Asistente",
          vehicle: "Bus Corredor Azul (Unidad #104)",
          status: "Programada",
          stops: "Paradero Inicial → Av. 28 de Julio → Estación Intermedia → Destino Final",
          highlighted: true
        });
        kpiSyncStatus.textContent = "Nueva ruta añadida";
        botReply = `Listo. Agregué la ruta ${newCode} (${zoneLabel}) en el horario ${startHour} – 17:15 dentro de tu cuadrado de rutas detalladas a la izquierda.`;
      } else if (lower.includes("tráfico") || lower.includes("trafico") || lower.includes("priorizar")) {
        driverState.routes.sort((a, b) => a.schedule.localeCompare(b.schedule));
        driverState.routes.forEach((r, idx) => {
          r.highlighted = idx === 0;
          if (idx === 0) {
            r.status = "En curso";
            r.frequency = "Priorizada · Vía fluida";
          }
        });
        kpiSyncStatus.textContent = "Optimizado por tráfico";
        botReply = `He priorizado tus rutas según fluidez vial: ${driverState.routes[0].id} (${driverState.routes[0].name}) quedó marcada como ruta principal activa con 10 min de holgura.`;
      } else if (lower.includes("resumen") || lower.includes("jornada")) {
        const activeCount = driverState.routes.filter((r) => r.status === "En curso").length;
        botReply = `Tienes ${driverState.routes.length} rutas detalladas en tu panel izquierdo (${activeCount} en curso). Tu ventana operativa va de ${kpiScheduleWindow.textContent} con descansos sincronizados de 15 min entre tramos.`;
      } else if (lower.includes("organizar") || lower.includes("horario") || lower.includes("optimizar")) {
        const slots = ["07:30 – 09:15", "09:45 – 11:30", "12:15 – 14:00", "14:30 – 16:15"];
        driverState.routes.forEach((r, i) => {
          r.schedule = slots[i] || `16:${15 + i * 10} – 18:00`;
          r.highlighted = true;
        });
        kpiSyncStatus.textContent = "Horarios organizados";
        botReply = `He reorganizado secuencialmente los horarios de tus ${driverState.routes.length} rutas dejando 30 minutos de margen operativo entre cada recorrido. Revisa los bloques resaltados a la izquierda.`;
      } else {
        driverState.routes.forEach((r, i) => (r.highlighted = i === 0));
        botReply = `Entendido: "${cleanText}". He sincronizado tus ${driverState.routes.length} rutas detalladas a la izquierda. Puedes pedirme "Organizar horarios", "Optimizar por tráfico" o "Agregar ruta 15:00".`;
      }

      driverState.messages.push({ sender: "bot", text: botReply, time: getCurrentTimeStr() });
      renderDriverRoutes();
      renderChatMessages();
      driverFeedbackText.textContent = "Asistente actualizó la organización de tus rutas detalladas.";
      speakText(botReply);
    }

    document.querySelectorAll(".btn-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".btn-filter").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        driverState.filter = btn.getAttribute("data-filter");
        renderDriverRoutes();
      });
    });

    document.querySelectorAll(".chat-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const prompt = chip.getAttribute("data-prompt");
        processDriverChatCommand(prompt);
      });
    });

    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = chatInput.value;
      chatInput.value = "";
      processDriverChatCommand(val);
    });

    btnResetChat.addEventListener("click", () => {
      driverState.routes = JSON.parse(JSON.stringify(INITIAL_DRIVER_ROUTES));
      driverState.filter = "todas";
      document.querySelectorAll(".btn-filter").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "todas");
      });
      driverState.messages = [
        {
          sender: "bot",
          text: "Panel y conversación reiniciados. ¿Cómo deseas organizar tus rutas y horarios hoy?",
          time: getCurrentTimeStr()
        }
      ];
      kpiSyncStatus.textContent = "Sincronizado";
      renderDriverRoutes();
      renderChatMessages();
    });

    renderDriverRoutes();
    renderChatMessages();
  }
});
