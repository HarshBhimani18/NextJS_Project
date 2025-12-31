import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/fines/[id] - Get a specific fine by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const fineId = parseInt(params.id);
    
    if (isNaN(fineId)) {
      return NextResponse.json(
        { error: 'Invalid fine ID' },
        { status: 400 }
      );
    }

    const fine = await prisma.fine.findUnique({
      where: { fineId },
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

    if (!fine) {
      return NextResponse.json(
        { error: 'Fine not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(fine);
  } catch (error) {
    console.error('Error fetching fine:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fine' },
      { status: 500 }
    );
  }
}

// PUT /api/fines/[id] - Update a fine
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const fineId = parseInt(params.id);
    
    if (isNaN(fineId)) {
      return NextResponse.json(
        { error: 'Invalid fine ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { amount, reason, isPaid, paidAt } = body;

    // Check if fine exists
    const existingFine = await prisma.fine.findUnique({
      where: { fineId },
    });

    if (!existingFine) {
      return NextResponse.json(
        { error: 'Fine not found' },
        { status: 404 }
      );
    }

    const updatedFine = await prisma.fine.update({
      where: { fineId },
      data: {
        amount: amount !== undefined ? parseFloat(amount) : existingFine.amount,
        reason: reason || existingFine.reason,
        isPaid: isPaid !== undefined ? isPaid : existingFine.isPaid,
        paidAt: isPaid && !existingFine.isPaid ? new Date() : paidAt ? new Date(paidAt) : existingFine.paidAt,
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

    return NextResponse.json(updatedFine);
  } catch (error) {
    console.error('Error updating fine:', error);
    return NextResponse.json(
      { error: 'Failed to update fine' },
      { status: 500 }
    );
  }
}

// DELETE /api/fines/[id] - Delete a fine
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const fineId = parseInt(params.id);
    
    if (isNaN(fineId)) {
      return NextResponse.json(
        { error: 'Invalid fine ID' },
        { status: 400 }
      );
    }

    // Check if fine exists
    const fine = await prisma.fine.findUnique({
      where: { fineId },
    });

    if (!fine) {
      return NextResponse.json(
        { error: 'Fine not found' },
        { status: 404 }
      );
    }

    // Cannot delete if fine is paid
    if (fine.isPaid) {
      return NextResponse.json(
        { error: 'Cannot delete paid fine' },
        { status: 400 }
      );
    }

    // Delete the fine
    await prisma.fine.delete({
      where: { fineId },
    });

    return NextResponse.json({ message: 'Fine deleted successfully' });
  } catch (error) {
    console.error('Error deleting fine:', error);
    return NextResponse.json(
      { error: 'Failed to delete fine' },
      { status: 500 }
    );
  }
} 