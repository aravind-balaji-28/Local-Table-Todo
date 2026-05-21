var express = require('express');
var router = express.Router();
const todoController = require('../controllers/todo-controller')
/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.post("/addTodo" ,todoController.addTodo)
router.get("/todoList" ,todoController.todoList)
router.put("/editTodo/:id" ,todoController.editTodo)
router.delete("/deleteTodo/:id" ,todoController.deleteTodo)

module.exports = router;
