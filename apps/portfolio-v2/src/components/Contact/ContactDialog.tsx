import { cva } from "cva";
import type { ComponentProps, ReactNode } from "react";
import { useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

import Check from "@/icons/check.svg?react";
import Copy from "@/icons/copy-filled.svg?react";
import GitHub from "@/icons/github.svg?react";
import Send from "@/icons/send-filled.svg?react";
import Twitter from "@/icons/twitter.svg?react";
import { copyToClipboard } from "@/lib/general";
import { EMAIL } from "@/utils/constants";
import { Button, buttonStyles } from "../Button";
import * as Dialog from "../Dialog";
import ContactDetail from "./ContactDetail";
import styles from "./ContactDialog.module.css";

export default function ContactDialog({ children }: { children: ReactNode }) {
	const [copied, setCopied] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const copyEmail = async () => {
		const ok = await copyToClipboard(EMAIL);
		if (!ok) {
			return;
		}
		setCopied(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCopied(false), 2000);
	};

	return (
		<Dialog.Root trigger={children}>
			<div className="flex flex-col gap-6 md:gap-8">
				<Dialog.Title className="text-xl font-medium md:text-2xl">
					Contact
				</Dialog.Title>

				<div className="flex flex-col gap-8 text-sm md:text-base">
					<ContactDetail description={EMAIL} title="Email">
						<div className="flex gap-2">
							<a
								className={twMerge(
									buttonStyles({
										className: "flex items-center gap-2",
										translucent: true,
									})
								)}
								href={`mailto:${EMAIL}`}
								rel="noopener noreferrer"
								target="_blank"
							>
								<Send className={iconStyles()} />
								Compose
							</a>
							<Button
								className="flex items-center gap-2"
								onClick={copyEmail}
								translucent
							>
								{copied ? (
									<Check className={iconStyles()} />
								) : (
									<Copy className={iconStyles()} />
								)}
								Copy
							</Button>
						</div>
					</ContactDetail>

					<div className="border-gray6 h-auto w-full border" />

					<ContactDetail
						description="I'm more active on twitter"
						title="Stay in touch"
					>
						<div className="flex gap-4">
							<Social href="https://github.com/orlantquijada">
								<GitHub className={iconStyles({ size: "md" })} />
								GitHub
							</Social>
							<Social href="https://twitter.com/orlantquijada">
								<Twitter className={iconStyles({ size: "md" })} />
								Twitter
							</Social>
						</div>
					</ContactDetail>
				</div>
			</div>
		</Dialog.Root>
	);
}

function Social(props: ComponentProps<"a">) {
	return (
		<a
			{...props}
			className="hover:bg-gray-a3 focus-visible:outline-gray7 flex items-center gap-1 rounded-full p-1 pr-2 outline-offset-2 transition-colors"
			rel="noopener noreferrer"
			target="_blank"
		/>
	);
}

const iconStyles = cva([styles.icon], {
	defaultVariants: {
		size: "sm",
	},
	variants: {
		size: {
			md: "h-6 w-6",
			sm: "h-4 w-4",
		},
	},
});
