import express from 'express';
import Book from '../models/Book.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, isAdmin, async (req,res) => {
    try{
        if(!req.body.title || !req.body.author || !req.body.publishYear){
             return res.status(400).json({
                msg: "Send all required fields"
             });
            } 
            const newBook = {
                title: req.body.title,
                author: req.body.author,
                publishYear: req.body.publishYear,
                ...(req.body.price !== undefined && { price: req.body.price }),
                ...(req.body.category && { category: req.body.category }),
                ...(req.body.rating !== undefined && { rating: req.body.rating }),
                ...(req.body.description && { description: req.body.description }),
                ...(req.body.image_url && { image_url: req.body.image_url }),
            };

            const book = await Book.create(newBook);

            return res.status(201).send(book);
    } catch(error){
        console.log(error.message);
        res.status(500).json({
            msg: error.message
        });
    }
    
});

router.get('/', async (req,res) => {
    try{
       const books = await Book.findAll();
  
       return res.status(200).json({
        count: books.length,
        data: books
       });
    } catch(error){
        console.log(error.message);
        res.status(500).json({ msg: error.message});
    }
});

router.get('/:id',async(req,res)=>{
    try{
        const { id } = req.params;
        const book = await Book.findByPk(id);
        

        if (!book) {
            return res.status(404).json({
                msg: "Book not found"
            });
        }
        return res.status(200).json({
            data: book
        });
    }catch(error){
        console.log(error.message);
        res.status(500).send({ msg: error.message });
    }
});

router.put('/:id', authenticateToken, isAdmin, async(req,res) => {
    try{
        if(!req.body.title || !req.body.author || !req.body.publishYear){
            return res.status(400).json({
               msg: "Send all required fields"
            });
           } 

           const { id } = req.params;

           const updateData = {
               title: req.body.title,
               author: req.body.author,
               publishYear: req.body.publishYear,
               ...(req.body.price !== undefined && { price: req.body.price }),
               ...(req.body.category && { category: req.body.category }),
               ...(req.body.rating !== undefined && { rating: req.body.rating }),
               ...(req.body.description && { description: req.body.description }),
               ...(req.body.image_url && { image_url: req.body.image_url }),
           };
           
           const [updatedRowsCount] = await Book.update(updateData, {
               where: { id: id }
           });

           if(updatedRowsCount === 0){
            return res.status(404).json({
               msg: "Book not found"
            });
           }
           return res.status(200).json({ msg: "Book Updated successfully"});
    }catch(error){
        console.log(error.message);
        res.status(500).send({ msg: error.message });
    }
});

router.delete('/:id', authenticateToken, isAdmin, async(req,res) => {
    try{
        const { id } = req.params;

        const deletedRowsCount = await Book.destroy({
            where: { id: id }
        });

        if(deletedRowsCount === 0){
            return res.status(404).json({
               msg: "Book not found"
            });
        }
        return res.status(200).json({ msg: "Book Deleted successfully"});   
}catch(error){
    console.log(error.message);
    res.status(500).send({ msg: error.message });
}
});

export default router;