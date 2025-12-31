import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/transactions/[id] - Get a specific transaction by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const transactionId = parseInt(params.id);
    
    if (isNaN(transactionId)) {
      return NextResponse.json(
        { error: 'Invalid transaction ID' },
        { status: 400 }
      );
    }

    const transaction = await prisma.transaction.findUnique({
      where: { transactionId },
      include: {
        item: true,
        patron: {
          include: {
            studentProfile: true,
            facultyProfile: true,
          },
        },
        processedBy: true,
        fines: true,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error('Error fetching transaction:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transaction' },
      { status: 500 }
    );
  }
}

// PUT /api/transactions/[id] - Update a transaction
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const transactionId = parseInt(params.id);
    
    if (isNaN(transactionId)) {
      return NextResponse.json(
        { error: 'Invalid transaction ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      dueDate,
      isReturned,
      returnedAt,
      finePaid,
      notes,
    } = body;

    // Check if transaction exists
    const existingTransaction = await prisma.transaction.findUnique({
      where: { transactionId },
      include: {
        item: true,
      },
    });

    if (!existingTransaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // If returning the item, update item availability
    let itemUpdate = {};
    if (isReturned && !existingTransaction.isReturned) {
      itemUpdate = {
        availableCopies: existingTransaction.item.availableCopies + 1,
      };
    } else if (!isReturned && existingTransaction.isReturned) {
      itemUpdate = {
        availableCopies: Math.max(0, existingTransaction.item.availableCopies - 1),
      };
    }

    const updatedTransaction = await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.update({
        where: { transactionId },
        data: {
          dueDate: dueDate ? new Date(dueDate) : existingTransaction.dueDate,
          isReturned: isReturned !== undefined ? isReturned : existingTransaction.isReturned,
          returnedAt: isReturned && !existingTransaction.isReturned ? new Date() : returnedAt ? new Date(returnedAt) : existingTransaction.returnedAt,
          finePaid: finePaid !== undefined ? parseFloat(finePaid) : existingTransaction.finePaid,
          notes,
        },
        include: {
          item: true,
          patron: {
            include: {
              studentProfile: true,
              facultyProfile: true,
            },
          },
          processedBy: true,
          fines: true,
        },
      });

      // Update item availability if needed
      if (Object.keys(itemUpdate).length > 0) {
        await tx.item.update({
          where: { itemId: existingTransaction.item.itemId },
          data: itemUpdate,
        });
      }

      return transaction;
    });

    return NextResponse.json(updatedTransaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json(
      { error: 'Failed to update transaction' },
      { status: 500 }
    );
  }
}

// DELETE /api/transactions/[id] - Delete a transaction
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const transactionId = parseInt(params.id);
    
    if (isNaN(transactionId)) {
      return NextResponse.json(
        { error: 'Invalid transaction ID' },
        { status: 400 }
      );
    }

    // Check if transaction exists
    const transaction = await prisma.transaction.findUnique({
      where: { transactionId },
      include: {
        item: true,
        fines: true,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Cannot delete if item is not returned
    if (!transaction.isReturned) {
      return NextResponse.json(
        { error: 'Cannot delete transaction with unreturned item' },
        { status: 400 }
      );
    }

    // Cannot delete if there are unpaid fines
    const unpaidFines = transaction.fines.filter(fine => !fine.isPaid);
    if (unpaidFines.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete transaction with unpaid fines' },
        { status: 400 }
      );
    }

    // Delete the transaction
    await prisma.transaction.delete({
      where: { transactionId },
    });

    return NextResponse.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return NextResponse.json(
      { error: 'Failed to delete transaction' },
      { status: 500 }
    );
  }
} 