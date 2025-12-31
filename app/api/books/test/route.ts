import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// Simple test endpoint to verify basic functionality
export async function GET(request: NextRequest) {
  try {
    console.log('Test books API called');
    
    // Simple query without complex includes
    const books = await prisma.item.findMany({
      where: {
        isVisible: true,
      },
      select: {
        itemId: true,
        title: true,
        author: true,
        availableCopies: true,
        totalCopies: true,
        price: true,
        isVisible: true
      },
      orderBy: { title: 'asc' },
      take: 5
    });

    console.log('Found books for test:', books.length);
    return NextResponse.json({
      success: true,
      count: books.length,
      books: books
    });
  } catch (error) {
    console.error('Test API Error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Test API failed', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}