import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/patrons/[id] - Get a specific patron by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patronId = parseInt(params.id);
    
    if (isNaN(patronId)) {
      return NextResponse.json(
        { error: 'Invalid patron ID' },
        { status: 400 }
      );
    }

    const patron = await prisma.patron.findUnique({
      where: { patronId },
      include: {
        studentProfile: true,
        facultyProfile: true,
        borrowedItems: {
          include: {
            item: true,
          },
        },
        reservations: {
          include: {
            item: true,
          },
        },
        fines: {
          where: { isPaid: false },
        },
      },
    });

    if (!patron) {
      return NextResponse.json(
        { error: 'Patron not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(patron);
  } catch (error) {
    console.error('Error fetching patron:', error);
    return NextResponse.json(
      { error: 'Failed to fetch patron' },
      { status: 500 }
    );
  }
}

// PUT /api/patrons/[id] - Update a patron
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patronId = parseInt(params.id);
    
    if (isNaN(patronId)) {
      return NextResponse.json(
        { error: 'Invalid patron ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      patronEmail,
      patronPassword,
      patronFirstName,
      patronLastName,
      isStudent,
      isFaculty,
      isActive,
      studentProfile,
      facultyProfile,
    } = body;

    // Check if patron exists
    const existingPatron = await prisma.patron.findUnique({
      where: { patronId },
      include: {
        studentProfile: true,
        facultyProfile: true,
      },
    });

    if (!existingPatron) {
      return NextResponse.json(
        { error: 'Patron not found' },
        { status: 404 }
      );
    }

    // Check if email is already taken by another patron
    if (patronEmail && patronEmail !== existingPatron.patronEmail) {
      const duplicatePatron = await prisma.patron.findFirst({
        where: {
          patronEmail,
          patronId: { not: patronId },
        },
      });

      if (duplicatePatron) {
        return NextResponse.json(
          { error: 'Email already exists' },
          { status: 400 }
        );
      }
    }

    const updatedPatron = await prisma.patron.update({
      where: { patronId },
      data: {
        patronEmail,
        patronPassword: patronPassword || existingPatron.patronPassword,
        patronFirstName,
        patronLastName,
        isStudent,
        isFaculty,
        isActive: isActive !== undefined ? isActive : existingPatron.isActive,
        studentProfile: isStudent && studentProfile ? {
          upsert: {
            create: studentProfile,
            update: studentProfile,
          },
        } : undefined,
        facultyProfile: isFaculty && facultyProfile ? {
          upsert: {
            create: facultyProfile,
            update: facultyProfile,
          },
        } : undefined,
      },
      include: {
        studentProfile: true,
        facultyProfile: true,
      },
    });

    return NextResponse.json(updatedPatron);
  } catch (error) {
    console.error('Error updating patron:', error);
    return NextResponse.json(
      { error: 'Failed to update patron' },
      { status: 500 }
    );
  }
}

// DELETE /api/patrons/[id] - Delete a patron
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patronId = parseInt(params.id);
    
    if (isNaN(patronId)) {
      return NextResponse.json(
        { error: 'Invalid patron ID' },
        { status: 400 }
      );
    }

    // Check if patron exists and has active transactions
    const patron = await prisma.patron.findUnique({
      where: { patronId },
      include: {
        borrowedItems: {
          where: { isReturned: false },
        },
        reservations: {
          where: { isActive: true },
        },
        fines: {
          where: { isPaid: false },
        },
      },
    });

    if (!patron) {
      return NextResponse.json(
        { error: 'Patron not found' },
        { status: 404 }
      );
    }

    if (patron.borrowedItems.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete patron with active borrowings' },
        { status: 400 }
      );
    }

    if (patron.reservations.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete patron with active reservations' },
        { status: 400 }
      );
    }

    if (patron.fines.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete patron with unpaid fines' },
        { status: 400 }
      );
    }

    // Soft delete by setting isActive to false
    await prisma.patron.update({
      where: { patronId },
      data: { isActive: false },
    });

    return NextResponse.json({ message: 'Patron deleted successfully' });
  } catch (error) {
    console.error('Error deleting patron:', error);
    return NextResponse.json(
      { error: 'Failed to delete patron' },
      { status: 500 }
    );
  }
} 