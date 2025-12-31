import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/fines - Get all fines
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const patronId = searchParams.get('patronId');
    const isPaid = searchParams.get('isPaid');
    const reason = searchParams.get('reason');

    let where: any = {};

    if (patronId) {
      where.patronId = parseInt(patronId);
    }

    if (isPaid !== null) {
      where.isPaid = isPaid === 'true';
    }

    if (reason) {
      where.reason = reason;
    }

    const fines = await prisma.fine.findMany({
      where,
      include: {
        patron: {
          include: {
            studentProfile: true,
            facultyProfile: true,
          },
        },
        transaction: {
          include: {
            item: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(fines);
  } catch (error) {
    console.error('Error fetching fines:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fines' },
      { status: 500 }
    );
  }
}

// POST /api/fines - Create a new fine
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, reason, patronId, transactionId } = body;

    // Validate required fields
    if (!amount || !reason || !patronId) {
      return NextResponse.json(
        { error: 'Amount, reason, and patronId are required' },
        { status: 400 }
      );
    }

    // Check if patron exists
    const patron = await prisma.patron.findUnique({
      where: { patronId: parseInt(patronId) },
    });

    if (!patron) {
      return NextResponse.json(
        { error: 'Patron not found' },
        { status: 404 }
      );
    }

    // Check if transaction exists if provided
    if (transactionId) {
      const transaction = await prisma.transaction.findUnique({
        where: { transactionId: parseInt(transactionId) },
      });

      if (!transaction) {
        return NextResponse.json(
          { error: 'Transaction not found' },
          { status: 404 }
        );
      }
    }

    const fine = await prisma.fine.create({
      data: {
        amount: parseFloat(amount),
        reason,
        patronId: parseInt(patronId),
        transactionId: transactionId ? parseInt(transactionId) : null,
      },
      include: {
        patron: {
          include: {
            studentProfile: true,
            facultyProfile: true,
          },
        },
        transaction: {
          include: {
            item: true,
          },
        },
      },
    });

    return NextResponse.json(fine, { status: 201 });
  } catch (error) {
    console.error('Error creating fine:', error);
    return NextResponse.json(
      { error: 'Failed to create fine' },
      { status: 500 }
    );
  }
} 