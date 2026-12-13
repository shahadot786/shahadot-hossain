/* Scroll scenes for #work (project ring) and #process (five steps).
   Ported from the Halftone reference's Webflow interactions:
     Work Ring Setup  (t-e2e7bfef)  on load: add the is-work-* classes that pin the stage and build the 3D ring
     Work Ring Turn   (t-42c141ae)  scrubbed over .work (top top -> bottom bottom, scrub .5)
     Process Setup    (t-5d313ba4)  on load: add the is-process-* classes that pin the stage
     Process Steps    (t-2f2ccc39)  scrubbed over .band.process (scrub .3)
     Process Numbers  (t-3951bae5)  scrubbed over .band.process (scrub .3)
     Process Dial     (t-ebb5392f >= 992px, t-66bbf33e < 992px)
   Without JS or with reduced motion both sections fall back to plain stacked layouts. */
(() => {
  try {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    // ScrollTrigger measures by jumping the page to the top and back; CSS `scroll-behavior: smooth`
    // turns those jumps into animations and every start/end comes out wrong. Turn it off while measuring.
    const root = document.documentElement;
    ScrollTrigger.addEventListener("refreshInit", () => { root.style.scrollBehavior = "auto"; });
    ScrollTrigger.addEventListener("refresh", () => { root.style.scrollBehavior = ""; });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const $ = (s, root = document) => root.querySelector(s);
    const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
    const add = (sel, cls) => $$(sel).forEach((el) => el.classList.add(cls));

    /* ---------- Work ring ---------- */
    const work = $(".work");
    if (work && $(".work_arm", work)) {
      add(".work", "is-work-run");
      add(".work_stage", "is-work-pin");
      add(".shell.work_top", "is-work-top");
      add(".t_mega.work_title", "is-work-title");
      add(".shell.work_scene", "is-work-scene");
      add(".work_item", "is-work-seat");
      add(".work_orbit", "is-work-orbit");
      add(".work_arm", "is-work-arm");
      add(".work_panel", "is-work-card");
      add(".work_info", "is-work-info");

      const arms = $$(".work_arm", work), panels = $$(".work_panel", work), images = $$(".work_image", work), infos = $$(".work_info", work);
      const EACH = 0.10459, L = { ease: "none" };
      const tl = gsap.timeline({ paused: true, defaults: L });
      tl.fromTo(arms, { rotationY: 122.42 }, { rotationY: -122.42, duration: 0.37246, stagger: EACH }, 0)
        .fromTo(panels, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01117, stagger: EACH }, 0.04954)
        .to(panels, { autoAlpha: 0, duration: 0.01117, stagger: EACH }, 0.31175)
        .fromTo(images, { opacity: 0 }, { opacity: 1, duration: 0.03382, stagger: EACH }, 0.05214)
        .to(images, { opacity: 0, duration: 0.03382, stagger: EACH }, 0.2865)
        .fromTo(infos, { autoAlpha: 0, yPercent: 20 }, { autoAlpha: 1, yPercent: 0, duration: 0.01278, stagger: EACH }, 0.1339)
        .to(infos, { autoAlpha: 0, yPercent: -20, duration: 0.01278, stagger: EACH }, 0.22579);
      tl.set({}, {}, 1); // canvas length 1
      ScrollTrigger.create({ trigger: work, start: "top top", end: "bottom bottom", scrub: 0.5, animation: tl });
    }

    /* ---------- Process steps ---------- */
    const proc = $(".band.process");
    if (proc && $(".process_step", proc)) {
      add(".band.process", "is-process-run");
      add(".process_stage", "is-process-pin");
      add(".process_top", "is-process-head");
      add(".process_steps", "is-process-steps");
      add(".process_step", "is-process-step");
      add(".process_art", "is-process-art");
      add(".process_dial", "is-process-dial");

      const BLUR = "--_sizes---size-process-blur";
      const steps = $$(".process_step", proc);
      const texts = $$(".process_num_text", proc), ons = $$(".process_num_on", proc);
      const wheel = $(".process_wheel", proc);
      const trig = { trigger: proc, start: "top top", end: "bottom bottom", scrub: 0.3 };
      const at = (k) => 0.075 + 0.25 * k; // hand-over k -> k+1

      gsap.set(steps.slice(1), { [BLUR]: "12px" });
      const st = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      steps.forEach((step, k) => {
        if (k > 0) {
          st.to(step, { [BLUR]: "12px", duration: 0.01 }, at(k - 1) - 0.03)
            .fromTo(step, { y: "62vh", autoAlpha: 0 }, { y: "0vh", autoAlpha: 1, duration: 0.1 }, at(k - 1))
            .to(step, { [BLUR]: "0px", duration: 0.1 }, at(k - 1));
        }
        if (k < steps.length - 1) {
          st.to(step, { y: "-62vh", autoAlpha: 0, duration: 0.1 }, at(k))
            .to(step, { [BLUR]: "12px", duration: 0.1 }, at(k));
        }
      });
      st.set({}, {}, 1);
      ScrollTrigger.create({ ...trig, animation: st });

      const nt = gsap.timeline({ paused: true, defaults: { ease: "none", duration: 0.03 } });
      texts.forEach((text, k) => {
        const on = ons[k], tIn = 0.11 + 0.25 * (k - 1), tOut = 0.11 + 0.25 * k;
        if (k > 0) nt.fromTo(text, { opacity: 0.3 }, { opacity: 1 }, tIn).fromTo(on, { opacity: 0, scale: 1 }, { opacity: 1, scale: 1.2 }, tIn);
        if (k < texts.length - 1) {
          if (k === 0) nt.fromTo(text, { opacity: 1 }, { opacity: 0.3 }, tOut).fromTo(on, { opacity: 1, scale: 1.2 }, { opacity: 0, scale: 1 }, tOut);
          else nt.to(text, { opacity: 0.3 }, tOut).to(on, { opacity: 0, scale: 1 }, tOut);
        }
      });
      nt.set({}, {}, 1);
      ScrollTrigger.create({ ...trig, animation: nt });

      if (wheel) {
        gsap.matchMedia().add({ wide: "(min-width: 992px)", narrow: "(max-width: 991px)" }, (ctx) => {
          const stepDeg = ctx.conditions.wide ? -28 : 17;
          const wt = gsap.timeline({ paused: true, defaults: { ease: "none", duration: 0.1 } });
          gsap.set(wheel, { rotation: 0 });
          for (let k = 1; k < steps.length; k++) wt.to(wheel, { rotation: stepDeg * k }, at(k - 1));
          wt.set({}, {}, 1);
          ScrollTrigger.create({ ...trig, animation: wt });
        });
      }
    }

    // the pinned runways change the page height after first layout: measure again once everything has loaded
    window.addEventListener("load", () => gsap.delayedCall(0.2, () => ScrollTrigger.refresh()));
  } catch (e) { console.warn("work.js:", e); }
})();
