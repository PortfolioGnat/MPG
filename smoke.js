// ========================================
// VINTAGE EXHAUST SMOKE
// MPG Portfolio
// ========================================

(() => {
    "use strict";

    const imageWidth = 1024;
    const imageHeight = 1820;

    // Approximate exhaust location in the supplied background photograph.
    // Coordinates are percentages of the original image.
    const exhaustX = 0.865;
    const exhaustY = 0.700;

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const canvas = document.createElement("canvas");
    canvas.id = "mpg-exhaust-smoke";
    canvas.setAttribute("aria-hidden", "true");

    Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: "0"
    });

    document.addEventListener("DOMContentLoaded", initialize);

    function initialize() {
        if (!document.body || !canvas.getContext) return;

        document.body.prepend(canvas);

        const context = canvas.getContext("2d");
        if (!context) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let pixelRatio = 1;
        let particles = [];
        let previousTime = 0;
        let spawnAccumulator = 0;
        let animationFrame = null;

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);

            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        }

        // Match CSS background-size: cover and background-position: center 68%.
        function getExhaustPosition() {
            const scale = Math.max(
                width / imageWidth,
                height / imageHeight
            );

            const renderedWidth = imageWidth * scale;
            const renderedHeight = imageHeight * scale;

            const offsetX = (width - renderedWidth) * 0.5;
            const offsetY = (height - renderedHeight) * 0.68;

            return {
                x: offsetX + imageWidth * exhaustX * scale,
                y: offsetY + imageHeight * exhaustY * scale
            };
        }

        function createParticle(origin) {
            const spread = Math.random() * 9;

            return {
                x: origin.x + spread,
                y: origin.y + (Math.random() - 0.5) * 5,
                radius: 7 + Math.random() * 9,
                growth: 5 + Math.random() * 9,
                driftX: 10 + Math.random() * 13,
                driftY: 13 + Math.random() * 15,
                wobble: Math.random() * Math.PI * 2,
                opacity: 0.10 + Math.random() * 0.07,
                life: 0,
                maxLife: 3.8 + Math.random() * 2.2
            };
        }

        function drawParticle(particle) {
            const progress = particle.life / particle.maxLife;
            const fadeIn = Math.min(progress * 5, 1);
            const fadeOut = Math.pow(1 - progress, 1.6);
            const alpha = particle.opacity * fadeIn * fadeOut;

            if (alpha <= 0.001) return;

            const radius = particle.radius + particle.growth * progress;
            const wobble = Math.sin(
                particle.wobble + particle.life * 1.4
            ) * 5;

            const gradient = context.createRadialGradient(
                particle.x + wobble,
                particle.y,
                0,
                particle.x + wobble,
                particle.y,
                radius
            );

            gradient.addColorStop(0, `rgba(241, 235, 221, ${alpha})`);
            gradient.addColorStop(0.55, `rgba(216, 208, 184, ${alpha * 0.55})`);
            gradient.addColorStop(1, "rgba(216, 208, 184, 0)");

            context.fillStyle = gradient;
            context.beginPath();
            context.ellipse(
                particle.x + wobble,
                particle.y,
                radius * 1.15,
                radius * 0.78,
                -0.22,
                0,
                Math.PI * 2
            );
            context.fill();
        }

        function drawStaticSmoke() {
            const origin = getExhaustPosition();

            for (let i = 0; i < 3; i++) {
                const radius = 13 + i * 5;
                const gradient = context.createRadialGradient(
                    origin.x + i * 7,
                    origin.y - i * 5,
                    0,
                    origin.x + i * 7,
                    origin.y - i * 5,
                    radius
                );

                gradient.addColorStop(0, "rgba(241, 235, 221, 0.055)");
                gradient.addColorStop(1, "rgba(216, 208, 184, 0)");

                context.fillStyle = gradient;
                context.beginPath();
                context.arc(
                    origin.x + i * 7,
                    origin.y - i * 5,
                    radius,
                    0,
                    Math.PI * 2
                );
                context.fill();
            }
        }

        function animate(time) {
            const delta = Math.min((time - previousTime) / 1000 || 0, 0.05);
            previousTime = time;

            context.clearRect(0, 0, width, height);

            const origin = getExhaustPosition();
            spawnAccumulator += delta;

            // A gentle, steady stream of small wisps.
            while (spawnAccumulator >= 0.16) {
                particles.push(createParticle(origin));
                spawnAccumulator -= 0.16;
            }

            particles = particles.filter(particle => {
                particle.life += delta;
                particle.x += particle.driftX * delta;
                particle.y -= particle.driftY * delta;

                drawParticle(particle);
                return particle.life < particle.maxLife;
            });

            animationFrame = window.requestAnimationFrame(animate);
        }

        function restart() {
            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

            resizeCanvas();
            particles = [];
            previousTime = 0;
            spawnAccumulator = 0;

            if (reduceMotion.matches) {
                context.clearRect(0, 0, width, height);
                drawStaticSmoke();
                return;
            }

            animationFrame = window.requestAnimationFrame(animate);
        }

        window.addEventListener("resize", restart, { passive: true });

        if (typeof reduceMotion.addEventListener === "function") {
            reduceMotion.addEventListener("change", restart);
        }

        restart();
    }
})();
