/* Dot pictures engine (ported 1:1 from the Halftone reference, inline script #2).
   Needs GSAP + ScrollTrigger. No canvas, creates no elements. Uses CSS masks only.

   A box with the attribute data-dots shows what is inside it as a screen of small dots.
     data-dots-source   "true", on the picture(s) or the word inside the box. A picture needs a see-through
                        background (SVG or PNG): its shape is filled with dots in the box's text colour.
                        The picture fills its box and the box has a position (relative or absolute).
                        A word keeps its own font, size and colour.
     data-dots-sheet    "true", on the sheets inside the box (12 in the reference). The dots are dealt at random
                        over the sheets. Each sheet moves on its own and together they land in register.
                        Picture: a sheet is an empty div with the class dots_sheet.
                        Word: a sheet is a copy of the word (same class, same text, aria-hidden="true") and the
                        box is a grid that keeps the word and its copies in one cell.
                        No sheets in the box: a word shows as still dots, a picture shows as it is.
     data-dots          "fly"    = the dots fly in the first time the box is on screen, then part around the pointer.
                        "scroll" = several pictures: the dots reform from one into the next while the nearest
                                   ancestor with data-dots-track="true" scrolls past.
                        "still"  = dots only, nothing moves. A word needs no sheets for this.
     data-dots-cell, data-dots-dot   grid step and dot size in px (default 4 and 2).
     data-dots-far      how far the dots start from their place, in % of the box (default 60).
     data-dots-pointer  "off" = the dots ignore the pointer.
   Reduced motion: still dots. Without this script the picture or the word shows as it is. */
(() => {
  try {
    const SIDE = 32, FORM = 1.5, SPREAD = 0.65, TURN = 30, FAINT = 0.6, HOLE = [50, 150], LAG = [0.25, 0.9];
    if (!window.gsap || !window.ScrollTrigger || !CSS.supports("mask-composite", "intersect")) return;
    gsap.registerPlugin(ScrollTrigger);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const hole = "radial-gradient(closest-side, black 35%, transparent)", sets = {};
    const deal = (cell, dot, count) => { // count tiles of square dots: every grid point lands on exactly one of them
      const size = cell * SIDE, lines = Array.from({ length: count }, () => "");
      for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) lines[gsap.utils.random(0, count - 1, 1)] += `M${x * cell + cell / 2} ${y * cell + cell / 2}h.01`;
      return { size, tiles: lines.map((d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><path d="${d}" stroke="black" stroke-width="${dot}" stroke-linecap="square"/></svg>`)}")`) };
    };
    const url = (img) => `url("${img.currentSrc || img.src}")`;

    gsap.utils.toArray("[data-dots]").forEach((stage) => {
      const sources = gsap.utils.toArray("[data-dots-source]", stage), first = sources[0];
      if (!first) return;
      const mode = stage.dataset.dots, word = first.tagName !== "IMG", made = gsap.utils.toArray("[data-dots-sheet]", stage);
      const still = calm || mode === "still" || !made.length, sheets = !still ? made : word ? [first] : made.slice(0, 1);
      if (!sheets.length) return;
      const cell = parseFloat(stage.dataset.dotsCell) || 4, dot = parseFloat(stage.dataset.dotsDot) || 2, far = parseFloat(stage.dataset.dotsFar) || 60;
      const key = [cell, dot, sheets.length].join(" "), { size, tiles } = sets[key] || (sets[key] = deal(cell, dot, sheets.length));
      const picture = (img, k) => `${url(img)}, ${tiles[k]}, ${hole}`;

      gsap.set(made, { pointerEvents: "none" });
      gsap.set(made.filter((sheet) => !sheets.includes(sheet)), { display: "none" });
      gsap.set(sheets, word
        ? { maskImage: (k) => `${tiles[k]}, ${hole}`, maskSize: `${size}px ${size}px, 0 0`, maskRepeat: "repeat, no-repeat", maskComposite: "subtract" }
        : { backgroundColor: "currentColor", maskImage: (k) => picture(first, k), maskSize: `contain, ${size}px ${size}px, 0 0`, maskRepeat: "no-repeat, repeat, no-repeat", maskPosition: "center, 0 0, 0 0", maskComposite: "intersect, subtract" });
      gsap.set(sources.filter((source) => !sheets.includes(source)), { opacity: 0 });
      if (still) return;

      if (mode === "scroll" && sources.length > 1) { // one timeline, one second per picture: fly apart, change picture, land
        const last = sources.length - 1, track = stage.closest("[data-dots-track]") || stage, tl = gsap.timeline({ paused: true, defaults: { duration: 0.5 } });
        sources.slice(1).forEach((img, i) => {
          tl.to(sheets, { xPercent: `random(-${far}, ${far})`, yPercent: `random(-${far}, ${far})`, rotation: `random(-${TURN}, ${TURN})`, opacity: FAINT, ease: "sine.in" }, i)
            .set(sheets, { maskImage: (k) => picture(img, k) }, i + 0.5)
            .to(sheets, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, ease: "sine.out" }, i + 0.5);
        });
        let at = 0;
        ScrollTrigger.create(mouse
          ? { trigger: track, start: "top top", end: "bottom bottom", scrub: 0.4, animation: tl }
          : { trigger: track, start: "top top", end: "bottom bottom", onUpdate: (self) => { // touch: a change always plays in full
              const now = self.progress * last;
              if (Math.abs(now - at) > 0.55) gsap.to(tl, { time: (at = gsap.utils.clamp(0, last, Math.round(now))), duration: 0.8, ease: "power3.inOut", overwrite: true });
            } });
        return;
      }

      gsap.from(sheets, { xPercent: `random(-${far}, ${far})`, yPercent: `random(-${far}, ${far})`, rotation: `random(-${TURN}, ${TURN})`, scale: "random(0.5, 1.7)", opacity: 0, duration: FORM, ease: "power2.inOut", stagger: { amount: SPREAD, from: "random" }, scrollTrigger: { trigger: stage, start: "top 95%", once: true } });

      if (!mouse || stage.dataset.dotsPointer === "off") return;
      // every sheet has a soft hole that trails the pointer at its own size and speed: the dots part around the pointer
      let over = false;
      const spots = sheets.map((sheet) => {
        const r = gsap.utils.random(HOLE[0], HOLE[1], 1), lag = gsap.utils.random(LAG[0], LAG[1]), spot = { x: -999, y: -999 };
        const put = () => gsap.set(sheet, { maskPosition: `${word ? "" : "center, "}0 0, ${Math.round(spot.x - r)}px ${Math.round(spot.y - r)}px` });
        gsap.set(sheet, { maskSize: `${word ? "" : "contain, "}${size}px ${size}px, ${2 * r}px ${2 * r}px` });
        put();
        return { x: gsap.quickTo(spot, "x", { duration: lag, ease: "power3", onUpdate: put }), y: gsap.quickTo(spot, "y", { duration: lag, ease: "power3" }) };
      });
      window.addEventListener("pointermove", (e) => {
        const box = stage.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
        const near = x > -HOLE[1] && y > -HOLE[1] && x < box.width + HOLE[1] && y < box.height + HOLE[1];
        if (near || over) spots.forEach((s) => { s.x(near ? x : -999); s.y(near ? y : -999); });
        over = near;
      }, { passive: true });
    });
  } catch (e) { console.warn("dots.js:", e); }
})();
