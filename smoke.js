 // ========================================
 // VINTAGE EXHAUST SMOKE
 // MPG Portfolio
 // Continuous independent animation
 // ========================================

(() => {
    "use strict";

    const imageWidth = 1301;
    const imageHeight = 2048;

    // Exhaust location on the original background image.
    const exhaustX = 0.875;
    const exhaustY = 0.765;

    const MAX_PARTICLES = 420;
    const SPAWN_INTERVAL = 0.035;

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

    function initialize() {
        if (!document.body) return;

        // Keep smoke above the background but behind page content.
        document.body.prepend(canvas);

        const context = canvas.getContext("2d");
        if (!context) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let pixelRatio = 1;

        let particles = [];
        let previousTime = null;
        let spawnAccumulator = 0;

        // Resize the canvas without restarting the animation.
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

        // Match the background image positioning.
        function getExhaustPosition() {
            const scale = Math.max(
                width / imageWidth,
                height / imageHeight
            );

            const renderedWidth = imageWidth * scale;
            const renderedHeight = imageHeight * scale;

            const mobile = width <= 768;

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

        // Generate smoke particles.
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

            const particle = {
                x: origin.x + (Math.random() - 0.5) * 30 * scale,
                y: origin.y + (Math.random() - 0.5) * 35 * scale,

                radius: radius * scale,
                growth: (45 + Math.random() * 75) * scale,

                driftX: (22 + Math.random() * 32) * scale,
                driftY: (30 + Math.random() * 38) * scale,

                wobbleX: Math.random() * Math.PI * 2,
                wobbleY: Math.random() * Math.PI * 2,

                wobbleSpeed: 0.5 + Math.random() * 1.2,

                opacity,
                life: 0,
                maxLife: lifetime
            };

            return isValidParticle(particle) ? particle : null;
        }

        // Reject invalid particle calculations.
        function isValidParticle(particle) {
            return Object.values(particle).every(
                value => Number.isFinite(value)
            ) &&
            particle.maxLife > 0 &&
            particle.radius > 0;
        }

        // Keep opacity safely within the valid color range.
        function safeOpacity(value) {
            if (!Number.isFinite(value)) return 0;

            return Math.max(0, Math.min(1, value));
        }

        // Draw a soft, expanding smoke cloud.
        function drawParticle(particle) {
            if (!isValidParticle(particle)) return;

            const progress = safeOpacity(
                particle.life / particle.maxLife
            );

            const fadeIn = Math.min(progress * 2.5, 1);
            const fadeOut = Math.pow(1 - progress, 0.8);

            const alpha = safeOpacity(
                particle.opacity * fadeIn * fadeOut
            );

            if (alpha <= 0.001) return;

            const radius =
                particle.radius + particle.growth * progress;

            if (!Number.isFinite(radius) || radius <= 0) return;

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

            if (
                !Number.isFinite(centerX) ||
                !Number.isFinite(centerY)
            ) return;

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
                `rgba(235, 235, 230, ${safeOpacity(alpha * 0.95)})`
            );

            gradient.addColorStop(
                0.58,
                `rgba(195, 196, 192, ${safeOpacity(alpha * 0.78)})`
            );

            gradient.addColorStop(
                0.82,
                `rgba(160, 163, 160, ${safeOpacity(alpha * 0.35)})`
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

        // Draw the exhaust source.
        function drawExhaustCore(origin) {
            if (
                !Number.isFinite(origin.x) ||
                !Number.isFinite(origin.y) ||
                !Number.isFinite(origin.scale)
            ) return;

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

        // Main animation loop.
        function animate(time) {
            try {
                const delta = previousTime === null
                    ? 0
                    : Math.min(
                        Math.max((time - previousTime) / 1000, 0),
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

                    const particle = createParticle(origin);

                    if (particle) {
                        particles.push(particle);
                    }
                }

                // Update and draw particles.
                particles = particles.filter(particle => {
                    if (!isValidParticle(particle)) {
                        return false;
                    }

                    particle.life += delta;

                    particle.x += particle.driftX * delta;
                    particle.y -= particle.driftY * delta;

                    if (!isValidParticle(particle)) {
                        return false;
                    }

                    drawParticle(particle);

                    return particle.life < particle.maxLife;
                });

            } catch (error) {
                // A drawing error must not permanently stop animation.
                console.warn(
                    "MPG smoke drawing error:",
                    error
                );

            } finally {
                // Always schedule the next animation frame.
                window.requestAnimationFrame(animate);
            }
        }

        // Initial canvas setup.
        resizeCanvas();

        // Resizing does not restart the animation.
        window.addEventListener(
            "resize",
            resizeCanvas,
            { passive: true }
        );

        // Start one continuous animation loop.
        window.requestAnimationFrame(animate);
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    } else {
        initialize();
    }

})();
