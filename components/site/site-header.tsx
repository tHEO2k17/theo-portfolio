"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { contactNav, isNavActive, primaryNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { CloseIcon, MenuIcon } from "./icons";

export function SiteHeader() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu after navigation.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  // The dialog is hidden from lg up. If it is open when the viewport grows
  // (rotation, resize), close it so the page is not left inert behind it.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) dialogRef.current?.close();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  function openMenu() {
    dialogRef.current?.showModal();
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b-3 border-ink bg-cream">
      <a
        href="#main"
        className="btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50"
      >
        Skip to content
      </a>
      <div className="container-x flex h-(--header-h) items-center justify-between gap-6">
        {/* The link is named by its own text, "TP Theophilus Paintsil", so the
            visible "TP" is part of the name (WCAG 2.5.3, label in name). The
            full name is visually hidden below 640px and from 1024px to
            1279px, where the nav needs the room, but screen readers keep it. */}
        <Link href="/" className="flex items-center gap-3 no-underline">
          <span className="grid size-10 place-items-center bg-ink text-[0.9375rem] font-[850] text-cream font-stretch-125%">
            TP
          </span>
          <span className="sr-only text-[1.0625rem] leading-none font-[850] tracking-tight uppercase font-stretch-120% sm:not-sr-only lg:sr-only xl:not-sr-only">
            Theophilus Paintsil
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block px-3 py-2 text-[0.9375rem] font-bold no-underline font-stretch-108% transition-colors duration-150",
                      active
                        ? "bg-ink text-cream"
                        : "hover:bg-ink hover:text-cream",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="ml-3">
              <Link
                href={contactNav.href}
                aria-current={
                  isNavActive(pathname, contactNav.href) ? "page" : undefined
                }
                className="btn btn-primary min-h-11 px-4 py-2 text-[0.9375rem]"
              >
                {contactNav.label}
              </Link>
            </li>
          </ul>
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={openMenu}
          aria-haspopup="dialog"
          className="btn btn-secondary min-h-11 gap-2 px-3 py-2 text-[0.9375rem] lg:hidden"
        >
          <MenuIcon size={18} />
          Menu
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Site menu"
        onClose={() => menuButtonRef.current?.focus()}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeMenu();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-cream p-0 text-ink backdrop:bg-ink/60 lg:hidden"
      >
        <div className="container-x flex h-(--header-h) items-center justify-between border-b-3 border-ink">
          <span className="text-[1.0625rem] font-[850] uppercase font-stretch-120%">
            Menu
          </span>
          <button
            type="button"
            onClick={closeMenu}
            className="btn btn-secondary min-h-11 gap-2 px-3 py-2 text-[0.9375rem]"
          >
            <CloseIcon size={18} />
            Close
          </button>
        </div>
        <nav aria-label="Primary" className="container-x py-6">
          <ul className="ruled">
            {[...primaryNav, contactNav].map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={closeMenu}
                    className={cn(
                      "flex items-center justify-between py-4 text-[clamp(1.75rem,8vw,2.5rem)] leading-none font-[850] uppercase no-underline font-stretch-118%",
                      active && "underline decoration-[3px] underline-offset-[0.15em]",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
