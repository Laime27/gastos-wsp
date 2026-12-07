import { ToneBadge, type Tone } from "@/components/ToneBadge";
import { TRANSACTION_KIND_LABELS, type TransactionKind } from "../types/TransactionType";

const TONES: Record<TransactionKind, Tone> = {
  income: "success",
  expense: "danger",
  transfer: "info",
};

export const TransactionKindBadge = ({ kind }: { kind: TransactionKind }) => (
  <ToneBadge tone={TONES[kind]}>{TRANSACTION_KIND_LABELS[kind]}</ToneBadge>
);
