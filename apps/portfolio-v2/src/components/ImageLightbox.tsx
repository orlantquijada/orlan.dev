import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { MouseEvent, SyntheticEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import ArrowRight from "@/icons/arrow-right.svg?react";
import Close from "@/icons/cross.svg?react";
import { cn } from "@/lib/general";

type ImageItem = {
	alt: string;
	height?: number;
	placeholder?: string;
	src: string;
	width?: number;
};

type LightboxDialogProps = {
	currentIndex: number | null;
	images: ImageItem[];
	onIndexChange: (index: number | null) => void;
};

function stopClickPropagation(event: MouseEvent) {
	event.stopPropagation();
}

function LightboxImage({ image }: { image: ImageItem }) {
	const [isDecoded, setIsDecoded] = useState(false);
	const handleFullImageLoad = useCallback(
		(event: SyntheticEvent<HTMLImageElement>) => {
			event.currentTarget.decode().then(
				() => setIsDecoded(true),
				() => setIsDecoded(false)
			);
		},
		[]
	);

	if (!(image.placeholder && image.width && image.height)) {
		// SVG artwork needs no separate raster preview.
		return (
			// biome-ignore lint/correctness/useImageSize: SVG dimensions are intrinsic
			<img
				alt={image.alt}
				className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain md:max-h-[90vh] md:max-w-[85vw]"
				src={image.src}
			/>
		);
	}

	return (
		<div
			className="relative max-w-[90vw] md:max-w-[85vw]"
			style={{
				aspectRatio: `${image.width} / ${image.height}`,
				width: `min(90vw, ${image.width}px, ${(85 * image.width) / image.height}vh)`,
			}}
		>
			{/* biome-ignore lint/correctness/useImageSize: dimensions are set by the image container */}
			<img
				alt={image.alt}
				className="absolute inset-0 h-full w-full rounded-xl object-contain"
				src={image.placeholder}
			/>
			{/* biome-ignore lint/correctness/useImageSize: dimensions are set by the image container */}
			<img
				alt=""
				aria-hidden="true"
				className={`absolute inset-0 h-full w-full rounded-xl object-contain ${
					isDecoded ? "opacity-100" : "opacity-0"
				} motion-safe:transition-opacity motion-safe:duration-150`}
				onLoad={handleFullImageLoad}
				src={image.src}
			/>
		</div>
	);
}

export function LightboxDialog({
	images,
	currentIndex,
	onIndexChange,
}: LightboxDialogProps) {
	const isOpen = currentIndex !== null;

	const handleOpenChange = useCallback(
		(open: boolean) => {
			if (!open) {
				onIndexChange(null);
			}
		},
		[onIndexChange]
	);

	const handleContentClick = useCallback(
		(event: MouseEvent) => {
			if (event.target === event.currentTarget) {
				onIndexChange(null);
			}
		},
		[onIndexChange]
	);

	const goToPrevious = useCallback(() => {
		if (currentIndex === null) {
			return;
		}
		onIndexChange(currentIndex === 0 ? images.length - 1 : currentIndex - 1);
	}, [currentIndex, images.length, onIndexChange]);

	const goToNext = useCallback(() => {
		if (currentIndex === null) {
			return;
		}
		onIndexChange(currentIndex === images.length - 1 ? 0 : currentIndex + 1);
	}, [currentIndex, images.length, onIndexChange]);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "ArrowLeft") {
				e.preventDefault();
				goToPrevious();
			} else if (e.key === "ArrowRight") {
				e.preventDefault();
				goToNext();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, goToPrevious, goToNext]);

	return (
		<DialogPrimitive.Root onOpenChange={handleOpenChange} open={isOpen}>
			<DialogPrimitive.Portal>
				<DialogPrimitive.Overlay className="bg-overlay data-[state=closed]:motion-safe:animate-hide data-[state=open]:motion-safe:animate-show fixed inset-0 z-40" />
				<DialogPrimitive.Content
					className="data-[state=closed]:motion-safe:animate-hideContent data-[state=open]:motion-safe:animate-showContent fixed inset-0 z-50 flex items-center justify-center"
					onClick={handleContentClick}
				>
					<DialogPrimitive.Title className="sr-only">
						Spaceduck image gallery
					</DialogPrimitive.Title>
					{currentIndex !== null && images[currentIndex] && (
						<LightboxImage
							image={images[currentIndex]}
							key={`${currentIndex}-${images[currentIndex].src}`}
						/>
					)}

					<NavButton
						aria-label="Previous image"
						direction="prev"
						onClick={goToPrevious}
					/>
					<NavButton
						aria-label="Next image"
						direction="next"
						onClick={goToNext}
					/>

					{/* biome-ignore lint/a11y/noStaticElementInteractions: stop-propagation wrapper only */}
					{/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: stop-propagation wrapper only */}
					{/* biome-ignore lint/a11y/useKeyWithClickEvents: stop-propagation wrapper only */}
					<div
						className={cn(
							"fixed inset-x-0 top-0 z-10 flex items-center justify-end pt-4 pr-4"
						)}
						onClick={stopClickPropagation}
					>
						<DialogPrimitive.Close
							aria-label="Close image gallery"
							className={cn(
								"bg-gray-a3 text-gray1 dark:text-gray12 grid size-12 cursor-pointer place-items-center rounded-xl active:opacity-75 motion-safe:transition-all motion-safe:active:scale-90 md:size-16"
							)}
						>
							<Close />
						</DialogPrimitive.Close>
					</div>

					{/* biome-ignore lint/a11y/noStaticElementInteractions: stop-propagation wrapper only */}
					{/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: stop-propagation wrapper only */}
					{/* biome-ignore lint/a11y/useKeyWithClickEvents: stop-propagation wrapper only */}
					<div
						className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-black/50 px-3 py-1.5 text-sm text-white"
						onClick={stopClickPropagation}
					>
						{(currentIndex ?? 0) + 1} / {images.length}
					</div>
				</DialogPrimitive.Content>
			</DialogPrimitive.Portal>
		</DialogPrimitive.Root>
	);
}

type ImageLightboxProps = {
	children: React.ReactNode;
	images: ImageItem[];
};

export default function ImageLightbox({
	images,
	children,
}: ImageLightboxProps) {
	const [currentIndex, setCurrentIndex] = useState<number | null>(null);

	const handleClick = useCallback((e: MouseEvent) => {
		const target = (e.target as HTMLElement).closest("[data-lightbox-index]");
		if (target) {
			const indexAttr = target.getAttribute("data-lightbox-index");
			if (indexAttr !== null) {
				setCurrentIndex(Number.parseInt(indexAttr, 10));
			}
		}
	}, []);

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: event delegation — children are interactive
		// biome-ignore lint/a11y/noNoninteractiveElementInteractions: event delegation — children are interactive
		// biome-ignore lint/a11y/useKeyWithClickEvents: keyboard events handled inside LightboxDialog
		<div onClick={handleClick}>
			{children}
			<LightboxDialog
				currentIndex={currentIndex}
				images={images}
				onIndexChange={setCurrentIndex}
			/>
		</div>
	);
}

type NavButtonProps = {
	"aria-label": string;
	direction: "prev" | "next";
	onClick: () => void;
};

function NavButton({
	direction,
	onClick,
	"aria-label": ariaLabel,
}: NavButtonProps) {
	const isPrev = direction === "prev";
	const handleClick = useCallback(
		(e: MouseEvent<HTMLButtonElement>) => {
			e.stopPropagation();
			onClick();
		},
		[onClick]
	);

	return (
		<button
			aria-label={ariaLabel}
			className={cn(
				"text-gray1 dark:text-gray12 bg-transparent",
				"fixed top-1/2 z-10 grid -translate-y-1/2 cursor-pointer",
				"h-[60vh] w-12 place-items-center motion-safe:transition-all md:w-16",
				"active:opacity-75",
				isPrev ? "left-0" : "right-0"
			)}
			onClick={handleClick}
			type="button"
		>
			<ArrowRight className={cn("size-5 md:size-6", isPrev && "rotate-180")} />
		</button>
	);
}
