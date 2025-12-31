import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/patrons - Get all patrons
export async function GET() {
  try {
    const patrons = await prisma.patron.findMany({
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
      },
    });

    return NextResponse.json(patrons);
  } catch (error) {
    console.error('Error fetching patrons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch patrons' },
      { status: 500 }
    );
  }
}

// POST /api/patrons - Create a new patron
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      patronEmail,
      patronPassword,
      patronFirstName,
      patronLastName,
      isStudent,
      isFaculty,
      studentProfile,
      facultyProfile,
    } = body;

    const patron = await prisma.patron.create({
      data: {
        patronEmail,
        patronPassword, // In production, hash this password
        patronFirstName,
        patronLastName,
        isStudent,
        isFaculty,
        studentProfile: isStudent && studentProfile ? {
          create: studentProfile,
        } : undefined,
        facultyProfile: isFaculty && facultyProfile ? {
          create: facultyProfile,
        } : undefined,
      },
      include: {
        studentProfile: true,
        facultyProfile: true,
      },
    });

    return NextResponse.json(patron, { status: 201 });
  } catch (error) {
    console.error('Error creating patron:', error);
    return NextResponse.json(
      { error: 'Failed to create patron' },
      { status: 500 }
    );
  }
} 