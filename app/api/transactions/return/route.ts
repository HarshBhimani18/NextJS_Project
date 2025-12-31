import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// POST /api/transactions/return - Return a book
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, processedById, notes } = body;

    const transaction = await prisma.transaction.findUnique({
      where: { transactionId: parseInt(transactionId) },
      include: {
        item: true,
        patron: true,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (transaction.isReturned) {
      return NextResponse.json(
        { error: 'Book already returned' },
        { status: 400 }
      );
    }

    const now = new Date();
    const dueDate = new Date(transaction.dueDate);
    const daysLate = Math.max(0, Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)));

    // Get library settings for fine calculation
    const settings = await prisma.librarySettings.findFirst();
    const finePerDay = settings?.finePerDay || 1.0;
    const maxFineAmount = settings?.maxFineAmount || 50.0;

    const fineAmount = Math.min(daysLate * finePerDay, maxFineAmount);

    // Update transaction and item availability
    const updatedTransaction = await prisma.$transaction(async (tx) => {
      const updated = await tx.transaction.update({
        where: { transactionId: parseInt(transactionId) },
        data: {
          isReturned: true,
          returnedAt: now,
          processedById: processedById ? parseInt(processedById) : null,
          notes,
        },
        include: {
          item: true,
          patron: true,
          processedBy: true,
        },
      });

      // Update item availability
      await tx.item.update({
        where: { itemId: transaction.itemId },
        data: { availableCopies: transaction.item.availableCopies + 1 },
      });

      // Create fine record if applicable
      if (fineAmount > 0) {
        await tx.fine.create({
          data: {
            amount: fineAmount,
            reason: 'overdue',
            patronId: transaction.patronId,
            transactionId: parseInt(transactionId),
          },
        });
      }

      return updated;
    });

    return NextResponse.json(updatedTransaction);
  } catch (error) {
    console.error('Error returning book:', error);
    return NextResponse.json(
      { error: 'Failed to return book' },
      { status: 500 }
    );
  }
} 