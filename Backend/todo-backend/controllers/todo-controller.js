const Todo = require("../models/todo-model");

exports.addTodo = async (req, res) => {
  try {
    let response = await Todo.create(req.body);
    if (!response) {
      return res.json({
        status: false,
        message: "Todo creation failure",
        data: {},
      });
    }
    return res.json({
      status: true,
      message: "Todo creation success",
      data: response,
    });
  } catch (error) {
    console.log("error: add todo", error);
    return res.json({
      status: false,
      message: error.errorResponse.errmsg ?? "Something went wrong",
      data: {},
    });
  }
};

exports.todoList = async (req, res) => {
  try {
    const limit = req.query.limit;
    const skip = (req.query.page - 1) * limit;
    const [todoList, totalCount] = await Promise.all([
      Todo.find().skip(skip).limit(limit).sort({ _id: -1 }),
      Todo.countDocuments(),
    ]);
    if (todoList.length === 0) {
      return res.json({
        status: false,
        message: "No data found for todo list",
        data: {},
      });
    }
    return res.json({
      status: true,
      message: "Fetch todo list success",
      data: {
        result: todoList,
        totalCount: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.log("error: list todo", error);
    return res.json({
      status: false,
      message: error?.errorResponse?.errmsg ?? "Something went wrong",
      data: {},
    });
  }
};

exports.deleteTodo = async (req, res) => {
  try {
    console.log("req.param.id: ", req.params.id);
    let response = await Todo.findByIdAndDelete(req.params.id);
    console.log("response: ", response);
    if (!response) {
      return res.json({
        status: false,
        message: "Todo delete failure",
        data: {},
      });
    }
    return res.json({
      status: true,
      message: "Todo delete success",
      data: response,
    });
  } catch (error) {
    console.log("error: delete todo", error);
    return res.json({
      status: false,
      message: error.errorResponse.errmsg ?? "Something went wrong",
      data: {},
    });
  }
};

exports.editTodo = async (req, res) => {
  try {
    console.log("req.param.id: ", req.params.id);
    let response = await Todo.findByIdAndUpdate(
      { _id: req.params.id },
      req.body,
      { new: true },
    );
    console.log("response: ", response);
    if (!response) {
      return res.json({
        status: false,
        message: "Todo delete failure",
        data: {},
      });
    }
    return res.json({
      status: true,
      message: "Todo delete success",
      data: response,
    });
  } catch (error) {
    console.log("error: delete todo", error);
    return res.json({
      status: false,
      message: error.errorResponse.errmsg ?? "Something went wrong",
      data: {},
    });
  }
};
