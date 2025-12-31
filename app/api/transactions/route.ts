import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/transactions - Get all transactions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const patronId = searchParams.get('patronId');
    const isReturned = searchParams.get('isReturned');

    let where: any = {};

    if (patronId) {
      where.patronId = parseInt(patronId);
    }

    if (isReturned !== null) {
      where.isReturned = isReturned === 'true';
    }

    const transactions = await prisma.transaction.findMany({
      where,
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
      orderBy: { borrowedAt: 'desc' },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

// POST /api/transactions - Create a new transaction (borrow a book)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { itemId, patronId, processedById, dueDate } = body;

    // Check if item is available
    const item = await prisma.item.findUnique({
      where: { itemId: parseInt(itemId) },
    });

    if (!item) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    if (item.availableCopies <= 0) {
      return NextResponse.json(
        { error: 'Item is not available for borrowing' },
        { status: 400 }
      );
    }

    // Check patron's borrowing limit
    const settings = await prisma.librarySettings.findFirst();
    const borrowingLimit = settings?.borrowingLimit || 5;

    const currentBorrowings = await prisma.transaction.count({
      where: {
        patronId: parseInt(patronId),
        isReturned: false,
      },
    });

    if (currentBorrowings >= borrowingLimit) {
      return NextResponse.json(
        { error: `Borrowing limit reached (${borrowingLimit} items)` },
        { status: 400 }
      );
    }

    // Create transaction and update item availability
    const transaction = await prisma.$transaction(async (tx) => {
      const newTransaction = await tx.transaction.create({
        data: {
          itemId: parseInt(itemId),
          patronId: parseInt(patronId),
          processedById: processedById ? parseInt(processedById) : null,
          dueDate: new Date(dueDate),
        },
        include: {
          item: true,
          patron: true,
          processedBy: true,
        },
      });

      await tx.item.update({
        where: { itemId: parseInt(itemId) },
        data: { availableCopies: item.availableCopies - 1 },
      });

      return newTransaction;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return NextResponse.json(
      { error: 'Failed to create transaction' },
      { status: 500 }
    );
  }
} 