<template>
  <section
    id="top"
    class="hero-section"
    :class="{ 'is-ready': isReady }"
  >
    <div class="hero-container">
      <!-- Top & center focal block -->
      <div class="hero-center hero-reveal-item reveal-step-1">
        <h1 ref="titleRef" class="hero-title">{{ t.title }}</h1>

        <p class="hero-description">
          {{ t.description }}
        </p>

        <div class="hero-action">
          <button type="button" class="btn-hero-cta" @click="openModal">
            <span class="btn-hero-inner">{{ t.cta }}</span>
          </button>
        </div>
      </div>

      <!-- Bottom floating furniture showcase (Desktop + Tablet + Mobile) -->
      <div class="hero-showcase-stage hero-reveal-item reveal-step-2" aria-hidden="true">
        <div class="showcase-aura"></div>

        <div class="showcase-mask-x">
          <div class="showcase-mask-y">
            <div class="showcase-float">
              <img
                :src="heroShelvingImg"
                alt=""
                class="showcase-render"
                loading="eager"
                fetchpriority="high"
                decoding="sync"
              />
              <div class="showcase-sheen"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <ContactModal :isOpen="isModalOpen" @close="isModalOpen = false" />
    </Teleport>
  </section>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import ContactModal from "./ContactModal.vue";
import heroShelvingImg from "../assets/hero-shelving.jpg";

const isModalOpen = ref(false);
const titleRef = ref(null);
const isReady = ref(false);

let lastWidth = 0;
let outerRafId = null;
let innerRafId = null;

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

const fitTitle = async () => {
  await nextTick();
  const titleEl = titleRef.value;
  if (!titleEl) return;

  titleEl.style.fontSize = "";
  if (window.innerWidth < 768) return;

  const containerWidth = titleEl.parentElement?.clientWidth || window.innerWidth - 80;
  const currentFontSize = parseFloat(window.getComputedStyle(titleEl).fontSize);

  if (containerWidth > 0 && titleEl.scrollWidth > containerWidth) {
    const scaleRatio = containerWidth / titleEl.scrollWidth;
    const fittedSize = Math.max(28, Math.floor(currentFontSize * scaleRatio));
    titleEl.style.fontSize = `${fittedSize}px`;
  }
};

const handleResize = () => {
  const currentWidth = window.innerWidth;
  if (currentWidth === lastWidth) return;
  lastWidth = currentWidth;
  fitTitle();
};

watch(lang, fitTitle);

onMounted(async () => {
  lastWidth = window.innerWidth;

  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 150)),
    ]);
  }

  await fitTitle();

  outerRafId = requestAnimationFrame(() => {
    innerRafId = requestAnimationFrame(() => {
      isReady.value = true;
    });
  });

  window.addEventListener("geom-lang-change", onLangChange);
  window.addEventListener("resize", handleResize, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("geom-lang-change", onLangChange);
  window.removeEventListener("resize", handleResize);
  if (outerRafId) cancelAnimationFrame(outerRafId);
  if (innerRafId) cancelAnimationFrame(innerRafId);
});
</script>

<style scoped>
@keyframes shelvingLevitate {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -6px, 0);
  }
}

@keyframes shelvingLightSweep {
  0% {
    transform: translate3d(-160%, 0, 0) skewX(-22deg);
    opacity: 0;
  }
  22% {
    opacity: 0.28;
  }
  55%, 100% {
    transform: translate3d(280%, 0, 0) skewX(-22deg);
    opacity: 0;
  }
}

/* SYNCHRONIZED ENTRANCE */
.hero-reveal-item {
  opacity: 0;
  transform: translate3d(0, 14px, 0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition:
    opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-section.is-ready .hero-reveal-item {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

.hero-section.is-ready .reveal-step-1 {
  transition-delay: 0.03s;
}

.hero-section.is-ready .reveal-step-2 {
  transition-delay: 0.14s;
}

/* HERO SECTION LAYOUT — locked to 100svh so Telegram toolbar collapse never jumps */
.hero-section {
  position: relative;
  width: 100%;
  min-height: 100vh;
  min-height: 100svh;
  padding-top: 76px;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 52%, #F7F6F4 100%);
  border-bottom: 1px solid #EAEAE6;
  color: #181818;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
  overflow-x: clip;
}

.hero-container {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  padding: 40px 40px 24px;
  box-sizing: border-box;
}

.hero-center {
  position: relative;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding-top: clamp(20px, 4svh, 48px);
  z-index: 10;
}

.hero-title {
  margin: 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(34px, 4.5vw, 64px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: #181818;
}

@media (min-width: 768px) {
  .hero-title {
    white-space: nowrap;
  }
}

.hero-description {
  margin: 16px 0 0 0;
  font-size: 17px;
  font-weight: 400;
  line-height: 1.5;
  color: #555555;
}

.hero-action {
  margin-top: 28px;
  display: flex;
  justify-content: center;
}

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
  padding: 17px 38px;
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

/* FLOATING FURNITURE SHOWCASE */
.hero-showcase-stage {
  position: relative;
  width: 100%;
  max-width: 1120px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 5;
}

.showcase-aura {
  position: absolute;
  top: 52%;
  left: 50%;
  transform: translate3d(-50%, -50%, 0);
  width: 68%;
  height: 68%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at center,
    rgba(194, 89, 28, 0.11) 0%,
    rgba(214, 188, 148, 0.13) 45%,
    transparent 74%
  );
  z-index: 0;
}

/* Static mask wrappers prevent iOS WKWebView mask re-rasterization during GPU animation */
.showcase-mask-x {
  position: relative;
  z-index: 2;
  width: 100%;
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0%,
    #000 10%,
    #000 90%,
    transparent 100%
  );
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    #000 10%,
    #000 90%,
    transparent 100%
  );
}

.showcase-mask-y {
  width: 100%;
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    #000 14%,
    #000 76%,
    transparent 98%
  );
  mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    #000 14%,
    #000 76%,
    transparent 98%
  );
}

.showcase-float {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  will-change: transform;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  animation: shelvingLevitate 7s ease-in-out infinite;
}

.showcase-render {
  width: 100%;
  height: auto;
  max-height: clamp(260px, 39svh, 420px);
  object-fit: contain;
  display: block;
  user-select: none;
  -webkit-user-drag: none;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.showcase-sheen {
  position: absolute;
  inset: 0;
  width: 42%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.24) 50%,
    transparent 100%
  );
  pointer-events: none;
  will-change: transform, opacity;
  animation: shelvingLightSweep 7s ease-in-out infinite;
}

/* TABLET (768PX - 1023PX) */
@media (min-width: 768px) and (max-width: 1023px) {
  .hero-container {
    padding: 32px 28px 24px;
  }

  .hero-center {
    padding-top: 24px;
  }

  .hero-showcase-stage {
    max-width: 840px;
  }

  .showcase-render {
    max-height: clamp(240px, 35svh, 350px);
  }
}

/* MOBILE (<= 767PX) */
@media (max-width: 767px) {
  .hero-section {
    padding-top: 64px;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  .hero-container {
    gap: 16px;
    padding: 20px 20px 24px;
  }

  .hero-center {
    flex: 1 1 auto;
    justify-content: center;
    padding-top: 16px;
  }

  .hero-title {
    font-size: clamp(32px, 8.8vw, 44px);
    line-height: 1.1;
  }

  .hero-description {
    margin-top: 12px;
    font-size: 15px;
  }

  .hero-action {
    width: 100%;
    margin-top: 24px;
  }

  .btn-hero-cta,
  .btn-hero-inner {
    width: 100%;
  }

  .hero-showcase-stage {
    width: calc(100% + 40px);
    margin-left: -20px;
    margin-right: -20px;
    max-width: none;
    flex: 0 0 auto;
  }

  .showcase-aura {
    width: 320px;
    height: 200px;
  }

  .showcase-mask-x {
    max-width: 500px;
    margin: 0 auto;
    -webkit-mask-image: linear-gradient(
      to right,
      transparent 0%,
      #000 7%,
      #000 93%,
      transparent 100%
    );
    mask-image: linear-gradient(
      to right,
      transparent 0%,
      #000 7%,
      #000 93%,
      transparent 100%
    );
  }

  .showcase-mask-y {
    -webkit-mask-image: linear-gradient(
      to bottom,
      transparent 0%,
      #000 12%,
      #000 76%,
      transparent 97%
    );
    mask-image: linear-gradient(
      to bottom,
      transparent 0%,
      #000 12%,
      #000 76%,
      transparent 97%
    );
  }

  .showcase-render {
    max-height: clamp(210px, 31svh, 275px);
  }
}

/* COMPACT PHONES (<= 380PX) */
@media (max-width: 380px) {
  .showcase-render {
    max-height: 225px;
  }
}
</style>