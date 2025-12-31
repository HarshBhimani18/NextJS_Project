import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, Prisma } from '../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/books - Get all books/items with search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const available = searchParams.get('available');
    const sortBy = searchParams.get('sortBy') || 'title';
    const sortOrder = searchParams.get('sortOrder') || 'asc';

    console.log('Books API called with params:', { category, search, available, sortBy, sortOrder });
    
    // Validate sortOrder parameter
    const validSortOrder = ['asc', 'desc'].includes(sortOrder) ? sortOrder : 'asc';

    let where: any = {
      isVisible: true,
    };

    if (category) {
      const categoryId = parseInt(category);
      if (!isNaN(categoryId)) {
        where.categoryId = categoryId;
      }
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (available === 'true') {
      where.availableCopies = { gt: 0 };
    }

    // Create orderBy object with valid field names
    let orderBy: any = { title: 'asc' }; // default
    
    switch (sortBy) {
      case 'title':
        orderBy = { title: validSortOrder };
        break;
      case 'author':
        orderBy = { author: validSortOrder };
        break;
      case 'publicationYear':
        orderBy = { publicationYear: validSortOrder };
        break;
      case 'available':
        orderBy = { availableCopies: validSortOrder };
        break;
      case 'price':
        orderBy = { price: validSortOrder };
        break;
      default:
        orderBy = { title: 'asc' };
    }

    console.log('Executing query with where:', JSON.stringify(where, null, 2));
    console.log('Executing query with orderBy:', JSON.stringify(orderBy, null, 2));
    
    const books = await prisma.item.findMany({
      where,
      include: {
        category: true,
        // Simplified - remove complex nested includes for now
      },
      orderBy,
    });

    console.log('Found books:', books.length);
    return NextResponse.json(books);
  } catch (error) {
    console.error('Error fetching books:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch books', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// POST /api/books - Create a new book/item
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
    // Basic validation
    if (!title || !author) {
      return NextResponse.json(
        { error: 'Title and author are required' },
        { status: 400 }
      );
    }

    // Sanitize optional string fields: convert empty strings to null to avoid unique/constraint errors (e.g., ISBN)
    const sanitizedIsbn = typeof isbn === 'string' && isbn.trim() === '' ? null : isbn ?? null;
    const sanitizedSubject = typeof subject === 'string' && subject.trim() === '' ? null : subject ?? null;
    const sanitizedKeywords = typeof keywords === 'string' && keywords.trim() === '' ? null : keywords ?? null;
    const sanitizedImageUrl = typeof imageUrl === 'string' && imageUrl.trim() === '' ? null : imageUrl ?? null;
    const sanitizedDescription = typeof description === 'string' && description.trim() === '' ? null : description ?? null;
    const sanitizedPublisher = typeof publisher === 'string' && publisher.trim() === '' ? null : publisher ?? null;
    const sanitizedLanguage = typeof language === 'string' && language.trim() === '' ? 'English' : language ?? 'English';
    const sanitizedLocation = typeof location === 'string' && location.trim() === '' ? null : location ?? null;

    // Parse numerics safely with defaults
    const parsedPrice = typeof price === 'number' ? price : parseFloat(price);
    const parsedTotalCopies = typeof totalCopies === 'number' ? totalCopies : parseInt(totalCopies);
    const parsedPublicationYear = publicationYear ? (typeof publicationYear === 'number' ? publicationYear : parseInt(publicationYear)) : null;
    const parsedCategoryId = categoryId ? (typeof categoryId === 'number' ? categoryId : parseInt(categoryId)) : null;

    const book = await prisma.item.create({
      data: {
        title,
        author,
        isbn: sanitizedIsbn,
        subject: sanitizedSubject,
        keywords: sanitizedKeywords,
        itemType: itemType || 'book',
        price: isNaN(parsedPrice) ? 0 : parsedPrice,
        imageUrl: sanitizedImageUrl,
        totalCopies: isNaN(parsedTotalCopies) ? 1 : parsedTotalCopies,
        availableCopies: isNaN(parsedTotalCopies) ? 1 : parsedTotalCopies,
        description: sanitizedDescription,
        publicationYear: parsedPublicationYear,
        publisher: sanitizedPublisher,
        language: sanitizedLanguage,
        location: sanitizedLocation,
        categoryId: parsedCategoryId,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error('Error creating book:', error);
    // Handle known Prisma errors (e.g., unique constraint on ISBN)
    if (error && typeof error === 'object' && 'code' in (error as any)) {
      const err = error as Prisma.PrismaClientKnownRequestError;
      if (err.code === 'P2002') {
        return NextResponse.json(
          { error: 'Duplicate value for a unique field', details: (err.meta as any)?.target?.toString() || 'unique constraint' },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: 'Failed to create book', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 