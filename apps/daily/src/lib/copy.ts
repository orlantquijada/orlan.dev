// Every user-facing string, in one voice.
export const copy = {
  archiveHeading: (month: string, n: number) =>
    `${month}. ${n} days, none promised.`,
  copyFailed: "Couldn't copy. The link's in your address bar.",
  daysLeft: (n: number) => `${n} days left this year`,
  footer: "Written by dead people. Read by you, alive, today.",
  lastDay: "Last day of the year. Make it count.",
  like: "Needed this",
  likedEmpty: "Nothing marked yet. Today's a good place to start.",
  likedHeading: "Needed these",
  monthLink: (month: string) => `All of ${month}`,
  navArchive: "archive",
  navToday: "today",
  next: "The day after",
  notFoundBody: "Plenty of others do.",
  notFoundLink: "Go to today",
  notFoundTitle: "This day doesn't exist.",
  prev: "The day before",
  share: "Send to someone who needs it",
  shareDone: "Copied. Be a good friend.",
  wordmark: "daily stoic",
} as const;
