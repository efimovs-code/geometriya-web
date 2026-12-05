<template>
  <Transition name="modal-fade">
    <div
      v-if="isOpen"
      class="modal-overlay"
      role="dialog"
      aria-modal="true"
      :aria-label="t.ariaTitle"
      data-lenis-prevent
      @click.self="closeModal"
    >
      <Transition name="modal-card-swap" mode="out-in">
        <!-- View 1: Quick Estimate Form -->
        <div v-if="viewMode === 'form'" key="form-view" class="modal-container">
          <button
            type="button"
            class="btn-close"
            :aria-label="t.close"
            @click="closeModal"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M18 6L6 18M6 6l12 12" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </button>

          <!-- Success state -->
          <div v-if="isSubmitted" class="success-state">
            <div class="success-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M5 13l4 4L19 7"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>

            <h2 class="title">{{ t.successTitle }}</h2>
            <p class="description success-desc">{{ t.successText }}</p>

            <div class="success-actions">
              <a
                :href="viberDraftUrl"
                class="btn-viber-duplicate"
              >
                <span>{{ t.duplicateViberBtn }}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path
                    d="M7 17L17 7M9 7h8v8"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </a>

              <button type="button" class="btn-submit" @click="resetAndClose">
                {{ t.doneBtn }}
              </button>
            </div>
          </div>

          <!-- Form -->
          <template v-else>
            <form class="lead-form" @submit.prevent="handleSubmit" novalidate>
              <!-- Category selector -->
              <div class="field-group">
                <span class="field-label">{{ t.categoryLabel }}</span>
                <div class="category-pills" role="group" :aria-label="t.categoryLabel">
                  <button
                    v-for="cat in t.categories"
                    :key="cat"
                    type="button"
                    class="pill-btn"
                    :class="{ 'is-active': selectedCategory === cat }"
                    @click="selectedCategory = cat"
                  >
                    {{ cat }}
                  </button>
                </div>
              </div>

              <!-- Name & Phone / Telegram -->
              <div class="inputs-grid">
                <div class="input-wrap">
                  <input
                    v-model.trim="form.name"
                    type="text"
                    class="form-input"
                    :placeholder="t.namePlaceholder"
                    autocomplete="name"
                  />
                </div>

                <div class="input-wrap">
                  <input
                    v-model.trim="form.contact"
                    type="text"
                    class="form-input"
                    :class="{ 'has-error': contactError }"
                    :placeholder="t.contactPlaceholder"
                    autocomplete="tel"
                    @input="contactError = false"
                  />
                </div>
              </div>

              <p v-if="contactError" class="error-text">{{ t.contactError }}</p>

              <!-- Optional floor plan / sketch upload -->
              <div class="file-row">
                <input
                  ref="fileInputRef"
                  type="file"
                  class="hidden-file-input"
                  accept="image/*,.pdf,.dwg"
                  @change="handleFileChange"
                />

                <button
                  v-if="!attachedFile"
                  type="button"
                  class="file-attach-btn"
                  @click="triggerFilePicker"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                    <path
                      d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <span>{{ t.attachPlan }}</span>
                </button>

                <div v-else class="file-attached-pill">
                  <span class="file-name">{{ attachedFile.name }}</span>
                  <button
                    type="button"
                    class="file-remove-btn"
                    :aria-label="t.removeFile"
                    @click="removeFile"
                  >
                    ×
                  </button>
                </div>
              </div>

              <p v-if="fileError" class="error-text">{{ fileError }}</p>
              <p v-if="submitError" class="error-text">{{ submitError }}</p>

              <button
                type="submit"
                class="btn-submit"
                :disabled="isSubmitting"
              >
                {{ isSubmitting ? t.submitting : t.submitBtn }}
              </button>
            </form>

            <!-- Divider + Single Direct Contact Button -->
            <div class="direct-divider">
              <span>{{ t.orLabel }}</span>
            </div>

            <button
              type="button"
              class="btn-direct-open"
              @click="viewMode = 'direct'"
            >
              <span>{{ t.directOpenBtn }}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path
                  d="M7 17L17 7M9 7h8v8"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </template>
        </div>

        <!-- View 2: Direct Contact Methods Modal -->
        <div v-else key="direct-view" class="modal-container modal-container-direct">
          <div class="direct-top-bar">
            <button
              type="button"
              class="btn-back"
              @click="viewMode = 'form'"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path
                  d="M15 18l-6-6 6-6"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>{{ t.backBtn }}</span>
            </button>

            <button
              type="button"
              class="btn-close btn-close-inline"
              :aria-label="t.close"
              @click="closeModal"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M18 6L6 18M6 6l12 12" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </button>
          </div>

          <h2 class="direct-title">{{ t.directModalTitle }}</h2>

          <div class="direct-cards">
            <!-- Phone -->
            <a href="tel:+380956284131" class="direct-card">
              <div class="direct-card-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
              <div class="direct-card-info">
                <span class="direct-card-label">{{ t.phoneLabel }}</span>
                <span class="direct-card-value">+380 (95) 628-41-31</span>
              </div>
              <svg class="direct-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>

            <!-- Viber -->
            <a href="viber://chat?number=%2B380956284131" class="direct-card">
              <div class="direct-card-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path
                    d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
              <div class="direct-card-info">
                <span class="direct-card-label">Viber</span>
                <span class="direct-card-value">{{ t.viberValue }}</span>
              </div>
              <svg class="direct-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>

            <!-- Facebook -->
            <a
              href="https://www.facebook.com/GEOMETRIYA.KIEV/"
              target="_blank"
              rel="noopener noreferrer"
              class="direct-card"
            >
              <div class="direct-card-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path
                    d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
              <div class="direct-card-info">
                <span class="direct-card-label">Facebook</span>
                <span class="direct-card-value">{{ t.facebookValue }}</span>
              </div>
              <svg class="direct-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<script setup>
import { ref, reactive, computed, watch, inject, onMounted, onUnmounted } from "vue";

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
});

const emit = defineEmits(["close"]);
const lenis = inject("lenis", null);

const viewMode = ref("form");
let savedScrollY = 0;
let isScrollLocked = false;

const lang = ref(
  typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua"
);

const onLangChange = (e) => {
  if (e.detail) {
    lang.value = e.detail;
    selectedCategory.value = dictionary[e.detail]?.categories[0] || "";
  }
};

const dictionary = {
  ua: {
    close: "Закрити",
    ariaTitle: "Розрахувати проєкт",
    categoryLabel: "Що плануєте замовити?",
    categories: ["Кухня", "Шафа / Гардеробна", "Інші меблі"],
    namePlaceholder: "Ваше імʼя",
    contactPlaceholder: "Телефон або Telegram *",
    contactError: "Вкажіть номер телефону або нік у Telegram",
    fileTooLarge: "Файл завеликий. Максимальний розмір — 3.5 МБ",
    submitError: "Не вдалося надіслати заявку. Спробуйте ще раз або звʼяжіться напряму.",
    attachPlan: "Прикріпити планування або фото (необовʼязково)",
    removeFile: "Видалити файл",
    submitBtn: "Отримати розрахунок",
    submitting: "Надсилаємо...",
    orLabel: "або",
    directOpenBtn: "Звʼязатися напряму без форми",
    backBtn: "Назад",
    directModalTitle: "Прямий звʼязок",
    phoneLabel: "Телефон",
    viberValue: "Написати у Viber",
    facebookValue: "Сторінка GEOMETRIYA",
    successTitle: "Заявку прийнято",
    successText: "Дякуємо! Ми отримали запит і звʼяжемося з вами найближчим часом.",
    duplicateViberBtn: "Продублювати у Viber",
    doneBtn: "Повернутися на сайт",
  },
  en: {
    close: "Close",
    ariaTitle: "Get an Estimate",
    categoryLabel: "What would you like to order?",
    categories: ["Kitchen", "Wardrobe", "Custom furniture"],
    namePlaceholder: "Your name",
    contactPlaceholder: "Phone or Telegram *",
    contactError: "Please enter a phone number or Telegram handle",
    fileTooLarge: "File is too large. Maximum size is 3.5 MB",
    submitError: "Failed to send request. Please try again or contact us directly.",
    attachPlan: "Attach floor plan or photo (optional)",
    removeFile: "Remove file",
    submitBtn: "Request an estimate",
    submitting: "Sending...",
    orLabel: "or",
    directOpenBtn: "Contact directly without a form",
    backBtn: "Back",
    directModalTitle: "Direct Contact",
    phoneLabel: "Phone",
    viberValue: "Message on Viber",
    facebookValue: "GEOMETRIYA Page",
    successTitle: "Request received",
    successText: "Thank you! We received your inquiry and will get back to you shortly.",
    duplicateViberBtn: "Duplicate in Viber",
    doneBtn: "Back to website",
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const selectedCategory = ref(dictionary[lang.value]?.categories[0] || "Кухня");
const form = reactive({
  name: "",
  contact: "",
});
const attachedFile = ref(null);
const fileInputRef = ref(null);
const contactError = ref(false);
const fileError = ref("");
const submitError = ref("");
const isSubmitting = ref(false);
const isSubmitted = ref(false);

const viberDraftUrl = computed(() => {
  const draftText =
    lang.value === "en"
      ? `Hello! I submitted a quote request (${selectedCategory.value}). Name: ${form.name || "—"}, contact: ${form.contact}.`
      : `Добрий день! Залишив(ла) заявку на розрахунок (${selectedCategory.value}). Імʼя: ${form.name || "—"}, контакт: ${form.contact}.`;

  return `viber://chat?number=%2B380956284131&draft=${encodeURIComponent(draftText)}`;
});

const triggerFilePicker = () => {
  fileInputRef.value?.click();
};

const handleFileChange = (e) => {
  fileError.value = "";
  const file = e.target.files?.[0];
  if (!file) return;

  const isImage = file.type.startsWith("image/");
  const maxBytes = isImage ? 15 * 1024 * 1024 : 3.5 * 1024 * 1024;

  if (file.size > maxBytes) {
    fileError.value = t.value.fileTooLarge;
    e.target.value = "";
    return;
  }

  attachedFile.value = file;
};

const removeFile = () => {
  attachedFile.value = null;
  fileError.value = "";
  if (fileInputRef.value) {
    fileInputRef.value.value = "";
  }
};

const fileToBase64Payload = (file) =>
  new Promise((resolve, reject) => {
    const isCompressibleImage =
      file.type.startsWith("image/") &&
      file.type !== "image/svg+xml" &&
      file.size > 1.2 * 1024 * 1024;

    if (!isCompressibleImage) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        const base64 = result.includes(",") ? result.split(",")[1] : result;
        resolve({
          name: file.name,
          type: file.type || "application/octet-stream",
          base64,
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1800;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      const base64 = dataUrl.split(",")[1];
      const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
      resolve({
        name: cleanName,
        type: "image/jpeg",
        base64,
      });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });

const closeModal = () => {
  emit("close");
};

const resetAndClose = () => {
  emit("close");
  setTimeout(() => {
    isSubmitted.value = false;
    viewMode.value = "form";
    form.name = "";
    form.contact = "";
    submitError.value = "";
    removeFile();
  }, 220);
};

const handleSubmit = async () => {
  submitError.value = "";

  if (!form.contact) {
    contactError.value = true;
    return;
  }

  isSubmitting.value = true;

  try {
    let filePayload = null;
    if (attachedFile.value) {
      filePayload = await fileToBase64Payload(attachedFile.value);
    }

    const response = await fetch("/api/send-lead", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        category: selectedCategory.value,
        name: form.name,
        contact: form.contact,
        file: filePayload,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    isSubmitted.value = true;
  } catch (err) {
    console.error("Lead submission error:", err);
    submitError.value = t.value.submitError;
  } finally {
    isSubmitting.value = false;
  }
};

const handleKeydown = (e) => {
  if (e.key === "Escape" && props.isOpen) {
    closeModal();
  }
};

const lockBodyScroll = () => {
  if (isScrollLocked) return;
  isScrollLocked = true;

  savedScrollY = window.scrollY || window.pageYOffset || 0;
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  const header = document.querySelector(".site-header");

  lenis?.value?.stop?.();

  document.body.style.position = "fixed";
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.width = "100%";
  document.body.style.overflow = "hidden";

  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    if (header) header.style.paddingRight = `${scrollbarWidth}px`;
  }
};

const unlockBodyScroll = () => {
  if (!isScrollLocked) return;
  isScrollLocked = false;

  const header = document.querySelector(".site-header");

  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.width = "";
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
  if (header) header.style.paddingRight = "";

  window.scrollTo(0, savedScrollY);
  lenis?.value?.start?.();
};

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      lockBodyScroll();
    } else {
      unlockBodyScroll();
      setTimeout(() => {
        viewMode.value = "form";
        submitError.value = "";
      }, 220);
    }
  }
);

onMounted(() => {
  window.addEventListener("geom-lang-change", onLangChange);
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("geom-lang-change", onLangChange);
  window.removeEventListener("keydown", handleKeydown);
  unlockBodyScroll();
});
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  background: rgba(24, 24, 24, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 9999;
  box-sizing: border-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.modal-container {
  position: relative;
  width: 100%;
  max-width: 460px;
  margin: auto;
  padding: 52px 32px 28px;
  background: #FFFFFF;
  border: 1px solid #EAEAE6;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.14);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.modal-container-direct {
  padding: 22px 28px 28px;
}

.btn-close {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  background: #F7F7F5;
  color: #666666;
  border: 1px solid #EAEAE6;
  border-radius: 50%;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.btn-close-inline {
  position: static;
}

.btn-close:hover {
  color: #181818;
  background: #EFEFEC;
  border-color: #DCDCD6;
}

.btn-close svg {
  width: 15px;
  height: 15px;
}

.title {
  margin: 0 0 8px 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(24px, 6vw, 31px);
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -0.015em;
  color: #181818;
}

.description {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: #666662;
}

.lead-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 12.5px;
  font-weight: 500;
  color: #555555;
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pill-btn {
  padding: 9px 14px;
  background: #F9F9F8;
  color: #333333;
  border: 1px solid #EAEAE6;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.pill-btn:hover {
  border-color: #D4D4CE;
}

.pill-btn.is-active {
  background: #FDF7F3;
  border-color: #C2591C;
  color: #181818;
}

.inputs-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 2px;
}

.form-input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  background: #F9F9F8;
  color: #181818;
  border: 1px solid #EAEAE6;
  border-radius: 8px;
  font-family: inherit;
  font-size: 16px;
  box-sizing: border-box;
  outline: none;
  touch-action: manipulation;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.form-input::placeholder {
  color: #8E8E8A;
}

.form-input:focus {
  background: #FFFFFF;
  border-color: #181818;
}

.form-input.has-error {
  border-color: #DC2626;
  background: #FEF2F2;
}

.error-text {
  margin: -4px 0 0 0;
  font-size: 12.5px;
  color: #DC2626;
}

.hidden-file-input {
  display: none;
}

.file-attach-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 42px;
  padding: 0 14px;
  background: transparent;
  color: #555555;
  border: 1px dashed #D8D8D2;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  cursor: pointer;
  touch-action: manipulation;
  box-sizing: border-box;
  transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
}

.file-attach-btn:hover {
  border-color: #181818;
  color: #181818;
  background: #F9F9F8;
}

.file-attach-btn svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  color: #C2591C;
}

.file-attached-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  height: 42px;
  padding: 0 12px 0 14px;
  background: #F9F9F8;
  border: 1px solid #DCDCD6;
  border-radius: 8px;
  box-sizing: border-box;
}

.file-name {
  font-size: 13px;
  font-weight: 500;
  color: #181818;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-remove-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: none;
  font-size: 18px;
  line-height: 1;
  color: #777772;
  cursor: pointer;
}

.file-remove-btn:hover {
  color: #181818;
}

.btn-submit {
  width: 100%;
  height: 50px;
  margin-top: 4px;
  background: #C2591C;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.btn-submit:hover:not(:disabled) {
  background: #A94B15;
}

.btn-submit:active:not(:disabled) {
  transform: scale(0.99);
}

.btn-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Divider & Direct contact trigger button */
.direct-divider {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 18px 0 14px;
}

.direct-divider::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: #EAEAE6;
}

.direct-divider span {
  position: relative;
  padding: 0 12px;
  background: #FFFFFF;
  font-size: 12px;
  color: #8E8E8A;
}

.btn-direct-open,
.btn-viber-duplicate {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 46px;
  padding: 0 16px;
  background: #FFFFFF;
  color: #181818;
  border: 1px solid #DCDCD6;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  touch-action: manipulation;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.btn-direct-open svg,
.btn-viber-duplicate svg {
  width: 15px;
  height: 15px;
  color: #666662;
  transition: transform 0.2s ease, color 0.2s ease;
}

@media (hover: hover) and (pointer: fine) {
  .btn-direct-open:hover,
  .btn-viber-duplicate:hover {
    border-color: #181818;
    background: #F9F9F8;
  }

  .btn-direct-open:hover svg,
  .btn-viber-duplicate:hover svg {
    color: #C2591C;
    transform: translate(1.5px, -1.5px);
  }
}

.btn-direct-open:active,
.btn-viber-duplicate:active {
  transform: scale(0.99);
}

/* Direct Contact Modal View */
.direct-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding: 0 12px 0 8px;
  background: #F7F7F5;
  color: #555555;
  border: 1px solid #EAEAE6;
  border-radius: 999px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.btn-back svg {
  width: 15px;
  height: 15px;
}

.btn-back:hover {
  color: #181818;
  background: #EFEFEC;
  border-color: #DCDCD6;
}

.direct-title {
  margin: 0 0 18px 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: 28px;
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -0.015em;
  color: #181818;
}

.direct-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.direct-card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px 16px;
  background: #F9F9F8;
  border: 1px solid #EAEAE6;
  border-radius: 12px;
  text-decoration: none;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

@media (hover: hover) and (pointer: fine) {
  .direct-card:hover {
    background: #F5F5F3;
    border-color: #C2591C;
    transform: translateY(-1px);
  }

  .direct-card:hover .direct-card-arrow {
    color: #C2591C;
    transform: translate(1.5px, -1.5px);
  }
}

.direct-card:active {
  transform: scale(0.99);
}

.direct-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  background: #FFFFFF;
  color: #C2591C;
  border: 1px solid #EAEAE6;
  border-radius: 10px;
}

.direct-card-icon svg {
  width: 18px;
  height: 18px;
}

.direct-card-info {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  gap: 2px;
  min-width: 0;
}

.direct-card-label {
  font-size: 12px;
  color: #777772;
}

.direct-card-value {
  font-size: 15px;
  font-weight: 500;
  color: #181818;
}

.direct-card-arrow {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: #9A9A95;
  transition: color 0.2s ease, transform 0.2s ease;
}

/* Success view */
.success-state {
  padding: 8px 0 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.success-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
  background: #FDF7F3;
  border: 1px solid #F3D9C8;
  border-radius: 50%;
  color: #C2591C;
}

.success-icon svg {
  width: 22px;
  height: 22px;
}

.success-desc {
  max-width: 320px;
  margin-bottom: 22px;
}

.success-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Overlay & Card swap transitions */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.22s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-card-swap-enter-active,
.modal-card-swap-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-card-swap-enter-from {
  opacity: 0;
  transform: scale(0.97) translateY(6px);
}

.modal-card-swap-leave-to {
  opacity: 0;
  transform: scale(0.97) translateY(-6px);
}

@media (max-width: 768px) {
  .modal-overlay {
    background: rgba(24, 24, 24, 0.58);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}

@media (max-width: 480px) {
  .modal-container {
    padding: 48px 20px 22px;
  }

  .modal-container-direct {
    padding: 18px 20px 22px;
  }

  .pill-btn {
    padding: 8px 12px;
    font-size: 12.5px;
  }
}
</style>