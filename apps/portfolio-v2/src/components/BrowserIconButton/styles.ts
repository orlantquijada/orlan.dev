import { cva } from "cva";

// These buttons sit on footage, not on the page, so they keep one light
// look in both themes and read on light and dark frames alike.
export const browserIconButtonStyles = cva(
	"grid aspect-square h-10 place-items-center rounded-full bg-white/90 text-neutral-800 shadow-[0_1px_4px_rgb(0_0_0/0.25)] backdrop-blur-sm transition-all duration-300 hover:bg-white hover:duration-150"
);
