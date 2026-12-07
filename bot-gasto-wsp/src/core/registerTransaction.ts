import type { NewTransaction } from "../api/types.js";
import type { TransactionIntent } from "../intent/IntentSchema.js";
import { resolveOccurredAt } from "./dates.js";
import { isValidCents, toCents } from "./money.js";
import type { UserData } from "./UserData.js";
import { UserFacingError } from "./UserFacingError.js";

const sourceAccount = (data: UserData, intent: TransactionIntent) =>
  intent.account ? data.accountNamed(intent.account, intent.accountType) : data.defaultAccount();

export const buildTransaction = async (
  data: UserData,
  intent: TransactionIntent,
  now: Date,
): Promise<NewTransaction> => {
  const amount = toCents(intent.amount);
  if (!isValidCents(amount)) throw new UserFacingError("El monto no es válido. Ejemplo: _gasté 15.50 en comida_");

  const base = {
    type: intent.type,
    amount,
    description: intent.description?.trim() || null,
    occurredAt: resolveOccurredAt(intent.date, now),
  };

  if (intent.type === "transfer") {
    if (!intent.destinationAccount) {
      throw new UserFacingError("¿A qué cuenta pasaste el dinero? Ejemplo: _pasé 200 del BCP a Yape_");
    }
    const account = await sourceAccount(data, intent);
    const destination = await data.accountNamed(intent.destinationAccount, intent.destinationAccountType);
    if (account.id === destination.id) {
      throw new UserFacingError("La cuenta de origen y la de destino son la misma.");
    }
    return { ...base, accountId: account.id, destinationAccountId: destination.id, categoryId: null };
  }

  const account = await sourceAccount(data, intent);
  const category = await data.categoryNamed(intent.category, intent.type);
  return { ...base, accountId: account.id, destinationAccountId: null, categoryId: category.id };
};
