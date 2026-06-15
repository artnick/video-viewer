const MOBILE_BREAKPOINT = 768;

export function isMobile(): boolean {
  return window.innerWidth < MOBILE_BREAKPOINT;
}
