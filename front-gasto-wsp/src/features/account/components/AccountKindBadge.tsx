import { ToneBadge, type Tone } from "@/components/ToneBadge";
import { ACCOUNT_KIND_LABELS, type AccountKind } from "../types/AccountType";

const TONES: Record<AccountKind, Tone> = {
  wallet: "violet",
  bank: "info",
  cash: "warning",
};

export const AccountKindBadge = ({ kind }: { kind: AccountKind }) => (
  <ToneBadge tone={TONES[kind]}>{ACCOUNT_KIND_LABELS[kind]}</ToneBadge>
);
