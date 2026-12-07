import type { Transaction } from "../api/types.js";

interface VerifiedPhone {
  apiPhone: string;
  at: number;
}

export class SessionMemory {
  private readonly lastTransaction = new Map<string, Transaction>();
  private readonly verified = new Map<string, VerifiedPhone>();

  constructor(private readonly verifyTtlMs = 10 * 60 * 1000) {}

  rememberTransaction(phone: string, transaction: Transaction) {
    this.lastTransaction.set(phone, transaction);
  }

  takeLastTransaction(phone: string) {
    const transaction = this.lastTransaction.get(phone);
    this.lastTransaction.delete(phone);
    return transaction;
  }

  markVerified(phone: string, apiPhone: string, now: number) {
    this.verified.set(phone, { apiPhone, at: now });
  }

  verifiedPhone(phone: string, now: number) {
    const entry = this.verified.get(phone);
    return entry && now - entry.at < this.verifyTtlMs ? entry.apiPhone : undefined;
  }

  forget(phone: string) {
    this.verified.delete(phone);
  }
}
