<template>
  <main class="app-container">
    <!-- ==========================================================================
         GLOBAL HEADER
         ========================================================================== -->
    <Header />

    <!-- ==========================================================================
         PAGE COMPONENTS (Rendered in natural flow)
         ========================================================================== -->
    <Hero />
    <Expertise />
    <Catalog />
    <Reviews />
    <Founder />

    <!-- ==========================================================================
         GLOBAL FOOTER
         ========================================================================== -->
    <Footer />

    <!-- ==========================================================================
         FLOATING CALL BUTTON
         ========================================================================== -->
    <FloatingCallButton />
  </main>
</template>

<script setup>
import { onMounted, onUnmounted, provide, shallowRef } from "vue";
import Lenis from "lenis";

// ==========================================================================
// COMPONENT IMPORTS
// ==========================================================================
import Header from "./components/Header.vue";
import Hero from "./components/Hero.vue";
import Expertise from "./components/Expertise.vue";
import Catalog from "./components/Catalog.vue";
import Reviews from "./components/Reviews.vue";
import Founder from "./components/Founder.vue";
import Footer from "./components/Footer.vue";
import FloatingCallButton from "./components/FloatingCallButton.vue";

// ==========================================================================
// LENIS SMOOTH SCROLL INITIALIZATION (Fine-pointer desktop only)
// ==========================================================================
const lenis = shallowRef(null);
provide("lenis", lenis);

let rafId = null;
let isNativeFallback = false;

const getAnchorOffset = () => {
  const headerHeight = window.innerWidth <= 767 ? 64 : 76;
  return -(headerHeight + 16);
};

const createNativeScrollFallback = () => ({
  scrollTo(target, options = {}) {
    const offset = options.offset || 0;
    if (typeof target === "number") {
      window.scrollTo({
        top: Math.max(0, target + offset),
        behavior: "smooth",
      });
      return;
    }
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth",
      });
    }
  },
  stop() {},
  start() {},
  destroy() {},
});

// Global anchor link click interceptor
const handleAnchorClick = (e) => {
  if (e.defaultPrevented) return;

  const anchor = e.target.closest("a");

  if (anchor && anchor.getAttribute("href")?.startsWith("#")) {
    const target = anchor.getAttribute("href");

    e.preventDefault();

    if (target === "#top" || target === "#") {
      lenis.value?.scrollTo(0, {
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      const resolvedTarget =
        target === "#contacts" && !document.querySelector("#contacts")
          ? "#footer"
          : target;

      lenis.value?.scrollTo(resolvedTarget, {
        offset: getAnchorOffset(),
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    }
  }
};

onMounted(() => {
  const isFinePointerDesktop = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (!isFinePointerDesktop) {
    isNativeFallback = true;
    lenis.value = createNativeScrollFallback();
  } else {
    lenis.value = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
    });

    const raf = (time) => {
      lenis.value?.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);
  }

  document.addEventListener("click", handleAnchorClick);
});

onUnmounted(() => {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (lenis.value && !isNativeFallback) {
    lenis.value.destroy();
  }
  lenis.value = null;
  document.removeEventListener("click", handleAnchorClick);
});
</script>

<style scoped>
/* ==========================================================================
   APP CONTAINER (GLOBAL ROOT — block flow prevents flex height jumps in TG)
   ========================================================================== */
.app-container {
  display: block;
  width: 100%;
  background-color: #FFFFFF;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ==========================================================================
   SMOOTH SCROLL OFFSET FIX
   ========================================================================== */
:deep(section),
:deep(footer) {
  scroll-margin-top: 92px;
}

@media (max-width: 767px) {
  :deep(section),
  :deep(footer) {
    scroll-margin-top: 80px;
  }
}
</style>