<template>
  <a
    href="tel:+380956284131"
    class="floating-call-btn"
    :class="{ 'is-visible': isVisible }"
    :aria-label="t.ariaLabel"
    :aria-hidden="!isVisible"
    :tabindex="isVisible ? 0 : -1"
  >
    <span class="floating-call-inner">
      <span class="icon-wrap" aria-hidden="true">
        <svg
          class="phone-icon"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M21 16.42V19.956C21.0001 20.2092 20.9042 20.453 20.7316 20.6382C20.559 20.8234 20.3226 20.9363 20.07 20.954C19.633 20.984 19.276 21 19 21C10.163 21 3 13.837 3 5C3 4.724 3.015 4.367 3.046 3.93C3.06372 3.67744 3.17658 3.44101 3.3618 3.26841C3.54703 3.09581 3.79082 2.99989 4.044 3H7.58C7.70404 2.99987 7.8237 3.04586 7.91573 3.12902C8.00776 3.21218 8.0656 3.32658 8.078 3.45C8.101 3.68 8.122 3.863 8.142 4.002C8.34073 5.38892 8.748 6.73783 9.35 8.003C9.445 8.203 9.383 8.442 9.203 8.57L7.045 10.112C8.36445 13.1865 10.8145 15.6365 13.889 16.956L15.429 14.802C15.4919 14.714 15.5838 14.6509 15.6885 14.6237C15.7932 14.5964 15.9042 14.6068 16.002 14.653C17.267 15.2539 18.6156 15.6601 20.002 15.858C20.141 15.878 20.324 15.9 20.552 15.922C20.6752 15.9346 20.7894 15.9926 20.8724 16.0846C20.9553 16.1766 21.0012 16.2961 21.001 16.42H21Z"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span class="call-label">{{ t.label }}</span>
    </span>
  </a>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

const isVisible = ref(false);
let rafId = null;

const lang = ref(
  typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua"
);

const onLangChange = (e) => {
  if (e.detail) {
    lang.value = e.detail;
  }
};

const dictionary = {
  ua: {
    label: "Зателефонувати",
    ariaLabel: "Зателефонувати в GEOMETRIYA: +380 (95) 628-41-31",
  },
  en: {
    label: "Call us",
    ariaLabel: "Call GEOMETRIYA: +380 (95) 628-41-31",
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const updateVisibility = () => {
  if (typeof document !== "undefined" && document.body.style.position === "fixed") {
    return;
  }
  const nextVisible = window.scrollY > 120;
  if (isVisible.value !== nextVisible) {
    isVisible.value = nextVisible;
  }
};

const handleScroll = () => {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = null;
    updateVisibility();
  });
};

onMounted(() => {
  updateVisibility();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleScroll, { passive: true });
  window.addEventListener("geom-lang-change", onLangChange);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("resize", handleScroll);
  window.removeEventListener("geom-lang-change", onLangChange);
  if (rafId) cancelAnimationFrame(rafId);
});
</script>

<style scoped>
/* Static outer hitbox — prevents edge-hover jitter and disables clicks while hidden */
.floating-call-btn {
  position: fixed;
  right: calc(32px + env(safe-area-inset-right, 0px));
  bottom: calc(32px + env(safe-area-inset-bottom, 0px));
  z-index: 90;
  display: inline-flex;
  text-decoration: none;
  pointer-events: none;
  touch-action: manipulation;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  -webkit-tap-highlight-color: transparent;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.floating-call-btn.is-visible {
  pointer-events: auto;
}

.floating-call-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 54px;
  padding: 0 24px 0 20px;
  background-color: #C2591C;
  color: #FFFFFF;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  box-shadow:
    0 10px 28px rgba(24, 24, 24, 0.16),
    0 2px 6px rgba(194, 89, 28, 0.22);
  opacity: 0;
  transform: translate3d(0, 20px, 0) scale(0.92);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition:
    opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    background-color 0.25s ease,
    box-shadow 0.25s ease;
}

.floating-call-btn.is-visible .floating-call-inner {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
}

.icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.phone-icon {
  width: 19px;
  height: 19px;
  transition: transform 0.25s ease;
}

.call-label {
  font-size: 14px;
  font-weight: 500;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

@media (hover: hover) and (pointer: fine) {
  .floating-call-btn.is-visible:hover .floating-call-inner {
    background-color: #A94B15;
    transform: translate3d(0, -3px, 0) scale(1);
    box-shadow:
      0 14px 34px rgba(24, 24, 24, 0.22),
      0 4px 12px rgba(194, 89, 28, 0.28);
  }

  .floating-call-btn.is-visible:hover .phone-icon {
    transform: rotate(-8deg);
  }
}

.floating-call-btn.is-visible:active .floating-call-inner {
  transform: translate3d(0, 0, 0) scale(0.96);
}

/* Compact circular button on mobile */
@media (max-width: 767px) {
  .floating-call-btn {
    right: calc(20px + env(safe-area-inset-right, 0px));
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  }

  .floating-call-inner {
    width: 54px;
    height: 54px;
    padding: 0;
  }

  .call-label {
    display: none;
  }

  .phone-icon {
    width: 21px;
    height: 21px;
  }
}
</style>