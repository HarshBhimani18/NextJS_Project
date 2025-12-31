import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/books/[id] - Get a specific book by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookId = parseInt(params.id);
    
    if (isNaN(bookId)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await prisma.item.findUnique({
      where: { itemId: bookId },
      include: {
        category: true,
        transactions: {
          where: { isReturned: false },
          include: { patron: true },
        },
        reservations: {
          where: { isActive: true },
          include: { patron: true },
        },
      },
    });

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(book);
  } catch (error) {
    console.error('Error fetching book:', error);
    return NextResponse.json(
      { error: 'Failed to fetch book' },
      { status: 500 }
    );
  }
}

// PUT /api/books/[id] - Update a book
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookId = parseInt(params.id);
    
    if (isNaN(bookId)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      );
    }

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
      isVisible,
    } = body;

    // Check if book exists
    const existingBook = await prisma.item.findUnique({
      where: { itemId: bookId },
    });

    if (!existingBook) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    // Calculate new available copies
    const borrowedCopies = existingBook.totalCopies - existingBook.availableCopies;
    const newAvailableCopies = Math.max(0, parseInt(totalCopies) - borrowedCopies);

    const updatedBook = await prisma.item.update({
      where: { itemId: bookId },
      data: {
        title,
        author,
        isbn,
        subject,
        keywords,
        itemType,
        price: parseFloat(price),
        imageUrl,
        totalCopies: parseInt(totalCopies),
        availableCopies: newAvailableCopies,
        description,
        publicationYear: publicationYear ? parseInt(publicationYear) : null,
        publisher,
        language,
        location,
        categoryId: categoryId ? parseInt(categoryId) : null,
        isVisible: isVisible !== undefined ? isVisible : existingBook.isVisible,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(updatedBook);
  } catch (error) {
    console.error('Error updating book:', error);
    return NextResponse.json(
      { error: 'Failed to update book' },
      { status: 500 }
    );
  }
}

// DELETE /api/books/[id] - Delete a book
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookId = parseInt(params.id);
    
    if (isNaN(bookId)) {
      return NextResponse.json(
        { error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    // Check if book exists and has active transactions
    const book = await prisma.item.findUnique({
      where: { itemId: bookId },
      include: {
        transactions: {
          where: { isReturned: false },
        },
        reservations: {
          where: { isActive: true },
        },
      },
    });

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    if (book.transactions.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete book with active borrowings' },
        { status: 400 }
      );
    }

    if (book.reservations.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete book with active reservations' },
        { status: 400 }
      );
    }

    // Soft delete by setting isVisible to false
    await prisma.item.update({
      where: { itemId: bookId },
      data: { isVisible: false },
    });

    return NextResponse.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Error deleting book:', error);
    return NextResponse.json(
      { error: 'Failed to delete book' },
      { status: 500 }
    );
  }
} 