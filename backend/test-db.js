import sequelize from './config/database.js';
import Book from './models/Book.js';

async function testDatabase() {
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful!');
    
    // Sync models
    await sequelize.sync({ force: false });
    console.log('📊 Database models synced!');
    
    // Test creating a book
    const testBook = await Book.create({
      title: 'Test Book',
      author: 'Test Author',
      publishYear: 2024,
      price: 19.99,
      category: 'Test',
      description: 'This is a test book',
      rating: 4.5
    });
    
    console.log('📚 Test book created:', testBook.toJSON());
    
    // Test reading books
    const books = await Book.findAll();
    console.log(`📖 Found ${books.length} books in database`);
    
    // Clean up test book
    await testBook.destroy();
    console.log('🗑️ Test book deleted');
    
    console.log('🎉 All database tests passed!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    await sequelize.close();
  }
}

testDatabase();
