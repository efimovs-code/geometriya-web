<template>
  <footer id="footer" ref="footerRef" class="footer-section">
    <div class="footer-container">
      <div class="footer-cta-wrapper animate-on-scroll">
        <h2 class="footer-title">{{ t.title }}</h2>

        <button type="button" class="btn-cta" @click="openModal">
          {{ t.cta }}
        </button>

        <div class="footer-contacts-inline">
          <a href="tel:+380956284131" class="minimal-link minimal-link-primary">
            +380 (95) 628-41-31
          </a>
          <span class="mobile-sep" aria-hidden="true">·</span>
          <a href="viber://chat?number=%2B380956284131" class="minimal-link">
            Viber
          </a>
          <span class="mobile-sep" aria-hidden="true">·</span>
          <a
            href="https://www.facebook.com/GEOMETRIYA.KIEV/"
            target="_blank"
            rel="noopener noreferrer"
            class="minimal-link"
          >
            Facebook
          </a>
          <button
            type="button"
            @click="handleEmailClick"
            class="minimal-link minimal-link-email btn-reset"
            :class="{ 'text-success': isEmailCopied }"
          >
            {{ isEmailCopied ? t.copied : "geometriya.info@gmail.com" }}
          </button>
        </div>
      </div>

      <div class="footer-bottom">
        <span class="copyright">© 2026 GEOMETRIYA · {{ t.location }}</span>
        <EfimovsBadge theme="dark" />
      </div>
    </div>

    <Teleport to="body">
      <ContactModal :isOpen="isModalOpen" @close="isModalOpen = false" />
    </Teleport>
  </footer>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import EfimovsBadge from "./EfimovsBadge.vue";
import ContactModal from "./ContactModal.vue";

const footerRef = ref(null);
const isModalOpen = ref(false);
const isEmailCopied = ref(false);

const lang = ref(typeof window !== "undefined" ? localStorage.getItem("geom_lang") || "ua" : "ua");
const onLangChange = (e) => {
  if (e.detail) {
    lang.value = e.detail;
  }
};

const dictionary = {
  ua: {
    title: "Обговоримо ваш проєкт?",
    cta: "Звʼязатися з нами",
    copied: "Email скопійовано!",
    location: "Київ, вул. Спаська, 31-б",
  },
  en: {
    title: "Ready to start your project?",
    cta: "Contact us",
    copied: "Email copied!",
    location: "31-B Spaska St, Kyiv",
  },
};

const t = computed(() => dictionary[lang.value] || dictionary.ua);

const openModal = () => {
  isModalOpen.value = true;
};

const handleEmailClick = async () => {
  const email = "geometriya.info@gmail.com";
  const subject = lang.value === "en" ? "Project Inquiry (GEOMETRIYA)" : "Розрахунок проєкту (GEOMETRIYA)";
  const body =
    lang.value === "en"
      ? "Hello! I would like to discuss a bespoke furniture project..."
      : "Добрий день! Мене цікавить розрахунок вартості...";

  try {
    await navigator.clipboard.writeText(email);
    isEmailCopied.value = true;
    setTimeout(() => {
      isEmailCopied.value = false;
    }, 2400);
  } catch (err) {
    console.error("Clipboard error:", err);
  }

  window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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

  const root = footerRef.value || document;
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
.footer-section {
  width: 100%;
  padding: 104px 0 36px;
  background-color: #FFFFFF;
  color: #181818;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}

.footer-container {
  max-width: 1120px;
  width: 100%;
  margin: 0 auto;
  padding: 0 36px;
  box-sizing: border-box;
}

.footer-cta-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 760px;
  margin: 0 auto;
}

.footer-title {
  margin: 0 0 28px 0;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(20px, 6.2vw, 52px);
  font-weight: 400;
  line-height: 1.1;
  letter-spacing: -0.02em;
  white-space: nowrap;
  color: #181818;
}

.btn-cta {
  padding: 13px 28px;
  margin-bottom: 44px;
  background-color: #C2591C;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

@media (hover: hover) and (pointer: fine) {
  .btn-cta:hover {
    background-color: #A94B15;
    transform: translateY(-1px);
  }
}

.btn-cta:active {
  transform: scale(0.98);
}

.footer-contacts-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 32px;
}

.mobile-sep {
  display: none;
}

.btn-reset {
  padding: 0;
  font-family: inherit;
  background: transparent;
  border: none;
  outline: none;
  appearance: none;
  cursor: pointer;
}

.minimal-link {
  font-size: 15px;
  font-weight: 500;
  color: #181818;
  text-decoration: none;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease;
}

.minimal-link:hover {
  color: #C2591C;
}

.minimal-link.text-success {
  color: #15803D;
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-top: 84px;
  padding-top: 24px;
  border-top: 1px solid #EAEAE6;
}

.copyright {
  font-size: 13.5px;
  color: #666666;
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

@media (max-width: 767px) {
  .footer-section {
    padding: 64px 0 92px;
  }

  .footer-container {
    padding: 0 24px;
  }

  .footer-title {
    margin-bottom: 22px;
  }

  .btn-cta {
    width: 100%;
    padding: 17px 24px;
    margin-bottom: 28px;
    font-size: 14.5px;
  }

  .footer-contacts-inline {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 10px;
  }

  .mobile-sep {
    display: inline;
    font-size: 13px;
    color: #C4C4BE;
    user-select: none;
  }

  .minimal-link {
    font-size: 13.5px;
    font-weight: 500;
    color: #181818;
  }

  .minimal-link-email {
    flex-basis: 100%;
    margin-top: 2px;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 14px;
    margin-top: 36px;
    padding-top: 20px;
    text-align: center;
  }

  .copyright {
    font-size: 12.5px;
    color: #8E8E8A;
  }
}
</style>