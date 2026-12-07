import { ToneBadge } from "@/components/ToneBadge";
import { CATEGORY_KIND_LABELS, type CategoryKind } from "../types/CategoryType";

export const CategoryKindBadge = ({ kind }: { kind: CategoryKind }) => (
  <ToneBadge tone={kind === "income" ? "success" : "danger"}>{CATEGORY_KIND_LABELS[kind]}</ToneBadge>
);
