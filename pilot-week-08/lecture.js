(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  if (!slides.length) return;
  let current = 0;

  function show(index, focusControl = false) {
    const next = Math.max(0, Math.min(index, slides.length - 1));
    if (next === current && document.body.classList.contains("lecture-ready")) return;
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
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        /^(INPUT|TEXTAREA|SELECT|SUMMARY|A)$/.test(event.target.tagName) ||
        event.target.isContentEditable) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      show(current + (event.key === "ArrowRight" ? 1 : -1), event.target.tagName === "BUTTON");
    }
  });
  show(0);
  document.body.classList.add("lecture-ready");
})();
