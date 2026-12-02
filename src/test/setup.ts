import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: (): void  => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: (): void  => {},
    removeListener: (): void  => {},
    addEventListener: (): void  => {},
    removeEventListener: (): void  => {},
    dispatchEvent: (): void  => {},
  }),
});
