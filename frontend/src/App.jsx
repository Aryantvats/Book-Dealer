import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage';
import BookListingPage from './pages/BookListingPage';
import BookDetailsPage from './pages/BookDetailsPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import AddBookPage from './pages/AddBookPage';
import UpdateBookPage from './pages/UpdateBookPage';

const App = () => {
  return (
    <Routes>
      <Route path='/' element={<HomePage />} />
      <Route path='/books' element={<BookListingPage />} />
      <Route path='/books/add' element={<AddBookPage />} />
      <Route path='/books/:id/edit' element={<UpdateBookPage />} />
      <Route path='/books/:id' element={<BookDetailsPage />} />
      <Route path='/cart' element={<CartPage />} />
      <Route path='/login' element={<LoginPage />} />
    </Routes>
  )
}

export default App