/* ==========================================================
   PROJEKTDETAILSEITEN – VIDEO-KARUSSELL

   Funktionen:
   - Navigation über Pfeiltasten
   - Horizontales Scrollen
   - Fortschrittsanzeige
   - Unterstützung für Touch und Trackpad
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const slider = document.getElementById("video-slider");
    const prevButton = document.getElementById("video-prev");
    const nextButton = document.getElementById("video-next");
    const progressBar = document.getElementById("video-progress");

    // Nur ausführen, wenn das Karussell existiert
    if (!slider || !prevButton || !nextButton || !progressBar) {
        return;
    }

    const getScrollAmount = () => {
        const card = slider.querySelector(".project-video-card");

        if (!card) return 300;

        const gap = parseFloat(getComputedStyle(slider).gap) || 0;

        return card.getBoundingClientRect().width + gap;
    };

    // Ein Video nach links
    prevButton.addEventListener("click", () => {
        slider.scrollBy({
            left: -getScrollAmount(),
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        });
    });

    // Ein Video nach rechts
    nextButton.addEventListener("click", () => {
        slider.scrollBy({
            left: getScrollAmount(),
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        });
    });

    // Fortschrittsanzeige aktualisieren
    const updateProgress = () => {

        const maxScroll = slider.scrollWidth - slider.clientWidth;

        if (maxScroll <= 0) {
            progressBar.style.width = "100%";
            return;
        }

        const progress = Math.max(0, Math.min(1, slider.scrollLeft / maxScroll));

        // Fortschrittsbalken beginnt sichtbar
        const percentage = 20 + progress * 80;

        progressBar.style.width = `${percentage}%`;
    };

    slider.addEventListener("scroll", updateProgress, {
        passive: true
    });

    window.addEventListener("resize", updateProgress);

    updateProgress();

});
/* ==========================================
   FOTOGRAFIE – LIGHTBOX

   Öffnet Fotos in einer grossen Ansicht.
   Navigation per Buttons und Tastatur.
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Galerie und Lightbox suchen
    const gallery = document.querySelector("#photo-gallery");
    const lightbox = document.querySelector("#photo-lightbox");

    // Nur ausführen, wenn die Elemente vorhanden sind.
    // Dadurch funktioniert das Script auch auf anderen Seiten.
    if (!gallery || !lightbox) return;

    // Alle Bilder innerhalb der Galerie
    const galleryItems = Array.from(
        gallery.querySelectorAll(".photo-gallery-item")
    );

    // Lightbox-Elemente
    const lightboxImage = document.querySelector("#photo-lightbox-image");
    const closeButton = document.querySelector("#photo-lightbox-close");
    const prevButton = document.querySelector("#photo-lightbox-prev");
    const nextButton = document.querySelector("#photo-lightbox-next");
    const counter = document.querySelector("#photo-lightbox-counter");

    if (!galleryItems.length || !lightboxImage || !closeButton || !prevButton || !nextButton || !counter) return;

    // Aktuell geöffnetes Bild
    let currentIndex = 0;

    // Merken, welches Element vor der Lightbox aktiv war
    let previousFocus = null;
    let previousOverflow = "";

    /* ======================================
       BILD ANZEIGEN
    ====================================== */

    function showImage(index) {

        // Index am Anfang/Ende wieder von vorne beginnen
        currentIndex = (index + galleryItems.length) % galleryItems.length;

        // Bild aus der Galerie übernehmen
        const image = galleryItems[currentIndex].querySelector("img");

        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;

        // Bildzähler aktualisieren
        counter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
    }


    /* ======================================
       LIGHTBOX ÖFFNEN
    ====================================== */

    function openLightbox(index) {

        previousFocus = document.activeElement;
        previousOverflow = document.body.style.overflow;

        showImage(index);

        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");

        // Scrollen im Hintergrund verhindern
        document.body.style.overflow = "hidden";

        // Fokus auf Schliessen-Button setzen
        closeButton.focus();
    }


    /* ======================================
       LIGHTBOX SCHLIESSEN
    ====================================== */

    function closeLightbox() {

        // Fokus vor dem Ausblenden aus dem Dialog bewegen.
        if (previousFocus) previousFocus.focus();
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");

        // Hintergrund wieder scrollbar machen
        document.body.style.overflow = previousOverflow;

        // Bildquelle entfernen
        lightboxImage.removeAttribute("src");

        // Fokus zurücksetzen
        if (previousFocus) {
            previousFocus.focus();
        }
    }


    /* ======================================
       KLICK AUF GALERIEBILDER
    ====================================== */

    galleryItems.forEach((item, index) => {

        item.addEventListener("click", () => {
            openLightbox(index);
        });

    });


    /* ======================================
       NAVIGATION
    ====================================== */

    prevButton.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    nextButton.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    closeButton.addEventListener("click", closeLightbox);


    /* ======================================
       KLICK AUF DUNKLEN HINTERGRUND
    ====================================== */

    lightbox.addEventListener("click", (event) => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });


    /* ======================================
       TASTATURSTEUERUNG
    ====================================== */

    document.addEventListener("keydown", (event) => {

        if (!lightbox.classList.contains("is-open")) return;

        // Fokus innerhalb des Dialogs halten.
        if (event.key === "Tab") {
            const controls = Array.from(lightbox.querySelectorAll("button:not([disabled])"));
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (!lightbox.contains(document.activeElement)) {
                event.preventDefault(); first.focus();
            } else if (event.shiftKey && document.activeElement === first) {
                event.preventDefault(); last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault(); first.focus();
            }
        }

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            showImage(currentIndex - 1);
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            showImage(currentIndex + 1);
        }

    });

});

/* ==========================================
   ANIMATIONEN – HERO UND SCROLL REVEAL
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Bei reduzierter Bewegung bleiben alle Inhalte unverändert.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const revealElements = document.querySelectorAll(".reveal");
    const heroElements = document.querySelectorAll(".hero-animate");

    if (!revealElements.length && !heroElements.length) return;
    if (!("IntersectionObserver" in window)) return;

    // Jedes Element nur einmal animieren.
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, {
        // Auch sehr hohe Textblöcke auf Smartphones sicher erfassen.
        threshold: 0,
        rootMargin: "0px"
    });

    revealElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) return;
        observer.observe(element);

        // Inhalte bei Tastaturnavigation sofort sichtbar machen.
        element.addEventListener("focusin", () => {
            element.classList.add("is-visible");
            observer.unobserve(element);
        });
    });

    // Erst nach erfolgreicher Einrichtung die CSS-Effekte aktivieren.
    document.documentElement.classList.add("js-animations");
});

/* ==========================================
   PRINTDESIGN – LIGHTBOX
   Öffnen, Schliessen und Fokusverwaltung.
========================================== */
document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.getElementById("print-lightbox");
    const image = document.getElementById("print-lightbox-image");
    const close = document.getElementById("print-lightbox-close");
    if (!dialog || !image || !close) return;

    let previousFocus = null;
    let previousOverflow = "";

    function closeDialog() {
        if (previousFocus) previousFocus.focus();
        dialog.classList.remove("is-open");
        dialog.setAttribute("aria-hidden", "true");
        image.removeAttribute("src");
        document.body.style.overflow = previousOverflow;
        if (previousFocus) previousFocus.focus();
    }

    document.querySelectorAll(".print-gallery-item").forEach((item) => {
        item.addEventListener("click", () => {
            const thumbnail = item.querySelector("img");
            if (!thumbnail) return;
            previousFocus = item;
            previousOverflow = document.body.style.overflow;
            image.src = thumbnail.currentSrc || thumbnail.src;
            image.alt = thumbnail.alt;
            dialog.classList.add("is-open");
            dialog.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            close.focus();
        });
    });

    close.addEventListener("click", closeDialog);
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeDialog();
    });
    document.addEventListener("keydown", (event) => {
        if (!dialog.classList.contains("is-open")) return;
        if (event.key === "Escape") closeDialog();
        if (event.key === "Tab") {
            event.preventDefault();
            close.focus();
        }
    });
});
