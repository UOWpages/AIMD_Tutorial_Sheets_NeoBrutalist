(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  if (!slides.length) return;
  let current = 0;
  let openToggle = null;
  const selector = document.createElement("div");
  selector.id = "slide-selector";
  selector.className = "slide-selector";
  selector.setAttribute("role", "group");
  selector.setAttribute("aria-label", "Choose a slide");
  selector.hidden = true;
  const options = slides.map((slide, i) => {
    const option = document.createElement("button");
    option.type = "button";
    option.textContent = String(i + 1);
    option.setAttribute("aria-label", `Go to slide ${i + 1} of ${slides.length}`);
    option.addEventListener("click", () => {
      closeSelector();
      show(i);
      slides[current].querySelector(".slide-counter__toggle").focus();
    });
    selector.append(option);
    return option;
  });

  function closeSelector(restoreFocus = false) {
    if (!openToggle) return;
    const previous = openToggle;
    openToggle = null;
    previous.setAttribute("aria-expanded", "false");
    selector.hidden = true;
    if (restoreFocus) previous.focus();
  }

  slides.forEach((slide, i) => {
    const counter = slide.querySelector(".slide-counter");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "slide-counter__toggle";
    toggle.textContent = `${i + 1}/${slides.length}`;
    toggle.setAttribute("aria-label", `Slide ${i + 1} of ${slides.length}. Choose a slide`);
    toggle.setAttribute("aria-controls", selector.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => {
      if (openToggle === toggle) {
        closeSelector();
        return;
      }
      closeSelector();
      counter.append(selector);
      openToggle = toggle;
      toggle.setAttribute("aria-expanded", "true");
      options.forEach((option, index) => {
        if (index === current) option.setAttribute("aria-current", "true");
        else option.removeAttribute("aria-current");
      });
      selector.hidden = false;
      const selected = options[current];
      selected.focus({ preventScroll: true });
      selector.scrollTop = selected.offsetTop - (selector.clientHeight - selected.offsetHeight) / 2;
    });
    counter.replaceChildren(toggle);
  });
  slides[0].querySelector(".slide-counter").append(selector);

  selector.addEventListener("keydown", (event) => {
    const index = options.indexOf(event.target);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowUp") next = Math.max(0, index - 1);
    else if (event.key === "ArrowDown") next = Math.min(options.length - 1, index + 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    event.preventDefault();
    options[next].focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (openToggle && !openToggle.parentElement.contains(event.target)) closeSelector();
  });
  selector.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (openToggle && !openToggle.parentElement.contains(document.activeElement)) closeSelector();
    }, 0);
  });

  function show(index, focusControl = false) {
    const next = Math.max(0, Math.min(index, slides.length - 1));
    if (next === current && document.body.classList.contains("lecture-ready")) return;
    closeSelector();
    if (next !== current) {
      slides[current].querySelectorAll(".notes video").forEach((video) => video.pause());
    }
    current = next;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
      slide.querySelector('[data-slide-step="-1"]').disabled = i === 0;
      slide.querySelector('[data-slide-step="1"]').disabled = i === slides.length - 1;
    });
    const active = slides[current];
    if (focusControl) {
      const step = current === slides.length - 1 ? "-1" : "1";
      active.querySelector(`[data-slide-step="${step}"]`).focus();
    }
    if (window.parent !== window) {
      window.parent.postMessage({
        type: "lecture-slide-title",
        title: active.querySelector(".slide-title").textContent.trim()
      }, "*");
    }
  }

  slides.forEach((slide) => {
    const frame = slide.querySelector(".slide-frame");
    if (!frame) {
      const container = document.createElement("div");
      container.className = "slide-frame";
      container.append(slide.querySelector(".slide-title"), slide.querySelector(".slide-content"), slide.querySelector(".slide-controls"));
      slide.prepend(container);
    }
  });
  window.changeSlide = (step) => show(current + step, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && openToggle) {
      event.preventDefault();
      closeSelector(true);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        /^(INPUT|TEXTAREA|SELECT|SUMMARY|A|VIDEO)$/.test(event.target.tagName) ||
        (openToggle && event.target.closest(".slide-counter")) ||
        event.target.isContentEditable) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      show(current + (event.key === "ArrowRight" ? 1 : -1), event.target.tagName === "BUTTON");
    }
  });
  show(0);
  document.body.classList.add("lecture-ready");
})();
