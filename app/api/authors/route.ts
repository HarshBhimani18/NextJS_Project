import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/authors - Get all unique authors
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    let where: any = {
      isVisible: true,
    };

    if (search) {
      where.author = { contains: search, mode: 'insensitive' };
    }

    // Get unique authors from items
    const authors = await prisma.item.findMany({
      where,
      select: {
        author: true,
      },
      distinct: ['author'],
      orderBy: { author: 'asc' },
    });

    // Get book count for each author
    const authorsWithCounts = await Promise.all(
      authors.map(async ({ author }) => {
        const bookCount = await prisma.item.count({
          where: {
            author,
            isVisible: true,
          },
        });

        return {
          author,
          bookCount,
        };
      })
    );

    return NextResponse.json(authorsWithCounts);
  } catch (error) {
    console.error('Error fetching authors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch authors' },
      { status: 500 }
    );
  }
}

// POST /api/authors - Create a new book by author (this creates an item)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      author,
      isbn,
      subject,
      keywords,
      itemType,
      price,
      imageUrl,
      totalCopies,
      description,
      publicationYear,
      publisher,
      language,
      location,
      categoryId,
    } = body;

    // Validate required fields
    if (!title || !author) {
      return NextResponse.json(
        { error: 'Title and author are required' },
        { status: 400 }
      );
    }

    const book = await prisma.item.create({
      data: {
        title,
        author,
        isbn,
        subject,
        keywords,
        itemType: itemType || 'book',
        price: parseFloat(price) || 0,
        imageUrl,
        totalCopies: parseInt(totalCopies) || 1,
        availableCopies: parseInt(totalCopies) || 1,
        description,
        publicationYear: publicationYear ? parseInt(publicationYear) : null,
        publisher,
        language: language || 'English',
        location,
        categoryId: categoryId ? parseInt(categoryId) : null,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error('Error creating book:', error);
    return NextResponse.json(
      { error: 'Failed to create book' },
      { status: 500 }
    );
  }
} 