document.querySelectorAll(".project-viewer").forEach((viewer) => {
    const gallery = viewer.querySelector(".project-image");
    const swiperElement = gallery.querySelector(".swiper");
    const slideContainer = swiperElement || gallery;
    const slides = Array.from(slideContainer.querySelectorAll(".project-slide"));
    const pagination = viewer.querySelector(".slide-pagination");

    if (slides.length === 0 || !pagination) return;

    // Swiper steuert Ziehen und Tastatur; die Pfeilbereiche kommen aus diesem Skript.
    if (swiperElement) {
        const swiper = new Swiper(swiperElement, {
            // Mit mehreren Bildern läuft die Galerie am Ende wieder von vorn.
            loop: slides.length > 1,
            // Eine Gruppe enthält genau eine Folie pro Wechsel.
            slidesPerGroup: 1,
            // 400 ms hält den Wechsel flüssig und lässt ihn zügiger enden.
            speed: 400,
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

        if (slides.length > 1) {
            let advanceTimer;
            let userInteracted = false;
            let hintMessage;

            const stopAutomaticAdvance = () => {
                userInteracted = true;
                window.clearTimeout(advanceTimer);
                hintMessage?.remove();
                hintMessage = null;
            };

            // Klicks und Touchbedienung stoppen den Timer und entfernen den Hinweis.
            window.addEventListener("pointerdown", stopAutomaticAdvance, { once: true });
            swiper.on("touchStart", stopAutomaticAdvance);
            document.addEventListener("click", stopAutomaticAdvance, { once: true });

            // Jede Tastatureingabe stoppt den Timer und blendet den Hinweis aus.
            window.addEventListener("keydown", () => {
                stopAutomaticAdvance();
            });

            // Erst nach dem Laden der Inhaltsseite startet die zweisekündige Wartezeit.
            const scheduleImageAdvance = () => {
                if (userInteracted) return;

                advanceTimer = window.setTimeout(() => {
                    if (userInteracted) return;

                    hintMessage = document.createElement("div");
                    hintMessage.className = "gallery-hint";
                    hintMessage.setAttribute("role", "status");
                    hintMessage.setAttribute("aria-live", "polite");
                    hintMessage.textContent = "Click left or right!";
                    gallery.append(hintMessage);

                    // Der automatische Wechsel und der Hinweis starten gleichzeitig.
                    swiper.slideNext();
                }, 2000);
            };
            if (document.readyState === "complete") scheduleImageAdvance();
            else window.addEventListener("load", scheduleImageAdvance, { once: true });

            // Der Klickbereich lässt oben und unten Platz für die Angaben neben dem Bild.
            const getDirection = (event) => {
                const imageBounds = gallery.getBoundingClientRect();
                const freeEdge = imageBounds.height * 0.08;
                if (event.clientY < imageBounds.top + freeEdge
                    || event.clientY > imageBounds.bottom - freeEdge) return 0;
                return event.clientX < window.innerWidth / 2 ? -1 : 1;
            };

            const cursor = document.createElement("span");
            cursor.className = "gallery-cursor";
            cursor.setAttribute("aria-hidden", "true");
            document.body.append(cursor);

            const hideCursor = () => document.body.classList.remove("has-gallery-cursor");

            document.addEventListener("pointermove", (event) => {
                if (event.pointerType !== "mouse") {
                    hideCursor();
                    return;
                }

                const direction = getDirection(event);
                if (!direction) {
                    hideCursor();
                    return;
                }

                cursor.textContent = direction < 0 ? "←" : "→";
                cursor.style.left = `${event.clientX}px`;
                cursor.style.top = `${event.clientY}px`;
                document.body.classList.add("has-gallery-cursor");
            }, { passive: true });

            document.addEventListener("pointerout", (event) => {
                if (!event.relatedTarget) hideCursor();
            });
            window.addEventListener("blur", hideCursor);

            // Klicks wechseln das Bild; Wischgesten bleiben Swipers eigene Bedienung.
            document.addEventListener("click", (event) => {
                if (event.defaultPrevented || event.detail === 0) return;

                const target = event.target instanceof Element ? event.target : null;
                if (target?.closest("a, button, input, textarea, select, .project-copy, .project-text, .project-format, .project-year, .slide-pagination, .site-header, .site-footer")) return;

                const direction = getDirection(event);
                if (!direction) return;

                stopAutomaticAdvance();
                if (direction < 0) swiper.slidePrev();
                else swiper.slideNext();
            });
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

