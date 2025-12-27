'use client';

import { useState, useRef, CSSProperties } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';
import { NavSelection } from './enums';
import { SectionWrapper } from './pageContent';
import { buttonZoom, buttonUnzoom } from './buttonZoom';
import { div } from 'motion/react-client';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(Flip);
}

export default function Home() {
  const [selection, setSelection] = useState<NavSelection>(NavSelection.NONE);
  const [prevSelection, setPrevSelection] = useState<NavSelection>(
    NavSelection.NONE
  );
  const [activeNavButton, setActiveNavButton] = useState<NavSelection>(
    NavSelection.NONE
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const lastState = useRef<Flip.FlipState | null>(null);
  const activeTl = useRef<gsap.core.Timeline | null>(null);

  const navButtons = [
    {
      id: NavSelection.ABOUT,
      label: 'About',
      color: 'rgba(255,255,255,1)',
      text: 'rgba(12,12,12,1)',
    },
    {
      id: NavSelection.PROJECTS,
      label: 'Projects',
      color: 'rgba(12,12,12,1)',
      text: 'rgba(255,255,255,1)',
    },
    {
      id: NavSelection.PORTFOLIO,
      label: 'Portfolio',
      color: 'rgba(255,255,255,1)',
      text: 'rgba(12,12,12,1)',
    },
  ];

  const handleSelection = (newId: NavSelection) => {
    // IF RETURNING HOME: Begin destructive animations before redraw
    if (newId === NavSelection.NONE && selection !== NavSelection.NONE) {
      const tl = gsap.timeline({
        onStart: () => {
          // Add a slight delay to allow the fade-out to finish before state change
          gsap.delayedCall(0.3, () => {
            // 1. Select all potential flip elements
            const allFlipItems = gsap.utils.toArray(
              '.flip-item, .page-content-box, [data-flip-id]'
            );

            // 2. Filter OUT the active navbar button from the state capture.
            //    This breaks the link, ensuring Flip only tracks ContentBox -> HeroButton.
            const filteredItems = allFlipItems.filter((el: any) => {
              // Identify the active nav button by ID and context (it's inside the nav)
              const isActiveNavBtn =
                el.id === `btn-link-${selection}` && el.closest('nav');
              return !isActiveNavBtn;
            });

            lastState.current = Flip.getState(filteredItems, {
              props:
                'backgroundColor, opacity, fontSize, color, borderRadius, boxShadow',
            });

            setPrevSelection(selection);
            setSelection(NavSelection.NONE);
            setActiveNavButton(
              selection !== NavSelection.NONE ? newId : selection
            );
          });
        },
      });

      // A. Fade out content children immediately
      tl.to('.page-content-inner > *', {
        opacity: 0,
        y: 20,
        duration: 0.2,
        stagger: {
          each: 0.05,
          from: 'end',
        },
      });

      // B. INDEPENDENTLY FADE OUT THE ACTIVE NAV BUTTON
      //    We verify it's the one in the navbar to be safe, though ID selection picks the first one (Nav) usually.
      tl.to(
        `#btn-link-${selection}`,
        {
          opacity: 0,
          // scale: 0.9, // Must exist with reset
          duration: 0.2,
          ease: 'power2.out',
        },
        '<'
      ); // Run at the same time as content fade

      return;
    }

    // ---------------------------------------------------------
    // STANDARD NAVIGATION (Hero -> Page OR Page -> Page)
    // ---------------------------------------------------------

    lastState.current = Flip.getState(
      '.flip-item, .page-content-box, [data-flip-id]',
      {
        props:
          'backgroundColor, opacity, fontSize, color, boxShadow, width, height',
      }
    );
    setPrevSelection(selection);
    setSelection(newId);
    setActiveNavButton(newId === NavSelection.NONE ? selection : newId);
  };

  useGSAP(
    () => {
      if (!lastState.current) return;
      if (activeTl.current) activeTl.current.kill();

      const tl = gsap.timeline();
      activeTl.current = tl;

      const currentBtnId: NavSelection =
        selection !== NavSelection.NONE ? selection : prevSelection;
      const currentBtnLinkClass = `#btn-link-${currentBtnId}`;
      const contentBox = '#content-box-main';

      // Select all buttons that were NOT clicked
      console.log('Selection', selection, prevSelection);
      const otherButtons = navButtons
        .filter((b) => b.id !== currentBtnId)
        .map((b) => `#btn-link-${b.id}`)
        .join(', ');

      const isInitialEntry =
        prevSelection === NavSelection.NONE && selection !== NavSelection.NONE;
      const isReturningHome = selection === NavSelection.NONE;
      const isPageToPage =
        prevSelection !== NavSelection.NONE && selection !== NavSelection.NONE;

      if (isInitialEntry) {
        /** 1. HERO -> CONTENT PAGE **/
        gsap.set(contentBox, { opacity: 1, visibility: 'visible' });

        // 0. Animate Navbar Entrance
        tl.fromTo(
          '#nav',
          { yPercent: -100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8, ease: 'power4.out' }
        );

        // 1. Flip the logo with scaling
        tl.add(
          Flip.from(lastState.current, {
            targets: `[data-flip-id="logo"]`,
            duration: 0.8,
            // ease: "power4.inOut",
            ease: 'back.inOut(1)',
            absolute: true,
            scale: true, // Logo scales
          }),
          '<'
        );

        // 2. Move the buttons from Center to Navbar
        tl.add(
          Flip.from(lastState.current, {
            targets: otherButtons,
            duration: 0.8,
            ease: 'power4.inOut',
            absolute: true,
            scale: false,
            stagger: 0.08,
            props: 'boxShadow, fontSize, color, backgroundColor, lineHeight',
          }),
          '<'
        );

        // 3: Morph the selected Hero Button into the massive Content Box
        tl.add(
          Flip.from(lastState.current, {
            targets: [
              contentBox,
              `[data-flip-id="expand-header-text-${currentBtnId}"]`,
            ],
            duration: 1,
            ease: 'expo.out',
            absolute: true, // Prevents layout shifts during the flip
            nested: true,
            layout: true,
            props: 'fontSize, color, borderRadius, lineHeight', // Explicitly track these

            onStart: () => {
              gsap.set(contentBox, { visibility: 'visible', opacity: 1 });
            },
          }),
          '>-0.5'
        );

        // 4. Independently fade in the Nav Link version of the active selection
        // It doesn't "fly" due to the button expanding into the content box
        tl.fromTo(
          currentBtnLinkClass,
          { opacity: 0, scale: 1 },
          { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' },
          '-=0.4'
        );

        // 5. Reveal the inner content children
        tl.fromTo(
          '.page-content-inner > *',
          {
            opacity: 0,
            y: 30,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            stagger: 0.1,
          },
          '-=0.2'
        );
      } else if (isReturningHome) {
        /** CONTENT PAGE -> HERO **/

        // 1. Prepare the content box visibility
        gsap.set(contentBox, { visibility: 'visible', opacity: 1 });

        const tl = gsap.timeline();
        activeTl.current = tl;

        // Disable hover during flight
        tl.to([currentBtnLinkClass, otherButtons], {
          pointerEvents: 'none',
          duration: 0,
        });

        // 2. Content Box morphs/shrinks back into the Hero Button
        tl.add(
          Flip.from(lastState.current, {
            targets: [
              currentBtnLinkClass,
              `[data-flip-id="expand-header-text-${currentBtnId}"]`,
            ],
            duration: 0.8,
            ease: 'power4.inOut',
            absolute: true,
            layout: 'position',
            clearProps: 'transform,scale',
            onComplete: () => {
              // Hide the content box once it has "become" the button
              gsap.set(contentBox, {
                visibility: 'hidden',
                opacity: 0,
              });
            },
          }),
          '-=0.1'
        );

        // 3. Logo and other buttons move back to Hero positions
        tl.add(
          Flip.from(lastState.current, {
            targets: [otherButtons], // Target the specific hero destinations
            duration: 0.8,
            ease: 'power3.inOut',
            absolute: true,
            layout: 'position',
            stagger: 0.05,
            clearProps: 'transform,scale',
            props:
              'fontSize, color, borderRadius, lineHeight, backgroundColor, boxShadow',
          }),
          '>-0.5'
        );

        // 3.1 Fade in box shadows
        tl.fromTo(
          '.hero-shadow-extra',
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.5,
            ease: 'expo.in',
          },
          '-=0.4'
        );

        // 4. Move the logo back to the center, following the buttons
        tl.add(
          Flip.from(lastState.current, {
            targets: [`[data-flip-id="logo"]`],
            duration: 0.6,
            ease: 'power4.inOut',
            absolute: true,
            layout: 'position',
          }),
          '>-0.9'
        );

        // Final: Slide Navbar Out
        tl.to(
          '#nav',
          {
            yPercent: -100,
            opacity: 0,
            duration: 0.5,
            ease: 'power4.in',
          },
          '>-0.5'
        );

        // Re-enable hover only after everything is settled
        tl.set([currentBtnLinkClass, otherButtons], { pointerEvents: 'auto' });
      } else if (isPageToPage) {
        /** 3. PAGE -> PAGE **/
        const prevIndex = navButtons.findIndex((b) => b.id === prevSelection);
        const currIndex = navButtons.findIndex((b) => b.id === selection);
        const xDirection = currIndex > prevIndex ? 100 : -100;

        tl.fromTo(
          '.page-content-box-container',
          { x: xDirection, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power4.out',
            onComplete: () => {
              gsap.set('.page-content-box-container', {
                clearProps: 'transform,position,top,left,width,height,zindex',
              });
            },
          }
        );
      }
    },
    { dependencies: [selection], scope: containerRef }
  );

  const activeData = navButtons.find((b) => b.id === selection);

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-zinc-100 dark:bg-zinc-950 overflow-hidden"
    >
      {/* NAVBAR */}
      <nav
        id="nav"
        className="fixed top-0 z-0 grid w-full grid-cols-3 items-center bg-white/80 px-8 py-4 backdrop-blur-md dark:bg-zinc-900/80 shadow-sm"
        style={{ opacity: 0 }}
      >
        {/* Column 1: Logo */}
        <div className="justify-self-start">
          <div
            data-flip-id="logo"
            className="cursor-pointer"
            style={{
              opacity: selection === NavSelection.NONE ? 0 : 1,
              pointerEvents: selection === NavSelection.NONE ? 'none' : 'auto',
            }}
            onClick={() => {
              handleSelection(NavSelection.NONE);
            }}
          >
            <Image src="/initials.svg" alt="logo" width={60} height={12} />
          </div>
        </div>

        {/* Column 2: Empty (or for center nav items) */}
        <div></div>

        {/* Column 3: Buttons (Pinned Right) */}
        <div className="flex gap-2 justify-self-end">
          {navButtons.map((btn) => (
            <button
              key={`nav-${btn.id}`}
              id={`btn-link-${btn.id}`}
              data-flip-id={`btn-${btn.id}`}
              onClick={() => handleSelection(btn.id)}
              style={{
                visibility:
                  selection === NavSelection.NONE ? 'hidden' : 'visible',
                opacity: selection === NavSelection.NONE ? 0 : 1,
                boxShadow: '0 0 0 0 rgb(0 0 0 / 0.1), 0 0 0 0 rgb(0 0 0 / 0.1)',
                backgroundColor: selection === btn.id ? '' : 'transparent',
              }}
              className={`flex size=[0.875rem] items-center justify-center rounded-full px-4 py-2 text-sm font-bold ${
                selection === btn.id ? 'text-nav-active' : 'text-nav-idle'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex min-h-screen items-center justify-center p-6">
        {/* HERO STATE */}
        <div className="absolute">
          <div className="grid grid-rows-2 gap-12 items-center w-full z-0">
            <div className="grid-row-1 items-center justify-items-center w-[100%] h-[120px]">
              {selection === NavSelection.NONE && (
                <div data-flip-id="logo">
                  <Image
                    src="/initials.svg"
                    alt="logo"
                    width={300}
                    height={60}
                    priority
                  />
                </div>
              )}
            </div>
            <div className="grid-row-2 h-[7vh]">
              <div className="grid grid-cols-3 sm:grid-cols-3 gap-4 sm:flex-row items-center">
                {navButtons.map((btn, idx) => (
                  <div
                    className={`grid-col-${idx + 1} h-[7vh] w-[16vw]`}
                    key={`container-${btn.id}`}
                  >
                    {selection === NavSelection.NONE && (
                      <button
                        key={`hero-${btn.id}`}
                        id={`btn-link-${btn.id}`}
                        data-flip-id={`btn-${btn.id}`}
                        onClick={() => {
                          gsap.set(`#btn-link-${btn.id}`, { scale: 1 });
                          handleSelection(btn.id);
                        }}
                        onMouseOver={buttonZoom}
                        onMouseLeave={buttonUnzoom}
                        style={
                          {
                            backgroundColor: btn.color,
                            color: btn.text,
                            gridColumn: idx + 1,
                            visibility:
                              selection === NavSelection.NONE
                                ? 'visible'
                                : 'hidden',
                            position: 'relative',
                            overflow: 'visible',
                          } as CSSProperties
                        }
                        className="btn-label size-[0.875rem] flip-item group flex text-[2vh] h-[7vh] w-[16vw] items-center justify-center rounded-[4vh] font-bold hover:shadow-2xl dark:hover:shadow-[0_0px_70px_-12px_rgba(255,255,255,0.8)]"
                      >
                        {/* SHADOW LAYER */}
                        <div className="hero-shadow-extra absolute inset-0 rounded-[4vh] pointer-events-none dark-box-shadow-adaptive" />
                        <span
                          data-flip-id={`expand-header-text-${btn.id}`}
                          style={{ lineHeight: '1rem' }}
                          className="block pointer-events-none"
                        >
                          {btn.label}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* {selection === NavSelection.NONE && <div> </div>} */}
        {selection !== NavSelection.NONE && (
          /* CONTENT STATE */
          <div className="absolute z-10">
            <div
              id="content-box-main"
              // Crucial: The content box takes over the flip identity of the selected button
              data-flip-id={`btn-${selection}`}
              className="page-content-box-container page-content-box flex w-full max-w-5xl flex-col rounded-[48px] shadow-2xl overflow-hidden"
              style={{
                backgroundColor: activeData?.color || 'white',
                opacity: 0,
                visibility:
                  selection === NavSelection.NONE ? 'visible' : 'hidden',
              }}
            >
              <div className="p-12 lg:p-24 flex flex-col items-center text-center">
                <div className="h-[7.5rem] content-center">
                  <span
                    data-flip-id={`expand-header-text-${selection}`}
                    style={{
                      color: activeData?.text || 'black',
                      lineHeight: '1rem',
                    }}
                    className="block text-7xl font-bold mb-8"
                  >
                    {activeData?.label}
                  </span>
                </div>
                <div className="page-content-inner">
                  <div className="w-full" style={{ color: activeData?.text }}>
                    <SectionWrapper selection={selection} />
                  </div>
                  <button
                    onClick={() => handleSelection(NavSelection.NONE)}
                    className="mt-12 text-sm uppercase tracking-widest opacity-40 hover:opacity-100"
                    style={{ color: activeData?.text }}
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
