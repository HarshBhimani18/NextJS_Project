import { PrismaClient } from '../app/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create library settings
  const settings = await prisma.librarySettings.upsert({
    where: { librarySettingsId: 1 },
    update: {},
    create: {
      librarySettingsId: 1,
      borrowingLimit: 5,
      loanPeriodDays: 14,
      finePerDay: 1.0,
      maxFineAmount: 50.0,
      reservationExpiryDays: 7,
      libraryName: 'University Library Management System',
      libraryAddress: '123 University Ave, Campus City',
      libraryPhone: '+1-555-0123',
      libraryEmail: 'library@university.edu',
    },
  });

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { categoryName: 'Computer Science' },
      update: {},
      create: {
        categoryName: 'Computer Science',
        description: 'Books related to programming, algorithms, and computer science',
      },
    }),
    prisma.category.upsert({
      where: { categoryName: 'Literature' },
      update: {},
      create: {
        categoryName: 'Literature',
        description: 'Fiction and non-fiction literature',
      },
    }),
    prisma.category.upsert({
      where: { categoryName: 'History' },
      update: {},
      create: {
        categoryName: 'History',
        description: 'Historical books and references',
      },
    }),
    prisma.category.upsert({
      where: { categoryName: 'Philosophy' },
      update: {},
      create: {
        categoryName: 'Philosophy',
        description: 'Philosophical texts and religious books',
      },
    }),
  ]);

  // Create sample books
  const books = await Promise.all([
    prisma.item.upsert({
      where: { isbn: '9780132350884' },
      update: {},
      create: {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '9780132350884',
        subject: 'Software Development',
        keywords: 'clean code, programming, software',
        itemType: 'Book',
        price: 45.99,
        imageUrl: '/clean-code.jpg',
        totalCopies: 3,
        availableCopies: 3,
        description: 'A handbook of agile software craftsmanship',
        publicationYear: 2008,
        publisher: 'Prentice Hall',
        language: 'English',
        location: 'CS-001',
        categoryId: categories[0].categoryId,
      },
    }),
    prisma.item.upsert({
      where: { isbn: '9780201633610' },
      update: {},
      create: {
        title: 'Design Patterns',
        author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
        isbn: '9780201633610',
        subject: 'Software Design',
        keywords: 'design patterns, software architecture',
        itemType: 'Book',
        price: 54.99,
        imageUrl: '/design-patterns.jpg',
        totalCopies: 2,
        availableCopies: 2,
        description: 'Elements of Reusable Object-Oriented Software',
        publicationYear: 1994,
        publisher: 'Addison-Wesley',
        language: 'English',
        location: 'CS-002',
        categoryId: categories[0].categoryId,
      },
    }),
    prisma.item.upsert({
      where: { isbn: '9780140283334' },
      update: {},
      create: {
        title: 'Guns, Germs, and Steel',
        author: 'Jared Diamond',
        isbn: '9780140283334',
        subject: 'World History',
        keywords: 'history, civilization, anthropology',
        itemType: 'Book',
        price: 16.99,
        imageUrl: '/guns-germs-steel.jpg',
        totalCopies: 4,
        availableCopies: 4,
        description: 'The Fates of Human Societies',
        publicationYear: 1997,
        publisher: 'W. W. Norton & Company',
        language: 'English',
        location: 'HIS-001',
        categoryId: categories[2].categoryId,
      },
    }),
    prisma.item.upsert({
      where: { isbn: '9780062316097' },
      update: {},
      create: {
        title: 'Sapiens',
        author: 'Yuval Noah Harari',
        isbn: '9780062316097',
        subject: 'Human History',
        keywords: 'anthropology, human evolution, history',
        itemType: 'Book',
        price: 24.99,
        imageUrl: '/sapiens.jpg',
        totalCopies: 3,
        availableCopies: 3,
        description: 'A Brief History of Humankind',
        publicationYear: 2014,
        publisher: 'Harper',
        language: 'English',
        location: 'HIS-002',
        categoryId: categories[2].categoryId,
      },
    }),
  ]);

  // Create sample admin
  const admin = await prisma.admin.upsert({
    where: { adminEmail: 'admin@university.edu' },
    update: {},
    create: {
      adminEmail: 'admin@university.edu',
      adminPassword: 'admin123', // In production, use hashed passwords
      adminFirstName: 'John',
      adminLastName: 'Admin',
    },
  });

  // Create sample librarian
  const librarian = await prisma.librarian.upsert({
    where: { librarianEmail: 'librarian@university.edu' },
    update: {},
    create: {
      librarianEmail: 'librarian@university.edu',
      librarianPassword: 'librarian123',
      librarianFirstName: 'Sarah',
      librarianLastName: 'Librarian',
    },
  });

  // Create sample student patron
  const studentPatron = await prisma.patron.upsert({
    where: { patronEmail: 'student@university.edu' },
    update: {},
    create: {
      patronEmail: 'student@university.edu',
      patronPassword: 'student123',
      patronFirstName: 'Alice',
      patronLastName: 'Student',
      isStudent: true,
      studentProfile: {
        create: {
          studentDepartment: 'Computer Science',
          studentSemester: 3,
          studentRollNo: 101,
          studentEnrollmentNumber: 2023001,
          studentYear: 2,
        },
      },
    },
  });

  // Create sample faculty patron
  const facultyPatron = await prisma.patron.upsert({
    where: { patronEmail: 'faculty@university.edu' },
    update: {},
    create: {
      patronEmail: 'faculty@university.edu',
      patronPassword: 'faculty123',
      patronFirstName: 'Dr. Robert',
      patronLastName: 'Professor',
      isFaculty: true,
      facultyProfile: {
        create: {
          facultyDepartment: 'Computer Science',
          facultyDesignation: 'Associate Professor',
        },
      },
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`📚 Created ${books.length} books`);
  console.log(`📂 Created ${categories.length} categories`);
  console.log(`👥 Created users: Admin, Librarian, Student, Faculty`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 