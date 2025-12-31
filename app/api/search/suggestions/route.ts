import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/search/suggestions - Get search suggestions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();
    const limit = parseInt(searchParams.get('limit') || '8');

    console.log('Search suggestions API called:', { query, limit });

    if (!query || query.length < 2) {
      return NextResponse.json([]);
    }

    // Get books that match the query
    const books = await prisma.item.findMany({
      where: {
        isVisible: true,
        title: { contains: query, mode: 'insensitive' }
      },
      select: {
        itemId: true,
        title: true,
        author: true,
        availableCopies: true,
        totalCopies: true
      },
      take: limit
    });

    console.log(`Found ${books.length} books for query: ${query}`);

    // Format suggestions
    const suggestions = books.map(book => ({
      id: `book-${book.itemId}`,
      type: 'book',
      title: book.title,
      subtitle: `by ${book.author}`,
      description: `${book.availableCopies}/${book.totalCopies} available`,
      itemId: book.itemId,
      available: book.availableCopies > 0,
      matchType: 'title',
      relevanceScore: 100
    }));

    console.log('Returning suggestions:', suggestions);
    return NextResponse.json(suggestions);
  } catch (error) {
    console.error('Search suggestions error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
