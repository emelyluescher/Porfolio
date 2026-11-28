document.querySelectorAll(".project-viewer").forEach((viewer) => {
    const gallery = viewer.querySelector(".project-image");
    const swiperElement = gallery.querySelector(".swiper");
    const slideContainer = swiperElement || gallery;
    const slides = Array.from(slideContainer.querySelectorAll(".project-slide"));
    const pagination = viewer.querySelector(".slide-pagination");

    if (slides.length === 0 || !pagination) return;

    // Swiper übernimmt Ziehen, Tastatur und Mausrad für Galerien mit swiper-wrapper.
    if (swiperElement) {
        new Swiper(swiperElement, {
            // Mit mehreren Bildern läuft die Galerie am Ende wieder von vorn.
            loop: slides.length > 1,
            // Eine Gruppe enthält genau eine Folie pro Wechsel.
            slidesPerGroup: 1,
            // Mausrad und Trackpad steuern die Galerie nur bei horizontalem Scrollen.
            mousewheel: {
                forceToAxis: true,
                // Mehrere Scroll-Ereignisse derselben Geste lösen keinen schnellen Sprung aus.
                thresholdTime: 700
            },
            keyboard: {
                enabled: true,
                onlyInViewport: true
            },
            pagination: {
                el: pagination,
                type: "fraction",
                renderFraction: (currentClass, totalClass) =>
                    `<span class="${currentClass}"></span>/<span class="${totalClass}"></span>`
            }
        });
        return;
    }

    let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    if (activeIndex < 0) activeIndex = 0;

    const numbers = slides.map((_, index) => {
        const button = document.createElement("button");
        button.className = "slide-number";
        button.type = "button";
        button.textContent = String(index + 1);
        button.setAttribute("aria-label", `Bild ${index + 1} anzeigen`);
        button.addEventListener("click", () => showSlide(index));
        pagination.append(button);
        return button;
    });

    function showSlide(index) {
        activeIndex = index;
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeIndex;
            slide.classList.toggle("is-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
            numbers[slideIndex].setAttribute("aria-current", String(isActive));
        });
    }

    showSlide(activeIndex);
});

