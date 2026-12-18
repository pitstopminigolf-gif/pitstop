/** Celular o tableta: dedo en vez de mouse. */
export const isCoarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
