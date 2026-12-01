const loadingScreen = document.querySelector(".loading-screen");
const loadingPercent = document.querySelector(".loading-screen__percent");
const loadingProgress = document.querySelector(".loading-screen__track");

if (loadingScreen) {
    const page = document.documentElement;
    let progressTimer;

    // Kurze Ladezeiten zeigen keine blitzende Ladefläche.
    const showTimer = window.setTimeout(() => {
        page.classList.add("is-loading");

        // Die Zahl ist eine Schätzung und wartet bei 95 Prozent auf das Ladeereignis.
        progressTimer = window.setInterval(() => {
            loadingProgress.value = Math.min(loadingProgress.value + 1, 95);
            loadingPercent.textContent = `ca. ${loadingProgress.value}%`;

            if (loadingProgress.value === 95) window.clearInterval(progressTimer);
        }, 80);
    }, 120);

    function hideLoadingScreen() {
        window.clearTimeout(showTimer);
        window.clearInterval(progressTimer);

        // Ist die Seite schon fertig, muss keine Ladefläche eingeblendet werden.
        if (!page.classList.contains("is-loading")) return;

        loadingProgress.value = 100;
        loadingPercent.textContent = "100%";
        loadingScreen.classList.add("is-hidden");
        window.setTimeout(() => {
            loadingScreen.hidden = true;
            page.classList.remove("is-loading");
        }, 180);
    }

    const pageLoaded = document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

    // Die Ladefläche verschwindet erst, wenn auch die eigene Schrift geladen ist.
    Promise.all([pageLoaded, document.fonts.ready]).then(hideLoadingScreen);
}
