 // ========================================
 // VINTAGE EXHAUST SMOKE
 // MPG Portfolio
 // Dense, continuous rolling smoke
 // ========================================

(() => {
    "use strict";

    // Actual dimensions of mpg-background.jpg
    const imageWidth = 1301;
    const imageHeight = 2048;

    // Adjusted exhaust position on the rear of the car.
    const exhaustX = 0.875;
    const exhaustY = 0.84;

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

        const MAX_PARTICLES = 420;
        const SPAWN_INTERVAL = 0.025;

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

        // Match the background's CSS cover and 68% positioning.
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
                y: offsetY + imageHeight * exhaustY * scale,
                scale
            };
        }

        // Create large overlapping clouds.
        function createParticle(origin) {
            const scale = origin.scale;

            const cloudType = Math.random();

            let radius;
            let opacity;
            let lifetime;

            if (cloudType < 0.25) {
                // Dense smoke close to the exhaust.
                radius = 22 + Math.random() * 20;
                opacity = 0.17 + Math.random() * 0.09;
                lifetime = 5 + Math.random() * 2;
            } else if (cloudType < 0.75) {
                // Main rolling smoke clouds.
                radius = 35 + Math.random() * 32;
                opacity = 0.12 + Math.random() * 0.09;
                lifetime = 6 + Math.random() * 3;
            } else {
                // Larger clouds that spread outward.
                radius = 55 + Math.random() * 35;
                opacity = 0.08 + Math.random() * 0.07;
                lifetime = 7 + Math.random() * 3;
            }

            return {
                x: origin.x + Math.random() * 18 * scale,
                y: origin.y + (Math.random() - 0.5) * 22 * scale,

                radius: radius * scale,
                growth: (30 + Math.random() * 45) * scale,

                driftX: (10 + Math.random() * 25) * scale,
                driftY: (8 + Math.random() * 19) * scale,

                wobbleX: Math.random() * Math.PI * 2,
                wobbleY: Math.random() * Math.PI * 2,

                wobbleSpeed: 0.5 + Math.random() * 1.1,

                opacity,
                life: 0,
                maxLife: lifetime
            };
        }

        // Draw a soft, layered smoke cloud.
        function drawParticle(particle) {
            const progress = particle.life / particle.maxLife;

            const fadeIn = Math.min(progress * 3.5, 1);
            const fadeOut = Math.pow(1 - progress, 1.25);

            const alpha =
                particle.opacity * fadeIn * fadeOut;

            if (alpha <= 0.001) return;

            const radius =
                particle.radius + particle.growth * progress;

            const wobbleX = Math.sin(
                particle.wobbleX +
                particle.life * particle.wobbleSpeed
            ) * radius * 0.13;

            const wobbleY = Math.cos(
                particle.wobbleY +
                particle.life * 0.8
            ) * radius * 0.09;

            const centerX = particle.x + wobbleX;
            const centerY = particle.y + wobbleY;

            // Several overlapping gradients create a fuller cloud.
            const gradient = context.createRadialGradient(
                centerX - radius * 0.12,
                centerY - radius * 0.12,
                radius * 0.05,
                centerX,
                centerY,
                radius
            );

            gradient.addColorStop(
                0,
                `rgba(248, 246, 240, ${alpha})`
            );

            gradient.addColorStop(
                0.28,
                `rgba(235, 233, 226, ${alpha * 0.92})`
            );

            gradient.addColorStop(
                0.58,
                `rgba(194, 194, 188, ${alpha * 0.72})`
            );

            gradient.addColorStop(
                0.82,
                `rgba(166, 166, 160, ${alpha * 0.30})`
            );

            gradient.addColorStop(
                1,
                "rgba(166, 166, 160, 0)"
            );

            context.fillStyle = gradient;
            context.beginPath();

            context.ellipse(
                centerX,
                centerY,
                radius * 1.35,
                radius * 0.95,
                -0.18,
                0,
                Math.PI * 2
            );

            context.fill();
        }

        // Draw a continuous plume at the exhaust itself.
        function drawExhaustCore(origin) {
            const radius = 34 * origin.scale;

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
                "rgba(248, 246, 240, 0.22)"
            );

            gradient.addColorStop(
                0.4,
                "rgba(220, 220, 214, 0.14)"
            );

            gradient.addColorStop(
                1,
                "rgba(190, 190, 184, 0)"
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

        function drawStaticSmoke() {
            const origin = getExhaustPosition();

            for (let i = 0; i < 9; i++) {
                const radius = (20 + i * 9) * origin.scale;

                const gradient = context.createRadialGradient(
                    origin.x + i * 8 * origin.scale,
                    origin.y - i * 4 * origin.scale,
                    0,
                    origin.x + i * 8 * origin.scale,
                    origin.y - i * 4 * origin.scale,
                    radius
                );

                gradient.addColorStop(
                    0,
                    "rgba(241, 235, 221, 0.12)"
                );

                gradient.addColorStop(
                    1,
                    "rgba(190, 190, 184, 0)"
                );

                context.fillStyle = gradient;
                context.beginPath();

                context.arc(
                    origin.x + i * 8 * origin.scale,
                    origin.y - i * 4 * origin.scale,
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

            context.clearRect(0, 0, width, height);

            const origin = getExhaustPosition();

            // Keep the smoke source continuously visible.
            drawExhaustCore(origin);

            // Constantly generate new clouds.
            spawnAccumulator += delta;

            while (
                spawnAccumulator >= SPAWN_INTERVAL &&
                particles.length < MAX_PARTICLES
            ) {
                particles.push(createParticle(origin));
                spawnAccumulator -= SPAWN_INTERVAL;
            }

            // Move, expand, and fade every cloud.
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
