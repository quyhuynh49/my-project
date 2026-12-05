export function blurAll(): void {
  if (typeof document === "undefined") return;

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}
