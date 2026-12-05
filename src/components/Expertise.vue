<template>
  <section id="expertise" class="projects-section">
    <div class="container">
      <!-- Section header -->
      <div class="section-header">
        <span class="kicker">{{ t.eyebrow }}</span>
        <h2 class="section-title">{{ t.title }}</h2>
      </div>

      <!-- Desktop staggered list -->
      <div class="desktop-grid">
        <div
          v-for="project in t.cards"
          :key="project.id"
          class="project-wrapper"
        >
          <div class="project-item">
            <div class="image-box">
              <img
                :src="project.image"
                :alt="project.title"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div class="project-info">
              <h3 class="name">{{ project.title }}</h3>
              <p class="task-desc">{{ project.desc }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile & Tablet finger-swipe snap carousel -->
      <div class="projects-carousel">
        <div
          ref="scrollContainer"
          class="cards-wrapper gpu-scroll"
          @scroll.passive="onCarouselScroll"
          @scrollend="onCarouselScrollEnd"
        >
          <div
            v-for="(project, index) in t.cards"
            :key="'mobile-' + project.id"
            class="card-wrapper"
          >
            <div
              :class="[
                'project-item',
                { 'is-mobile-active': !isDesktop && index === activeMobileIndex }
              ]"
            >
              <div class="image-box">
                <img
                  :src="project.image"
                  :alt="project.title"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div class="project-info">
                <h3 class="name">{{ project.title }}</h3>
                <p class="task-desc">{{ project.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom CTA -->
      <div class="all-cases-action">
        <button type="button" class="btn-primary-cta" @click="openModal">
          <span class="btn-primary-inner">{{ t.cta }}</span>
        </button>
      </div>
    </div>

    <Teleport to="body">
      <ContactModal :isOpen="isModalOpen" @close="isModalOpen = false" />
    </Teleport>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import ContactModal from "./ContactModal.vue";

import imgKitchenMain from "../assets/kitchen-main.jpg";
import imgGarderob1 from "../assets/garderob.jpg";
import imgInteriorSlats from "../assets/interior-wood-slats.jpg";

const isModalOpen = ref(false);
const scrollContainer = ref(null);
const isDesktop = ref(true);
const activeMobileIndex = ref(0);

let rafId = null;
let scrollSettleTimer = null;
let resizeTimer = null;
let lastWidth = 0;

const lang = ref(typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua");
const onLangChange = (e) => {
  lang.value = e.detail;
};

const dictionary = {
  ua: {
    eyebrow: "Напрямки виробництва",
    title: "Що ми виготовляємо.",
    cta: "Замовити меблі",
    cards: [
      {
        id: "kitchens",
        title: "Кухні преміум-класу",
        desc: "Прихована фурнітура, вологостійкі корпуси та безшовні стільниці.",
        image: imgKitchenMain,
      },
      {
        id: "wardrobes",
        title: "Гардеробні системи",
        desc: "Анодований алюмінієвий профіль та індивідуальне зонування.",
        image: imgGarderob1,
      },
      {
        id: "panels",
        title: "Стінові панелі та двері",
        desc: "Шпон, метал і камінь у єдиній площині на всю висоту стін.",
        image: imgInteriorSlats,
      },
    ],
  },
  en: {
    eyebrow: "Manufacturing",
    title: "What we build.",
    cta: "Order furniture",
    cards: [
      {
        id: "kitchens",
        title: "Bespoke Kitchens",
        desc: "Concealed motion hardware, moisture-sealed carcasses, seamless worktops.",
        image: imgKitchenMain,
      },
      {
        id: "wardrobes",
        title: "Walk-In Wardrobes",
        desc: "Anodized aluminum frames and tailored internal storage zoning.",
        image: imgGarderob1,
      },
      {
        id: "panels",
        title: "Wall Panels & Doors",
        desc: "Floor-to-ceiling natural veneer, brushed metal, and stone finishes.",
        image: imgInteriorSlats,
      },
    ],
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const updateActiveCard = (useHysteresis = true) => {
  if (isDesktop.value || !scrollContainer.value) return;

  const container = scrollContainer.value;
  const cards = container.children;
  if (!cards || !cards.length) return;

  const scrollLeft = container.scrollLeft;
  const maxScroll = container.scrollWidth - container.clientWidth;

  if (maxScroll > 0 && scrollLeft >= maxScroll - 4) {
    activeMobileIndex.value = cards.length - 1;
    return;
  }

  const baseOffset = cards[0].offsetLeft;
  let closestIndex = 0;
  let minDistance = Infinity;

  for (let i = 0; i < cards.length; i++) {
    const targetScroll = cards[i].offsetLeft - baseOffset;
    const distance = Math.abs(scrollLeft - targetScroll);
    if (distance < minDistance) {
      minDistance = distance;
      closestIndex = i;
    }
  }

  if (!useHysteresis) {
    if (activeMobileIndex.value !== closestIndex) {
      activeMobileIndex.value = closestIndex;
    }
    return;
  }

  if (closestIndex !== activeMobileIndex.value) {
    const currentCard = cards[activeMobileIndex.value];
    const currentTarget = currentCard ? currentCard.offsetLeft - baseOffset : 0;
    const step = cards.length > 1
      ? Math.max(1, cards[1].offsetLeft - baseOffset)
      : Math.max(1, container.clientWidth * 0.76);

    const progressFromCurrent = Math.abs(scrollLeft - currentTarget) / step;
    if (progressFromCurrent > 0.62) {
      activeMobileIndex.value = closestIndex;
    }
  }
};

const onCarouselScroll = () => {
  if (isDesktop.value || !scrollContainer.value) return;

  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      rafId = null;
      updateActiveCard(true);
    });
  }

  clearTimeout(scrollSettleTimer);
  scrollSettleTimer = setTimeout(() => {
    updateActiveCard(false);
  }, 120);
};

const onCarouselScrollEnd = () => {
  clearTimeout(scrollSettleTimer);
  updateActiveCard(false);
};

const syncViewport = () => {
  isDesktop.value = window.innerWidth >= 1024;
};

const handleResize = () => {
  const currentWidth = window.innerWidth;
  if (currentWidth === lastWidth) return;

  lastWidth = currentWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    isDesktop.value = currentWidth >= 1024;
    if (!isDesktop.value) {
      updateActiveCard(false);
    }
  }, 100);
};

const openModal = () => {
  isModalOpen.value = true;
};

onMounted(() => {
  lastWidth = window.innerWidth;
  syncViewport();
  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("geom-lang-change", onLangChange);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  window.removeEventListener("geom-lang-change", onLangChange);
  if (rafId) cancelAnimationFrame(rafId);
  clearTimeout(scrollSettleTimer);
  clearTimeout(resizeTimer);
});
</script>

<style scoped>
.projects-section {
  position: relative;
  background-color: #F9F9F8;
  border-bottom: 1px solid #EAEAE6;
  padding: 150px 0;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  overflow-x: clip;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 40px;
  box-sizing: border-box;
}

/* Section header styles */
.section-header {
  margin-bottom: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  width: 100%;
}

.kicker {
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #8E8E8A;
  margin: 0;
}

.section-title {
  margin: 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(26px, 4.5vw, 48px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.1;
  white-space: nowrap;
  color: #181818;
}

/* Desktop staggered layout */
.desktop-grid {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-bottom: 60px;
  margin-top: clamp(48px, 6vw, 88px);
}

.desktop-grid .project-wrapper {
  width: 48%;
  position: relative;
}

.desktop-grid .project-wrapper:nth-child(odd) {
  align-self: flex-start;
}

.desktop-grid .project-wrapper:nth-child(even) {
  align-self: flex-end;
}

.desktop-grid .project-wrapper:nth-child(n + 2) {
  margin-top: -12%;
}

.project-item {
  cursor: pointer;
}

.desktop-grid .project-item {
  width: 100%;
  display: block;
}

/* Card preview */
.image-box {
  position: relative;
  overflow: hidden;
  background: #EFEFEC;
  aspect-ratio: 16 / 10;
  border-radius: 20px;
  border: 1px solid #EAEAE6;
  transition: border-color 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.image-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) and (pointer: fine) {
  .desktop-grid .project-wrapper:hover {
    z-index: 2;
  }

  .project-item:hover .image-box {
    border-color: #D4D4CE;
    transform: translateY(-8px);
  }

  .project-item:hover .image-box img {
    transform: scale(1.04);
  }
}

/* Project text details */
.project-info {
  margin-top: 35px;
  padding-left: 5px;
}

.project-info .name {
  margin: 0 0 12px 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(28px, 2.5vw, 34px);
  font-weight: 400;
  letter-spacing: -0.015em;
  line-height: 1.15;
  color: #181818;
}

.project-info .task-desc {
  font-size: 15px;
  line-height: 24px;
  color: #666662;
  margin: 0;
  max-width: 90%;
}

/* Mobile carousel hidden on desktop */
.projects-carousel {
  display: none;
}

/* Bottom CTA — static outer hitbox prevents edge-hover jitter */
.all-cases-action {
  display: flex;
  justify-content: center;
  margin-top: 100px;
  width: 100%;
}

.btn-primary-cta {
  display: inline-flex;
  padding: 0;
  background: transparent;
  border: none;
  font-family: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.btn-primary-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 24px 80px;
  background-color: #C2591C;
  color: #FFFFFF;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
}

@media (hover: hover) and (pointer: fine) {
  .btn-primary-cta:hover .btn-primary-inner {
    background-color: #A94B15;
    transform: translateY(-3px);
    box-shadow: 0 10px 26px rgba(194, 89, 28, 0.22);
  }
}

.btn-primary-cta:active .btn-primary-inner {
  transform: scale(0.98);
}

/* Laptop adjustments */
@media (min-width: 1024px) and (max-width: 1366px) {
  .desktop-grid .project-wrapper:nth-child(n + 2) {
    margin-top: -10%;
  }

  .project-info {
    margin-top: 30px;
  }

  .project-info .name {
    font-size: 30px;
  }
}

/* Tablet and mobile touch snap carousel */
@media (max-width: 1023px) {
  .desktop-grid {
    display: none !important;
  }

  .projects-carousel {
    display: block;
    width: calc(100% + 80px);
    margin-left: -40px;
    margin-right: -40px;
    padding-top: 10px;
    margin-top: clamp(28px, 5vw, 44px);
  }

  .gpu-scroll {
    display: flex;
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    gap: 16px;
    padding: 0 20px;
    scroll-padding-left: 20px;
    touch-action: pan-x pan-y;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }

  .gpu-scroll::-webkit-scrollbar {
    display: none;
  }

  .projects-carousel .card-wrapper {
    flex: 0 0 76vw;
    width: 76vw;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  .projects-carousel .project-item {
    display: block;
    width: 100%;
    cursor: pointer;
    opacity: 0.4;
    transform: translate3d(0, 0, 0) scale(0.9);
    transform-origin: center top;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.35s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .projects-carousel .project-item.is-mobile-active {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }

  .projects-carousel .image-box {
    aspect-ratio: 16 / 11;
    transform: translate3d(0, 0, 0);
    transition: border-color 0.35s ease;
  }

  .projects-carousel .image-box img {
    transition: none;
  }

  .all-cases-action {
    margin-top: 50px;
  }
}

/* Phone adjustments */
@media (max-width: 767px) {
  .projects-section {
    padding: 80px 0 !important;
  }

  .container {
    padding: 0 14px;
  }

  .projects-carousel {
    width: calc(100% + 28px);
    margin-left: -14px;
    margin-right: -14px;
  }

  .section-header {
    margin-bottom: 32px;
    gap: 10px;
  }

  .section-title {
    font-size: clamp(25px, 6.8vw, 38px);
  }

  .project-info {
    margin-top: 20px;
  }

  .project-info .name {
    font-size: 24px;
  }

  .project-info .task-desc {
    font-size: 13.5px;
    line-height: 1.45;
    max-width: 100%;
  }

  .btn-primary-cta {
    width: 100%;
  }

  .btn-primary-inner {
    width: 100%;
    padding: 20px 24px;
    font-size: 14px;
  }
}
</style>