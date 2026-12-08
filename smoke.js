// ========================================
// VINTAGE EXHAUST SMOKE
// MPG Portfolio
// Responsive continuous smoke plume
// ========================================

(() => {
    "use strict";

    const imageWidth = 1301;
    const imageHeight = 2048;

    // Preserve the approved exhaust placement.
    const exhaustX = 0.875;
    const exhaustY = 0.765;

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
        if (!document.body) return;

        // Place the canvas inside the page content stacking layer.
        // This keeps smoke above the background but behind the content.
        const pageContent = document.querySelector(".page-content");

        if (!pageContent) return;

        pageContent.prepend(canvas);

        const context = canvas.getContext("2d");
        if (!context) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let pixelRatio = 1;

        let particles = [];
        let previousTime = 0;
        let spawnAccumulator = 0;
        let animationFrame = null;

        const MAX_PARTICLES = 420;
        const SPAWN_INTERVAL = 0.035;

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

        // Match the CSS background position on desktop and mobile.
        function getExhaustPosition() {
            const scale = Math.max(
                width / imageWidth,
                height / imageHeight
            );

            const renderedWidth = imageWidth * scale;
            const renderedHeight = imageHeight * scale;

            const mobile = width <= 768;

            // CSS uses center on desktop and 100% on mobile.
            const horizontalPosition = mobile ? 1.0 : 0.5;
            const verticalPosition = 0.68;

            const offsetX =
                (width - renderedWidth) * horizontalPosition;

            const offsetY =
                (height - renderedHeight) * verticalPosition;

            return {
                x: offsetX + imageWidth * exhaustX * scale,
                y: offsetY + imageHeight * exhaustY * scale,
                scale
            };
        }

        // Generate clouds of different sizes and densities.
        function createParticle(origin) {
            const type = Math.random();
            const scale = origin.scale;

            let radius;
            let opacity;
            let lifetime;

            if (type < 0.25) {
                radius = 22 + Math.random() * 24;
                opacity = 0.19 + Math.random() * 0.10;
                lifetime = 8 + Math.random() * 3;
            } else if (type < 0.75) {
                radius = 38 + Math.random() * 38;
                opacity = 0.14 + Math.random() * 0.10;
                lifetime = 9 + Math.random() * 3;
            } else {
                radius = 60 + Math.random() * 50;
                opacity = 0.10 + Math.random() * 0.09;
                lifetime = 10 + Math.random() * 3;
            }

            return {
                x: origin.x + (Math.random() - 0.5) * 30 * scale,
                y: origin.y + (Math.random() - 0.5) * 35 * scale,

                radius: radius * scale,
                growth: (45 + Math.random() * 75) * scale,

                // Diagonal movement toward the upper right.
                driftX: (22 + Math.random() * 32) * scale,
                driftY: (30 + Math.random() * 38) * scale,

                wobbleX: Math.random() * Math.PI * 2,
                wobbleY: Math.random() * Math.PI * 2,

                wobbleSpeed: 0.5 + Math.random() * 1.2,

                opacity,
                life: 0,
                maxLife: lifetime
            };
        }

        // Draw a soft, expanding smoke cloud.
        function drawParticle(particle) {
            const progress = particle.life / particle.maxLife;

            const fadeIn = Math.min(progress * 2.5, 1);
            const fadeOut = Math.pow(1 - progress, 0.8);

            const alpha =
                particle.opacity * fadeIn * fadeOut;

            if (alpha <= 0.001) return;

            const radius =
                particle.radius + particle.growth * progress;

            const wobbleX = Math.sin(
                particle.wobbleX +
                particle.life * particle.wobbleSpeed
            ) * radius * 0.16;

            const wobbleY = Math.cos(
                particle.wobbleY +
                particle.life * 0.85
            ) * radius * 0.12;

            const centerX = particle.x + wobbleX;
            const centerY = particle.y + wobbleY;

            const gradient = context.createRadialGradient(
                centerX - radius * 0.15,
                centerY - radius * 0.15,
                radius * 0.04,
                centerX,
                centerY,
                radius
            );

            gradient.addColorStop(
                0,
                `rgba(248, 247, 243, ${alpha})`
            );

            gradient.addColorStop(
                0.28,
                `rgba(235, 235, 230, ${alpha * 0.95})`
            );

            gradient.addColorStop(
                0.58,
                `rgba(195, 196, 192, ${alpha * 0.78})`
            );

            gradient.addColorStop(
                0.82,
                `rgba(160, 163, 160, ${alpha * 0.35})`
            );

            gradient.addColorStop(
                1,
                "rgba(160, 163, 160, 0)"
            );

            context.fillStyle = gradient;
            context.beginPath();

            context.ellipse(
                centerX,
                centerY,
                radius * 1.4,
                radius,
                -0.22,
                0,
                Math.PI * 2
            );

            context.fill();
        }

        // Keep the exhaust source continuously visible.
        function drawExhaustCore(origin) {
            const radius = 42 * origin.scale;

            const gradient = context.createRadialGradient(
                origin.x,
                origin.y,
                2,
                origin.x,
                origin.y,
                radius
            );

            gradient.addColorStop(
                0,
                "rgba(248, 247, 243, 0.28)"
            );

            gradient.addColorStop(
                0.4,
                "rgba(220, 220, 215, 0.18)"
            );

            gradient.addColorStop(
                1,
                "rgba(180, 182, 178, 0)"
            );

            context.fillStyle = gradient;
            context.beginPath();

            context.arc(
                origin.x,
                origin.y,
                radius,
                0,
                Math.PI * 2
            );

            context.fill();
        }

        // Static effect for reduced-motion preferences.
        function drawStaticSmoke() {
            const origin = getExhaustPosition();

            for (let i = 0; i < 18; i++) {
                const radius = (25 + i * 9) * origin.scale;

                const x = origin.x + i * 15 * origin.scale;
                const y = origin.y - i * 13 * origin.scale;

                const gradient = context.createRadialGradient(
                    x,
                    y,
                    0,
                    x,
                    y,
                    radius
                );

                gradient.addColorStop(
                    0,
                    "rgba(241, 241, 235, 0.13)"
                );

                gradient.addColorStop(
                    0.65,
                    "rgba(190, 192, 188, 0.07)"
                );

                gradient.addColorStop(
                    1,
                    "rgba(170, 172, 168, 0)"
                );

                context.fillStyle = gradient;
                context.beginPath();

                context.arc(
                    x,
                    y,
                    radius,
                    0,
                    Math.PI * 2
                );

                context.fill();
            }
        }

        // Continuous animation loop.
        function animate(time) {
            const delta = Math.min(
                (time - previousTime) / 1000 || 0,
                0.05
            );

            previousTime = time;

            context.clearRect(0, 0, width, height);

            const origin = getExhaustPosition();

            drawExhaustCore(origin);

            // Continuously generate replacement smoke.
            spawnAccumulator += delta;

            while (spawnAccumulator >= SPAWN_INTERVAL) {
                spawnAccumulator -= SPAWN_INTERVAL;

                if (particles.length >= MAX_PARTICLES) {
                    particles.shift();
                }

                particles.push(createParticle(origin));
            }

            // Update and draw all smoke clouds.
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
                context.clearRect(0, 0, width, height);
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

        if (typeof reduceMotion.addEventListener === "function") {
            reduceMotion.addEventListener("change", restart);
        }

        restart();
    }
})();
