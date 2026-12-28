/* ==========================================================================
   Tiger Bite — New Year
   Lenis smooth scroll · GSAP (ScrollTrigger + SplitText) · confetti + fireworks
   ========================================================================== */
(function () {
    "use strict";

    /* ---------- Common header / footer come from includes/header.js and includes/footer.js ---------- */
    function markActive() {
        var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
        document.querySelectorAll(".site-nav a, .menu-panel a, .footer__nav a").forEach(function (a) {
            if ((a.getAttribute("href") || "").toLowerCase() === page) {
                a.classList.add("active");
                a.setAttribute("aria-current", "page");
            }
        });
    }

    function init() {
    markActive();

    var doc = document.documentElement;
    var body = document.body;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var G = typeof window.gsap !== "undefined";
    if (G) gsap.registerPlugin(ScrollTrigger, SplitText);

    /* ---------- Smooth scroll ---------- */
    var lenis = null;
    if (!reduce && typeof window.Lenis !== "undefined") {
        lenis = new Lenis({ duration: 1.15, smoothWheel: true });
        if (G) {
            lenis.on("scroll", ScrollTrigger.update);
            gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
            gsap.ticker.lagSmoothing(0);
        } else {
            (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
        }
    }
    function lock() { body.classList.add("is-locked"); if (lenis) lenis.stop(); }
    function unlock() { body.classList.remove("is-locked"); if (lenis) lenis.start(); }
    function goTo(target) {
        if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -80 });
        else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
        else document.querySelector(target).scrollIntoView({ behavior: "smooth" });
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (e) {
            var id = a.getAttribute("href");
            if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); goTo(id); }
        });
    });

    /* ---------- Header + back to top ---------- */
    var header = document.querySelector(".site-header");
    var toTop = document.querySelector(".to-top");
    function onScroll() {
        var y = window.scrollY || doc.scrollTop;
        if (header) header.classList.toggle("is-scrolled", y > 30);
        if (toTop) toTop.classList.toggle("is-visible", y > window.innerHeight * 0.8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener("click", function () { goTo(0); });

    /* ---------- Mobile menu ---------- */
    var burger = document.querySelector(".burger");
    var panel = document.querySelector(".menu-panel");
    function setMenu(open) {
        body.classList.toggle("menu-open", open);
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        panel.setAttribute("aria-hidden", open ? "false" : "true");
        if (open) {
            lock();
            if (G && !reduce) gsap.fromTo(panel.querySelectorAll("li a, .social"), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, ease: "expo.out", stagger: .05, delay: .2 });
        } else unlock();
    }
    if (burger && panel) {
        burger.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
        panel.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
        window.addEventListener("resize", function () { if (window.innerWidth >= 1200 && body.classList.contains("menu-open")) setMenu(false); });
    }

    /* ---------- New Year party canvas (paused off-screen) ----------
       .party = fireworks on dark sections · .party--global = confetti cannons (page start + button clicks) */
    function Party(canvas) {
        var ctx = canvas.getContext("2d"), w = 0, h = 0, dpr = 1, running = false, raf = 0, last = 0;
        var COLORS = ["#f5c04a", "#ffe9ad", "#e1001a", "#0076be", "#7cc0ea"];
        var bits = [], sparks = [], next = 400;
        function rand(a, b) { return a + Math.random() * (b - a); }
        function pick() { return COLORS[Math.floor(Math.random() * COLORS.length)]; }
        function size() {
            var cw = canvas.clientWidth, ch = canvas.clientHeight, fresh = cw !== w;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = cw; h = ch;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (fresh) {
                bits = []; sparks = [];
                var n = Math.round(Math.min(60, (w * h) / 16000));
                for (var i = 0; i < n; i++) bits.push(make());
            }
            if (reduce) paint();
        }
        function make() {
            return { x: rand(0, w), y: rand(0, h), s: rand(.6, 1.8), p: rand(0, 6.28), v: rand(.02, .06), c: pick() };
        }
        function burst() {
            var x = rand(w * .08, w * .95), y = rand(h * .14, h * .6), c = pick(), c2 = pick();
            var n = 54, power = Math.min(5, Math.max(2.2, Math.min(w, h) / 150));
            for (var i = 0; i < n; i++) {
                var a = 6.283 * i / n, v = power * (i % 2 ? 1 : .6) * rand(.88, 1.08);
                sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, d: rand(.009, .014), c: i % 2 ? c : c2 });
            }
        }
        function paint() {
            ctx.clearRect(0, 0, w, h);
            bits.forEach(function (b) {
                ctx.fillStyle = b.c;
                ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(b.p));
                ctx.beginPath(); ctx.arc(b.x, b.y, b.s, 0, 6.283); ctx.fill();
            });
            ctx.lineWidth = 2; ctx.lineCap = "round";
            sparks.forEach(function (k) {
                ctx.globalAlpha = Math.max(0, k.life); ctx.strokeStyle = k.c;
                ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x - k.vx * 5, k.y - k.vy * 5); ctx.stroke();
            });
            ctx.globalAlpha = 1;
        }
        function draw(now) {
            var ms = Math.min(50, now - (last || now)), t = ms / 16.67;
            last = now;
            bits.forEach(function (b) { b.p += b.v * t; });
            next -= ms;
            if (next <= 0) { burst(); next = rand(1100, 2400); }
            var drag = Math.pow(.975, t);
            sparks = sparks.filter(function (k) {
                k.x += k.vx * t; k.y += k.vy * t; k.vx *= drag; k.vy = k.vy * drag + .025 * t; k.life -= k.d * t;
                return k.life > 0;
            });
            paint();
            raf = requestAnimationFrame(draw);
        }
        function start() { if (!running && !reduce) { running = true; last = 0; raf = requestAnimationFrame(draw); } }
        function stop() { running = false; cancelAnimationFrame(raf); }
        size();
        window.addEventListener("resize", size);
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) { en[en.length - 1].isIntersecting ? start() : stop(); }).observe(canvas);
        } else start();
    }
    document.querySelectorAll("canvas.party:not(.party--global)").forEach(Party);

    /* ---------- Balloons: rise behind the text in the hero, page heads and footer (paused off-screen) ----------
       x = % from the left, w = width in px, d = seconds to rise, at = starting point (0 bottom, 1 top), c = colour */
    var BALLOONS = [
        { x: 3, w: 78, d: 26, at: .62, c: "#e1001a" },
        { x: 88, w: 84, d: 29, at: .5, c: "#f5c04a" },
        { x: 11, w: 58, d: 32, at: .3, c: "#f5c04a" },
        { x: 80, w: 54, d: 34, at: .78, c: "#0076be" },
        { x: 18, w: 48, d: 37, at: .86, c: "#7cc0ea" },
        { x: 94, w: 60, d: 31, at: .16, c: "#e1001a" }
    ];
    document.querySelectorAll(".hero, .page-head, .site-footer").forEach(function (sec) {
        var box = document.createElement("div");
        box.className = "balloons";
        box.setAttribute("aria-hidden", "true");
        box.innerHTML = BALLOONS.map(function (b, i) {
            return '<div class="balloon" style="left:' + b.x + '%;--w:' + b.w + 'px;--d:' + b.d + 's;--at:' + b.at + '">' +
                '<svg viewBox="0 0 100 230" style="animation-delay:-' + i * 1.3 + 's">' +
                '<path d="M50 126c-10 22 11 34 1 56s5 30-2 46" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>' +
                '<path d="M50 114l-9 14q9 4 18 0z" fill="' + b.c + '"/>' +
                '<path d="M50 2C22 2 4 24 4 52c0 32 26 58 46 65 20-7 46-33 46-65C96 24 78 2 50 2z" fill="' + b.c + '"/>' +
                '<path d="M78 14c10 24 2 66-36 99l8 4c20-7 46-33 46-65 0-16-6-30-18-38z" fill="#001f36" opacity=".16"/>' +
                '<ellipse cx="30" cy="34" rx="8" ry="15" transform="rotate(28 30 34)" fill="#fff" opacity=".6"/></svg></div>';
        }).join("");
        sec.insertBefore(box, sec.querySelector(".container"));
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) { box.classList.toggle("is-paused", !en[en.length - 1].isIntersecting); }).observe(sec);
        }
    });

    /* Confetti cannon: runs only while pieces are in the air */
    var popConfetti = function () {};
    (function (canvas) {
        if (!canvas || reduce) return;
        var ctx = canvas.getContext("2d"), bits = [], raf = 0, last = 0, w = 0, h = 0;
        var COLORS = ["#f5c04a", "#e1001a", "#0076be", "#ffffff", "#7cc0ea"];
        popConfetti = function (x, y, angle, spread, power, n) {
            if (!raf) {
                var dpr = Math.min(window.devicePixelRatio || 1, 2);
                w = canvas.clientWidth; h = canvas.clientHeight;
                canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            for (var i = 0; i < n; i++) {
                var a = angle + (Math.random() - .5) * spread, v = power * (.45 + Math.random() * .75);
                bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 6 + Math.random() * 8, r: Math.random() * 6.28, p: Math.random() * 6.28, c: COLORS[i % COLORS.length], life: 1 });
            }
            if (!raf) { last = 0; raf = requestAnimationFrame(draw); }
        };
        function draw(now) {
            var t = Math.min(50, now - (last || now)) / 16.67; last = now;
            ctx.clearRect(0, 0, w, h);
            bits = bits.filter(function (b) {
                var d = Math.pow(.97, t);
                b.vx *= d; b.vy = b.vy * d + .22 * t; b.x += b.vx * t; b.y += b.vy * t; b.r += .06 * t; b.p += .14 * t; b.life -= .006 * t;
                if (b.life <= 0 || b.y > h + 20) return false;
                ctx.save(); ctx.globalAlpha = Math.min(1, b.life * 3); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.scale(1, Math.cos(b.p));
                ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); ctx.restore();
                return true;
            });
            if (bits.length) raf = requestAnimationFrame(draw); else { raf = 0; ctx.clearRect(0, 0, w, h); }
        }
        document.addEventListener("click", function (e) {
            if (e.target.closest(".btn-tb") && e.clientX) popConfetti(e.clientX, e.clientY, -1.57, 2.6, 13, 36);
        });
    })(document.querySelector("canvas.party--global"));
    function cannons() {
        var p = Math.min(30, 14 + window.innerHeight / 60), n = window.innerWidth < 768 ? 45 : 90;
        popConfetti(0, window.innerHeight, -1.1, .7, p, n);
        popConfetti(window.innerWidth, window.innerHeight, -2.04, .7, p, n);
    }

    /* ---------- Falling confetti: drifts down behind the content of the body sections (paused off-screen) ----------
       AREA = one piece per this many square px: lower it for more confetti, raise it for less */
    function Confetti(sec) {
        var AREA = 35000, COLORS = ["#f5c04a", "#e1001a", "#0076be", "#ffffff", "#7cc0ea"];
        var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
        var w = 0, ch = 0, secH = 0, off = 0, bits = [], quiet = [], raf = 0, last = 0, check = 0;
        canvas.className = "confetti-fall";
        canvas.setAttribute("aria-hidden", "true");
        sec.insertBefore(canvas, sec.firstChild);
        function measure() {
            var nw = sec.clientWidth, nh = sec.offsetHeight, nch = Math.min(nh, window.innerHeight + 600), top = sec.getBoundingClientRect().top;
            secH = nh;
            if (nw !== w || nch !== ch) {
                w = nw; ch = nch;
                var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
                canvas.width = w * dpr; canvas.height = ch * dpr; canvas.style.height = ch + "px";
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                var n = Math.round(w * ch / AREA);
                while (bits.length > n) bits.pop();
                while (bits.length < n) bits.push({ x: Math.random(), y: Math.random() * (ch + 40), s: 7 + Math.random() * 7, v: .35 + Math.random() * .55, r: Math.random() * 6.28, rv: (Math.random() - .5) * .03, p: Math.random() * 6.28, pv: .015 + Math.random() * .03, c: COLORS[bits.length % COLORS.length] });
            }
            // Text that sits straight on the section background: confetti fades out behind it
            quiet = Array.prototype.map.call(sec.querySelectorAll(".sec-title, .lead-text, .eyebrow, .join__copy p"), function (el) {
                var b = el.getBoundingClientRect();
                return { l: b.left - 8, r: b.right + 8, t: b.top - top - 8, b: b.bottom - top + 8 };
            });
        }
        function draw(now) {
            var ms = Math.min(50, now - (last || now)), t = ms / 16.67;
            last = now; check -= ms;
            if (check <= 0) { measure(); check = 500; }
            // The canvas is only a little taller than the screen and hops along tall sections in steps
            var o = Math.max(0, Math.min(secH - ch, Math.floor((-sec.getBoundingClientRect().top - 200) / 200) * 200));
            if (o !== off) { off = o; canvas.style.transform = "translateY(" + off + "px)"; }
            ctx.clearRect(0, 0, w, ch);
            var span = ch + 40;
            bits.forEach(function (b) {
                b.y += b.v * t; b.r += b.rv * t; b.p += b.pv * t;
                var x = b.x * w + Math.sin(b.p * .5) * 14, y = (((b.y - off) % span) + span) % span - 20, wy = y + off, a = 1;
                quiet.forEach(function (q) {
                    var d = Math.max(q.l - x, x - q.r, q.t - wy, wy - q.b);
                    if (d < 24) a = Math.min(a, Math.max(0, d / 24));
                });
                if (!a) return;
                ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(b.r); ctx.scale(1, Math.cos(b.p));
                ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); ctx.restore();
            });
            raf = requestAnimationFrame(draw);
        }
        new IntersectionObserver(function (en) {
            cancelAnimationFrame(raf); raf = 0;
            if (en[en.length - 1].isIntersecting) { last = 0; check = 0; raf = requestAnimationFrame(draw); }
        }, { rootMargin: "100px 0px" }).observe(sec);
    }
    if (!reduce && "IntersectionObserver" in window) document.querySelectorAll("main .sec").forEach(Confetti);

    /* ---------- Lightbox ---------- */
    var lb = document.querySelector(".lb");
    if (lb) {
        var lbImg = lb.querySelector("img"), lbCount = lb.querySelector(".lb__count"), lbList = [], lbIndex = 0;
        var show = function (i) {
            lbIndex = (i + lbList.length) % lbList.length;
            lbImg.src = lbList[lbIndex].getAttribute("data-src");
            lbImg.alt = lbList[lbIndex].querySelector("img").alt;
            lbCount.textContent = (lbIndex + 1) + " / " + lbList.length;
        };
        var close = function () { lb.classList.remove("is-open"); unlock(); };
        document.querySelectorAll("[data-lb]").forEach(function (el) {
            el.addEventListener("click", function () {
                lbList = Array.prototype.slice.call(document.querySelectorAll('[data-lb="' + el.getAttribute("data-lb") + '"]'));
                show(lbList.indexOf(el));
                lb.classList.add("is-open"); lock();
                lb.querySelector(".lb__close").focus();
            });
        });
        lb.querySelector(".lb__close").addEventListener("click", close);
        lb.querySelector(".lb__prev").addEventListener("click", function () { show(lbIndex - 1); });
        lb.querySelector(".lb__next").addEventListener("click", function () { show(lbIndex + 1); });
        lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
        document.addEventListener("keydown", function (e) {
            if (!lb.classList.contains("is-open")) return;
            if (e.key === "Escape") close();
            if (e.key === "ArrowLeft") show(lbIndex - 1);
            if (e.key === "ArrowRight") show(lbIndex + 1);
        });
    }

    /* ---------- Allergy popup (home: first visit + every refresh, not when navigating back) ---------- */
    var modal = document.getElementById("allergyPopup");
    var KEY = "tigerbiteAllergyPopupSeen";
    function closeModal() {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        unlock();
    }
    function maybePopup() {
        if (!modal) return;
        var isReload = false, seen = false;
        try {
            var nav = performance.getEntriesByType("navigation")[0];
            isReload = nav ? nav.type === "reload" : (performance.navigation && performance.navigation.type === 1);
        } catch (e) {}
        try { seen = sessionStorage.getItem(KEY) === "1"; sessionStorage.setItem(KEY, "1"); } catch (e) {}
        if (seen && !isReload) return;
        setTimeout(function () {
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            lock();
            document.getElementById("allergyPopupOk").focus();
        }, 1200);
    }
    if (modal) {
        document.getElementById("allergyPopupOk").addEventListener("click", closeModal);
        modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal(); });
    }

    /* ---------- Animations ---------- */
    var intro = [];
    function prepare() {
        if (!G || reduce) return;

        // Headings: masked line reveal
        document.querySelectorAll("[data-split]").forEach(function (el) {
            var split = new SplitText(el, { type: "lines", mask: "lines", linesClass: "split-line-inner" });
            gsap.set(split.lines, { yPercent: 105 });
            var play = function () { return gsap.to(split.lines, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: .1 }); };
            if (el.getAttribute("data-split") === "intro") intro.push({ at: .15, fn: play });
            else ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: play });
        });

        // Fade-up blocks
        var rev = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
        gsap.set(rev, { y: 40, opacity: 0 });
        rev.filter(function (el) { return el.getAttribute("data-reveal") === "intro"; }).forEach(function (el, i) {
            intro.push({ at: .45 + i * .12, fn: function () { gsap.to(el, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out" }); } });
        });
        ScrollTrigger.batch(rev.filter(function (el) { return el.getAttribute("data-reveal") !== "intro"; }), {
            start: "top 90%", once: true,
            onEnter: function (b) { gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .1 }); }
        });

        // Image frames: clip reveal
        document.querySelectorAll("[data-img]").forEach(function (fr) {
            var img = fr.querySelector("img, video");
            gsap.set(fr, { clipPath: "inset(100% 0% 0% 0% round 22px)" });
            if (img && !fr.classList.contains("frame--parallax")) gsap.set(img, { scale: 1.2 });
            var play = function () {
                gsap.to(fr, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.4, ease: "expo.inOut" });
                if (img && !fr.classList.contains("frame--parallax")) gsap.to(img, { scale: 1, duration: 1.8, ease: "expo.out" });
            };
            if (fr.getAttribute("data-img") === "intro") intro.push({ at: .1, fn: play });
            else ScrollTrigger.create({ trigger: fr, start: "top 85%", once: true, onEnter: play });
        });

        // Gentle parallax inside frames
        document.querySelectorAll(".frame--parallax img").forEach(function (img) {
            gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // Hero media drifts slightly as the page scrolls away
        var heroBg = document.querySelector(".hero__bg");
        if (heroBg) {
            gsap.set(heroBg, { scale: 1.15 });
            intro.push({ at: 0, fn: function () { gsap.to(heroBg, { scale: 1, duration: 2.4, ease: "expo.out" }); } });
            gsap.to(heroBg.querySelector(".img-cols") || heroBg.querySelector("video, img"), { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
        }

        // Header slides in
        if (header) { gsap.set(header, { yPercent: -100 }); intro.push({ at: 0, fn: function () { gsap.to(header, { yPercent: 0, duration: 1, ease: "expo.out", clearProps: "transform" }); } }); }
    }
    function playIntro() {
        intro.forEach(function (s) { gsap.delayedCall(s.at, s.fn); });
        maybePopup();
        setTimeout(function () { ScrollTrigger.refresh(); }, 400);
    }

    /* ---------- Preloader ---------- */
    var loader = document.querySelector(".preloader");
    function begin() {
        doc.classList.add("tb-ready");
        setTimeout(cannons, 500);
        if (G && !reduce) playIntro(); else maybePopup();
    }
    function run() {
        prepare();
        if (!loader) return begin();
        var quick = false;
        try { quick = sessionStorage.getItem("tbLoaded") === "1"; sessionStorage.setItem("tbLoaded", "1"); } catch (e) {}
        if (!G || reduce) { loader.remove(); return begin(); }
        // The year rolls over from 2026 to 2027, then the page opens through a growing circle
        var tiles = loader.querySelectorAll(".preloader__year > span"), reel = loader.querySelector(".preloader__flip i");
        var hole = { r: 0 }, reach = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;
        var tl = gsap.timeline({ onComplete: function () { loader.remove(); } });
        if (quick) { // later pages: already 2027, just a short hop
            gsap.set(reel, { yPercent: -50 });
            gsap.set(tiles[3], { backgroundColor: "#e1001a", color: "#fff" });
            tl.to(tiles, { y: -16, duration: .16, ease: "power2.out", stagger: .05, yoyo: true, repeat: 1 });
        } else {
            tl.from(tiles, { y: 70, opacity: 0, duration: .5, ease: "back.out(1.8)", stagger: .07 })
                .to(reel, { yPercent: -50, duration: .65, ease: "back.inOut(1.6)" }, "+=.25")
                .to(tiles[3], { backgroundColor: "#e1001a", color: "#fff", duration: .25 }, "-=.3")
                .to(tiles, { y: -18, duration: .16, ease: "power2.out", stagger: .05, yoyo: true, repeat: 1 });
        }
        tl.to(loader.querySelector(".preloader__inner"), { scale: 1.25, opacity: 0, duration: .3, ease: "power2.in" }, "+=.1")
            .to(hole, { r: reach, duration: .8, ease: "power3.inOut", onUpdate: function () { loader.style.setProperty("--hole", hole.r + "px"); loader.style.setProperty("--edge", 1); } }, "-=.1")
            .add(begin, "-=.6");
    }
    var started = false;
    function go() { if (started) return; started = true; run(); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    window.addEventListener("load", go);
    setTimeout(go, 3000);
    window.addEventListener("load", function () { if (G) ScrollTrigger.refresh(); });
    }

    init();
})();
