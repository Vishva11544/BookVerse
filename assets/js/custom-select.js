// --- Custom Select Dropdown Component ---
// Upgrades native <select class="custom-select"> elements to custom stylable dropdowns.

document.addEventListener("DOMContentLoaded", () => {
  initCustomSelects();
});

function initCustomSelects() {
  const selects = document.querySelectorAll("select.custom-select");
  
  selects.forEach(select => {
    // Prevent double initialization
    if (select.nextElementSibling && select.nextElementSibling.classList.contains("custom-select-root")) {
      return;
    }

    // Hide native select
    select.classList.add("custom-select-native-hidden");

    // Prevent Chrome validation issues on hidden inputs
    if (select.hasAttribute("required")) {
      select.removeAttribute("required");
      select.setAttribute("data-was-required", "true");
    }

    // Create wrapper root
    const root = document.createElement("div");
    root.className = "custom-select-root";
    root.setAttribute("tabindex", "0");
    root.setAttribute("role", "combobox");
    root.setAttribute("aria-expanded", "false");

    // Display container for selected value
    const selectedText = document.createElement("span");
    selectedText.className = "custom-select-selected";
    
    // Set initial text to current selected option
    const activeOption = select.options[select.selectedIndex] || select.options[0];
    selectedText.textContent = activeOption ? activeOption.textContent : "";
    root.appendChild(selectedText);

    // Chevron Arrow icon
    const chevron = document.createElement("span");
    chevron.className = "custom-select-chevron";
    chevron.textContent = "▼";
    root.appendChild(chevron);

    // Dropdown options list
    const optionsList = document.createElement("ul");
    optionsList.className = "custom-select-options";
    optionsList.setAttribute("role", "listbox");

    // Build option items
    Array.from(select.options).forEach((opt, index) => {
      const li = document.createElement("li");
      li.className = "custom-select-option";
      li.setAttribute("role", "option");
      li.setAttribute("data-value", opt.value);
      li.textContent = opt.textContent;

      if (opt.disabled) {
        li.classList.add("is-disabled");
      }
      if (opt.selected || index === select.selectedIndex) {
        li.classList.add("is-selected");
        li.setAttribute("aria-selected", "true");
      }

      // Option click event
      li.addEventListener("click", (e) => {
        e.stopPropagation();
        if (opt.disabled) return;
        
        // Update select value and trigger change event
        select.value = opt.value;
        selectedText.textContent = opt.textContent;
        
        // Reset selections highlight
        optionsList.querySelectorAll(".custom-select-option").forEach(item => {
          item.classList.remove("is-selected");
          item.setAttribute("aria-selected", "false");
        });
        li.classList.add("is-selected");
        li.setAttribute("aria-selected", "true");
        
        // Close dropdown
        root.classList.remove("is-open");
        root.setAttribute("aria-expanded", "false");

        // Trigger native change listener
        select.dispatchEvent(new Event("change", { bubbles: true }));
        root.focus();
      });

      optionsList.appendChild(li);
    });

    root.appendChild(optionsList);
    select.parentNode.insertBefore(root, select.nextSibling);

    // Toggle dropdown open/close on click
    root.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = root.classList.contains("is-open");
      
      // Close any other open dropdowns first
      closeAllCustomSelects();
      
      if (!isOpen) {
        root.classList.add("is-open");
        root.setAttribute("aria-expanded", "true");
        // Scroll selected option into view
        const selectedLi = optionsList.querySelector(".is-selected");
        if (selectedLi) {
          optionsList.scrollTop = selectedLi.offsetTop - optionsList.offsetTop;
        }
      }
    });

    // Keyboard navigation support
    root.addEventListener("keydown", (e) => {
      const isOpen = root.classList.contains("is-open");
      const activeOptions = Array.from(optionsList.querySelectorAll(".custom-select-option:not(.is-disabled)"));
      let activeIndex = activeOptions.findIndex(li => li.classList.contains("is-active"));
      if (activeIndex === -1) {
        activeIndex = activeOptions.findIndex(li => li.classList.contains("is-selected"));
      }

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!isOpen) {
          root.click();
        } else {
          const currentLi = activeOptions[activeIndex];
          if (currentLi) currentLi.click();
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!isOpen) {
          root.click();
        } else {
          if (activeIndex < activeOptions.length - 1) {
            activeOptions.forEach(li => li.classList.remove("is-active"));
            const nextLi = activeOptions[activeIndex + 1];
            nextLi.classList.add("is-active");
            nextLi.scrollIntoView({ block: "nearest" });
          }
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) {
          root.click();
        } else {
          if (activeIndex > 0) {
            activeOptions.forEach(li => li.classList.remove("is-active"));
            const prevLi = activeOptions[activeIndex - 1];
            prevLi.classList.add("is-active");
            prevLi.scrollIntoView({ block: "nearest" });
          }
        }
      } else if (e.key === "Escape" || e.key === "Tab") {
        if (isOpen) {
          e.preventDefault();
          root.classList.remove("is-open");
          root.setAttribute("aria-expanded", "false");
          activeOptions.forEach(li => li.classList.remove("is-active"));
          root.focus();
        }
      }
    });

    // Bidirectional sync: native select change updates custom select
    select.addEventListener("change", () => {
      const currentVal = select.value;
      const matchedLi = optionsList.querySelector(`.custom-select-option[data-value="${currentVal}"]`);
      if (matchedLi) {
        selectedText.textContent = matchedLi.textContent;
        optionsList.querySelectorAll(".custom-select-option").forEach(li => {
          li.classList.remove("is-selected");
          li.setAttribute("aria-selected", "false");
        });
        matchedLi.classList.add("is-selected");
        matchedLi.setAttribute("aria-selected", "true");
      }
    });
  });
}

function closeAllCustomSelects() {
  document.querySelectorAll(".custom-select-root.is-open").forEach(root => {
    root.classList.remove("is-open");
    root.setAttribute("aria-expanded", "false");
    root.querySelectorAll(".custom-select-option").forEach(li => li.classList.remove("is-active"));
  });
}

// Close dropdowns when clicking outside
document.addEventListener("click", () => {
  closeAllCustomSelects();
});

// Expose globally
window.initCustomSelects = initCustomSelects;
