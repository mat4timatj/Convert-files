(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const studio = $("studio");
  const reader = $("reader");
  let photos = [];
  let pages = [];
  let currentSpread = 0;
  let currentStyle = "fashion";

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  $("photos").addEventListener("change", (event) => {
    const selected = Array.from(event.target.files || []);
    selected.forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        photos.push({ src: reader.result, name: file.name });
        renderPhotoPreviews();
      };
      reader.readAsDataURL(file);
    });
    event.target.value = "";
  });

  function renderPhotoPreviews() {
    $("photo-count").textContent = photos.length
      ? `${photos.length} photograph${photos.length === 1 ? "" : "s"} added`
      : "No photographs selected yet.";
    $("photo-preview").innerHTML = photos.map((photo, index) => `
      <div class="photo-thumb">
        <img src="${photo.src}" alt="Uploaded photograph ${index + 1}">
        <button class="remove-photo" type="button" data-remove="${index}" aria-label="Remove photograph ${index + 1}">×</button>
      </div>`).join("");
  }

  $("photo-preview").addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    photos.splice(Number(button.dataset.remove), 1);
    renderPhotoPreviews();
  });

  $("book-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const error = $("form-error");
    error.textContent = "";
    if (!photos.length) {
      error.textContent = "Please upload at least one photograph to create your book.";
      $("photos").focus();
      return;
    }

    const title = $("book-title").value.trim() || "The Art of Being Me";
    const author = $("author").value.trim() || "A Personal Collection";
    const story = $("story").value.trim() ||
      "Every photograph holds a moment. Every moment becomes part of a story. This is a collection of the memories, places and experiences that make life extraordinary.";
    currentStyle = $("style").value;

    pages = [
      { type: "cover", title, author, photo: photos[0].src },
      { type: "intro", title, author, story, photo: photos[0].src },
      ...photos.map((photo, index) => ({
        type: "photo", photo: photo.src,
        caption: photo.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " "),
        number: index + 1
      })),
      { type: "end", title, author }
    ];
    currentSpread = 0;
    $("reader-title").textContent = title;
    studio.classList.remove("active");
    reader.classList.add("active");
    document.body.classList.add("reading");
    renderSpread();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function imageHTML(src, alt) {
    const filters = {
      fashion: "none", minimal: "none", warm: "sepia(.12)", classic: "grayscale(1)"
    };
    return `<img src="${src}" alt="${escapeHTML(alt)}" style="filter:${filters[currentStyle]}">`;
  }

  function numberHTML(number, side) {
    return `<span class="page-number" style="${side}:24px">${String(number).padStart(2, "0")}</span>`;
  }

  function renderSpread() {
    const page = pages[currentSpread];
    const left = $("left-page");
    const right = $("right-page");
    const last = pages.length - 1;

    if (page.type === "cover") {
      left.innerHTML = `<div class="text-page"><span class="eyebrow">A VISUAL JOURNEY</span><h3><em>The<br>collection</em></h3><span class="eyebrow">PERSONAL EDITION</span></div>`;
      right.innerHTML = `<div class="cover-art">${imageHTML(page.photo, "Book cover photograph")}<div class="cover-overlay"><span class="eyebrow">AN ORIGINAL EDITION</span><h3>${escapeHTML(page.title)}</h3><div class="rule"></div><span class="eyebrow">${escapeHTML(page.author)}</span></div></div>`;
    } else if (page.type === "intro") {
      left.innerHTML = `<div class="text-page"><span class="eyebrow">THE BEGINNING</span><h3><em>A story worth remembering.</em></h3><p>${escapeHTML(page.story)}</p><span class="eyebrow">${escapeHTML(page.author)}</span>${numberHTML(2, "left")}</div>`;
      right.innerHTML = imageHTML(page.photo, "Opening photograph");
    } else if (page.type === "photo") {
      const imageOnLeft = currentSpread % 2 === 0;
      if (imageOnLeft) {
        left.innerHTML = imageHTML(page.photo, `Photograph ${page.number}`);
        right.innerHTML = `<div class="text-page"><span class="eyebrow">FRAME / ${String(page.number).padStart(2, "0")}</span><h3><em>${escapeHTML(page.caption || "A moment in time")}</em></h3><p>Some moments need no explanation. They simply deserve to be remembered.</p>${numberHTML(currentSpread * 2 + 2, "right")}</div>`;
      } else {
        left.innerHTML = `<div class="text-page"><span class="eyebrow">FRAME / ${String(page.number).padStart(2, "0")}</span><h3><em>${escapeHTML(page.caption || "A moment in time")}</em></h3><p>A memory captured. A story preserved.</p>${numberHTML(currentSpread * 2 + 1, "left")}</div>`;
        right.innerHTML = imageHTML(page.photo, `Photograph ${page.number}`);
      }
    } else {
      left.innerHTML = `<div class="text-page" style="text-align:center"><span class="eyebrow">THE LAST PAGE</span><h3><em>To be continued...</em></h3><p>The best stories are still being written.</p></div>`;
      right.innerHTML = `<div class="cover-art"><div class="cover-overlay"><span class="eyebrow">A PERSONAL EDITION</span><h3>${escapeHTML(page.title)}</h3><div class="rule"></div><span class="eyebrow">${escapeHTML(page.author)}</span></div></div>`;
    }

    $("page-label").textContent = currentSpread === 0 ? "COVER" :
      currentSpread === last ? "THE END" :
      `SPREAD ${String(currentSpread).padStart(2, "0")} / ${String(last).padStart(2, "0")}`;
    $("progress").style.width = `${(currentSpread / last) * 100}%`;
    $("previous-page").disabled = currentSpread === 0;
    $("next-page").disabled = currentSpread === last;
  }

  function turnPage(direction) {
    const next = currentSpread + direction;
    if (next < 0 || next >= pages.length) return;
    const spread = $("book-spread");
    spread.classList.add("turning");
    window.setTimeout(() => {
      currentSpread = next;
      renderSpread();
      spread.classList.remove("turning");
    }, 160);
  }

  $("previous-page").addEventListener("click", () => turnPage(-1));
  $("next-page").addEventListener("click", () => turnPage(1));

  $("edit-book").addEventListener("click", () => {
    reader.classList.remove("active");
    studio.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("fullscreen").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await reader.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      console.warn("Full-screen mode is not available in this browser.", error);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!reader.classList.contains("active")) return;
    if (event.key === "ArrowRight") turnPage(1);
    if (event.key === "ArrowLeft") turnPage(-1);
  });
})();
