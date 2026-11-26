export const pages = [
  {
    id: "pricing",
    label: "Pricing",
    path: "/pricing",
    title: "Simple pricing for small teams",
    blocks: [
      ["Starter plan", "Starter costs $29 per month and includes up to 5 seats."],
      ["Manage your subscription", "You can manage billing and change your plan from your workspace settings."],
      ["Try Starter", "Start a 14-day free trial. No credit card is required."],
    ],
  },
  {
    id: "terms",
    label: "Terms",
    path: "/terms",
    title: "Subscription terms",
    blocks: [
      ["Cancellation", "After the first 14 days, you can cancel at any time. You keep access until the end of your current billing period."],
      ["Billing", "Subscriptions renew monthly unless you cancel before the renewal date."],
    ],
  },
  {
    id: "help",
    label: "Help center",
    path: "/help",
    title: "Workspace help center",
    blocks: [
      ["Export your data", "Workspace owners can export their project data from Settings."],
      ["Supported file formats", "Project exports are available as CSV files."],
      ["Get support", "Email support is available Monday to Friday."],
    ],
  },
];

export const questions = [
  {
    id: "cancel", page: "pricing", text: "Can I cancel after 14 days?", focus: 1,
    facts: [["after the first 14 days"], ["cancel at any time"], ["end of your current billing period"]],
    advice: "Add the cancellation window and access end date to Pricing, beside the subscription details. Keep the Terms page as the source.",
    patch: ["Can I cancel after 14 days?", pages[1].blocks[0][1]],
  },
  {
    id: "price", page: "pricing", text: "How much does Starter cost?", focus: 0,
    facts: [["starter costs"], ["$29 per month"]],
    advice: "Keep the monthly price next to the plan name. Review this sentence when the price changes.",
  },
  {
    id: "card", page: "pricing", text: "Do I need a card for the trial?", focus: 2,
    facts: [["free trial"], ["no credit card is required"]],
    advice: "Keep the card requirement in the trial section so visitors can find it before signing up.",
  },
  {
    id: "renew", page: "terms", text: "When does my subscription renew?", focus: 1,
    facts: [["renew monthly"]],
    advice: "Keep the renewal frequency and the cancellation deadline together.",
  },
  {
    id: "export", page: "help", text: "How do I export my data as CSV?", focus: 0,
    facts: [["export their project data"], ["settings"], ["csv"]],
    advice: "Put the role, Settings location, and file format in one answer. Both help sections already contain the facts.",
    patch: ["How do I export my data as CSV?", "Workspace owners can export their project data as CSV files from Settings."],
  },
  {
    id: "support", page: "help", text: "Is email support available on weekends?", focus: 2,
    facts: [["email support"], ["unavailable on weekends"]],
    advice: "State the weekend policy next to the support hours. The proposed wording uses the sample’s Monday-to-Friday schedule.",
    patch: ["Is email support available on weekends?", "Email support is available Monday to Friday and unavailable on weekends."],
  },
];
