import * as Dialog from "@radix-ui/react-dialog";
import type { ComponentProps, ReactNode } from "react";
import { useCopy } from "@/hooks/useCopy";

import Check from "@/icons/check.svg?react";
import Copy from "@/icons/copy-filled.svg?react";
import GitHub from "@/icons/github.svg?react";
import Send from "@/icons/send-filled.svg?react";
import Twitter from "@/icons/twitter.svg?react";
import { EMAIL } from "@/utils/constants";
import { Button, buttonStyles } from "../Button";
import styles from "./ContactDialog.module.css";

export default function ContactDialog({ children }: { children: ReactNode }) {
	const [copied, copy] = useCopy();
	const copyEmail = () => copy(EMAIL);

	return (
		<Dialog.Root>
			<Dialog.Trigger asChild>{children}</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Overlay className="bg-overlay data-[state=closed]:motion-safe:animate-hide data-[state=open]:motion-safe:animate-show fixed inset-0 z-40" />
				<Dialog.Content className="border-gray7 bg-gray1 data-[state=closed]:motion-safe:animate-hideContent data-[state=open]:motion-safe:animate-showContent dark:bg-gray-a3 fixed top-1/2 left-1/2 z-50 max-h-[80vh] w-[calc(100vw-(24px*2))] max-w-[570px] -translate-1/2 rounded-2xl border p-8 shadow-sm dark:backdrop-blur-md dark:backdrop-brightness-75">
					<div className="flex flex-col gap-6 md:gap-8">
						<Dialog.Title className="text-xl font-medium md:text-2xl">
							Contact
						</Dialog.Title>

						<div className="flex flex-col gap-8 text-sm md:text-base">
							<ContactDetail description={EMAIL} title="Email">
								<div className="flex gap-2">
									<a
										className={buttonStyles({
											className: "flex items-center gap-2",
											translucent: true,
										})}
										href={`mailto:${EMAIL}`}
										rel="noopener noreferrer"
										target="_blank"
									>
										<Send className={smallIcon} />
										Compose
									</a>
									<Button
										className="flex items-center gap-2"
										onClick={copyEmail}
										translucent
									>
										{copied ? (
											<Check className={smallIcon} />
										) : (
											<Copy className={smallIcon} />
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
										<GitHub className={mediumIcon} />
										GitHub
									</Social>
									<Social href="https://twitter.com/orlantquijada">
										<Twitter className={mediumIcon} />
										Twitter
									</Social>
								</div>
							</ContactDetail>
						</div>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

function ContactDetail(props: {
	children: ReactNode;
	description: string;
	title: string;
}) {
	const { children, title, description } = props;

	return (
		<div className="flex flex-col justify-between gap-y-4 md:flex-row md:items-center">
			<div>
				<span>{title}</span>
				<p className="text-gray10">{description}</p>
			</div>
			{children}
		</div>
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

const smallIcon = `${styles.icon} h-4 w-4`;
const mediumIcon = `${styles.icon} h-6 w-6`;
