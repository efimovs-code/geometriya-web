<template>
  <section id="reviews" ref="sectionRef" class="reviews-section">
    <div class="reviews-container">
      <div class="section-header animate-on-scroll">
        <span class="eyebrow">{{ t.eyebrow }}</span>
        <h2 class="title">{{ t.title }}</h2>
      </div>
    </div>

    <div
      ref="trackRef"
      class="swipe-track animate-on-scroll"
      @scroll.passive="onTrackScroll"
      @scrollend="onTrackScrollEnd"
    >
      <article
        v-for="(review, idx) in t.reviews"
        :key="review.name"
        ref="cardRefs"
        class="swipe-card"
        :class="{ 'is-active': activeIndex === idx }"
        @click="handleCardClick(idx)"
      >
        <div class="stars" aria-label="5 out of 5 stars">
          <svg
            v-for="i in 5"
            :key="`star-${idx}-${i}`"
            class="star-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path
              d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
            />
          </svg>
        </div>

        <p class="review-text">{{ review.text }}</p>

        <div class="review-author">
          <span class="author-name">{{ review.name }}</span>
        </div>
      </article>
    </div>

    <div class="reviews-container">
      <div class="reviews-action animate-on-scroll">
        <a
          href="https://www.google.com/search?q=GEOMETRIYA+%D0%BC%D0%B0%D0%BD%D1%83%D1%84%D0%B0%D0%BA%D1%82%D1%83%D1%80%D0%B0+%D0%BC%D0%B5%D0%B1%D0%BB%D1%96%D0%B2+%D0%9A%D0%B8%D1%97%D0%B2"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-google"
        >
          <span class="btn-google-inner">
            <svg class="google-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            <span>{{ t.googleBtn }}</span>
          </span>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

const sectionRef = ref(null);
const trackRef = ref(null);
const cardRefs = ref([]);
const activeIndex = ref(0);

let rafId = null;
let scrollSettleTimer = null;

const lang = ref(typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua");
const onLangChange = (e) => {
  if (e.detail) {
    lang.value = e.detail;
  }
};

const dictionary = {
  ua: {
    eyebrow: "Відгуки",
    title: "Відгуки клієнтів.",
    googleBtn: "Усі відгуки на Google",
    reviews: [
      {
        name: "Анатолій Курочка",
        text: "Дуже задоволений виготовленням меблів. Все зроблено якісно, акуратно та точно за розмірами.",
      },
      {
        name: "Софія",
        text: "Гарне поєднання дизайну та функціональності. Видно, що робота виконана індивідуально, а не на потік.",
      },
      {
        name: "Микита Косенчук",
        text: "Меблева мануфактура, якій можна довіряти. Працюють чесно та відповідально.",
      },
    ],
  },
  en: {
    eyebrow: "Reviews",
    title: "Client Reviews.",
    googleBtn: "All reviews on Google",
    reviews: [
      {
        name: "Anatolii Kurochka",
        text: "Very satisfied with the furniture manufacturing. Everything was done cleanly, accurately, and to exact dimensions.",
      },
      {
        name: "Sofiia",
        text: "A great balance of design and functionality. You can tell the work is bespoke, not mass-produced.",
      },
      {
        name: "Mykyta Kosenchuk",
        text: "A furniture manufactory you can trust. Honest work and full accountability for the result.",
      },
    ],
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const updateActiveCard = () => {
  const track = trackRef.value;
  if (!track || !cardRefs.value.length) return;

  const maxScroll = track.scrollWidth - track.clientWidth;
  if (maxScroll > 0 && track.scrollLeft >= maxScroll - 4) {
    activeIndex.value = cardRefs.value.length - 1;
    return;
  }

  const baseOffset = cardRefs.value[0]?.offsetLeft || 24;
  let closestIdx = 0;
  let minDistance = Infinity;

  for (let idx = 0; idx < cardRefs.value.length; idx++) {
    const el = cardRefs.value[idx];
    if (!el) continue;
    const targetScroll = el.offsetLeft - baseOffset;
    const dist = Math.abs(track.scrollLeft - targetScroll);
    if (dist < minDistance) {
      minDistance = dist;
      closestIdx = idx;
    }
  }

  if (activeIndex.value !== closestIdx) {
    activeIndex.value = closestIdx;
  }
};

const onTrackScroll = () => {
  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      rafId = null;
      updateActiveCard();
    });
  }

  clearTimeout(scrollSettleTimer);
  scrollSettleTimer = setTimeout(() => {
    updateActiveCard();
  }, 120);
};

const onTrackScrollEnd = () => {
  clearTimeout(scrollSettleTimer);
  updateActiveCard();
};

const scrollToCard = (idx) => {
  const track = trackRef.value;
  const target = cardRefs.value[idx];
  if (!track || !target) return;

  const baseOffset = cardRefs.value[0]?.offsetLeft || 24;
  const left = target.offsetLeft - baseOffset;
  track.scrollTo({
    left: Math.max(0, left),
    behavior: "smooth",
  });
  activeIndex.value = idx;
};

const handleCardClick = (idx) => {
  if (window.innerWidth <= 992 && activeIndex.value !== idx) {
    scrollToCard(idx);
  }
};

let observer = null;

onMounted(() => {
  window.addEventListener("geom-lang-change", onLangChange);

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  const root = sectionRef.value || document;
  root.querySelectorAll(".animate-on-scroll").forEach((el) => {
    observer.observe(el);
  });
});

onUnmounted(() => {
  window.removeEventListener("geom-lang-change", onLangChange);
  if (rafId) cancelAnimationFrame(rafId);
  clearTimeout(scrollSettleTimer);
  if (observer) observer.disconnect();
});
</script>

<style scoped>
.reviews-section {
  width: 100%;
  padding: 104px 0;
  background-color: #F9F9F8;
  border-bottom: 1px solid #EAEAE6;
  color: #181818;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}

.reviews-container {
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
  padding: 0 40px;
  box-sizing: border-box;
}

.section-header {
  text-align: center;
  margin: 0 auto 52px;
}

.eyebrow {
  display: block;
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #8E8E8A;
}

.title {
  margin: 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(26px, 6.8vw, 48px);
  font-weight: 400;
  line-height: 1.1;
  letter-spacing: -0.02em;
  white-space: nowrap;
  color: #181818;
}

.swipe-track {
  position: relative;
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 40px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  box-sizing: border-box;
}

.swipe-card {
  display: flex;
  flex-direction: column;
  min-height: 300px;
  padding: 44px 34px;
  background-color: #FFFFFF;
  border: 1px solid #EAEAE6;
  border-radius: 16px;
  box-sizing: border-box;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.35s ease,
    box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) and (pointer: fine) {
  .swipe-card:hover {
    transform: translate3d(0, -6px, 0);
    border-color: #D4D4CE;
    box-shadow: 0 18px 40px rgba(24, 24, 24, 0.055);
  }

  .swipe-card:hover .review-author {
    border-top-color: #E6DFD8;
  }
}

.stars {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
}

.star-icon {
  width: 16px;
  height: 16px;
  color: #C2591C;
}

.review-text {
  flex-grow: 1;
  margin: 0 0 32px 0;
  font-size: 16px;
  line-height: 1.65;
  color: #333333;
}

.review-author {
  padding-top: 20px;
  border-top: 1px solid #F0F0EC;
  transition: border-top-color 0.35s ease;
}

.author-name {
  font-size: 15px;
  font-weight: 600;
  color: #181818;
}

/* Bottom CTA — sized to match Catalog & Expertise buttons without edge-hover jitter */
.reviews-action {
  display: flex;
  justify-content: center;
  margin-top: 56px;
  width: 100%;
}

.btn-google {
  display: inline-flex;
  padding: 0;
  background: transparent;
  border: none;
  text-decoration: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.btn-google-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px 80px;
  background-color: #FFFFFF;
  color: #181818;
  border: 1px solid #DCDCD6;
  border-radius: 6px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  white-space: nowrap;
  box-sizing: border-box;
  transition: border-color 0.25s ease, background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
}

.google-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

@media (hover: hover) and (pointer: fine) {
  .btn-google:hover .btn-google-inner {
    border-color: #181818;
    background-color: #F7F7F5;
    transform: translateY(-3px);
    box-shadow: 0 10px 26px rgba(24, 24, 24, 0.06);
  }
}

.btn-google:active .btn-google-inner {
  transform: scale(0.98);
}

.animate-on-scroll {
  opacity: 0;
  transform: translate3d(0, 16px, 0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition: opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
}

.animate-on-scroll.is-revealed {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

@media (max-width: 992px) {
  .reviews-section {
    padding: 72px 0;
  }

  .reviews-container {
    padding: 0 24px;
  }

  .section-header {
    margin-bottom: 28px;
  }

  .swipe-track {
    display: flex;
    max-width: none;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-padding-left: 24px;
    padding: 0 24px;
    gap: 16px;
    touch-action: pan-x pan-y;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
  }

  .swipe-track::-webkit-scrollbar {
    display: none;
  }

  .swipe-card {
    flex: 0 0 calc(100vw - 76px);
    max-width: 360px;
    min-height: 240px;
    padding: 32px 24px;
    border-radius: 14px;
    scroll-snap-align: start;
    scroll-snap-stop: always;
    opacity: 1;
  }

  .swipe-card.is-active {
    border-color: #DCDCD6;
  }

  .stars {
    margin-bottom: 18px;
  }

  .review-text {
    margin-bottom: 26px;
    font-size: 14.5px;
    line-height: 1.55;
  }

  .review-author {
    padding-top: 16px;
  }

  .author-name {
    font-size: 14px;
  }

  .reviews-action {
    margin-top: 32px;
  }

  .btn-google {
    width: 100%;
    max-width: 360px;
  }

  .btn-google-inner {
    width: 100%;
    padding: 20px 24px;
    font-size: 14px;
  }
}
</style>