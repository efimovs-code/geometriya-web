<template>
  <header class="site-header" :class="{ 'is-scrolled': isScrolled }">
    <div class="header-container">
      <div class="header-left">
        <a href="#top" class="brand-logo" @click.prevent="handleLogoClick">
          GEOMETRIYA
        </a>

        <nav class="desktop-nav" aria-label="Main navigation">
          <a
            v-for="item in t.nav"
            :key="item.href"
            :href="item.href"
            class="nav-link"
            @click.prevent="scrollToSection(item.href)"
          >
            {{ item.label }}
          </a>
        </nav>
      </div>

      <div class="header-right">
        <button type="button" class="btn-header-cta" @click="openModal">
          {{ t.cta }}
        </button>

        <div class="lang-switch" role="group" aria-label="Language switcher">
          <button
            type="button"
            class="lang-btn"
            :class="{ 'is-active': lang === 'ua' }"
            @click="setLang('ua')"
          >
            UA
          </button>
          <span class="lang-divider" aria-hidden="true"></span>
          <button
            type="button"
            class="lang-btn"
            :class="{ 'is-active': lang === 'en' }"
            @click="setLang('en')"
          >
            EN
          </button>
        </div>

        <button
          type="button"
          class="burger-btn"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-side-drawer"
          aria-label="Open menu"
          @click="openMenu"
        >
          <span class="burger-line"></span>
          <span class="burger-line"></span>
        </button>
      </div>
    </div>

    <!-- Right-side off-canvas drawer -->
    <Teleport to="body">
      <Transition name="backdrop-fade">
        <div
          v-if="isMenuOpen"
          class="drawer-backdrop"
          aria-hidden="true"
          @click="closeMenu"
        ></div>
      </Transition>

      <Transition name="drawer-slide">
        <aside
          v-if="isMenuOpen"
          id="mobile-side-drawer"
          class="side-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div class="drawer-top">
            <button
              type="button"
              class="drawer-close-btn"
              aria-label="Close menu"
              @click="closeMenu"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4 4L14 14M14 4L4 14"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          </div>

          <nav class="drawer-nav">
            <a
              v-for="item in t.nav"
              :key="`drawer-${item.href}`"
              :href="item.href"
              class="drawer-nav-link"
              @click.prevent="handleMobileNav(item.href)"
            >
              {{ item.label }}
            </a>
          </nav>

          <div class="drawer-bottom">
            <button
              type="button"
              class="btn-drawer-cta"
              @click="handleMobileCta"
            >
              {{ t.cta }}
            </button>
          </div>
        </aside>
      </Transition>

      <ContactModal :isOpen="isModalOpen" @close="isModalOpen = false" />
    </Teleport>
  </header>
</template>

<script setup>
import { ref, computed, watch, inject, onMounted, onUnmounted } from "vue";
import ContactModal from "./ContactModal.vue";

const lenis = inject("lenis", null);

const isMenuOpen = ref(false);
const isModalOpen = ref(false);
const isScrolled = ref(false);

let savedScrollY = 0;
let isMenuScrollLocked = false;
let scrollRafId = null;

const lang = ref(
  typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua"
);

const dictionary = {
  ua: {
    nav: [
      { label: "Напрями", href: "#expertise" },
      { label: "Проєкти", href: "#portfolio" },
      { label: "Відгуки", href: "#reviews" },
      { label: "Контакти", href: "#contacts" },
    ],
    cta: "Залишити заявку",
  },
  en: {
    nav: [
      { label: "Directions", href: "#expertise" },
      { label: "Projects", href: "#portfolio" },
      { label: "Reviews", href: "#reviews" },
      { label: "Contacts", href: "#contacts" },
    ],
    cta: "Request a quote",
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const lockMenuScroll = () => {
  if (typeof document === "undefined" || isMenuScrollLocked) return;
  isMenuScrollLocked = true;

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

const unlockMenuScroll = (restorePosition = true) => {
  if (typeof document === "undefined" || !isMenuScrollLocked) return;
  isMenuScrollLocked = false;

  const header = document.querySelector(".site-header");

  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.width = "";
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
  if (header) header.style.paddingRight = "";

  if (restorePosition) {
    window.scrollTo(0, savedScrollY);
  }
  lenis?.value?.start?.();
};

watch(isMenuOpen, (open) => {
  if (open) {
    lockMenuScroll();
  } else {
    unlockMenuScroll(true);
  }
});

const setLang = (nextLang) => {
  if (lang.value === nextLang) return;
  lang.value = nextLang;
  if (typeof window !== "undefined") {
    localStorage.setItem("geom_lang", nextLang);
    window.dispatchEvent(new CustomEvent("geom-lang-change", { detail: nextLang }));
  }
};

const onExternalLangChange = (e) => {
  if (e.detail && e.detail !== lang.value) {
    lang.value = e.detail;
  }
};

const scrollToSection = (href) => {
  if (href === "#top") {
    if (lenis?.value) {
      lenis.value.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  const target =
    document.querySelector(href) ||
    (href === "#contacts" ? document.querySelector("#footer") : null);

  if (target) {
    if (lenis?.value) {
      lenis.value.scrollTo(target, { offset: -80, duration: 1.2 });
    } else {
      const headerOffset = 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }
};

const handleLogoClick = () => {
  isMenuOpen.value = false;
  scrollToSection("#top");
};

const openMenu = () => {
  isMenuOpen.value = true;
};

const closeMenu = () => {
  isMenuOpen.value = false;
};

const handleMobileNav = (href) => {
  isMenuOpen.value = false;
  setTimeout(() => {
    scrollToSection(href);
  }, 60);
};

const openModal = () => {
  isModalOpen.value = true;
};

const handleMobileCta = () => {
  isMenuOpen.value = false;
  setTimeout(() => {
    isModalOpen.value = true;
  }, 60);
};

const updateScrolledState = () => {
  if (isMenuScrollLocked) return;
  const nextScrolled = window.scrollY > 12;
  if (isScrolled.value !== nextScrolled) {
    isScrolled.value = nextScrolled;
  }
};

const handleScroll = () => {
  if (scrollRafId) return;
  scrollRafId = requestAnimationFrame(() => {
    scrollRafId = null;
    updateScrolledState();
  });
};

const handleResize = () => {
  if (window.innerWidth > 992 && isMenuOpen.value) {
    isMenuOpen.value = false;
  }
};

const handleKeydown = (e) => {
  if (e.key === "Escape" && isMenuOpen.value) {
    closeMenu();
  }
};

onMounted(() => {
  updateScrolledState();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("geom-lang-change", onExternalLangChange);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("resize", handleResize);
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("geom-lang-change", onExternalLangChange);
  if (scrollRafId) cancelAnimationFrame(scrollRafId);
  unlockMenuScroll(false);
});
</script>

<style scoped>
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 76px;
  background-color: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid transparent;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition: border-color 0.25s ease, background-color 0.25s ease;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.site-header.is-scrolled {
  background-color: rgba(255, 255, 255, 0.98);
  border-bottom-color: #EAEAE6;
}

.header-container {
  max-width: 1400px;
  height: 100%;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 44px;
}

.brand-logo {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  text-decoration: none;
  color: #181818;
  white-space: nowrap;
  touch-action: manipulation;
}

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-link {
  font-size: 13.5px;
  font-weight: 400;
  color: #555555;
  text-decoration: none;
  transition: color 0.2s ease;
  white-space: nowrap;
}

.nav-link:hover {
  color: #181818;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 22px;
}

.btn-header-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  background-color: #C2591C;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  touch-action: manipulation;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.btn-header-cta:hover {
  background-color: #A94B15;
  transform: translateY(-1px);
}

.lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.lang-btn {
  padding: 2px 0;
  background: transparent;
  border: none;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: #9A9A95;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease;
}

.lang-btn.is-active {
  color: #181818;
  font-weight: 600;
}

.lang-btn:hover {
  color: #181818;
}

.lang-divider {
  width: 1px;
  height: 12px;
  background-color: #DCDCD6;
}

.burger-btn {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 38px;
  height: 38px;
  padding: 0;
  background-color: #FFFFFF;
  border: 1px solid #DCDCD6;
  border-radius: 6px;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.burger-btn:active {
  background-color: #F7F7F5;
}

.burger-line {
  width: 15px;
  height: 1.5px;
  background-color: #181818;
}

@media (max-width: 992px) {
  .desktop-nav,
  .btn-header-cta {
    display: none;
  }

  .burger-btn {
    display: inline-flex;
  }
}

@media (max-width: 767px) {
  .site-header {
    height: 64px;
    background-color: #FFFFFF;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .site-header.is-scrolled {
    background-color: #FFFFFF;
    border-bottom-color: #EAEAE6;
  }

  .header-container {
    padding: 0 24px;
  }

  .brand-logo {
    font-size: 13.5px;
  }

  .header-right {
    gap: 14px;
  }
}
</style>

<style>
/* Teleported right-side slide-over drawer */
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 190;
  background-color: rgba(24, 24, 24, 0.36);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.side-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  width: min(82vw, 340px);
  padding: 20px 28px 32px;
  background-color: #FFFFFF;
  border-left: 1px solid #EAEAE6;
  box-shadow: -16px 0 48px rgba(24, 24, 24, 0.12);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.drawer-top {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 44px;
}

.drawer-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background-color: #FFFFFF;
  color: #181818;
  border: 1px solid #DCDCD6;
  border-radius: 50%;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.drawer-close-btn:active {
  background-color: #F4F4F1;
  border-color: #181818;
  transform: scale(0.95);
}

.drawer-nav {
  margin-top: 36px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.drawer-nav-link {
  display: block;
  padding: 8px 0;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  color: #181818;
  touch-action: manipulation;
  transition: color 0.2s ease, transform 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.drawer-nav-link:active {
  color: #C2591C;
  transform: translateX(4px);
}

.drawer-bottom {
  margin-top: auto;
  padding-top: 24px;
}

.btn-drawer-cta {
  width: 100%;
  padding: 20px 24px;
  background-color: #C2591C;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-family: inherit;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.btn-drawer-cta:active {
  background-color: #A94B15;
  transform: scale(0.98);
}

@media (max-width: 767px) {
  .drawer-backdrop {
    background-color: rgba(24, 24, 24, 0.48);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}

/* Backdrop & right slide transitions */
.backdrop-fade-enter-active,
.backdrop-fade-leave-active {
  transition: opacity 0.3s ease;
}

.backdrop-fade-enter-from,
.backdrop-fade-leave-to {
  opacity: 0;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: transform 0.36s cubic-bezier(0.16, 1, 0.3, 1);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  transform: translateX(100%);
}
</style>