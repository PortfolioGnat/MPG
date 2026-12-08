// ========================================
// VINTAGE EXHAUST SMOKE
// MPG Portfolio
// Continuous, layered exhaust effect
// ========================================

(() => {
    "use strict";

    const imageWidth = 1024;
    const imageHeight = 1820;

    // Exhaust location in the original background photograph.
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

        const MAX_PARTICLES = 220;
        const SPAWN_INTERVAL = 0.045;

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;

            pixelRatio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);

            context.setTransform(
                pixelRatio,
                0,
                0,
                pixelRatio,
                0,
                0
            );
        }

        // Match the background's cover scaling and 68% positioning.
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

        // Create a new soft smoke cloud.
        function createParticle(origin) {
            const largeCloud = Math.random() > 0.72;

            return {
                x: origin.x + Math.random() * 12,
                y: origin.y + (Math.random() - 0.5) * 10,

                radius: largeCloud
                    ? 20 + Math.random() * 15
                    : 11 + Math.random() * 15,

                growth: largeCloud
                    ? 28 + Math.random() * 25
                    : 15 + Math.random() * 25,

                driftX: 13 + Math.random() * 22,
                driftY: 10 + Math.random() * 18,

                horizontalWobble: Math.random() * Math.PI * 2,
                verticalWobble: Math.random() * Math.PI * 2,

                wobbleSpeed: 0.7 + Math.random() * 0.7,

                opacity: largeCloud
                    ? 0.09 + Math.random() * 0.045
                    : 0.075 + Math.random() * 0.055,

                life: 0,
                maxLife: 5 + Math.random() * 3
            };
        }

        // Draw a soft, expanding smoke cloud.
        function drawParticle(particle) {
            const progress = particle.life / particle.maxLife;

            const fadeIn = Math.min(progress * 4, 1);
            const fadeOut = Math.pow(1 - progress, 1.45);

            const alpha =
                particle.opacity * fadeIn * fadeOut;

            if (alpha <= 0.001) return;

            const radius =
                particle.radius + particle.growth * progress;

            const wobbleX = Math.sin(
                particle.horizontalWobble +
                particle.life * particle.wobbleSpeed
            ) * 9;

            const wobbleY = Math.cos(
                particle.verticalWobble +
                particle.life * 0.9
            ) * 5;

            const centerX = particle.x + wobbleX;
            const centerY = particle.y + wobbleY;

            const gradient = context.createRadialGradient(
                centerX,
                centerY,
                0,
                centerX,
                centerY,
                radius
            );

            gradient.addColorStop(
                0,
                `rgba(241, 235, 221, ${alpha})`
            );

            gradient.addColorStop(
                0.35,
                `rgba(241, 235, 221, ${alpha * 0.78})`
            );

            gradient.addColorStop(
                0.7,
                `rgba(216, 208, 184, ${alpha * 0.42})`
            );

            gradient.addColorStop(
                1,
                "rgba(216, 208, 184, 0)"
            );

            context.fillStyle = gradient;

            context.beginPath();

            context.ellipse(
                centerX,
                centerY,
                radius * 1.35,
                radius * 0.9,
                -0.2,
                0,
                Math.PI * 2
            );

            context.fill();
        }

        // A subtle static effect for reduced-motion preferences.
        function drawStaticSmoke() {
            const origin = getExhaustPosition();

            for (let i = 0; i < 6; i++) {
                const radius = 15 + i * 6;

                const gradient = context.createRadialGradient(
                    origin.x + i * 8,
                    origin.y - i * 5,
                    0,
                    origin.x + i * 8,
                    origin.y - i * 5,
                    radius
                );

                gradient.addColorStop(
                    0,
                    "rgba(241, 235, 221, 0.07)"
                );

                gradient.addColorStop(
                    1,
                    "rgba(216, 208, 184, 0)"
                );

                context.fillStyle = gradient;

                context.beginPath();

                context.arc(
                    origin.x + i * 8,
                    origin.y - i * 5,
                    radius,
                    0,
                    Math.PI * 2
                );

                context.fill();
            }
        }

        function animate(time) {
            const delta = Math.min(
                (time - previousTime) / 1000 || 0,
                0.05
            );

            previousTime = time;

            context.clearRect(
                0,
                0,
                width,
                height
            );

            const origin = getExhaustPosition();

            spawnAccumulator += delta;

            // Continuously generate new smoke particles.
            while (
                spawnAccumulator >= SPAWN_INTERVAL &&
                particles.length < MAX_PARTICLES
            ) {
                particles.push(createParticle(origin));
                spawnAccumulator -= SPAWN_INTERVAL;
            }

            // Update and draw all existing smoke particles.
            particles = particles.filter(particle => {
                particle.life += delta;

                particle.x += particle.driftX * delta;
                particle.y -= particle.driftY * delta;

                drawParticle(particle);

                return particle.life < particle.maxLife;
            });

            animationFrame =
                window.requestAnimationFrame(animate);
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
                context.clearRect(
                    0,
                    0,
                    width,
                    height
                );

                drawStaticSmoke();
                return;
            }

            animationFrame =
                window.requestAnimationFrame(animate);
        }

        window.addEventListener(
            "resize",
            restart,
            { passive: true }
        );

        if (
            typeof reduceMotion.addEventListener === "function"
        ) {
            reduceMotion.addEventListener(
                "change",
                restart
            );
        }

        restart();
    }
})();
