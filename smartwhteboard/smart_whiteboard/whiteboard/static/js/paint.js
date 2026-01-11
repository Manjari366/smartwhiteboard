// Simple MS Paint–style canvas drawing with save/load support

function getCsrfToken() {
  const name = "csrftoken";
  const cookies = document.cookie.split(";").map(c => c.trim());
  for (const c of cookies) {
    if (c.startsWith(name + "=")) {
      return decodeURIComponent(c.slice(name.length + 1));
    }
  }
  return "";
}

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("paintCanvas");
  const ctx = canvas.getContext("2d");
  const colorPicker = document.getElementById("colorPicker");
  const brushSize = document.getElementById("brushSize");
  const brushSizeValue = document.getElementById("brushSizeValue");
  const clearBtn = document.getElementById("clearCanvasBtn");
  const saveBtn = document.getElementById("saveDrawingBtn");
  const drawingList = document.getElementById("drawingList");
  const toolButtons = document.querySelectorAll(".tool-btn");
  const shapeSizeInfo = document.getElementById("shapeSizeInfo");

  let drawing = false;
  let lastX = 0;
  let lastY = 0;
  let startX = 0;
  let startY = 0;
  let toolMode = "pencil"; // pencil, rectangle, square, circle, triangle
  let shapeBaseImage = null; // for live shape previews

  // Ensure canvas crispness
  function resizeCanvasForHiDPI() {
    const ratio = window.devicePixelRatio || 1;
    const styleWidth = canvas.clientWidth;
    const styleHeight = canvas.clientHeight;
    canvas.width = styleWidth * ratio;
    canvas.height = styleHeight * ratio;
    ctx.scale(ratio, ratio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  resizeCanvasForHiDPI();

  brushSizeValue.textContent = brushSize.value + " px";
  brushSize.addEventListener("input", () => {
    brushSizeValue.textContent = brushSize.value + " px";
  });

  // Tool selection
  toolButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      toolButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      toolMode = btn.getAttribute("data-mode") || "pencil";
    });
  });

  function startDrawing(x, y) {
    drawing = true;
    [lastX, lastY] = [x, y];
  }

  function draw(x, y) {
    if (!drawing) return;
    ctx.strokeStyle = colorPicker.value;
    ctx.lineWidth = brushSize.value;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    [lastX, lastY] = [x, y];
  }

  function stopDrawing() {
    drawing = false;
  }

  // Mouse events
  canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (toolMode === "pencil") {
      startDrawing(x, y);
    } else {
      drawing = true;
      startX = x;
      startY = y;
      // Capture current canvas so we can show live preview without destroying previous content
      try {
        shapeBaseImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch (err) {
        shapeBaseImage = null;
      }
      if (shapeSizeInfo) {
        shapeSizeInfo.textContent = "0 x 0 px";
      }
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (toolMode === "pencil") {
      draw(x, y);
    } else if (drawing && shapeSizeInfo) {
      const dx = x - startX;
      const dy = y - startY;
      if (toolMode === "circle") {
        const radius = Math.round(Math.sqrt(dx * dx + dy * dy));
        shapeSizeInfo.textContent = `r = ${radius} px`;
      } else if (toolMode === "square") {
        const size = Math.round(Math.max(Math.abs(dx), Math.abs(dy)));
        shapeSizeInfo.textContent = `${size} x ${size} px`;
      } else if (toolMode === "triangle") {
        const base = Math.round(Math.abs(2 * (x - startX)));
        const height = Math.round(Math.abs(y - startY));
        shapeSizeInfo.textContent = `base ${base} px, height ${height} px`;
      } else {
        // rectangle
        shapeSizeInfo.textContent = `${Math.round(Math.abs(dx))} x ${Math.round(Math.abs(dy))} px`;
      }

      // Live preview: restore base image then draw current shape outline
      if (shapeBaseImage) {
        try {
          ctx.putImageData(shapeBaseImage, 0, 0);
        } catch (err) {
          // ignore putImageData errors
        }
      }
      ctx.strokeStyle = colorPicker.value;
      ctx.lineWidth = brushSize.value;

      if (toolMode === "rectangle") {
        ctx.strokeRect(startX, startY, dx, dy);
      } else if (toolMode === "square") {
        const size = Math.max(Math.abs(dx), Math.abs(dy));
        const sx = dx < 0 ? -size : size;
        const sy = dy < 0 ? -size : size;
        ctx.strokeRect(startX, startY, sx, sy);
      } else if (toolMode === "circle") {
        const radius = Math.sqrt(dx * dx + dy * dy);
        ctx.beginPath();
        ctx.arc(startX, startY, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (toolMode === "triangle") {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(x, y);
        ctx.lineTo(2 * startX - x, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (!drawing) return;

    if (toolMode === "pencil") {
      stopDrawing();
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - startX;
    const dy = y - startY;

    // Final drawing: restore base image once more, then render final shape
    if (shapeBaseImage) {
      try {
        ctx.putImageData(shapeBaseImage, 0, 0);
      } catch (err) {
        // ignore
      }
    }

    ctx.strokeStyle = colorPicker.value;
    ctx.lineWidth = brushSize.value;

    if (toolMode === "rectangle") {
      ctx.strokeRect(startX, startY, dx, dy);
    } else if (toolMode === "square") {
      const size = Math.max(Math.abs(dx), Math.abs(dy));
      const sx = dx < 0 ? -size : size;
      const sy = dy < 0 ? -size : size;
      ctx.strokeRect(startX, startY, sx, sy);
    } else if (toolMode === "circle") {
      const radius = Math.sqrt(dx * dx + dy * dy);
      ctx.beginPath();
      ctx.arc(startX, startY, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (toolMode === "triangle") {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(x, y);
      ctx.lineTo(2 * startX - x, y);
      ctx.closePath();
      ctx.stroke();
    }

    drawing = false;
    shapeBaseImage = null;

    if (shapeSizeInfo) {
      // keep last size visible; comment next line to clear automatically
      // shapeSizeInfo.textContent = "—";
    }
  });

  // Touch events for mobile
  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    startDrawing(t.clientX - rect.left, t.clientY - rect.top);
  });

  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    draw(t.clientX - rect.left, t.clientY - rect.top);
  });

  window.addEventListener("touchend", stopDrawing);

  clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

  // Initialize white background so saved image isn't transparent
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  saveBtn.addEventListener("click", () => {
    const dataUrl = canvas.toDataURL("image/png");
    const csrf = getCsrfToken();

    fetch(SAVE_DRAWING_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "X-CSRFToken": csrf,
      },
      body: new URLSearchParams({ image_data: dataUrl }).toString(),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          alert("Failed to save drawing: " + (data.error || "Unknown error"));
          return;
        }
        alert("Drawing saved ✅");
        // Optionally reload page to show new thumbnail
        window.location.reload();
      })
      .catch(() => alert("Network error while saving drawing."));
  });

  if (drawingList) {
    drawingList.addEventListener("click", (e) => {
      const btn = e.target.closest(".thumb");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      if (!id) return;

      fetch(LOAD_DRAWING_BASE_URL + id + "/")
        .then((res) => res.json())
        .then((data) => {
          if (!data.success) {
            alert("Could not load drawing.");
            return;
          }
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          };
          img.src = data.image_data;
        })
        .catch(() => alert("Network error while loading drawing."));
    });
  }
});


