// ========================================
// SCROLL REVEAL ANIMATION
// MPG Portfolio
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const main = document.querySelector("main");

    if (!main) return;

    function getSections() {
        return main.querySelectorAll("section");
    }

    // Respect reduced-motion accessibility preferences
    if (prefersReducedMotion) {
        getSections().forEach(section => {
            section.classList.add("is-visible");
        });
        return;
    }

    document.documentElement.classList.add("reveal-ready");

    // Observe sections entering and leaving the screen
    const revealObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    // Fade in when entering the screen
                    entry.target.classList.add("is-visible");
                } else {
                    // Fade out when leaving the screen
                    entry.target.classList.remove("is-visible");
                }

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    // Observe all content sections
    function observeSections() {
        getSections().forEach(section => {

            if (!section.dataset.revealObserved) {
                section.dataset.revealObserved = "true";
                revealObserver.observe(section);
            }

        });
    }

    observeSections();

    // Detect dynamically added sections
    const contentObserver = new MutationObserver(() => {
        observeSections();
    });

    contentObserver.observe(main, {
        childList: true,
        subtree: true
    });

});
