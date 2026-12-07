/** jsdom has no matchMedia, which ThemeSwitch and ContrastSwitch read when they load. */
window.matchMedia ??= query => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
});
