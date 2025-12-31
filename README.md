# 📚 Library Management System

A comprehensive library management system built with Next.js, Prisma, and MySQL. This system provides complete functionality for managing books, patrons, transactions, and library operations.

## ✨ Features

### 🏛️ **Core Library Management**
- **Book/Item Management**: Add, edit, delete, and search books
- **Category Management**: Organize books by categories/genres
- **Inventory Tracking**: Track total copies and available copies
- **Location Management**: Shelf location tracking

### 👥 **User Management**
- **Multi-role System**: Admin, Librarian, Student, Faculty
- **Profile Management**: Detailed profiles for students and faculty
- **User Status**: Active/inactive user management

### 📖 **Borrowing System**
- **Transaction Management**: Borrow and return books
- **Due Date Tracking**: Automatic due date calculation
- **Fine Calculation**: Automatic fine calculation for overdue items
- **Borrowing Limits**: Configurable borrowing limits per user

### 🔔 **Advanced Features**
- **Reservation System**: Reserve books when not available
- **Notification System**: Send alerts to patrons
- **Fine Management**: Track and manage overdue fines
- **Audit Logging**: Complete activity tracking
- **Library Settings**: Configurable library policies

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MySQL database
- npm or yarn

### 1. Clone and Install
```bash
git clone <repository-url>
cd library_management
npm install
```

### 2. Database Setup
Create a `.env` file in the root directory:
```env
DATABASE_URL="mysql://username:password@localhost:3306/library_management"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Database Migration
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with sample data
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see your application.

## 📊 Database Schema

### Core Models
- **Patron**: Library users (students, faculty)
- **Admin**: System administrators
- **Librarian**: Library staff
- **Item**: Books and other library materials
- **Category**: Book categories/genres
- **Transaction**: Borrowing/returning records
- **Reservation**: Book reservations
- **Fine**: Overdue fine records
- **Notification**: User notifications
- **LibrarySettings**: System configuration

### Key Relationships
- Patrons can have Student or Faculty profiles
- Items belong to Categories
- Transactions link Patrons to Items
- Fines are associated with Transactions
- Notifications are sent to Patrons

## 🔧 API Endpoints

### Patrons
- `GET /api/patrons` - Get all patrons
- `POST /api/patrons` - Create new patron

### Books/Items
- `GET /api/books` - Get all books (with search/filter)
- `POST /api/books` - Add new book

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Borrow a book
- `POST /api/transactions/return` - Return a book

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create new category

## 🎯 Sample Data

The seed script creates:
- **4 Categories**: Computer Science, Literature, History, Philosophy
- **4 Sample Books**: Clean Code, Design Patterns, Guns Germs & Steel, Sapiens
- **4 Users**: Admin, Librarian, Student, Faculty
- **Library Settings**: Default configuration

### Sample Login Credentials
- **Admin**: admin@university.edu / admin123
- **Librarian**: librarian@university.edu / librarian123
- **Student**: student@university.edu / student123
- **Faculty**: faculty@university.edu / faculty123

## 🛠️ Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed database with sample data
npm run db:studio    # Open Prisma Studio
```

### Database Management
```bash
# View database in Prisma Studio
npm run db:studio

# Reset database (if needed)
npx prisma migrate reset

# Generate new migration
npx prisma migrate dev --name migration_name
```

## 🏗️ Project Structure

```
library_management/
├── app/
│   ├── api/                 # API routes
│   │   ├── patrons/        # Patron management
│   │   ├── books/          # Book management
│   │   ├── transactions/   # Transaction management
│   │   └── categories/     # Category management
│   ├── lib/                # Utility functions
│   │   └── prisma.ts       # Prisma client
│   ├── books/              # Book pages
│   ├── members/            # Member pages
│   └── authors/            # Author pages
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts            # Database seed script
├── public/                 # Static assets
└── package.json
```

## 🔒 Security Considerations

- **Password Hashing**: Implement bcrypt for password hashing in production
- **Authentication**: Add JWT or session-based authentication
- **Authorization**: Implement role-based access control
- **Input Validation**: Add comprehensive input validation
- **SQL Injection**: Prisma provides protection, but validate inputs

## 🚀 Deployment

### Environment Variables
Set up the following environment variables for production:
- `DATABASE_URL`: Production database connection string
- `NEXTAUTH_SECRET`: Secure random string for authentication
- `NEXTAUTH_URL`: Your production domain

### Database
- Use a production MySQL database
- Set up proper backups
- Configure connection pooling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

---

**Happy Coding! 📚✨**
