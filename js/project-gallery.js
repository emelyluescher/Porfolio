document.querySelectorAll(".project-viewer").forEach((viewer) => {
    const gallery = viewer.querySelector(".project-image");
    const slides = Array.from(gallery.querySelectorAll(".project-slide"));
    const previous = viewer.querySelector(".project-arrow.previous");
    const next = viewer.querySelector(".project-arrow.next");

    if (slides.length === 0) return;

    let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    if (activeIndex < 0) activeIndex = 0;

    const showSlide = (index) => {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeIndex;
            slide.classList.toggle("is-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
        });
    };

    previous.hidden = slides.length < 2;
    next.hidden = slides.length < 2;
    previous.addEventListener("click", () => showSlide(activeIndex - 1));
    next.addEventListener("click", () => showSlide(activeIndex + 1));
    showSlide(activeIndex);
});
