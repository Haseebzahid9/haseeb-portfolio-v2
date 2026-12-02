export const HERO_SEEN_KEY = "hero-seen";
export const HERO_SEEN_ATTRIBUTE = "data-hero-seen";

/** Runs before first paint, so a returning visitor never sees the sequence start. */
export const heroSeenScript = `try{if(sessionStorage.getItem("${HERO_SEEN_KEY}"))document.documentElement.setAttribute("${HERO_SEEN_ATTRIBUTE}","")}catch(e){}`;
