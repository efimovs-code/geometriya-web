<template>
  <section
    id="top"
    ref="heroSection"
    class="hero-section"
    :class="{ 'is-paused': !isVisible, 'is-ready': isReady }"
    :style="{ '--hero-h': heroHeight }"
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

      <!-- Bottom furniture showcase (preloaded & decoded before reveal) -->
      <div class="hero-showcase-stage hero-reveal-item reveal-step-2" aria-hidden="true">
        <div class="showcase-aura"></div>
        <div class="showcase-float">
          <img
            ref="imgRef"
            :src="HERO_IMAGE_SRC"
            alt=""
            width="1376"
            height="768"
            class="showcase-render"
            loading="eager"
            fetchpriority="high"
            decoding="sync"
          />
          <div class="showcase-sheen"></div>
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

const HERO_IMAGE_SRC = "/hero-shelving.jpg";

// Start preloading and GPU-decoding immediately when module evaluates (before mount)
const preloadHeroImage = () => {
  if (typeof window === "undefined") return Promise.resolve();

  return new Promise((resolve) => {
    const preloader = new Image();
    preloader.decoding = "sync";
    preloader.fetchPriority = "high";
    preloader.src = HERO_IMAGE_SRC;

    const finish = () => {
      if (typeof preloader.decode === "function") {
        preloader.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };

    if (preloader.complete && preloader.naturalWidth > 0) {
      finish();
    } else {
      preloader.addEventListener("load", finish, { once: true });
      preloader.addEventListener("error", resolve, { once: true });
    }
  });
};

const heroImagePreloadPromise = preloadHeroImage();

const isModalOpen = ref(false);
const heroSection = ref(null);
const titleRef = ref(null);
const imgRef = ref(null);
const isVisible = ref(true);
const isReady = ref(false);

// Lock initial viewport height in pixels so Telegram toolbar collapse never jumps the hero
const heroHeight = ref(
  typeof window !== "undefined" ? `${window.innerHeight}px` : "100vh"
);

let visibilityObserver = null;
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

// Also ensure the DOM <img> element itself is decoded before flipping isReady
const ensureDomImageDecoded = async () => {
  await heroImagePreloadPromise;
  const img = imgRef.value;
  if (!img) return;

  if (!img.complete) {
    await new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  }

  if (typeof img.decode === "function") {
    await img.decode().catch(() => {});
  }
};

// Ignore vertical resize events triggered by Telegram toolbars on mobile/tablet
const handleResize = () => {
  const currentWidth = window.innerWidth;

  if (currentWidth >= 1024) {
    lastWidth = currentWidth;
    heroHeight.value = `${window.innerHeight}px`;
    fitTitle();
    return;
  }

  if (currentWidth === lastWidth) return;

  lastWidth = currentWidth;
  heroHeight.value = `${window.innerHeight}px`;
  fitTitle();
};

watch(lang, fitTitle);

onMounted(async () => {
  lastWidth = window.innerWidth;
  heroHeight.value = `${window.innerHeight}px`;

  await nextTick();

  const fontsReady =
    document.fonts && document.fonts.ready
      ? Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 300)),
        ])
      : Promise.resolve();

  const imageReady = Promise.race([
    ensureDomImageDecoded(),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]);

  await Promise.all([fontsReady, imageReady]);
  await fitTitle();

  outerRafId = requestAnimationFrame(() => {
    innerRafId = requestAnimationFrame(() => {
      isReady.value = true;
    });
  });

  window.addEventListener("geom-lang-change", onLangChange);
  window.addEventListener("resize", handleResize, { passive: true });

  visibilityObserver = new IntersectionObserver(
    (entries) => {
      isVisible.value = entries[0].isIntersecting;
    },
    { rootMargin: "0px 0px -100px 0px", threshold: 0 }
  );

  if (heroSection.value) {
    visibilityObserver.observe(heroSection.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("geom-lang-change", onLangChange);
  window.removeEventListener("resize", handleResize);
  if (outerRafId) cancelAnimationFrame(outerRafId);
  if (innerRafId) cancelAnimationFrame(innerRafId);
  if (visibilityObserver) {
    visibilityObserver.disconnect();
    visibilityObserver = null;
  }
});
</script>

<style scoped>
@keyframes shelvingLevitate {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -7px, 0);
  }
}

@keyframes shelvingAuraPulse {
  0% {
    opacity: 0.55;
    transform: translate(-50%, -50%) scale(0.94);
  }
  100% {
    opacity: 0.9;
    transform: translate(-50%, -50%) scale(1.06);
  }
}

@keyframes shelvingLightSweep {
  0% {
    transform: translateX(-140%) skewX(-22deg);
    opacity: 0;
  }
  22% {
    opacity: 0.36;
  }
  55%, 100% {
    transform: translateX(260%) skewX(-22deg);
    opacity: 0;
  }
}

/* SYNCHRONIZED ENTRANCE */
.hero-reveal-item {
  opacity: 0;
  transform: translate3d(0, 16px, 0);
  will-change: opacity, transform;
  transition:
    opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-section.is-ready .hero-reveal-item {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

.hero-section.is-ready .reveal-step-1 {
  transition-delay: 0.02s;
}

.hero-section.is-ready .reveal-step-2 {
  transition-delay: 0.06s;
}

/* HERO SECTION LAYOUT — pixel-locked --hero-h prevents Telegram WebView jitter */
.hero-section {
  position: relative;
  width: 100%;
  min-height: var(--hero-h, 100vh);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 162px 0 20px;
  background: linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 54%, #F7F6F4 100%);
  border-bottom: 1px solid #EAEAE6;
  color: #181818;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
  overflow: hidden;
}

.hero-section.is-paused .showcase-float,
.hero-section.is-paused .showcase-aura,
.hero-section.is-paused .showcase-sheen {
  animation-play-state: paused !important;
}

.hero-container {
  position: relative;
  z-index: 10;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 36px;
  box-sizing: border-box;
}

.hero-center {
  position: relative;
  z-index: 15;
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
  max-width: 1040px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 5;
}

.showcase-aura {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 66%;
  height: 68%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at center,
    rgba(194, 89, 28, 0.12) 0%,
    rgba(214, 188, 148, 0.14) 45%,
    transparent 74%
  );
  animation: shelvingAuraPulse 4.8s ease-in-out infinite alternate;
  z-index: 0;
}

.showcase-float {
  position: relative;
  z-index: 2;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  will-change: transform;
  animation: shelvingLevitate 7s ease-in-out infinite;
}

.showcase-render {
  width: 100%;
  height: auto;
  max-height: 370px;
  object-fit: contain;
  display: block;
  mix-blend-mode: multiply;
  user-select: none;
  -webkit-user-drag: none;
  -webkit-mask-image:
    linear-gradient(to bottom, transparent 0%, #000 12%, #000 84%, transparent 100%),
    linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(to bottom, transparent 0%, #000 12%, #000 84%, transparent 100%),
    linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%);
  mask-composite: intersect;
}

.showcase-sheen {
  position: absolute;
  inset: 0;
  width: 42%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 100%
  );
  mix-blend-mode: soft-light;
  pointer-events: none;
  animation: shelvingLightSweep 7s ease-in-out infinite;
}

/* TABLET (768PX - 1023PX) */
@media (min-width: 768px) and (max-width: 1023px) {
  .hero-section {
    min-height: var(--hero-h, 100vh);
    padding: 146px 0 20px;
  }

  .hero-container {
    padding: 0 28px;
    gap: 30px;
  }

  .hero-showcase-stage {
    max-width: 820px;
  }

  .showcase-render {
    max-height: 315px;
  }
}

/* MOBILE (<= 767PX) */
@media (max-width: 767px) {
  .hero-section {
    min-height: var(--hero-h, 100vh);
    height: auto;
    padding: 132px 0 18px;
  }

  .hero-container {
    padding: 0 20px;
    gap: 28px;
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
    width: 310px;
    height: 195px;
  }

  .showcase-float {
    max-width: 480px;
  }

  .showcase-render {
    max-height: 260px;
    -webkit-mask-image:
      linear-gradient(to bottom, transparent 0%, #000 12%, #000 84%, transparent 100%),
      linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%);
    -webkit-mask-composite: source-in;
    mask-image:
      linear-gradient(to bottom, transparent 0%, #000 12%, #000 84%, transparent 100%),
      linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%);
    mask-composite: intersect;
  }
}

/* COMPACT PHONES (<= 380PX) */
@media (max-width: 380px) {
  .hero-section {
    padding: 118px 0 16px;
  }

  .hero-container {
    gap: 22px;
  }

  .showcase-render {
    max-height: 215px;
  }
}
</style>