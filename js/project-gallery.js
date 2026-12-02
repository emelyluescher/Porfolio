document.querySelectorAll(".project-viewer").forEach((viewer) => {
    const gallery = viewer.querySelector(".project-image");
    const swiperElement = gallery.querySelector(".swiper");
    const slideContainer = swiperElement || gallery;
    const slides = Array.from(slideContainer.querySelectorAll(".project-slide"));
    const pagination = viewer.querySelector(".slide-pagination");
    const indicators = viewer.querySelector(".slide-indicators");

    if (slides.length === 0 || !pagination) return;

    // Swiper steuert Ziehen, Tastatur und horizontales Scrollen.
    if (swiperElement) {
        let indicatorButtons = [];

        // Punkte geben eine zusätzliche Übersicht und springen direkt zum Bild.
        if (indicators && slides.length > 1) {
            indicatorButtons = slides.map((_, index) => {
                const button = document.createElement("button");
                button.className = "slide-indicators__button";
                button.type = "button";
                button.setAttribute("aria-label", `Show image ${index + 1} of ${slides.length}`);
                button.addEventListener("click", () => swiper.slideToLoop(index));
                indicators.append(button);
                return button;
            });
        } else if (indicators) {
            indicators.hidden = true;
        }

        const swiper = new Swiper(swiperElement, {
            // Mit mehreren Bildern läuft die Galerie am Ende wieder von vorn.
            loop: slides.length > 1,
            // Eine Gruppe enthält genau eine Folie pro Wechsel.
            slidesPerGroup: 1,
            keyboard: {
                enabled: true,
                onlyInViewport: true
            },
            pagination: {
                el: pagination,
                type: "fraction",
                renderFraction: (currentClass, totalClass) =>
                    `<span class="${currentClass}"></span>/<span class="${totalClass}"></span>`
            },
            on: {
                slideChange(swiper) {
                    indicatorButtons.forEach((button, index) => {
                        button.setAttribute("aria-current", String(index === swiper.realIndex));
                    });
                },

                slideChangeTransitionEnd(swiper) {
                    const activeSlide = swiper.slides[swiper.activeIndex];

                    // Ein Video soll nicht weiterlaufen, wenn zu einem anderen Bild gewechselt wird.
                    swiper.slides.forEach((slide) => {
                        const video = slide.querySelector("video");
                        if (!video) return;

                        if (slide === activeSlide) {
                            video.play().catch(() => {});
                        } else {
                            video.pause();
                        }
                    });
                }
            }
        });

        // Trackpad-Swipes senden mehrere Ereignisse; sie sollen zusammen nur ein Bild wechseln.
        let wheelGestureLocked = false;
        let wheelResetTimer;

        swiperElement.addEventListener("wheel", (event) => {
            const horizontal = Math.abs(event.deltaX) > 0
                && Math.abs(event.deltaX) >= Math.abs(event.deltaY) * 0.5;
            if (!horizontal) return;

            event.preventDefault();

            if (!wheelGestureLocked) {
                wheelGestureLocked = true;
                if (event.deltaX > 0) swiper.slideNext();
                else swiper.slidePrev();
            }

            // Die nächste Geste ist erlaubt, sobald 80 ms lang kein Scrollereignis kam.
            window.clearTimeout(wheelResetTimer);
            wheelResetTimer = window.setTimeout(() => {
                wheelGestureLocked = false;
            }, 80);
        }, { passive: false });

        if (indicatorButtons.length > 0) {
            indicatorButtons[swiper.realIndex].setAttribute("aria-current", "true");
        }
        return;
    }

    let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    if (activeIndex < 0) activeIndex = 0;

    const numbers = slides.map((_, index) => {
        const button = document.createElement("button");
        button.className = "slide-number";
        button.type = "button";
        button.textContent = String(index + 1);
        button.setAttribute("aria-label", `Show image ${index + 1}`);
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

