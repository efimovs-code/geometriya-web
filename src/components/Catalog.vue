<template>
  <section id="portfolio" class="projects-section">
    <div class="container">
      <!-- Section header -->
      <div class="section-header">
        <span class="kicker">{{ t.eyebrow }}</span>
        <h2 class="section-title">{{ t.title }}</h2>
      </div>

      <!-- Desktop staggered project list -->
      <div class="desktop-grid">
        <div
          v-for="(project, idx) in featuredProjects"
          :key="project.id"
          class="project-wrapper"
        >
          <div class="project-item" @click="handleVisualTap(idx)">
            <div class="image-box">
              <img
                v-for="(img, imgIdx) in project.images"
                :key="`${project.id}-${imgIdx}`"
                :src="img"
                :alt="project.title"
                class="card-image"
                :class="{ 'is-visible': project.activeImg === imgIdx }"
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
            v-for="(project, index) in featuredProjects"
            :key="'mobile-' + project.id"
            class="card-wrapper"
          >
            <div
              :class="[
                'project-item',
                { 'is-mobile-active': !isDesktop && index === activeMobileIndex }
              ]"
              @click="handleMobileCardTap(index)"
            >
              <div class="image-box">
                <img
                  v-for="(img, imgIdx) in project.images"
                  :key="`m-${project.id}-${imgIdx}`"
                  :src="img"
                  :alt="project.title"
                  class="card-image"
                  :class="{ 'is-visible': project.activeImg === imgIdx }"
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
        <button type="button" class="btn-outline-cta" @click="openModal">
          <span class="btn-outline-inner">{{ t.cta }}</span>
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

import imgKitchen1 from "../assets/kitchen-1.jpg";
import imgKitchen2 from "../assets/kitchen-2.jpg";
import imgKitchen3 from "../assets/kitchen-3.jpg";

import imgWardrobe1 from "../assets/гардероб-1.jpg";
import imgWardrobe2 from "../assets/гардероб-2.jpg";

import imgFurniture1 from "../assets/мебель-1.jpg";
import imgFurniture2 from "../assets/мебель-2.jpg";
import imgFurniture3 from "../assets/мебель-3.jpg";
import imgFurniture4 from "../assets/мебель-4.jpg";

const isModalOpen = ref(false);
const scrollContainer = ref(null);
const isDesktop = ref(true);
const activeMobileIndex = ref(0);
const photoIndices = ref([0, 0, 0]);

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
    eyebrow: "Портфоліо",
    title: "Реалізовані проєкти.",
    cta: "Дізнатися ціну",
    cases: [
      {
        id: "kitchen",
        title: "Кухня на замовлення",
        desc: "Шпон, фурнітура Blum та стільниця зі штучного каменю.",
        images: [imgKitchen1, imgKitchen2, imgKitchen3],
      },
      {
        id: "wardrobe",
        title: "Гардеробна система",
        desc: "Алюмінієвий профіль, скло Stopsol та інтегроване світло.",
        images: [imgWardrobe1, imgWardrobe2],
      },
      {
        id: "residence",
        title: "Комплексне меблювання",
        desc: "Кухня, вітальня та стінові панелі в єдиному стилі.",
        images: [imgFurniture1, imgFurniture2, imgFurniture3, imgFurniture4],
      },
    ],
  },
  en: {
    eyebrow: "Portfolio",
    title: "Selected Projects.",
    cta: "Find out the price",
    cases: [
      {
        id: "kitchen",
        title: "Bespoke Kitchen",
        desc: "Natural veneer, Blum hardware, and solid stone worktop.",
        images: [imgKitchen1, imgKitchen2, imgKitchen3],
      },
      {
        id: "wardrobe",
        title: "Walk-In Wardrobe",
        desc: "Anodized aluminum profile, Stopsol glass, and warm LED.",
        images: [imgWardrobe1, imgWardrobe2],
      },
      {
        id: "residence",
        title: "Full Residence",
        desc: "Kitchen, living zone, and flush wall panels in one code.",
        images: [imgFurniture1, imgFurniture2, imgFurniture3, imgFurniture4],
      },
    ],
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const featuredProjects = computed(() =>
  t.value.cases.map((c, i) => ({
    ...c,
    activeImg: photoIndices.value[i] || 0,
  }))
);

const handleVisualTap = (idx) => {
  const len = featuredProjects.value[idx].images.length;
  if (len <= 1) return;
  const next = [...photoIndices.value];
  next[idx] = (next[idx] + 1) % len;
  photoIndices.value = next;
};

const handleMobileCardTap = (idx) => {
  if (!isDesktop.value && activeMobileIndex.value !== idx) return;
  handleVisualTap(idx);
};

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
  background-color: #FFFFFF;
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
  font-size: clamp(28px, 4.5vw, 48px);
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

.desktop-grid .project-item {
  width: 100%;
  display: block;
  cursor: pointer;
}

/* Card preview */
.image-box {
  position: relative;
  overflow: hidden;
  background: #F2F2EF;
  aspect-ratio: 16 / 10;
  border-radius: 20px;
  border: 1px solid #EAEAE6;
  transition: border-color 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.card-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition: opacity 0.4s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

.card-image.is-visible {
  opacity: 1;
  z-index: 2;
}

@media (hover: hover) and (pointer: fine) {
  .desktop-grid .project-wrapper:hover {
    z-index: 2;
  }

  .project-item:hover .image-box {
    border-color: #D4D4CE;
    transform: translateY(-8px);
  }

  .project-item:hover .image-box .card-image.is-visible {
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

.btn-outline-cta {
  display: inline-flex;
  padding: 0;
  background: transparent;
  border: none;
  font-family: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.btn-outline-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 24px 80px;
  background-color: #FFFFFF;
  color: #181818;
  border: 1px solid #DCDCD6;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
  white-space: nowrap;
  box-sizing: border-box;
  transition: border-color 0.25s ease, background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
}

@media (hover: hover) and (pointer: fine) {
  .btn-outline-cta:hover .btn-outline-inner {
    border-color: #181818;
    background-color: #F7F7F5;
    transform: translateY(-3px);
    box-shadow: 0 10px 26px rgba(24, 24, 24, 0.06);
  }
}

.btn-outline-cta:active .btn-outline-inner {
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

  .projects-carousel .image-box .card-image {
    transition: opacity 0.3s ease;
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
    font-size: clamp(26px, 7.2vw, 38px);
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

  .btn-outline-cta {
    width: 100%;
  }

  .btn-outline-inner {
    width: 100%;
    padding: 20px 24px;
    font-size: 14px;
  }
}
</style>