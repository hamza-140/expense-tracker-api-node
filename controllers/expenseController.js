import { PrismaClient } from "../generated/prisma/index.js";

const prisma = new PrismaClient();

const getExpenses = async (req, res) => {
  try {
    const userId = req.user.id;

    const expenses = await prisma.expense.findMany({
      where: { userId },
    });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const getExpense = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const expense = await prisma.expense.findFirst({
      where: { id, userId },
    });

    if (!expense) {
      return res
        .status(404)
        .json({ error: "Expense not found or unauthorized" });
    }

    res.json(expense);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const createExpense = async (req, res) => {
  try {
    const { title, amount } = req.body;
    const userId = req.user.id;

    if (!title || !amount) {
      return res.status(400).json({
        error: "Title and amount are required",
      });
    }

    const expense = await prisma.expense.create({
      data: { title, amount, userId },
    });

    res.status(201).json({
      message: "Expense created",
      expense,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const updateExpense = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const { title, amount } = req.body;

    const existing = await prisma.expense.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return res.status(404).json({
        error: "Expense not found or unauthorized",
      });
    }

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        amount: amount ?? existing.amount,
      },
    });

    res.json({
      message: "Expense updated",
      expense,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const existing = await prisma.expense.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return res.status(404).json({
        error: "Expense not found or unauthorized",
      });
    }

    await prisma.expense.delete({ where: { id } });

    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export { getExpenses, getExpense, createExpense, updateExpense, deleteExpense };
