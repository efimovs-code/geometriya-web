<template>
  <section
    id="top"
    class="hero-section"
    :style="{ '--hero-h': heroHeight }"
  >
    <div class="hero-container">
      <div class="hero-center">
        <h1 class="hero-title animate-in">{{ t.title }}</h1>

        <p class="hero-description animate-in delay-1">
          {{ t.description }}
        </p>

        <div class="hero-action animate-in delay-2">
          <button type="button" class="btn-hero-cta" @click="openModal">
            <span class="btn-hero-inner">{{ t.cta }}</span>
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <ContactModal :isOpen="isModalOpen" @close="isModalOpen = false" />
    </Teleport>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import ContactModal from "./ContactModal.vue";

const isModalOpen = ref(false);

// Lock initial viewport height in pixels so Telegram toolbar collapse never jumps the hero
const heroHeight = ref(
  typeof window !== "undefined" ? `${window.innerHeight}px` : "100vh"
);

let lastWidth = 0;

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
    title: "Кухні та меблі на замовлення.",
    description: "Ваш прямий виробник у Києві",
    cta: "Розрахувати вартість",
  },
  en: {
    title: "Bespoke kitchens & furniture.",
    description: "Your direct manufacturer in Kyiv",
    cta: "Get an estimate",
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const openModal = () => {
  isModalOpen.value = true;
};

// Ignore vertical resize events triggered by Telegram toolbars on mobile/tablet
const handleResize = () => {
  const currentWidth = window.innerWidth;

  if (currentWidth >= 1024) {
    lastWidth = currentWidth;
    heroHeight.value = `${window.innerHeight}px`;
    return;
  }

  if (currentWidth === lastWidth) return;

  lastWidth = currentWidth;
  heroHeight.value = `${window.innerHeight}px`;
};

onMounted(() => {
  lastWidth = window.innerWidth;
  heroHeight.value = `${window.innerHeight}px`;

  window.addEventListener("geom-lang-change", onLangChange);
  window.addEventListener("resize", handleResize, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("geom-lang-change", onLangChange);
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
.hero-section {
  position: relative;
  width: 100%;
  min-height: var(--hero-h, 100vh);
  padding-top: 76px;
  display: flex;
  flex-direction: column;
  background-color: #FFFFFF;
  border-bottom: 1px solid #EAEAE6;
  color: #181818;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.hero-container {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 1120px;
  width: 100%;
  margin: 0 auto;
  padding: 0 36px;
  box-sizing: border-box;
}

.hero-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
}

.hero-title {
  margin: 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(34px, 4.6vw, 66px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: #181818;
}

@media (min-width: 769px) {
  .hero-title {
    white-space: nowrap;
  }
}

.hero-description {
  margin: 22px 0 0 0;
  font-size: 17px;
  font-weight: 400;
  line-height: 1.5;
  color: #555555;
}

.hero-action {
  margin-top: 36px;
  display: flex;
  justify-content: center;
}

/* Static outer hitbox prevents edge-hover jitter */
.btn-hero-cta {
  display: inline-flex;
  padding: 0;
  background: transparent;
  border: none;
  font-family: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.btn-hero-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 18px 40px;
  background-color: #C2591C;
  color: #FFFFFF;
  border-radius: 6px;
  font-size: 14.5px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    background-color 0.25s ease,
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

@media (hover: hover) and (pointer: fine) {
  .btn-hero-cta:hover .btn-hero-inner {
    background-color: #A94B15;
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(194, 89, 28, 0.22);
  }
}

.btn-hero-cta:active .btn-hero-inner {
  transform: scale(0.98);
}

.animate-in {
  opacity: 0;
  transform: translate3d(0, 14px, 0);
  animation: heroFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.delay-1 {
  animation-delay: 0.1s;
}

.delay-2 {
  animation-delay: 0.2s;
}

@keyframes heroFadeUp {
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@media (max-width: 768px) {
  .hero-section {
    padding-top: 64px;
  }

  .hero-container {
    padding: 0 24px;
  }

  .hero-title {
    font-size: clamp(34px, 9.2vw, 46px);
    line-height: 1.1;
  }

  .hero-description {
    margin-top: 16px;
    font-size: 15px;
  }

  .hero-action {
    width: 100%;
    margin-top: 28px;
  }

  .btn-hero-cta,
  .btn-hero-inner {
    width: 100%;
  }
}
</style>