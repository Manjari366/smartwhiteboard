// Simple notepad save/load via AJAX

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
  const editor = document.getElementById("noteText");
  const saveBtn = document.getElementById("saveNoteBtn");
  const clearBtn = document.getElementById("clearNoteBtn");
  const noteList = document.getElementById("noteList");
  const formatButtons = document.querySelectorAll(".format-btn");

  clearBtn.addEventListener("click", () => {
    if (editor.innerHTML.trim() && !confirm("Clear the current note?")) {
      return;
    }
    editor.innerHTML = "";
  });

  // Update active state for toolbar buttons based on current selection
  function refreshFormatState() {
    formatButtons.forEach((btn) => {
      const cmd = btn.getAttribute("data-cmd");
      if (!cmd) return;
      const isActive = document.queryCommandState(cmd);
      btn.classList.toggle("active", !!isActive);
    });
  }

  // Bold / italic / underline formatting using execCommand (works in most browsers)
  formatButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cmd = btn.getAttribute("data-cmd");
      if (!cmd) return;
      document.execCommand(cmd, false, null);
      editor.focus();
      refreshFormatState();
    });
  });

  // Keep toolbar in sync when user changes selection in the editor
  document.addEventListener("selectionchange", () => {
    if (!editor.contains(window.getSelection()?.anchorNode)) return;
    refreshFormatState();
  });

  saveBtn.addEventListener("click", () => {
    const html = editor.innerHTML.trim();
    if (!html) {
      alert("Please write something before saving.");
      return;
    }
    const csrf = getCsrfToken();
    fetch(SAVE_NOTE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "X-CSRFToken": csrf,
      },
      body: new URLSearchParams({ note_text: html }).toString(),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          alert("Failed to save note: " + (data.error || "Unknown error"));
          return;
        }
        alert("Note saved ✅");
        // Reload so history list refreshes
        window.location.reload();
      })
      .catch(() => alert("Network error while saving note."));
  });

  if (noteList) {
    noteList.addEventListener("click", (e) => {
      const btn = e.target.closest(".note-item");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      if (!id) return;

      fetch(LOAD_NOTE_BASE_URL + id + "/")
        .then((res) => res.json())
        .then((data) => {
          if (!data.success) {
            alert("Could not load note.");
            return;
          }
          editor.innerHTML = data.note_text;
        })
        .catch(() => alert("Network error while loading note."));
    });
  }
});


