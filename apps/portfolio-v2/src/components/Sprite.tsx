import { asMilliseconds, choice, range } from "@repo/utils";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const DUCK_INDECES = range(7);
const DUCK_SIZE = 40;
const SPRITE_INTERVAL = asMilliseconds({ seconds: 0.5 });

// One row of 40px frames; a new random frame every half second.
export function DuckSprite() {
	const [index, setIndex] = useState(choice(DUCK_INDECES));
	const shouldReduceMotion = useReducedMotion();

	useEffect(() => {
		if (shouldReduceMotion) {
			return;
		}

		const id = setInterval(() => {
			setIndex((prevIndex) =>
				choice(DUCK_INDECES.filter((i) => i !== prevIndex))
			);
		}, SPRITE_INTERVAL);

		return () => {
			clearInterval(id);
		};
	}, [shouldReduceMotion]);

	return (
		<div
			className="overflow-clip rounded-full"
			style={{ height: DUCK_SIZE, width: DUCK_SIZE }}
		>
			<div
				style={{
					backgroundImage: "url(/no-bg-duck-sprite.png)",
					backgroundPosition: `${(index / (DUCK_INDECES.length - 1)) * 100}% 0%`,
					backgroundRepeat: "no-repeat",
					backgroundSize: "auto 100%",
					height: "100%",
					width: "100%",
				}}
			/>
		</div>
	);
}
