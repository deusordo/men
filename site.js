"use strict";

(() => {
  const openers = [...document.querySelectorAll("[data-join]")];
  const closeJoin = document.querySelector("#close-join");
  const panel = document.querySelector("#join-panel");
  const panelTitle = document.querySelector("#join-title");
  const panelCaption = panel.querySelector(".join-caption");
  const form = document.querySelector("#interest-form");
  const submit = form.querySelector('button[type="submit"]');
  const status = document.querySelector("#form-status");
  const confirmation = document.querySelector("#join-confirmation");
  const confirmationLead = document.querySelector("#confirmation-lead");
  const confirmationMessage = document.querySelector("#confirmation-message");
  const confirmationNext = document.querySelector("#confirmation-next");
  const confirmationMotto = confirmation.querySelector(".confirmation-motto");
  const stateInput = form.elements.state;
  const cityInput = form.elements.city;
  const firstName = form.elements.first_name;
  const lastName = form.elements.last_name;
  const phone = form.elements.phone;
  const participation = form.elements.membership_interest;
  const messageInput = form.elements.message;
  const messageLabel = form.querySelector('label[for="message"]');
  const participationReview = document.querySelector("#membership-review");
  const membershipCopy = {
    title: panelTitle.textContent,
    question: messageLabel.textContent,
    placeholder: messageInput.placeholder,
    review: participationReview.textContent
  };
  const cityField = document.querySelector("#city-field");
  const cityOptions = document.querySelector("#city-options");
  const cityStatus = document.querySelector("#city-status");

  let cityDirectory;
  let cityRevision = 0;
  let activeCity = -1;

  function closeCityOptions() {
    cityRevision++;
    activeCity = -1;
    cityOptions.hidden = true;
    cityOptions.replaceChildren();
    cityInput.setAttribute("aria-expanded", "false");
    cityInput.removeAttribute("aria-activedescendant");
    cityStatus.textContent = "";
  }

  function syncCityField() {
    const hasState = Boolean(stateInput.value);
    cityField.hidden = !hasState;
    cityInput.disabled = !hasState;
    closeCityOptions();
  }

  stateInput.addEventListener("change", () => {
    cityInput.value = "";
    cityInput.setCustomValidity("");
    syncCityField();
  });
  syncCityField();

  function citySearchKey(value) {
    return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  }

  cityInput.addEventListener("input", async () => {
    closeCityOptions();
    const term = citySearchKey(cityInput.value.trim());
    if (!term || cityInput.disabled) return;
    if (typeof window.fetch !== "function") {
      cityStatus.textContent = "City suggestions are unavailable. You can enter your city manually.";
      return;
    }

    const revision = cityRevision;
    cityDirectory ??= fetch(new URL("us-places-2025.json", document.baseURI))
      .then((response) => response.ok ? response.json() : null)
      .catch(() => null);
    const directory = await cityDirectory;
    if (revision !== cityRevision || document.activeElement !== cityInput) return;
    if (!directory) {
      cityStatus.textContent = "City suggestions are unavailable. You can enter your city manually.";
      return;
    }

    const prefixes = [];
    const otherMatches = [];
    for (const city of directory[stateInput.value] ?? []) {
      const key = citySearchKey(city);
      if (key.startsWith(term)) prefixes.push(city);
      else if (key.includes(term)) otherMatches.push(city);
    }
    const suggestions = [...prefixes, ...otherMatches].slice(0, 8);
    if (!suggestions.length) {
      cityStatus.textContent = "No matching cities. You can enter your city manually.";
      return;
    }
    cityOptions.append(...suggestions.map((city, index) => {
      const option = document.createElement("li");
      option.id = `city-option-${index}`;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.textContent = city;
      return option;
    }));
    cityOptions.hidden = false;
    cityInput.setAttribute("aria-expanded", "true");
    cityStatus.textContent = `${suggestions.length} city suggestions. Use the arrow keys to choose.`;
  });

  function selectCity(option) {
    cityInput.value = option.textContent;
    cityInput.setCustomValidity("");
    closeCityOptions();
  }

  cityOptions.addEventListener("mousedown", (event) => {
    if (event.target.closest('[role="option"]')) event.preventDefault();
  });
  cityOptions.addEventListener("click", (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) selectCity(option);
  });
  cityInput.addEventListener("blur", closeCityOptions);

  cityInput.addEventListener("keydown", (event) => {
    if (cityOptions.hidden || event.isComposing) return;
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Enter" && activeCity >= 0) {
        selectCity(cityOptions.children[activeCity]);
      } else {
        closeCityOptions();
      }
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const options = cityOptions.children;
    if (activeCity >= 0) options[activeCity].setAttribute("aria-selected", "false");
    if (event.key === "ArrowDown") {
      activeCity = (activeCity + 1) % options.length;
    } else {
      activeCity = activeCity <= 0 ? options.length - 1 : activeCity - 1;
    }
    const option = options[activeCity];
    option.setAttribute("aria-selected", "true");
    cityInput.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  });

  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let activeOpener = null;

  // The visible HTML form remains usable without JavaScript or native dialog support.
  const candidateDialog = document.createElement("dialog");
  const dialog = typeof candidateDialog.showModal === "function" ? candidateDialog : null;
  if (dialog) {
    dialog.id = "join-dialog";
    dialog.className = "join-modal";
    dialog.setAttribute("aria-labelledby", "join-title");
    document.body.append(dialog);
    dialog.append(panel);
    panel.hidden = false;
    closeJoin.hidden = false;
    for (const opener of openers) {
      opener.setAttribute("aria-haspopup", "dialog");
      opener.setAttribute("aria-expanded", "false");
    }
  }

  function syncParticipationFields() {
    const guest = participation.value === "Guest";
    panelTitle.textContent = guest ? "Attend as a Guest" : membershipCopy.title;
    messageInput.required = !guest;
    messageLabel.textContent = guest ? "Tell us about yourself (optional)" : membershipCopy.question;
    messageInput.placeholder = guest
      ? "Share a little about yourself or ask a question about attending."
      : membershipCopy.placeholder;
    messageInput.setCustomValidity("");
    participationReview.textContent = guest
      ? "Guest requests are reviewed before invitations are sent."
      : membershipCopy.review;
  }

  function focusConfirmation() {
    panelTitle.focus({ preventScroll: true });
    if (dialog) dialog.scrollTop = 0;
    else panel.scrollIntoView({ behavior: "auto", block: "start" });
  }

  function showConfirmation(guestRequest) {
    form.reset();
    syncCityField();
    status.replaceChildren();
    delete status.dataset.state;

    panelTitle.textContent = "First step taken.";
    panelTitle.setAttribute("aria-describedby", guestRequest
      ? "confirmation-message"
      : "confirmation-lead confirmation-message confirmation-next");
    confirmationLead.hidden = guestRequest;
    confirmationNext.hidden = guestRequest;
    confirmationMessage.textContent = guestRequest
      ? "We’ve received your guest request. We’ll follow up by email with information about an upcoming gathering."
      : "We’ve received your request. We’ll review it and follow up by email about the next steps.";
    confirmationMotto.hidden = guestRequest;
    panelCaption.hidden = true;
    form.hidden = true;
    confirmation.hidden = false;
    closeJoin.setAttribute("aria-label", "Close request confirmation");
    // A request can finish after dismissal; do not reopen the dialog or steal focus.
    if (!dialog || dialog.open) focusConfirmation();
  }

  function closeDialog() {
    if (dialog?.open) dialog.close();
  }

  if (dialog) {
    dialog.addEventListener("close", () => {
      document.body.classList.remove("join-is-open");
      for (const opener of openers) opener.setAttribute("aria-expanded", "false");
      closeCityOptions();
      if (!confirmation.hidden) {
        confirmation.hidden = true;
        form.hidden = false;
        panelCaption.hidden = false;
        panelTitle.removeAttribute("aria-describedby");
        closeJoin.setAttribute("aria-label", "Close DEUS ORDO request form");
        syncParticipationFields();
      }
      if (activeOpener?.isConnected) activeOpener.focus({ preventScroll: true });
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      if (!cityOptions.hidden) closeCityOptions();
      else closeDialog();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      event.preventDefault();
      closeDialog();
    });
    let startedOnBackdrop = false;
    const outsideDialog = (event) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
    };
    dialog.addEventListener("pointerdown", (event) => {
      startedOnBackdrop = event.target === dialog && outsideDialog(event);
    });
    dialog.addEventListener("click", (event) => {
      if (startedOnBackdrop && event.target === dialog && outsideDialog(event)) closeDialog();
      startedOnBackdrop = false;
    });
    closeJoin.addEventListener("click", closeDialog);
  }

  function openFrom(opener) {
    activeOpener = opener;
    if (confirmation.hidden && !sending) {
      participation.value = opener.dataset.join === "Guest" ? "Guest" : "Member";
      syncParticipationFields();
    }
    if (dialog) {
      if (!dialog.open) dialog.showModal();
      document.body.classList.add("join-is-open");
      for (const trigger of openers) trigger.setAttribute("aria-expanded", "true");
      dialog.scrollTop = 0;
    } else {
      panel.scrollIntoView({ behavior: motion.matches ? "smooth" : "auto", block: "start" });
    }
    if (confirmation.hidden) firstName.focus({ preventScroll: true });
    else focusConfirmation();
  }

  for (const opener of openers) {
    opener.addEventListener("click", (event) => {
      event.preventDefault();
      openFrom(opener);
    });
  }
  syncParticipationFields();
  participation.addEventListener("change", syncParticipationFields);

  function showStatus(state, message) {
    status.dataset.state = state;
    status.textContent = message;
  }

  const formId = (form.dataset.formspreeFormId || "").trim().toLowerCase();
  const isConfigured = /^[a-z0-9]+$/.test(formId) && typeof window.fetch === "function";
  const endpoint = isConfigured ? `https://formspree.io/f/${formId}` : null;
  let sending = false;

  submit.disabled = !isConfigured;
  if (endpoint) {
    form.action = endpoint;
    status.replaceChildren();
  } else {
    showStatus("error", "Online requests are unavailable right now. Please check back soon.");
  }

  const requiredText = [
    [firstName, "Enter your first name."],
    [lastName, "Enter your last name."],
    [cityInput, "Enter your city."],
    [messageInput, "Tell us a little about your interest in DEUS ORDO."]
  ];

  for (const [field] of requiredText) {
    field.addEventListener("input", () => field.setCustomValidity(""));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!endpoint || sending) return;

    for (const [field, message] of requiredText) {
      field.setCustomValidity(field.required && !field.value.trim() ? message : "");
    }
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const guestRequest = data.get("membership_interest") === "Guest";
    if (!phone.value.trim()) data.delete("phone");
    const given = firstName.value.trim();
    const family = lastName.value.trim();
    data.set("first_name", given);
    data.set("last_name", family);
    data.set("name", `${given} ${family}`);
    const city = cityInput.value.trim();
    data.set("city", city);
    data.set("location", `${city}, ${stateInput.selectedOptions[0].textContent}`);
    data.set("updates_consent", form.elements.updates_consent.checked ? "yes" : "no");
    sending = true;
    submit.disabled = true;
    form.setAttribute("aria-busy", "true");
    showStatus("pending", "Sending your request…");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      if (!response.ok) {
        showStatus("error", response.status === 429
          ? "Too many requests were sent. Please wait a few minutes before trying again. Your entries are still here."
          : "Your request could not be accepted. Please check your entries and try again. Your entries are still here.");
        return;
      }

      showConfirmation(guestRequest);
    } catch (error) {
      showStatus("error", error.name === "AbortError"
        ? "We couldn’t confirm your request before the connection timed out. Your entries are still here. Please check your inbox before trying again."
        : "We couldn’t confirm that your request was sent. Your entries are still here. Please check your connection before trying again.");
    } finally {
      window.clearTimeout(timeout);
      sending = false;
      submit.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
})();
