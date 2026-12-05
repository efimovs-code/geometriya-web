<template>
  <section ref="sectionRef" class="founder-section">
    <div class="founder-container">
      <div class="founder-card animate-on-scroll">
        <div class="founder-visual">
          <img
            :src="founderImg"
            :alt="t.alt"
            class="founder-image"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div class="founder-content">
          <h2 class="quote-title">{{ t.title }}</h2>
          <p class="quote-text">{{ t.text }}</p>

          <div class="founder-author">
            <img
              :src="founderImg"
              :alt="t.alt"
              class="author-avatar"
              loading="lazy"
              decoding="async"
            />
            <div class="author-meta">
              <span class="name">{{ t.name }}</span>
              <span class="role">{{ t.role }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import founderImg from "../assets/founder.png";

const sectionRef = ref(null);

const lang = ref(typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua");
const onLangChange = (e) => {
  if (e.detail) {
    lang.value = e.detail;
  }
};

const dictionary = {
  ua: {
    title: "Відповідаю за кожен міліметр особисто.",
    text: "Контролюю проєкт від лазерного заміру до фінального монтажу.",
    name: "Роман",
    role: "Засновник GEOMETRIYA",
    alt: "Роман, Засновник GEOMETRIYA",
  },
  en: {
    title: "Personal accountability for every millimeter.",
    text: "I oversee every project from laser survey to final installation.",
    name: "Roman",
    role: "Founder, GEOMETRIYA",
    alt: "Roman, Founder of GEOMETRIYA",
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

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
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  const root = sectionRef.value || document;
  root.querySelectorAll(".animate-on-scroll").forEach((el) => {
    observer.observe(el);
  });
});

onUnmounted(() => {
  window.removeEventListener("geom-lang-change", onLangChange);
  if (observer) observer.disconnect();
});
</script>

<style scoped>
.founder-section {
  width: 100%;
  padding: 96px 0;
  background-color: #FFFFFF;
  border-bottom: 1px solid #EAEAE6;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}

.founder-container {
  max-width: 1120px;
  width: 100%;
  margin: 0 auto;
  padding: 0 36px;
  box-sizing: border-box;
}

.founder-card {
  max-width: 860px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 230px 1fr;
  background-color: #F9F9F8;
  border: 1px solid #EAEAE6;
  border-radius: 14px;
  overflow: hidden;
}

.founder-visual {
  position: relative;
  border-right: 1px solid #EAEAE6;
  background-color: #EFEFEC;
}

.founder-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
}

.founder-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 36px 40px;
}

.quote-title {
  margin: 0 0 12px 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(24px, 2.6vw, 32px);
  font-weight: 400;
  line-height: 1.16;
  letter-spacing: -0.015em;
  color: #181818;
}

.quote-text {
  margin: 0 0 24px 0;
  font-size: 15px;
  line-height: 1.55;
  color: #555555;
}

.founder-author {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #EAEAE6;
}

.author-avatar {
  display: none;
  width: 48px;
  height: 48px;
  border-radius: 10px;
  object-fit: cover;
  object-position: center top;
  border: 1px solid #E5E5E0;
  flex-shrink: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.author-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.name {
  font-size: 14.5px;
  font-weight: 600;
  color: #181818;
}

.role {
  font-size: 13px;
  color: #666662;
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

@media (max-width: 768px) {
  .founder-section {
    padding: 68px 0;
  }

  .founder-container {
    padding: 0 24px;
  }

  .founder-card {
    grid-template-columns: 1fr;
    border-radius: 12px;
  }

  .founder-visual {
    display: none;
  }

  .founder-content {
    padding: 24px;
  }

  .quote-title {
    font-size: 23px;
    margin-bottom: 10px;
  }

  .quote-text {
    font-size: 14px;
    margin-bottom: 20px;
  }

  .founder-author {
    padding-top: 14px;
  }

  .author-avatar {
    display: block;
  }
}
</style>