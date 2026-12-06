import * as ToggleGroup from "@radix-ui/react-toggle-group";
import type { ComponentProps, CSSProperties } from "react";
import { useRef, useState } from "react";

import { Button } from "@/components/Button";

import Reset from "@/icons/reset.svg?react";

type Auto = "fit" | "fill";

export default function Demo() {
	const ref = useRef<HTMLDivElement>(null);
	const [auto, setAuto] = useState<Auto>("fill");

	const handleChangeAuto = (value: string) => {
		if (value === "fit" || value === "fill") {
			setAuto(value);
		}
	};
	const handleResetShowcase = () => {
		if (!ref.current) {
			return;
		}

		ref.current.style.width = "initial";
		ref.current.style.height = "initial";
	};

	return (
		<div className="flex flex-col">
			<div
				className="border-gray-a9 bg-gray-a4 relative flex max-w-full resize flex-col justify-between gap-4 overflow-auto rounded-xl border border-dashed p-2"
				ref={ref}
			>
				<div
					className="grid gap-2"
					style={
						{
							"--sizing": `auto-${auto}`,
							gridTemplateColumns: "repeat(var(--sizing), minmax(10rem,1fr))",
						} as CSSProperties
					}
				>
					<Card />
					<Card />
				</div>

				<div className="flex justify-end gap-4">
					<AutoFitFillToggle auto={auto} onChangeAuto={handleChangeAuto} />

					<Button
						aria-label="Reset demo size"
						className="text-gray-a11 grid aspect-square h-8 place-items-center p-0"
						onClick={handleResetShowcase}
						translucent
					>
						<Reset />
					</Button>
				</div>
			</div>
		</div>
	);
}

function Card() {
	return (
		<div className="bg-gray5 flex h-48 flex-col rounded-lg p-1">
			<div className="bg-gray7 h-4/5 w-full rounded-md" />
			<p className="text-gray11 flex grow items-center">lorem ipsum</p>
		</div>
	);
}

function AutoFitFillToggle({
	auto,
	onChangeAuto,
}: {
	auto: Auto;
	onChangeAuto: (value: string) => void;
}) {
	return (
		<ToggleGroup.Root
			className="flex w-fit overflow-hidden rounded-md"
			onValueChange={onChangeAuto}
			type="single"
			value={auto}
		>
			<ToggleGroup.Item asChild value="fill">
				<ToggleButton>auto-fill</ToggleButton>
			</ToggleGroup.Item>
			<ToggleGroup.Item asChild value="fit">
				<ToggleButton>auto-fit</ToggleButton>
			</ToggleGroup.Item>
		</ToggleGroup.Root>
	);
}

function ToggleButton({ children, ...props }: ComponentProps<"button">) {
	return (
		<button
			{...props}
			className="text-gray-a11 data-[state=on]:border-gray-a5 data-[state=on]:bg-gray-a5 data-[state=on]:text-gray-a12 flex h-8 items-center rounded-md border border-transparent px-3 first:rounded-l-md last:rounded-r-md data-[state=on]:font-bold data-[state=on]:italic"
		>
			<code className="text-sm leading-none">{children}</code>
		</button>
	);
}
