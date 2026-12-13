import { RichText } from "@/app/_components/rich-text";

const ORIGIN =
  "I transitioned to software in **2022**, after an **M.Sc.** in Molecular Biology, an **M.Eng.** in Civil and Environmental Engineering, three peer-reviewed papers, and fifteen years of research and field engineering in **France**, **Canada**, and **Switzerland**.";

const REALIZATION =
  "Research and engineering showed me the same problem. In the lab, peer review was opaque: reviewers stayed anonymous and their incentives didn't match the work. In the field, compliance depended on each person's diligence. Neither system enforced integrity.";

const WEB3_MOTIVATION =
  "That's what drew me to software and **Web3**. I'm interested in it as infrastructure: an audit trail that no single party owns, and rules that hold because the system enforces them.";

const CAREER =
  "I started at Renuo AG (web agency, Zurich), then spent a year studying full-stack and Web3 development while travelling in France, Vietnam and Indonesia. Since August 2024 I've been a full-stack engineer at Prismo.io, a B2B SaaS. I work daily with **Next.js**, **TypeScript**, **Supabase**, CQRS and hexagonal architecture, and **Vitest** and **Cypress** tests have to pass before anything merges.";

const PROJECTS =
  "On my own time I build dApps end to end, from the wallet connection and the event-driven UI to the Solidity contracts and the backend, on testnets so far:";

const PROJECT_BULLETS = [
  "**LabsTrail**: open reproducibility-readiness ratings for life-science papers, with **EIP-712** submissions signed from the visitor's wallet (**wagmi**, **Reown AppKit**), records on the **OriginTrail DKG**, scores on Base Sepolia, and **Inngest** workflows where every write is safe to retry",
  "**BioVerify**: peer review as a coordination game, with a UI that refreshes on contract events (**TanStack Query**), **Chainlink VRF** reviewer selection, on-chain stakes and slashes, and a review agent that pauses for days of human review (**LangGraph**, with **Inngest** retries)",
  "**Wallet Watcher**: a custody-backend slice with HD wallets, an append-only ledger and withdrawals booked from their receipts, using **viem**",
  "Smaller studies: **Bet2Gether** (prediction market on Chainlink Price Feeds, Automation and VRF), **Forge** (atomic ERC-1155 crafting) and **GavL**, a Web2 auction app (Supabase and Stripe)",
];

const CLOSING =
  "I'm looking for a **full-time** frontend or full-stack role on a Web3 team. **Remote** works for me, and I'm flexible with time zones. I'd also happily **relocate** for it, to Asia-Pacific most of all.";

export const SelfIntro = () => {
  return (
    <div className="max-w-[68ch] text-base leading-relaxed md:text-lg space-y-4">
      <p>
        <RichText text={ORIGIN} />
      </p>
      <p>
        <RichText text={REALIZATION} />
      </p>
      <p>
        <RichText text={WEB3_MOTIVATION} />
      </p>

      <hr className="my-4 border-border" />

      <p>
        <RichText text={CAREER} />
      </p>
      <p>
        <RichText text={PROJECTS} />
      </p>

      <ul className="list-outside list-disc space-y-2 ps-6 sm:ps-12">
        {PROJECT_BULLETS.map((bullet) => (
          <li key={bullet}>
            <RichText text={bullet} />
          </li>
        ))}
      </ul>

      <hr className="my-4 border-border" />

      <p>
        <RichText text={CLOSING} />
      </p>
    </div>
  );
};
