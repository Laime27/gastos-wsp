import type { TransactionType } from './transaction.entity.js';

export interface TransactionShape {
  type: TransactionType;
  accountId: number;
  destinationAccountId?: number | null;
  categoryId?: number | null;
}

export interface ShapeViolation {
  path: keyof TransactionShape;
  message: string;
}

export function transactionShapeViolations(
  transaction: TransactionShape,
): ShapeViolation[] {
  const violations: ShapeViolation[] = [];

  if (transaction.type === 'transfer') {
    if (!transaction.destinationAccountId) {
      violations.push({
        path: 'destinationAccountId',
        message: 'La transferencia requiere cuenta destino',
      });
    } else if (transaction.destinationAccountId === transaction.accountId) {
      violations.push({
        path: 'destinationAccountId',
        message: 'La cuenta destino debe ser distinta a la de origen',
      });
    }
    if (transaction.categoryId) {
      violations.push({
        path: 'categoryId',
        message: 'Una transferencia no lleva categoría',
      });
    }
    return violations;
  }

  if (!transaction.categoryId) {
    violations.push({
      path: 'categoryId',
      message: 'Los ingresos y gastos requieren categoría',
    });
  }
  if (transaction.destinationAccountId) {
    violations.push({
      path: 'destinationAccountId',
      message: 'Solo las transferencias llevan cuenta destino',
    });
  }
  return violations;
}
