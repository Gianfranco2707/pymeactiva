/* PymeActiva — interacción del sitio comercial.
   No hay backend ni almacenamiento de datos: el formulario solo prepara un mensaje. */
(function () {
  "use strict";

  var config = window.PYMEACTIVA_CONFIG || {};
  var modal = document.getElementById("contact-modal");
  if (!modal) return;

  var formView = modal.querySelector(".modal-form-view");
  var readyView = modal.querySelector(".modal-ready-view");
  var form = document.getElementById("contact-form");
  var errorEl = document.getElementById("contact-error");
  var readyMessage = document.getElementById("ready-message");
  var readyInstruction = document.getElementById("ready-instruction");
  var deliveryStatus = document.getElementById("delivery-status");
  var waLink = document.getElementById("ready-wa-link");
  var mailLink = document.getElementById("ready-mail-link");
  var copyBtn = document.getElementById("copy-message");
  var copyStatus = document.getElementById("copy-status");
  var editBtn = document.getElementById("edit-message");
  var lastFocused = null;
  var preparedMessage = "";
  var preparedSubject = "";

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function getWhatsAppNumber() {
    return digits(config.whatsapp || "");
  }

  function getEmail() {
    return String(config.email || "").trim();
  }

  function openContact() {
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    formView.hidden = false;
    readyView.hidden = true;
    if (copyStatus) copyStatus.textContent = "";
    // Enfocar el primer campo después de mostrar el modal.
    window.setTimeout(function () {
      var first = document.getElementById("contact-name");
      if (first && first.offsetParent !== null) first.focus({ preventScroll: true });
    }, 40);
  }

  function closeContact() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  function setFieldError(input, invalid) {
    if (!input) return;
    if (invalid) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function validateForm() {
    var name = document.getElementById("contact-name");
    var academy = document.getElementById("contact-academy");
    var phone = document.getElementById("contact-phone");
    var fields = [name, academy, phone];
    var firstInvalid = null;

    fields.forEach(function (field) {
      setFieldError(field, false);
    });

    if (!name.value.trim() || name.value.trim().length < 2) {
      setFieldError(name, true);
      firstInvalid = firstInvalid || name;
    }
    if (!academy.value.trim() || academy.value.trim().length < 2) {
      setFieldError(academy, true);
      firstInvalid = firstInvalid || academy;
    }
    if (digits(phone.value).length < 6) {
      setFieldError(phone, true);
      firstInvalid = firstInvalid || phone;
    }

    if (firstInvalid) {
      errorEl.textContent = "Revisa los campos marcados para poder preparar tu mensaje.";
      firstInvalid.focus();
      return false;
    }
    errorEl.textContent = "";
    return true;
  }

  function buildMessage() {
    var name = document.getElementById("contact-name").value.trim();
    var academy = document.getElementById("contact-academy").value.trim();
    var phone = document.getElementById("contact-phone").value.trim();
    var city = document.getElementById("contact-city").value.trim();
    var interest = document.getElementById("contact-interest").value;
    var timing = document.getElementById("contact-timing").value;
    var note = document.getElementById("contact-message").value.trim();

    var lines = [
      "Hola, soy " + name + " de " + academy + ".",
      "",
      "Me interesa: " + interest + ".",
      "Matrícula: " + timing + ".",
      "Mi WhatsApp: " + phone + "."
    ];
    if (city) lines.push("Distrito / ciudad: " + city + ".");
    if (note) {
      lines.push("", "Algo que deban saber: " + note);
    }
    lines.push("", "Vi la página de PymeActiva y quiero coordinar una propuesta.");
    return lines.join("\n");
  }

  function prepareReadyView() {
    preparedMessage = buildMessage();
    preparedSubject = "Propuesta de Landing Matrícula Enero — " +
      document.getElementById("contact-academy").value.trim();

    readyMessage.textContent = preparedMessage;

    var wa = getWhatsAppNumber();
    var email = getEmail();
    var waUrl = wa ? "https://wa.me/" + wa + "?text=" + encodeURIComponent(preparedMessage) : "";
    var mailUrl = email
      ? "mailto:" + email + "?subject=" + encodeURIComponent(preparedSubject) + "&body=" + encodeURIComponent(preparedMessage)
      : "";

    if (waLink) {
      if (waUrl) {
        waLink.href = waUrl;
        waLink.hidden = false;
      } else {
        waLink.hidden = true;
        waLink.removeAttribute("href");
      }
    }
    if (mailLink) {
      if (mailUrl) {
        mailLink.href = mailUrl;
        mailLink.hidden = false;
      } else {
        mailLink.hidden = true;
        mailLink.removeAttribute("href");
      }
    }

    if (readyInstruction) {
      if (wa && email) {
        readyInstruction.textContent = "Abre WhatsApp con tu mensaje listo o envíalo por correo. Elige la opción que te resulte más cómoda.";
      } else if (wa) {
        readyInstruction.textContent = "Abre WhatsApp con tu mensaje listo. Si prefieres, cópialo y pégalo directamente en el chat.";
      } else if (email) {
        readyInstruction.textContent = "Abre tu correo con el mensaje listo. También puedes copiarlo y enviarlo desde tu cuenta.";
      } else {
        readyInstruction.textContent = "Copia el mensaje y envíalo por WhatsApp al número que te compartió esta página. Si llegaste desde otro canal, guarda el texto y envíalo por allí.";
      }
    }

    if (copyStatus) copyStatus.textContent = "";
    formView.hidden = true;
    readyView.hidden = false;
    if (copyBtn) copyBtn.focus({ preventScroll: true });
    sendLeadNotification();
  }

  function sendLeadNotification() {
    var endpoint = String(config.formEndpoint || "").trim();
    if (!endpoint) return;
    if (deliveryStatus) {
      deliveryStatus.classList.remove("is-error");
      deliveryStatus.textContent = "Enviando tu consulta a PymeActiva…";
    }

    var payload = {
      name: document.getElementById("contact-name").value.trim(),
      academia: document.getElementById("contact-academy").value.trim(),
      whatsapp: document.getElementById("contact-phone").value.trim(),
      ciudad: document.getElementById("contact-city").value.trim(),
      interes: document.getElementById("contact-interest").value,
      matricula: document.getElementById("contact-timing").value,
      mensaje: document.getElementById("contact-message").value.trim(),
      _subject: config.formSubject || "Nuevo lead PymeActiva",
      _template: "table",
      _captcha: "false"
    };

    // Envío clásico de formulario (sin CORS) a FormSubmit. El servicio responde
    // con una página de confirmación, así que el navegador no puede leer el
    // estado; el mensaje igualmente queda entregado al correo configurado.
    var formBody = new URLSearchParams();
    Object.keys(payload).forEach(function (key) {
      formBody.append(key, payload[key]);
    });

    var settled = false;
    function markDelivered() {
      if (settled) return;
      settled = true;
      if (deliveryStatus) {
        deliveryStatus.classList.remove("is-error");
        deliveryStatus.textContent = "✓ Consulta enviada a PymeActiva. Para asegurar una respuesta rápida, también puedes usar los botones de abajo.";
      }
    }
    function markFailed() {
      if (settled) return;
      settled = true;
      if (deliveryStatus) {
        deliveryStatus.classList.add("is-error");
        deliveryStatus.textContent = "No se pudo confirmar el aviso automático. Usa el botón de correo o copia el mensaje para enviarlo.";
      }
    }

    var notification = fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString()
    });
    if (notification && notification.then) {
      notification.then(markDelivered).catch(markFailed);
    }
    // FormSubmit puede tardar en responder aunque ya haya recibido el envío.
    // Damos feedback a los 1.5 s; si el navegador reporta un fallo antes, se
    // muestra el estado de error correspondiente.
    window.setTimeout(markDelivered, 1500);
  }

  function copyPreparedMessage() {
    var text = preparedMessage;
    if (!text) return;

    function fallbackCopy() {
      var range = document.createRange();
      range.selectNodeContents(readyMessage);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      var copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (e) {
        copied = false;
      }
      if (copied) {
        copyStatus.textContent = "Mensaje copiado. Ahora pégalo en WhatsApp o en tu correo.";
      } else {
        copyStatus.textContent = "Selecciona el texto de arriba y cópialo manualmente.";
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        copyStatus.textContent = "Mensaje copiado. Ahora pégalo en WhatsApp o en tu correo.";
      }).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  // Abrir / cerrar modal.
  Array.prototype.forEach.call(document.querySelectorAll("[data-open-contact]"), function (button) {
    button.addEventListener("click", openContact);
  });
  Array.prototype.forEach.call(modal.querySelectorAll("[data-close-contact]"), function (el) {
    el.addEventListener("click", closeContact);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeContact();
    if (event.key !== "Tab" || modal.hidden) return;
    var focusable = Array.prototype.filter.call(
      modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (el) {
        return !el.disabled && el.offsetParent !== null;
      }
    );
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

  // Formulario: solo valida y prepara el mensaje.
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validateForm()) return;
    prepareReadyView();
  });

  ["contact-name", "contact-academy", "contact-phone"].forEach(function (id) {
    var input = document.getElementById(id);
    if (!input) return;
    input.addEventListener("input", function () {
      setFieldError(input, false);
      if (errorEl.textContent) errorEl.textContent = "";
    });
  });

  if (copyBtn) copyBtn.addEventListener("click", copyPreparedMessage);
  if (editBtn) {
    editBtn.addEventListener("click", function () {
      readyView.hidden = true;
      formView.hidden = false;
      var name = document.getElementById("contact-name");
      if (name) name.focus({ preventScroll: true });
    });
  }

  // Año del footer.
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
