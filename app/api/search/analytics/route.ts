import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

// GET /api/search/analytics - Get search analytics and popular searches
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'popular';
    const limit = parseInt(searchParams.get('limit') || '10');

    switch (type) {
      case 'popular':
        // Get popular searches from localStorage simulation
        // In a real app, you'd store this in the database
        const mockPopularSearches = [
          { query: 'programming', count: 45 },
          { query: 'javascript', count: 38 },
          { query: 'python', count: 32 },
          { query: 'data structures', count: 28 },
          { query: 'algorithms', count: 25 },
          { query: 'machine learning', count: 22 },
          { query: 'web development', count: 20 },
          { query: 'databases', count: 18 },
          { query: 'react', count: 15 },
          { query: 'nodejs', count: 12 },
        ];

        return NextResponse.json(mockPopularSearches.slice(0, limit));

      case 'trending':
        // Get trending searches (searches with recent increase in frequency)
        const mockTrendingSearches = [
          { query: 'artificial intelligence', count: 15, trend: '+120%' },
          { query: 'blockchain', count: 12, trend: '+85%' },
          { query: 'cybersecurity', count: 18, trend: '+65%' },
          { query: 'cloud computing', count: 22, trend: '+45%' },
          { query: 'docker', count: 8, trend: '+200%' },
        ];

        return NextResponse.json(mockTrendingSearches.slice(0, limit));

      case 'categories':
        // Get most searched categories
        const categoryStats = await prisma.item.groupBy({
          by: ['categoryId'],
          _count: {
            categoryId: true,
          },
          where: {
            isVisible: true,
            categoryId: {
              not: null
            }
          },
          orderBy: {
            _count: {
              categoryId: 'desc'
            }
          },
          take: limit
        });

        // Get category names
        const categoriesWithStats = await Promise.all(
          categoryStats.map(async (stat) => {
            const category = await prisma.category.findUnique({
              where: { categoryId: stat.categoryId! },
              select: { categoryName: true, description: true }
            });
            return {
              categoryId: stat.categoryId,
              categoryName: category?.categoryName || 'Unknown',
              description: category?.description,
              bookCount: stat._count.categoryId
            };
          })
        );

        return NextResponse.json(categoriesWithStats);

      case 'authors':
        // Get most searched authors
        const authorStats = await prisma.item.groupBy({
          by: ['author'],
          _count: {
            author: true,
          },
          where: {
            isVisible: true,
          },
          orderBy: {
            _count: {
              author: 'desc'
            }
          },
          take: limit
        });

        const authorsWithStats = authorStats.map(stat => ({
          author: stat.author,
          bookCount: stat._count.author
        }));

        return NextResponse.json(authorsWithStats);

      default:
        return NextResponse.json({ error: 'Invalid analytics type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error fetching search analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}

// POST /api/search/analytics - Track a search query
export async function POST(request: NextRequest) {
  try {
    const { query, userId, results, filters } = await request.json();

    if (!query?.trim()) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // In a real application, you would store this in a dedicated search_logs table
    // For now, we'll just return success
    // Example structure for search_logs table:
    /*
    model SearchLog {
      id        Int      @id @default(autoincrement())
      query     String
      userId    Int?
      results   Int      @default(0)
      filters   Json?
      timestamp DateTime @default(now())
      ipAddress String?
      userAgent String?
    }
    */

    // Log the search query (in production, save to database)
    console.log('Search tracked:', {
      query: query.trim(),
      userId,
      results: results || 0,
      filters,
      timestamp: new Date().toISOString()
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Search tracked successfully' 
    });
  } catch (error) {
    console.error('Error tracking search:', error);
    return NextResponse.json(
      { error: 'Failed to track search' },
      { status: 500 }
    );
  }
}