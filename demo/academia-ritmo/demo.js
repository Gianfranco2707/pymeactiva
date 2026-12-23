/* Academia Ritmo — flujo de reserva y vista previa de WhatsApp.
   Demo de PymeActiva. No envía datos ni mensajes mientras data-demo="true". */
(function () {
  "use strict";

  var body = document.body;
  var form = document.getElementById("wizard-form");
  var wizardCard = document.querySelector(".wizard-card");
  var steps = Array.prototype.slice.call(document.querySelectorAll(".wizard-step"));
  var progressDots = Array.prototype.slice.call(document.querySelectorAll(".progress-dot"));
  var modal = document.getElementById("demo-modal");
  var waBubble = document.getElementById("wa-bubble");
  var waPreview = document.getElementById("wa-message-preview");
  var sendButton = document.getElementById("send-whatsapp");
  var nameInput = document.getElementById("student-name");
  var noteInput = document.getElementById("student-note");
  var currentStep = 1;
  var lastFocused = null;

  var state = {
    discipline: "",
    age: "",
    schedule: "",
    name: "",
    note: ""
  };

  var messages = {
    discipline: "Elige una disciplina para continuar.",
    age: "Elige el rango de edad para continuar.",
    schedule: "Elige un horario para continuar.",
    name: "Escribe el nombre del alumno o apoderado (mínimo 2 letras)."
  };

  function setError(field, message) {
    var el = document.querySelector('[data-error="' + field + '"]');
    if (el) el.textContent = message || "";
  }

  function clearErrors() {
    Array.prototype.forEach.call(document.querySelectorAll(".wizard-error"), function (el) {
      el.textContent = "";
    });
  }

  function syncChoices(field) {
    Array.prototype.forEach.call(document.querySelectorAll('.choice[data-field="' + field + '"]'), function (button) {
      var selected = button.getAttribute("data-value") === state[field];
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  }

  function updateProgress(nextStep) {
    progressDots.forEach(function (dot) {
      var index = Number(dot.getAttribute("data-progress"));
      dot.classList.toggle("is-active", nextStep <= 4 && index === nextStep);
      dot.classList.toggle("is-done", nextStep === 5 || index < nextStep);
    });
  }

  function focusStepHeading(step) {
    var active = document.querySelector('.wizard-step[data-step="' + step + '"]');
    if (!active) return;
    var heading = active.querySelector("h4");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  function scrollToWizard() {
    if (!wizardCard) return;
    var rect = wizardCard.getBoundingClientRect();
    if (rect.top < 78 || rect.top > window.innerHeight * 0.45) {
      var y = window.pageYOffset + rect.top - 82;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  function showStep(nextStep, options) {
    options = options || {};
    currentStep = nextStep;
    steps.forEach(function (step) {
      step.classList.toggle("is-active", Number(step.getAttribute("data-step")) === nextStep);
    });
    updateProgress(nextStep);
    if (options.scroll !== false) scrollToWizard();
    if (options.focus !== false) {
      window.setTimeout(function () {
        focusStepHeading(nextStep);
      }, options.scroll === false ? 10 : 220);
    }
  }

  function validateStep(step) {
    clearErrors();
    if (step === 1 && !state.discipline) {
      setError("discipline", messages.discipline);
      return false;
    }
    if (step === 2 && !state.age) {
      setError("age", messages.age);
      return false;
    }
    if (step === 3 && !state.schedule) {
      setError("schedule", messages.schedule);
      return false;
    }
    if (step === 4) {
      state.name = (nameInput.value || "").trim();
      if (state.name.length < 2) {
        setError("name", messages.name);
        nameInput.focus();
        return false;
      }
    }
    return true;
  }

  function buildMessage() {
    var lines = [
      "Hola, Academia Ritmo. Quiero reservar una clase de prueba.",
      "",
      "• Disciplina: " + state.discipline,
      "• Edad: " + state.age,
      "• Horario: " + state.schedule,
      "• Nombre: " + state.name
    ];
    if (state.note) lines.push("• Nota: " + state.note);
    lines.push("", "¿Me confirman si hay vacante?");
    return lines.join("\n");
  }

  function renderSummary() {
    var map = {
      discipline: state.discipline,
      age: state.age,
      schedule: state.schedule,
      name: state.name
    };
    Object.keys(map).forEach(function (key) {
      var el = document.querySelector('[data-summary="' + key + '"]');
      if (el) el.textContent = map[key] || "—";
    });
    var message = buildMessage();
    if (waPreview) waPreview.textContent = message;
    return message;
  }

  function getWhatsAppNumber() {
    var number = (body.getAttribute("data-whatsapp") || "").replace(/\D/g, "");
    return number.length >= 8 ? number : "";
  }

  function openModal(message) {
    if (!modal) return;
    lastFocused = document.activeElement;
    if (waBubble) waBubble.textContent = message;
    modal.hidden = false;
    body.classList.add("modal-open");
    var close = modal.querySelector(".modal-close");
    if (close) close.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function submitToWhatsApp() {
    if (!validateStep(4)) return;
    var message = renderSummary();
    var number = getWhatsAppNumber();
    if (number) {
      var url = "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    openModal(message);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (currentStep !== 4) return;
    if (!validateStep(4)) return;
    renderSummary();
    showStep(5);
  });

  Array.prototype.forEach.call(document.querySelectorAll(".choice"), function (button) {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", function () {
      var field = button.getAttribute("data-field");
      state[field] = button.getAttribute("data-value") || "";
      syncChoices(field);
      setError(field, "");
      if (field === "discipline") {
        // Si estaba en el paso 2, mantener el avance; si está en el 1, solo seleccionar.
        if (currentStep > 2) showStep(2);
      }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-next]"), function (button) {
    button.addEventListener("click", function () {
      if (!validateStep(currentStep)) return;
      if (currentStep < 4) showStep(currentStep + 1);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-back]"), function (button) {
    button.addEventListener("click", function () {
      clearErrors();
      if (currentStep > 1) showStep(currentStep - 1, { focus: true });
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-choose-discipline]"), function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-choose-discipline");
      if (!value) return;
      state.discipline = value;
      syncChoices("discipline");
      clearErrors();
      showStep(2);
    });
  });

  if (sendButton) {
    sendButton.addEventListener("click", function () {
      if (currentStep !== 5) return;
      var message = renderSummary();
      var number = getWhatsAppNumber();
      if (number) {
        window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      } else {
        openModal(message);
      }
    });
  }

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      if (nameInput.value.trim().length >= 2) setError("name", "");
    });
  }

  if (noteInput) {
    noteInput.addEventListener("input", function () {
      state.note = noteInput.value.trim();
    });
  }

  if (modal) {
    Array.prototype.forEach.call(modal.querySelectorAll("[data-close-modal]"), function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
      if (event.key !== "Tab" || modal.hidden) return;
      var focusable = modal.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  // Enlaces de disciplina desde las tarjetas y horarios: abrir el paso correcto.
  // (Los botones usan data-choose-discipline; aquí solo aseguramos estado inicial limpio.)
  syncChoices("discipline");
  syncChoices("age");
  syncChoices("schedule");

  // La página no oculta contenido con animaciones de entrada: así el mensaje
  // comercial es visible desde el primer render, en capturas y para buscadores.
})();
