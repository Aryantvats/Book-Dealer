import sequelize from './config/database.js';
import Book from './models/Book.js';

async function testMySQL() {
  try {
    console.log('🔄 Testing MySQL connection...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ MySQL connection successful!');
    
    // Sync models (create tables if needed)
    await sequelize.sync({ alter: true });
    console.log('📊 Database tables synced!');
    
    // Test operations
    console.log('\n🧪 Testing CRUD operations...');
    
    // CREATE
    const testBook = await Book.create({
      title: 'Test Book for MySQL',
      author: 'Test Author',
      publishYear: 2024,
      price: 29.99,
      category: 'Test Category',
      description: 'This is a test book to verify MySQL operations',
      rating: 4.5,
      image_url: 'https://example.com/test.jpg'
    });
    console.log('✅ CREATE: Book created with ID:', testBook.id);
    
    // READ
    const foundBook = await Book.findByPk(testBook.id);
    console.log('✅ READ: Book found:', foundBook.title);
    
    // UPDATE
    await foundBook.update({
      title: 'Updated Test Book',
      price: 39.99
    });
    console.log('✅ UPDATE: Book updated successfully');
    
    // DELETE
    await foundBook.destroy();
    console.log('✅ DELETE: Book deleted successfully');
    
    console.log('\n🎉 All MySQL operations working correctly!');
    
    // Show all books in database
    const allBooks = await Book.findAll();
    console.log(`📚 Total books in database: ${allBooks.length}`);
    
  } catch (error) {
    console.error('❌ MySQL test failed:', error.message);
    console.error('Full error:', error);
  } finally {
    await sequelize.close();
    console.log('🔌 Database connection closed');
  }
}

testMySQL();
