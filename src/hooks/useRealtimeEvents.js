export function subscribeToEventChanges(onAnyChange) {
  function handleStorageChange() {
    onAnyChange?.();
  }

  window.addEventListener("storage", handleStorageChange);
  window.addEventListener("calendar-storage-updated", handleStorageChange);

  return () => {
    window.removeEventListener("storage", handleStorageChange);
    window.removeEventListener("calendar-storage-updated", handleStorageChange);
  };
}