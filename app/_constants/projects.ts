import { isArticleHrefHeld } from "@/app/_lib/held-articles";
import type { Project } from "@/app/_types/project";
import { labstrailProject } from "./project-entries/labstrail";
import { walletWatcherProject } from "./project-entries/wallet-watcher";
import { STACK } from "./stack";

const bioVerifyGithub = "https://github.com/SiegfriedBz/BioVerify_Agentic_DApp";

/** Bundled article hero + OG fallback (works with next/image without remotePatterns). */
export const BIOVERIFY_ARTICLE_HERO =
  "/projects/bioverify/images/bioverify_publications.jpg";

const bioVerifyProject: Project = {
  slug: "bioverify",
  languages: ["TypeScript", "Solidity"],
  constructionPeriod: "Jan–Apr 2026",
  testnet: true,
  mediaAlt: {
    "/projects/bioverify/images/bioverify_publications.jpg":
      "BioVerify protocol overview: reward and slashed pools, research and member counts, and the publication ledger",
    "/projects/bioverify/videos/submit-success-01-form.mp4":
      "BioVerify screen recording: filling in the publication form, with the Telegram bot open beside the app",
    "/projects/bioverify/videos/early-slash-02-realtime.mp4":
      "BioVerify screen recording: an early slash, shown live in the publication ledger",
    "/projects/bioverify/videos/peer-review-02-fail.mp4":
      "BioVerify screen recording: a peer reviewer marks the publication invalid, signs the review and sends it to the AI agent",
    "/projects/bioverify/videos/peer-review-04-published.mp4":
      "BioVerify screen recording: the senior reviewer signs the deciding review, Telegram reports it, and the publication is published with its verdict from IPFS",
  },
  title: {
    h1: "BioVerify",
    h2: "DeSci Peer Review with Chainlink VRF and Durable AI Agents",
    short: "Agentic DeSci Peer-Review Case Study",
    meta: "Agentic DeSci Peer Review",
  },

  description: {
    short:
      "DeSci peer-review case study on Base Sepolia and Ethereum Sepolia: a Next.js front end whose publications grid keeps filters and pagination in the URL (TanStack Table, nuqs) and refreshes on contract events (TanStack Query), over Solidity, Chainlink VRF and LangGraph agents.",
    meta: "DeSci peer review on Base Sepolia and Ethereum Sepolia: Solidity, Chainlink VRF, a LangGraph review agent, Inngest and a Next.js and TypeScript front end.",
    problem:
      "Published papers often point to mutable URLs (data can change or disappear after publication). Reviewer selection is opaque, incentives for reviewers and publishers are weak, and the reproducibility crisis has eroded trust in research findings.",
    solution:
      "BioVerify is an experiment aimed at those problems. It treats peer review as a **coordination game**: authors stake ETH, AI screens for plagiarism, human reviewers sign their reviews, Gemini or (after an escalation) a senior reviewer sets the verdict, an agent settles it on-chain, and research artifacts are pinned to IPFS so what was reviewed stays addressable. A truth layer (BioVerifyV3) holds stakes, lifecycle, VRF-based reviewer selection, and settlement; an orchestration layer (LangGraph + Inngest) runs screening and review graphs with human-in-the-loop pauses. The contract only accepts a settlement split over reviewers who have stake locked on that publication, so the agent cannot slash arbitrary accounts, but it does decide who is honest.",
    overview: `
        BioVerify separates concerns across two layers. On-chain, **BioVerifyV3** is the source of truth for stakes, publication status, reviewer selection, and settlement. Off-chain, **LangGraph** runs the submission and review graphs and its **Postgres checkpointer** carries pauses that can span days, while **Inngest** retries the agent runs that chain events start.
        Chain events drive the app: the contract emits rich events instead of view-heavy reads for product state. **Alchemy Notify** POSTs logs to a verified webhook (**HMAC-SHA256**); **processContractEvent** projects into **Neon Postgres** with optimistic concurrency on (blockNumber, logIndex). The frontend reads the projection and uses a **viem** WebSocket subscription to **NewPublicationStatus** so open lists refetch 3 seconds after a status event, giving the projection time to catch up.
        Security patterns used include **CEI** and **OpenZeppelin** **nonReentrant** on \`claim\` and \`transferSlashPoolToTreasury\`, pull-style claims for reviewers, verified webhooks, and **EIP-712**-signed peer verdicts, verified server-side before the agent records on-chain that the reviewer has reviewed.
      `,
  },

  features: [
    {
      key: "Stake & Submit",
      description:
        "Scientists upload research manifests to **IPFS** (**Pinata**) and submit **on-chain** with a collateral stake and submission fee.",
    },
    {
      key: "AI Forensic Screening",
      description:
        "A **LangGraph** **Submission Agent** fetches the abstract from **IPFS**, runs a neural search against academic literature via **Exa AI**, and produces a structured **Gemini** LLM verdict. A plagiarism verdict triggers immediate **on-chain slashing**, with no human in that step.",
    },
    {
      key: "VRF Reviewer Selection",
      description:
        "If the submission passes AI screening, **Chainlink VRF** draws `I_VRF_NUM_WORDS = 3` candidates from the staked reviewer pool; the Chainlink coordinator verifies the randomness proof on-chain before calling back **BioVerifyV3**. The submission fee funds the VRF subscription when screening passes, and rewards are reserved before selection. The **Senior Reviewer** is whichever drawn reviewer has the highest on-chain reputation (the first one drawn on a tie).",
    },
    {
      key: "Human-in-the-Loop Peer Review",
      description:
        "Selected reviewers submit **EIP-712**-signed verdicts through the frontend. Each review resumes the **LangGraph Review Agent**'s **HITL** interrupt. **Gemini** reads the peer verdicts and returns pass, fail or an escalation to the **Senior Reviewer**; after escalation, code (not the prompt) forces the senior's decision.",
    },
    {
      key: "On-Chain Settlement",
      description:
        "The agent counts each peer reviewer as honest (agrees with the final decision) or negligent (disagrees) and always counts the senior reviewer as honest, then settles **on-chain**: honest reviewers are rewarded, negligent reviewers are **slashed**, and the publisher's stake is returned or forfeited.",
    },
    {
      key: "Security Architecture",
      description:
        "**CEI** pattern and **nonReentrant** guards on claim and transferSlashPoolToTreasury; **pull-withdrawal** model so settlement does not push ETH in bulk (**gas-limit DoS** resistance). **Alchemy Notify** webhooks authenticated with **HMAC-SHA256** before projection. Off-chain reviewer verdicts use **EIP-712** asymmetric signing (**ECDSA** / **secp256k1**).",
    },
    {
      key: "Event-Driven CQRS Architecture",
      description:
        "**Getter-light** contract design: state mutations emit events, projected off-chain via **Alchemy Notify** webhooks into a **Neon Postgres** read model (**Drizzle ORM**) with **optimistic concurrency control**.",
    },
    {
      key: "Durable Agent Orchestration",
      description:
        "**LangGraph** checkpointers (Postgres) let the review graph pause for days at a human-in-the-loop interrupt and resume where it left off; **Inngest** starts each agent run and retries it if it fails (all of the screening, and the review agent up to its first pause); after that pause, the review agent resumes in a server action with no retry.",
    },
    {
      key: "Live Telegram Notifications",
      description:
        "A **Telegram bot** posts each status change (screening, review, settlement) on **Base Sepolia** and **Ethereum Sepolia** to one chat, as the demo recordings show.",
    },
  ],

  challenges: `
        Orchestrating durable agents across asynchronous human review: **LangGraph** checkpointers let the workflow pause for days and resume at the same human-in-the-loop interrupt.
        A getter-light, event-emitted contract required tight alignment between on-chain emissions and **Neon Postgres** projections via **Alchemy Notify**; optimistic concurrency on (blockNumber, logIndex) keeps a repeated webhook delivery from changing the read model, though a repeated SubmitPublication would start a second screening run.
        I kept **Inngest** to starting and retrying the agent runs that chain events trigger, and the pause itself in **LangGraph** state; a retried screening re-runs the whole agent, so its commands read state before writing where they can.
    `,

  outcome: `
        BioVerify demonstrates an end-to-end DeSci peer-review pipeline on **Base Sepolia** and **Ethereum Sepolia**: stake and submit, AI plagiarism screening, **Chainlink VRF** reviewer selection, human review with escalation, and on-chain settlement with explicit incentives.
        I built it to learn how long-running agents and a Solidity contract work together; it is not meant for real scientific publishing.
    `,
  outcomeMetrics: [
    "**Deployments:** Base Sepolia and Ethereum Sepolia, contract source verified on the block explorers (addresses in the README)",
    "**Tests:** BioVerifyV3, 50 Foundry tests across 12 suites, in 11 files, including VRF edge cases (collisions, pool shrinking and rewards running out during VRF); `forge coverage` on 24 October 2026: 100% of the lines (240/240), branches (37/37) and functions of `src/BioVerifyV3.sol`",
    "**Read path:** Product queries served from the Neon Postgres projection; lists update over WebSocket, the detail view polls every 10 s until the publication is final",
  ],
  transferablePatterns:
    "The same event projection and long-running agent workflow would fit DAO tooling or marketplaces.",

  limitations: [
    "**Settlement is trusted to one agent key:** a single immutable agent address drives every transition (pick reviewers, early slash, publish or slash), and on both deployments the agent address is also the treasury and the owner, who can change the VRF coordinator. The contract limits whom it can slash, not the verdict.",
    "**LLM decisions without a human:** the plagiarism early-slash is one Gemini call over Exa's top results, and without escalation Gemini decides pass or fail from the peer reviews; reviewers who disagree with it are slashed. Signed reviews are verified off-chain and the signatures are not kept: the contract stores only a bool per review, and the checkpoint database keeps each review's address, decision and reason.",
    "**Contract edge cases:** `pickReviewers` checks `status != IN_REVIEW` instead of `== SUBMITTED`, so the agent could re-open a finished publication and re-send `paidSubmissionFee` (untested); if the reviewer pool shrinks or rewards run out between the VRF request and fulfilment, the callback reverts and the publication stays IN_REVIEW (VRF does not retry); collision handling by linear probing slightly biases the draw; an early-slashed submission's fee stays in the contract, outside both pools, and nothing in the normal flow moves it.",
    "**Read model:** each row carries one (block, logIndex) stamp while updates touch some columns, so a late event changing a different field is dropped; failed projections after the webhook's 200 are lost, with no replay job yet; the projection follows the chain tip with no confirmation depth; the webhook's HMAC is compared with `===`, not in constant time.",
    "**IPFS reads trust the gateway:** the agent fetches content through the **Pinata** gateway and does not re-hash it against the CID.",
    "**No author recourse against false positives:** The submission agent can produce a false plagiarism verdict, and peer review can reach a binding decision the author considers incorrect. Today both paths are terminal (immediate `earlySlashPublication` or `slashPublication`); there is no contract-level mechanism for the author to contest, post an escalation stake, or trigger a second human-only review.",
    "**IPFS / manifest edge cases:** A syntactically valid CID that resolves to an empty or malformed manifest can leave the submission graph without a clean pass/fail path; after **Inngest**'s 3 retries the publication stays stuck in SUBMITTED.",
    "**Agent transaction failures:** On-chain commands use simulate-then-write with no gas bump or nonce recovery. Settlement runs in the Next.js server action that resumes the last review, with no retry, so a gas spike can leave a publication in IN_REVIEW after the last human review is recorded.",
    "**No reviewer deadline:** the review graph waits for every reviewer and the contract has no timeout, so a reviewer who never answers leaves the publication IN_REVIEW, with every stake locked.",
    "**Chain support is hardcoded:** the two networks are a fixed enum used across the codebase; adding a chain means a new deployment plus changes in several places.",
    "**Testing depth:** only the contract has automated tests; the agents, the read model and the frontend have none.",
  ],
  roadmap: [
    "**Less trust in the agent:** Separate the agent, the treasury and the owner, and record each review's signature on-chain so the contract can check who voted what.",
    "**Weighted majority voting:** Replace the senior tie-break with consensus weighted by on-chain reputation.",
    "**ZK reputation (Reclaim Protocol):** Privacy-preserving proofs of real-world signals without exposing raw credentials.",
    "**Encrypted access (Lit Protocol) and monetisation (x402):** Encrypt IPFS payloads with on-chain conditional decryption; gate datasets and supplementary material behind micropayments.",
    "**Internal corpus + RAG:** Index published manifests in **Neon** + pgvector alongside **Exa AI** for similarity checks.",
    "**Author escalation path:** Let an author contest a verdict (AI early-slash or peer-review settlement) within a bounded escalation window by posting a larger escalation stake. The contract opens a second review cycle restricted to humans only, with a fresh **VRF** cohort that excludes the original reviewers. The second verdict is binding and reconciles the first: if confirmed, the escalation stake is slashed on top of the original; if overturned, prior rewards and slashes are reversed and recomputed against the new verdict. This requires a settlement-enforcement delay (escalation window) before terminal states become final.",
  ],

  stack: {
    all: [
      STACK.TYPESCRIPT,
      STACK.REACT,
      STACK.NEXT,
      STACK.ZOD,
      STACK.TANSTACK_QUERY,
      STACK.TANSTACK_TABLE,
      STACK.NUQS,
      STACK.SOLIDITY,
      STACK.FOUNDRY,
      STACK.OPEN_ZEPPELIN,
      STACK.WAGMI,
      STACK.REOWN,
      STACK.VIEM,
      STACK.CHAINLINK,
      STACK.ALCHEMY,
      STACK.IPFS,
      STACK.SHADCN,
      STACK.TAILWIND,
      STACK.INNGEST,
      STACK.LANGGRAPH,
      STACK.GEMINI,
      STACK.EXA_AI,
      STACK.DRIZZLE,
      STACK.NEON,
    ],
    main: [
      {
        key: "Solidity + Foundry + Chainlink VRF",
        description:
          "BioVerifyV3 smart contract with staking, slashing, VRF-based reviewer selection, an O(1) swap-and-pop reviewer pool, and on-chain settlement. 50 Foundry tests.",
      },
      {
        key: "Next.js + TypeScript + wagmi + Reown AppKit",
        description:
          "DApp frontend with wallet integration, EIP-712 typed data signing, and real-time event-driven UI.",
      },
      {
        key: "TanStack Query + TanStack Table + nuqs",
        description:
          "Reactive UI data layer: **TanStack Query** caches server queries and invalidates on `NewPublicationStatus` WSS events; **TanStack Table** plus components from the **Niko Table** registry (shadcn-style) power the `/publications` data grid; **nuqs** syncs filters and pagination to URL state.",
      },
      {
        key: "LangGraph.js + Gemini + Exa AI",
        description:
          "Stateful AI agents for submission forensics (plagiarism detection via neural search) and review orchestration with HITL interrupts.",
      },
      {
        key: "Inngest",
        description:
          "Retries around each agent run that a chain event starts: the submission agent (screening, then the earlySlash call or the pickReviewers call that requests the draw) and the start of the review agent.",
      },
      {
        key: "Drizzle ORM + Neon Postgres",
        description:
          "CQRS read model projected from contract events, with optimistic concurrency control; it serves the app's product queries.",
      },
      {
        key: "Alchemy Notify",
        description:
          "HMAC-verified webhooks projecting contract events into the off-chain read model in real time.",
      },
      {
        key: "OpenZeppelin",
        description:
          "**ReentrancyGuard** on **claim** and **transferSlashPoolToTreasury**: OpenZeppelin's guard instead of a hand-rolled one.",
      },
    ],
  },

  diagram: {
    title: "Publication lifecycle",
    caption: "On-chain PublicationStatus state machine (BioVerify README).",
    definition: `stateDiagram-v2
      [*] --> SUBMITTED : submitPublication()
      SUBMITTED --> EARLY_SLASHED : AI detects plagiarism
      SUBMITTED --> IN_REVIEW : AI passes, pickReviewers() requests VRF
      IN_REVIEW --> PUBLISHED : final verdict (pass)
      IN_REVIEW --> SLASHED : final verdict (fail)
      EARLY_SLASHED --> [*]
      PUBLISHED --> [*]
      SLASHED --> [*]`,
  },

  images: ["/projects/bioverify/images/bioverify_publications.jpg"],

  videos: [
    "/projects/bioverify/videos/submit-success-01-form.mp4",
    "/projects/bioverify/videos/early-slash-02-realtime.mp4",
    "/projects/bioverify/videos/peer-review-02-fail.mp4",
    "/projects/bioverify/videos/peer-review-04-published.mp4",
  ],

  featured: {
    category: "Full-Stack Web3 dApps",
    subtitle: "Base & Ethereum Sepolia",
    summary:
      "A case study in treating scientific peer review as a **coordination game**: authors stake ETH, an AI agent screens for plagiarism, Chainlink VRF picks reviewers who sign their reviews, Gemini or a senior reviewer sets the verdict, and an agent settles rewards and slashes on-chain, with pull-style claims for reviewers and research artifacts pinned to IPFS.",
    bullets: [
      "**Event-driven UI:** **TanStack Query** caches server queries and invalidates on `NewPublicationStatus` WSS events; the `/publications` data grid (**TanStack Table**) keeps filters and pagination in the URL with **nuqs**; reviewers submit **EIP-712**-signed verdicts through the frontend.",
      "**Getter-light contract, projected reads:** **BioVerifyV3** emits events instead of exposing most view getters; **Alchemy Notify** delivers logs to an **HMAC-SHA256**-verified webhook that projects into **Neon Postgres** with optimistic concurrency, and the frontend reads product state from that projection.",
      "**Dual-agent pipeline:** a **Submission Agent** fetches the IPFS manifest and runs a neural search via **Exa AI** for plagiarism screening; a **Review Agent** manages multi-day human-in-the-loop peer review, with **LangGraph** checkpointers carrying the pause across serverless cold starts and **Inngest** retrying the agent runs that chain events start.",
      "**VRF reviewer selection:** after screening passes, **Chainlink VRF** draws peer reviewers from the staked pool, so the draw can be checked on-chain, as long as the coordinator is Chainlink's. The agent key settles every outcome and also owns the contract, so it could swap the coordinator (listed under limitations).",
    ],
  },

  links: {
    page: "/projects/bioverify",
    article: {
      href: "/articles/bioverify",
      label: "Read the BioVerify article",
      iconName: "dna",
    },
    live: "https://bio-verify-ai-dapp.vercel.app",
    github: bioVerifyGithub,
    ogImage: BIOVERIFY_ARTICLE_HERO,
    architectureDoc: bioVerifyGithub
      ? `${bioVerifyGithub}/blob/main/docs/architecture.md`
      : "",
  },
};

export const BIOVERIFY_LINKS = bioVerifyProject.links;

const ALL_PROJECTS: Project[] = [
  labstrailProject,
  walletWatcherProject,
  bioVerifyProject,

  {
    slug: "bet2gether",
    languages: ["TypeScript", "Solidity"],
    constructionPeriod: "Oct–Nov 2025",
    testnet: true,
    mediaAlt: {
      "/projects/bet2gether/images/bet2gether-landing.webp":
        "Bet2Gether landing page with the Start Betting button",
      "/projects/bet2gether/images/bet2gether-landing-create.png":
        "Bet2Gether create-game form: market pair, target price, side, duration and bet amount",
      "/projects/bet2gether/images/bet2gether-bet.png":
        "Bet2Gether: placing a bet on LINK/USD above 13.25 USD, with the MetaMask request on Sepolia",
      "/projects/bet2gether/images/bet2gether-claim.png":
        "Bet2Gether: claiming rewards on a won game, with the MetaMask request",
      "/projects/bet2gether/images/bet2gether-nft.png":
        "Bet2Gether games table with round statuses and a reward-NFT minted notice",
      "/projects/bet2gether/images/bet2gether-tenderly-action-logs.png":
        "Tenderly Web3 Action logs for a Bet2Gether reward-NFT mint",
      "/projects/bet2gether/videos/bet2gether-create-game-and-bet-1.mp4":
        "Bet2Gether screen recording: creating a game and betting from two wallets side by side, part 1",
      "/projects/bet2gether/videos/bet2gether-create-game-and-bet-2.mp4":
        "Bet2Gether screen recording: creating a game and betting from two wallets side by side, part 2",
      "/projects/bet2gether/videos/bet2gether-auto-mint-to-game-creator-if-winner.mp4":
        "Bet2Gether screen recording: the reward NFT minted automatically to the winning game creator",
      "/projects/bet2gether/videos/bet2gether-winner-claim-rewards.mp4":
        "Bet2Gether screen recording: the winning wallet claims its rewards",
    },
    title: {
      h1: "Bet2Gether",
      h2: "Chainlink Automation-Driven Round Resolution",
      short: "Chainlink-Settled Prediction Market",
      meta: "Chainlink Prediction Market",
    },
    description: {
      short:
        "Prediction market on Ethereum Sepolia: Solidity pools with Chainlink Price Feeds, Automation and VRF, where an Automation upkeep resolves each round, and a Next.js UI whose toasts and table refreshes are driven by contract events (wagmi, Alchemy WebSockets). A proof of concept; see Known limitations.",
      meta: "Solidity prediction pools on Ethereum Sepolia with Chainlink Price Feeds, Automation and VRF; an Automation upkeep resolves each round. A proof of concept.",
      problem:
        "Prediction markets only stay interesting when settlement is credibly neutral. Operator-settled designs ask you to trust whoever calls resolve and picks the price. Permissionless on-chain designs still need something to trigger resolution at the deadline: if only winners call it, timing becomes gameable; if a single bot runs it, trust shifts to that operator. Random rewards driven by block metadata or admin-picked tokenIds are easy to bias or predict.",
      solution:
        "Once a round opens, resolution is an on-chain transition tied to oracle inputs. **PredictionPool** reads **Chainlink Price Feeds** when the round resolves; **Chainlink Automation** calls **performUpkeep** after the deadline (the call is also open to anyone, which leaves the timing gap described under Known limitations); **Chainlink VRF v2.5** picks the **ERC-1155** reward tokenId; the mint itself is requested by a **Tenderly Web3 Action** that signs with my own key, when the round creator wins.",
      overview: `
        Bet2Gether is a small prediction-market case study on **Ethereum Sepolia**. Rounds resolve from an allow-listed **Chainlink Price Feed** when the pool's resolve step runs after the deadline; the settlement price is whatever the feed returns at resolution time, not an ad hoc admin choice.
        **PredictionPool** implements **AutomationCompatibleInterface**: **checkUpkeep** flags due rounds and **performUpkeep** resolves them. **PredictionPoolToken** mints randomized **ERC-1155** collectibles via **VRFConsumerBaseV2Plus**; a **Tenderly Web3 Action** listens for **PredictionPool_RoundResolved** and, when \`creatorIsWinner\` is true, calls **mint** with **MINTER_ROLE** protection.
        The **Next.js** and **TypeScript** client uses **wagmi**, **viem**, **Alchemy WebSockets**, and **RainbowKit** for wallet UX and event-driven UI.
      `,
    },

    features: [
      {
        key: "Prediction games with oracle pricing",
        description:
          "Players bet on crypto price movements; settlement reads **Chainlink Price Feeds**.",
      },
      {
        key: "CEI Pattern & Reentrancy Guard",
        description:
          "In **claimReward**, internal state (e.g. claimed) is updated before the external ETH transfer (**Checks-Effects-Interactions**). **nonReentrant** protects **claimReward**.",
      },
      {
        key: "Automation-Driven Resolution",
        description:
          "**PredictionPool** implements **AutomationCompatibleInterface**: **Chainlink Automation** calls **performUpkeep** for due rounds. It is permissionless but defensive: each round ID in `performData` is re-checked, so a bogus call cannot resolve a round early or twice.",
      },
      {
        key: "VRF-Picked NFT Rewards",
        description:
          "When a round creator wins, a **Tenderly** action requests a mint and **Chainlink VRF v2.5** picks the **ERC-1155** tokenId. The consumer stores each request and rejects unknown or already-fulfilled ones.",
      },
      {
        key: "Time-Weighted Payouts",
        description:
          "**getBetWeight** weights each bet by `(round.end - bet.time) / (round.end - round.start)`, computed in 1e18 fixed point, so an earlier bet weighs more than a late one. (See the known payout bug under limitations.)",
      },
      {
        key: "Real-Time Updates",
        description:
          "Toasts and table refreshes are driven by contract events (`PredictionPool_NewBet`, `PredictionPool_NewRoundStatus`, `PredictionPoolToken_Mint`) over **Alchemy WebSockets** and **wagmi** listeners.",
      },
      {
        key: "Consistent Price Decimals",
        description:
          "Feeds with up to 18 decimals are normalized to **1e18** and answers at or below zero are rejected; the frontend sends the target through **parseEther**, so both sides compare on the same scale.",
      },
      {
        key: "Smart Contract Testing",
        description:
          "**65 Foundry tests**, including a time-weight edge case: a last-second bet in a 365-day round.",
      },
    ],

    challenges: `
    Wiring three **Chainlink** surfaces (Price Feeds, Automation, VRF) into one round lifecycle, and keeping the permissionless upkeep safe against bogus calls.
    Real-time UI needed selective refetching from event listeners instead of polling.
    `,

    outcome: `
      Bet2Gether is deployed on **Ethereum Sepolia** with verified **PredictionPool** and **PredictionPoolToken** on **Etherscan**.
      It is a learning exercise in oracle-driven resolution, autonomous upkeep, verifiable randomness for collectibles, and a small event-driven **Next.js** and **TypeScript** client, not a production prediction market.
    `,
    outcomeMetrics: [
      "**Sepolia addresses:** [PredictionPool](https://sepolia.etherscan.io/address/0x51A0a7561dEbA056C1cDF5aB4c369Db686c77EF6) · [PredictionPoolToken](https://sepolia.etherscan.io/address/0xddd3c73caE8541FC6Ea119C1BffC5B6547D33eCf)",
      "**Chainlink:** Price Feeds (settlement), Automation (**performUpkeep**), VRF v2.5 (ERC-1155 reward randomness)",
      "**Settlement:** the Chainlink Price Feed's latest answer, read when the round is resolved (see the oracle limitation below)",
      "**Real-time UI:** Alchemy WebSockets + wagmi listeners",
      "**Tests:** 65 Foundry tests. Coverage report from 23 Nov 2025 (`be/lcov.info`): **PredictionPool** 88.9% lines / 77.8% branches; **PredictionPoolToken** 85.7% lines / 25% branches. The payout path with players on both sides is not tested (see the known bug). `checkUpkeep` itself has no test; the tests call `performUpkeep` directly.",
    ],
    transferablePatterns:
      "Oracle-driven settlement, hybrid on/off-chain automation, event-driven UI architecture.",

    limitations: [
      "**Known bug, payout:** `claimReward` divides each winner's weight by the total weight of **both** sides, so winners together receive only part of the pool and the rest stays locked in the contract; if nobody bets on the winning side, the whole pool is locked. No refund or sweep exists. The fix is to divide by the winning side's weight only and add a refund path for one-sided rounds.",
      "**Owner can freeze resolution:** the owner can disable a price feed; rounds on that feed then revert when resolved, and because `performUpkeep` resolves due rounds in one batch, one revert blocks every due round.",
      "**Unbounded loops:** `checkUpkeep` scans every round ever created and `claimReward` loops over every player, so gas grows with use until Automation's check limit or a block limit is hit.",
      "**Oracle timing and staleness:** **PredictionPool** reads `latestRoundData()` when `performUpkeep` runs and ignores `updatedAt`. `performUpkeep` is permissionless, so anyone can resolve a round after its deadline and the settlement price depends on when that call lands, not on the price at `round.end`; a stale answer would also be accepted. The fix is to walk back with `getRoundData` to the last answer at or before the deadline and to bound staleness against the feed heartbeat.",
      "**Testnet only:** Deployed on **Ethereum Sepolia** for experimentation, not mainnet money at risk.",
      "**Tenderly bridge:** The reward mint depends on an off-chain Web3 Action signing with my own key, which holds **MINTER_ROLE** and also owns **PredictionPool**. It handles only the first `RoundResolved` event per transaction and logs failures without retrying, so a winning creator can miss an NFT.",
      "**Rounding dust:** the remainder of the weight math stays in the contract.",
      "**Unused states:** `NotStarted` and `Ended` exist in the round enum but are never kept: a round goes from Active to Resolved.",
    ],
    roadmap: [
      "**L2 convergence:** Deploy to Arbitrum, Optimism, or similar to compare settlement cost and UX vs Sepolia.",
      "**Fix the payout:** Divide by the winning side's weight and refund one-sided rounds.",
      "**On-chain reward path:** Replace Tenderly-triggered minting with a call from **PredictionPool**, so no off-chain key is needed.",
      "**Bounded loops:** Track due rounds and claim per player instead of scanning every round and player.",
    ],

    stack: {
      all: [
        STACK.TYPESCRIPT,
        STACK.REACT,
        STACK.NEXT,
        STACK.ZOD,
        STACK.RHF,
        STACK.TANSTACK_TABLE,
        STACK.TANSTACK_QUERY,
        STACK.SOLIDITY,
        STACK.FOUNDRY,
        STACK.OPEN_ZEPPELIN,
        STACK.WAGMI,
        STACK.RAINBOW_KIT,
        STACK.VIEM,
        STACK.CHAINLINK,
        STACK.TENDERLY,
        STACK.ALCHEMY,
        STACK.SHADCN,
        STACK.TAILWIND,
      ],
      main: [
        {
          key: "Solidity + Foundry",
          description:
            "Core game logic, payout calculations and VRF integration.",
        },
        {
          key: "Next.js + TypeScript + wagmi",
          description:
            "Frontend framework with wallet integration and event-driven data flow.",
        },
        {
          key: "Chainlink Services",
          description:
            "Price Feeds for the settlement price, Automation to trigger resolution, and VRF for NFT randomness.",
        },
        {
          key: "Alchemy WebSockets",
          description:
            "Live updates for new games, bets, resolutions and NFT rewards.",
        },
        {
          key: "OpenZeppelin",
          description:
            "**Ownable**, **AccessControl**, **ReentrancyGuard**, and **ERC1155**: `claimReward` reentrancy guard, **MINTER_ROLE**-gated mint, and the **PredictionPoolToken** ledger.",
        },
      ],
    },

    diagram: {
      title: "Autonomous oracle settlement",
      caption:
        "Chainlink Automation calls performUpkeep and the pool reads the price feed; a Tenderly action then requests the VRF-picked reward mint.",
      definition: `sequenceDiagram
    participant User
    participant Pool as PredictionPool
    participant CL_Feed as Chainlink_PriceFeed
    participant CL_Auto as Chainlink_Automation
    participant Tenderly as Tenderly_Web3_Action
    participant Token as PredictionPoolToken
    participant CL_VRF as Chainlink_VRF

    User ->> Pool: createRound(feed, target, betSide, duration)
    User ->> Pool: betOn(roundId, betSide)
    CL_Auto ->> Pool: performUpkeep after round.end
    Pool ->> CL_Feed: latestRoundData (at resolution time)
    CL_Feed -->> Pool: latest answer (updatedAt not checked)
    Pool ->> Pool: _resolveRound and emit PredictionPool_RoundResolved
    Pool -->> Tenderly: PredictionPool_RoundResolved (event)
    Tenderly ->> Token: mint(creatorIfWinner)
    Token ->> CL_VRF: requestRandomWords
    CL_VRF -->> Token: fulfillRandomWords → ERC1155 _mint`,
    },

    images: [
      "/projects/bet2gether/images/bet2gether-landing.webp",
      "/projects/bet2gether/images/bet2gether-landing-create.png",
      "/projects/bet2gether/images/bet2gether-bet.png",
      "/projects/bet2gether/images/bet2gether-claim.png",
      "/projects/bet2gether/images/bet2gether-nft.png",
      "/projects/bet2gether/images/bet2gether-tenderly-action-logs.png",
    ],

    videos: [
      "/projects/bet2gether/videos/bet2gether-create-game-and-bet-1.mp4",
      "/projects/bet2gether/videos/bet2gether-create-game-and-bet-2.mp4",
      "/projects/bet2gether/videos/bet2gether-auto-mint-to-game-creator-if-winner.mp4",
      "/projects/bet2gether/videos/bet2gether-winner-claim-rewards.mp4",
    ],

    featured: {
      category: "Full-Stack Web3 dApps",
      subtitle: "Ethereum Sepolia",
      summary:
        "A proof-of-concept prediction market on Ethereum Sepolia: Chainlink Automation triggers resolution, Chainlink Price Feeds supply the price, and VRF picks ERC-1155 reward ids. The deployed contract has a known payout bug and an oracle-timing weakness, both documented under Known limitations.",
      bullets: [
        "**Automation-driven resolution:** **Chainlink Automation** calls **performUpkeep** so eligible rounds move without a human operator clicking resolve.",
        "**Oracle inputs:** **Chainlink Price Feeds** for settlement prices and **Chainlink VRF v2.5** for unpredictable **ERC-1155** reward ids.",
        "**Event-driven UI:** toasts and table refreshes are driven by contract events over **Alchemy WebSockets** and **wagmi** listeners, with selective refetching instead of polling.",
      ],
    },

    links: {
      page: "/projects/bet2gether",
      live: "https://bet2gether-alpha.vercel.app",
      github: "https://github.com/SiegfriedBz/Bet2Gether-DApp",
    },
  },
  {
    slug: "forge",
    languages: ["TypeScript", "Solidity"],
    constructionPeriod: "Nov 2025",
    testnet: true,
    mediaAlt: {
      "/projects/forge/images/forge-cover.webp":
        "Forge landing page above the token collection: Iron Ore, Elemental Essence, Crystal Shards",
      "/projects/forge/images/forge-forge.png":
        "Forge: forging a composite token, with the MetaMask request",
      "/projects/forge/images/forge-landing.png":
        "Forge landing page with the Rules and Play buttons",
      "/projects/forge/images/forge-mint.png":
        "Forge token collection with balances, the mint buttons in cooldown, and the Trade, Burn and Forge buttons",
      "/projects/forge/videos/forge-mobile-mint.mp4":
        "Forge screen recording: minting tokens in a phone-sized browser window",
      "/projects/forge/videos/forge-desktop-mint-01.mp4":
        "Forge screen recording: connecting a wallet and minting base tokens",
      "/projects/forge/videos/forge-desktop-trade-02.mp4":
        "Forge screen recording: trading an Elemental Essence for an Iron Ore",
      "/projects/forge/videos/forge-desktop-forge-03.mp4":
        "Forge screen recording: forging a composite token from its parts",
      "/projects/forge/videos/forge-desktop-burn-04.mp4":
        "Forge screen recording: burning a composite token",
    },
    title: {
      h1: "Forge",
      h2: "ERC-1155 Token-Composition",
      short: "Atomic ERC-1155 Crafting",
      meta: "Atomic ERC-1155 Crafting",
    },
    description: {
      short:
        "ERC-1155 crafting case study on Ethereum Sepolia: burn-then-mint for composites in one call, a rules contract that owns the token ledger, 38 Foundry tests, and a Next.js UI that invalidates TanStack Query keys on contract events instead of polling (wagmi, Alchemy WebSockets).",
      meta: "ERC-1155 crafting on Ethereum Sepolia: composites burn their parts and mint in one call, a rules contract owns the token ledger, and 38 Foundry tests.",
      problem:
        "ERC-1155 crafting loops need supply rules users cannot route around: inputs burned and outputs minted together, and no way to mint or burn outside the recipes.",
      solution:
        "Forge splits **FToken** (ledger) from **Forge** (rules). Composite IDs 3–6 use **burnBatch** + **mint** in a single tx; basic mints are cooldown-gated; the **Next.js** and **TypeScript** UI syncs via **Alchemy WebSockets** and **TanStack Query** invalidation.",
      overview: `
      Forge is an experiment in keeping composition rules and supply mutations honest on **ERC-1155**. The ledger (**FToken**) stays supply-focused; the rules (**Forge**) encode cooldowns, recipes, trade constraints, and burn permissions. Every supply change routes through **Forge**, which is the immutable owner of **FToken** after deploy.
      For forged token IDs 3–6, **Forge.mint** calls **burnBatch** then **mint** in one call. Because **FToken** has no public mint or burn, users cannot mint or burn outside these recipes. Basic mints (0–2) are cooldown-gated; the **Next.js** and **TypeScript** UI listens to **Forge** events over **Alchemy WebSockets** with **wagmi** and invalidates **TanStack Query** keys instead of polling.
      `,
    },

    features: [
      {
        key: "On-Chain Crafting System (ERC-1155)",
        description:
          "Players mint basic tokens and forge composite items by burning combinations, enforced entirely by **Solidity** logic.",
      },
      {
        key: "Re-entry Cannot Skip the Cooldown",
        description:
          "Basic mint writes **userCoolDownTimer** before the external **I_TOKEN.mint** call, so re-entering through `onERC1155Received` cannot skip the cooldown or double-mint. For forged IDs **3–6**, mint performs **burnBatch** then mint in one call and keeps no state of its own.",
      },
      {
        key: "Logic / Asset Contract Separation",
        description:
          "**Forge** deploys **FToken** in its own constructor and is its immutable owner (a custom check, not OpenZeppelin `Ownable`, with no ownership transfer), so ownership cannot be misconfigured or change. **FToken** **mint**, **burn** and **burnBatch** accept only that owner. Forge burns users' tokens without `setApprovalForAll` because the owner path skips ERC-1155 approvals; it only ever burns `msg.sender`'s tokens and is not upgradeable.",
      },
      {
        key: "Cooldown-Based Minting",
        description:
          "Per-address cooldown (15 s) on basic mints (IDs **0–2**) slows minting on-chain; it is not Sybil-resistant, since a new wallet starts fresh.",
      },
      {
        key: "Event-Driven UI Updates",
        description:
          "Mint, burn, forge and trade events over **Alchemy WebSockets** invalidate the balance queries for the token IDs the event touched; separate HTTP and WebSocket **wagmi** configs, cookie-based SSR.",
      },
      {
        key: "Foundry Tests",
        description:
          "**38 tests** (32 Forge, 6 FToken) that run the real deploy script in `setUp`, with a throwaway key so CI needs no secrets, and assert exact custom-error selectors and events. There are no fuzz or invariant tests yet, and `trade` has a single happy-path test.",
      },
    ],
    challenges: `
    Encoding recipes, cooldowns, and trade/burn rules so they stay readable in **Solidity** without hiding edge cases.
    Testing each custom-error revert in **Forge.sol** and **FToken.sol** with its exact selector, through the real deploy script.
    Event-driven UI updates required **TanStack Query** keys per token ID, so a **Forge** event invalidates only the balances for the IDs it touched.
  `,
    outcome: `
    Forge on **Sepolia** shows atomic **ERC-1155** composition with verified contracts and a small single-page **Next.js** and **TypeScript** client: a focused case study, not a shipped game economy.
  `,
    outcomeMetrics: [
      "**Tests:** 38 Foundry unit tests; a local `forge coverage` run reported 100% of lines (95/95), statements, branches (21/21) and functions across Forge.sol, FToken.sol and the deploy scripts",
      "**Sepolia addresses:** [Forge](https://sepolia.etherscan.io/address/0x7d8A16168D337B2241fCbA1cc5bd196479DF1F0C#code) · [FToken](https://sepolia.etherscan.io/address/0xa6D68eDA0993364481C2c5DA8d6cd43e03f592bA#code)",
      "**Architecture:** Forge is immutable owner of FToken; only Forge mutates supply; forged IDs use burnBatch + mint in one tx",
    ],
    transferablePatterns:
      "On-chain cooldowns as simple rate limits, **ERC-1155** batch operations for atomic multi-token updates.",

    limitations: [
      "**Admin can stop basic mints:** `setCoolDownDelay` has no bounds and the owner is a single EOA: a huge value overflows the timer so every basic mint reverts, and 0 turns the cooldown off.",
      "**Recipes are hard-coded:** the maximum token ID is a constructor parameter while recipes stop at 6; a deploy with a higher maximum would let ID 7 mint for free (the live deploy uses 6).",
      "**Trade rules:** `trade` does not bound-check the ID to burn and allows basic-to-basic swaps with no cooldown.",
      "**UI cooldown is local:** the countdown starts from the browser clock and never reads `userCoolDownTimer`, so after a refresh it can show ready while the chain still reverts.",
      "**Event filtering:** the event watchers do not filter by user and read only the first log, so another user's event triggers a refetch and a multi-log batch is only partly handled.",
      "**Single network:** Sepolia deployment for learning; no mainnet or multi-chain story in this repo.",
      "**Cooldown model:** One global delay for basic mints (IDs 0–2); no per-token issuance curves yet.",
      "**Marketplace:** No secondary marketplace integration beyond the on-chain **trade** helper into basics.",
    ],
    roadmap: [
      "**L2 comparison:** Deploy the same **Forge**/**FToken** pattern to an L2 testnet and compare gas on **burnBatch** + **mint** paths vs Sepolia.",
      "**Bounded admin:** Cap `setCoolDownDelay` and derive recipes from `I_MAX_TOKEN_ID` (or fix it at 6).",
      "**Progressive cooldowns:** Per-id or tiered cooldown tuning instead of the single `coolDownDelay`.",
      "**Marketplace hooks:** Pair the contracts with standard **ERC-1155** marketplace flows.",
    ],

    stack: {
      all: [
        STACK.TYPESCRIPT,
        STACK.REACT,
        STACK.NEXT,
        STACK.ZOD,
        STACK.RHF,
        STACK.TANSTACK_QUERY,
        STACK.SOLIDITY,
        STACK.FOUNDRY,
        STACK.OPEN_ZEPPELIN,
        STACK.WAGMI,
        STACK.RAINBOW_KIT,
        STACK.VIEM,
        STACK.ALCHEMY,
        STACK.IPFS,
        STACK.SHADCN,
        STACK.TAILWIND,
      ],
      main: [
        {
          key: "Solidity + Foundry",
          description:
            "Implements ERC-1155 minting, forging, burning and trading logic, with custom errors carrying context and an indexed event per action.",
        },
        {
          key: "Next.js + TypeScript + wagmi",
          description:
            "Frontend framework with wallet integration, event listeners, and reactive state management.",
        },
        {
          key: "Alchemy WebSockets",
          description:
            "Mint, forge, burn and trade events refetch the balances for the affected token IDs.",
        },
        {
          key: "ERC-1155 Architecture",
          description:
            "Multi-token setup supporting crafting rules; metadata pinned on IPFS through the contract's `uri`.",
        },
        {
          key: "OpenZeppelin",
          description:
            "**ERC-1155** base implementation behind **FToken**; minting and burning are guarded by a custom immutable-owner check (no `Ownable`, no ownership transfer).",
        },
      ],
    },

    diagram: {
      title: "Tier composition",
      caption: "Atomic burn/mint paths for forged token IDs (Forge README).",
      definition: `graph TD
      ironOre[IronOre_id0] --> forge3[Forge_mint_id3]
      elementalEssence[ElementalEssence_id1] --> forge3
      forge3 -->|"burnBatch_then_mint"| steelIngot[SteelIngot_id3]

      elementalEssence --> forge4[Forge_mint_id4]
      crystalShards[CrystalShards_id2] --> forge4
      forge4 -->|"burnBatch_then_mint"| enchantedCrystal[EnchantedCrystal_id4]

      ironOre --> forge5[Forge_mint_id5]
      crystalShards --> forge5
      forge5 -->|"burnBatch_then_mint"| reinforcedCrystal[ReinforcedCrystal_id5]

      ironOre --> forge6[Forge_mint_id6]
      elementalEssence --> forge6
      crystalShards --> forge6
      forge6 -->|"burnBatch_then_mint"| legendaryCore[LegendaryCore_id6]
    `,
    },

    images: [
      "/projects/forge/images/forge-cover.webp",
      "/projects/forge/images/forge-forge.png",
      "/projects/forge/images/forge-landing.png",
      "/projects/forge/images/forge-mint.png",
    ],

    videos: [
      "/projects/forge/videos/forge-mobile-mint.mp4",
      "/projects/forge/videos/forge-desktop-mint-01.mp4",
      "/projects/forge/videos/forge-desktop-trade-02.mp4",
      "/projects/forge/videos/forge-desktop-forge-03.mp4",
      "/projects/forge/videos/forge-desktop-burn-04.mp4",
    ],

    featured: {
      category: "Full-Stack Web3 dApps",
      subtitle: "Sepolia",
      summary:
        "An experiment in ERC-1155 crafting rules: the ledger (FToken) handles balances while the rules contract (Forge) encodes recipes, cooldowns, and burn-then-mint in one call, with 38 Foundry tests.",
      bullets: [
        "**Atomic forging:** Composite tokens (IDs 3–6) are created by burning their inputs and minting the result in a single transaction (**burnBatch** + **mint**), one wallet confirmation.",
        "**Factory-owned ledger:** **Forge** deploys **FToken** (ERC-1155) in its constructor and is its immutable owner, so users cannot mint or burn outside the recipes and ownership can never change.",
        "**Foundry tests:** 38 unit tests through the real deploy script, asserting exact custom errors and events; contracts verified on Etherscan.",
        "**Event-driven UI:** mint, burn, forge and trade events over **Alchemy WebSockets** invalidate the **TanStack Query** balance queries for the token IDs the event touched, instead of polling.",
      ],
    },

    links: {
      page: "/projects/forge",
      live: "https://forge-tokens.vercel.app",
      github: "https://github.com/SiegfriedBz/Forge-DApp",
    },
  },
  {
    slug: "gavl",
    languages: ["TypeScript", "SQL"],
    constructionPeriod: "Sep–Nov 2025",
    mediaAlt: {
      "/projects/gavl/images/gavl-table-flat.webp":
        "GavL dashboard: auction, bid and user counts above the auctions table",
      "/projects/gavl/images/gavl-landing.png":
        "GavL landing page with the Browse Auctions and Create Auction buttons",
      "/projects/gavl/videos/gavl-create-auctions.mp4":
        "GavL screen recording: creating an auction",
      "/projects/gavl/videos/gavl-bid-2-users.mp4":
        "GavL screen recording: a buyer places the first bid and the seller is notified live",
      "/projects/gavl/videos/gavl-bid-3-users.mp4":
        "GavL screen recording: a second buyer outbids the first; the seller and the outbid buyer get a live notification, and the auction page then shows who holds the highest bid",
      "/projects/gavl/videos/gavl-auction-won-notifications.mp4":
        "GavL screen recording: the auction closes, and the seller and the winner are notified",
      "/projects/gavl/videos/gavl-stripe-flow.mp4":
        "GavL screen recording: the winner pays through Stripe Checkout in test mode, and the seller is notified",
    },
    title: {
      h1: "GavL – Next Auctions",
      h2: "Bidding · Stripe Payments (Test Mode) · Postgres Triggers · Realtime Notifications",
      short: "Auctions with Supabase and Stripe",
      meta: "Supabase and Stripe",
    },

    description: {
      short:
        "Full-stack auction case study (Next.js, TypeScript, Supabase): URL-driven filters, sorting and pagination (nuqs) with Suspense and skeleton loaders, Postgres triggers that track the highest bid, per-user Realtime notifications, and Stripe in test mode. A learning build; see Known limitations.",
      meta: "Next.js, TypeScript and Supabase auctions: triggers track the top bid, Realtime notifies each user, an Edge Function closes them. A learning build.",
      problem:
        "Auction platforms need bidding, automatic closure at the deadline, notifications to the people involved, and payment settlement without exposing privileged database access to the browser.",
      solution:
        "GavL keeps the workflow in **Postgres**: `SECURITY DEFINER` triggers track the highest bid and write `NEW_BID`, `NEW_AUCTION_WON` and `NEW_PAYMENT` notifications, pushed to each user over a private **Supabase Realtime** channel. A **pg_cron** job calls the **close-auctions** Edge Function every 5 minutes to close due auctions, and a signature-verified **Stripe** webhook records payment through a server-only service role.",
      overview: `
        GavL is a learning build focused on real-time full-stack flows. It follows a ports-and-adapters layout: domains hold types and **Zod** schemas; ports are repository interfaces; services own workflows; **Supabase** repositories sit behind those ports; instances wire services to infrastructure.
        Notifications for new bids, auction wins and payments go to each affected user over private per-user **Supabase Realtime** broadcast channels; other viewers see a new price on refresh. A **pg_cron** job calls the **close-auctions** Edge Function every 5 minutes, so auctions close up to 5 minutes after **endAt**; the repo commits it as a migration that reads its URL and key from Vault, and the live project runs the same job, created in the dashboard. **Stripe Checkout** plus a signature-verified webhook (raw body, constructEvent) sets **paidAt** through a **service-role** client that stays server-only.
        The UI is multilingual (**French**, **English**, **German** via **Lingui**), responsive, and uses URL-driven filters, sorting, and pagination (**nuqs**) with **Suspense** and skeleton loaders.
      `,
    },

    features: [
      {
        key: "Bid Tracking in Postgres",
        description:
          "Triggers keep the highest bid and bidder on the auction row; a UNIQUE (auction, amount) index rejects tied bids; RLS stops owners from editing or deleting an auction once it has bids.",
      },
      {
        key: "End-to-End Auction Lifecycle",
        description:
          "Creation, editing, bidding, scheduled closure (**Edge Function**), winner notifications, and payment completion.",
      },
      {
        key: "Stripe Payments",
        description:
          "Stripe Checkout with a signature-verified webhook for server-side payment status; `/api` is excluded from the i18n middleware so Stripe is never redirected.",
      },
      {
        key: "Notification System",
        description:
          "Real-time notifications for new bids, auction wins and payments, pushed to each affected user over a private **Supabase Realtime** channel; the payment notification fires only on the first `paid_at` write.",
      },
      {
        key: "Server-Side Table Filtering",
        description:
          "URL-driven filters, sorting, and pagination using **nuqs** for consistent server-client synchronization.",
      },
      {
        key: "Multilingual UI",
        description:
          "Localized interface in **French**, **English**, and **German** via **Lingui** with locale-aware routes.",
      },
      {
        key: "Ports-and-Adapters Layering",
        description:
          "Services behind repository interfaces, with **Jest** unit tests on services and mappers run in CI (lint, build, coverage); Supabase declarative schemas with diff-generated migrations.",
      },
    ],
    challenges: `
        Designing a bidding flow that stayed understandable while triggers, the scheduled Edge Function and **Stripe** webhooks all touched related rows.
        **RLS** had to protect normal clients while the webhook wrote through a **service-role** client whose key never reaches the browser.
        Keeping notifications, auction state and payment flags aligned: the payment trigger fires only when paid_at goes from NULL to set, so a webhook retry does not notify twice.
    `,

    outcome: `
      GavL demonstrates an end-to-end auction flow at **next-auctions.vercel.app**: bidding, scheduled closure, **Stripe** payments in test mode, real-time notifications, multilingual UI (**French**, **English**, **German**), dashboards with charts, and a ports-and-adapters codebase with **Jest** unit tests.
      It complements the Web3 case studies with full-stack work on payments, Postgres triggers and RLS, notifications, i18n and testing.
    `,
    outcomeMetrics: [
      "**Live demo:** next-auctions.vercel.app",
      "**i18n:** French / English / German (Lingui)",
      "**Architecture:** ports and adapters, services behind repository interfaces; URL-driven filters via nuqs; Jest unit tests in CI",
      "**Automation:** pg_cron calls the close-auctions Edge Function every 5 minutes; signature-verified Stripe webhook → server-only service-role write",
    ],
    transferablePatterns:
      "Payments + webhooks, workflow rules in Postgres triggers and RLS, per-user notification channels, and scheduled lifecycle jobs.",

    limitations: [
      "**Known bugs, bid integrity:** the server does not check that a bid beats the current highest (only the form does); RLS lets bidders edit or delete their own bids while an auction is open; owners can bid on their own auctions; bids are accepted between **endAt** and the next scheduled close, up to 5 minutes later; and the highest-bid trigger reads the top bid without a lock, so two near-simultaneous bids can store a stale highest bid. The fix is a `place_bid` RPC that locks the auction row and checks amount and deadline, with no update or delete on bids.",
      "**Payment checks are UI-only:** creating a checkout session does not check on the server that the caller is the winner or that the auction is closed and unpaid; the webhook then trusts the auction ID in the session metadata.",
      "**Webhook retries** are not deduplicated by `event.id`; a retry rewrites `paidAt`, but the payment notification still fires once.",
      "**Testing depth:** 66 **Jest** tests cover services and mappers with mocked repositories; triggers, RLS, the webhook, the Edge Function and the server actions are untested, and there is no end-to-end browser harness yet.",
      "**Service role:** the Stripe webhook and the Edge Function bypass **RLS** with a server-only key. One server action that writes through it has no auth check of its own; today only the webhook route imports it.",
    ],

    stack: {
      all: [
        STACK.TYPESCRIPT,
        STACK.REACT,
        STACK.NEXT,
        STACK.ZOD,
        STACK.RHF,
        STACK.TANSTACK_TABLE,
        STACK.LINGUI,
        STACK.NUQS,
        STACK.RECHARTS,
        STACK.SUPABASE,
        STACK.STRIPE,
        STACK.JEST,
        STACK.SHADCN,
        STACK.TAILWIND,
      ],
      main: [
        {
          key: "Frontend",
          description: "Next.js, TypeScript, React",
        },
        {
          key: "Backend & Database",
          description:
            "Supabase (Postgres triggers, RLS, Realtime, Edge Functions, pg_cron)",
        },
        {
          key: "Payments",
          description: "Stripe Checkout & Webhooks",
        },
        {
          key: "UI & Form Handling",
          description: "shadcn/ui, React Hook Form, Zod",
        },
        {
          key: "Filtering & Data Display",
          description: "nuqs, TanStack Table, Recharts (payments dashboards)",
        },
        {
          key: "Internationalization",
          description:
            "**Lingui:** French / English / German with locale-aware routes.",
        },
        {
          key: "File Uploads",
          description: "Uppy",
        },
        {
          key: "Testing",
          description: "Jest unit tests, CI (lint, build, coverage)",
        },
        {
          key: "Architecture",
          description:
            "Ports and adapters: domains, repository interfaces, services and wired instances",
        },
      ],
    },

    diagram: {
      title: "Real-time bid flow",
      caption:
        "DB triggers and per-user Supabase Realtime notifications (Next Auctions README).",
      definition: `sequenceDiagram
    participant User as Logged-in User
    participant Bids as Bids Table
    participant Auctions as Auctions Table
    participant Notifications as Notifications Table
    participant Clients as Notified Users

    User ->> Bids: Insert new bid
    Bids ->> Auctions: Update highest bid (trigger)
    Bids ->> Notifications: Insert NEW_BID for owner & previous bidders (trigger)
    Notifications ->> Clients: Push to each recipient's private Realtime channel`,
    },

    images: [
      "/projects/gavl/images/gavl-table-flat.webp",
      "/projects/gavl/images/gavl-landing.png",
    ],

    videos: [
      "/projects/gavl/videos/gavl-create-auctions.mp4",
      "/projects/gavl/videos/gavl-bid-2-users.mp4",
      "/projects/gavl/videos/gavl-bid-3-users.mp4",
      "/projects/gavl/videos/gavl-auction-won-notifications.mp4",
      "/projects/gavl/videos/gavl-stripe-flow.mp4",
    ],

    featured: {
      category: "Full-Stack Web2",
      summary:
        "A learning build for full-stack auction flows: Postgres triggers that track the highest bid and write notifications sent over private Supabase Realtime channels, RLS, scheduled closure via an Edge Function, and Stripe payments in test mode through a signature-verified webhook. Bid and payment rules are not all enforced on the server yet, as listed under Known limitations.",
      bullets: [
        "**URL-driven UI:** filters, sorting and pagination in the URL with **nuqs**, with **Suspense** and skeleton loaders.",
        "**Stripe payments:** a signature-verified **Stripe** webhook records payment through a server-only **Supabase** service role; the payment notification fires once.",
        "**Postgres-native workflow:** triggers track the highest bid and write notifications, pushed to each user over **Supabase Realtime**; a scheduled **close-auctions Edge Function** closes due auctions.",
        "**i18n + layering:** **French**, **English**, and **German** via **Lingui**; services behind repository interfaces with **Jest** unit tests in CI.",
      ],
    },

    links: {
      page: "/projects/gavl",
      live: "https://next-auctions.vercel.app/en",
      github: "https://github.com/SiegfriedBz/Next-Auctions",
      // PNG copy of the cover: LinkedIn's preview showed the WebP blurred.
      ogImage: "/projects/gavl/images/gavl-table-flat.png",
    },
  },
];

/** Display order on the landing page, /projects, About and llms.txt (the CV lists them the same way). */
const DISPLAY_ORDER = [
  "labstrail",
  "bioverify",
  "wallet-watcher",
  "forge",
  "bet2gether",
  "gavl",
];

/** Every project, in display order, without the links to articles held back in production. */
export const PROJECTS: Project[] = [...ALL_PROJECTS]
  .sort((a, b) => DISPLAY_ORDER.indexOf(a.slug) - DISPLAY_ORDER.indexOf(b.slug))
  .map((project) => {
    const { article, ...links } = project.links;
    return article && isArticleHrefHeld(article.href)
      ? { ...project, links }
      : project;
  });
