
'use client';

import { useState, useEffect } from 'react';

interface Expense {
  id: string;
  date: string;
  amount: number;
  category: string;
  description: string;
}

interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'lend' | 'borrow';
  personName: string;
  reason: string;
  isReturned: boolean;
}

const defaultCategories = [
  'Tea', 'Breakfast', 'Lunch', 'Dinner', 'Travel', 
  'Stationery', 'Exam Fee', 'Other Essentials'
];

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Tea');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [categories, setCategories] = useState<string[]>(defaultCategories);
  const [activeTab, setActiveTab] = useState('add');
  const [showCustomCategoryInput, setShowCustomCategoryInput] = useState(false);

  // Transaction form states
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionType, setTransactionType] = useState<'lend' | 'borrow'>('lend');
  const [personName, setPersonName] = useState('');
  const [reason, setReason] = useState('');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    const savedCategories = localStorage.getItem('categories');
    const savedTransactions = localStorage.getItem('transactions');
    
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
    
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    }

    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addCustomCategory = () => {
    if (customCategory.trim() && !categories.includes(customCategory.trim())) {
      const newCategories = [...categories, customCategory.trim()];
      setCategories(newCategories);
      setCategory(customCategory.trim());
      setCustomCategory('');
      setShowCustomCategoryInput(false);
    }
  };

  const addExpense = () => {
    if (!amount || parseFloat(amount) <= 0) return;

    const newExpense: Expense = {
      id: Date.now().toString(),
      date: selectedDate,
      amount: parseFloat(amount),
      category,
      description: description || category
    };

    setExpenses(prev => [...prev, newExpense]);
    setAmount('');
    setDescription('');
  };

  const addTransaction = () => {
    if (!transactionAmount || parseFloat(transactionAmount) <= 0 || !personName.trim()) return;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: transactionDate,
      amount: parseFloat(transactionAmount),
      type: transactionType,
      personName: personName.trim(),
      reason: reason.trim() || (transactionType === 'lend' ? 'Money lent' : 'Money borrowed'),
      isReturned: false
    };

    setTransactions(prev => [...prev, newTransaction]);
    setTransactionAmount('');
    setPersonName('');
    setReason('');
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(exp => exp.id !== id));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(trans => trans.id !== id));
  };

  const toggleTransactionStatus = (id: string) => {
    setTransactions(prev => 
      prev.map(trans => 
        trans.id === id ? { ...trans, isReturned: !trans.isReturned } : trans
      )
    );
  };

  // Calculate total expenses
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Calculate lending/borrowing totals
  const totalLent = transactions.filter(t => t.type === 'lend' && !t.isReturned).reduce((sum, t) => sum + t.amount, 0);
  const totalBorrowed = transactions.filter(t => t.type === 'borrow' && !t.isReturned).reduce((sum, t) => sum + t.amount, 0);

  // Calculate day-wise totals
  const dayWiseTotals = expenses.reduce((acc, exp) => {
    const date = exp.date;
    acc[date] = (acc[date] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Calculate month-wise totals
  const monthWiseTotals = expenses.reduce((acc, exp) => {
    const month = exp.date.substring(0, 7);
    acc[month] = (acc[month] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Calculate category-wise totals
  const categoryTotals = categories.map(cat => {
    const total = expenses
      .filter(exp => exp.category === cat)
      .reduce((sum, exp) => sum + exp.amount, 0);
    return { category: cat, total };
  });

  // Get recent expenses
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  // Get recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  // Get sorted day-wise data
  const sortedDayWise = Object.entries(dayWiseTotals)
    .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
    .slice(0, 15);

  // Get sorted month-wise data
  const sortedMonthWise = Object.entries(monthWiseTotals)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 12);

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Daily Expense Tracker</h1>
          <p className="text-sm sm:text-base text-gray-600">Track your daily expenses in Indian Rupees</p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-4 sm:mb-6">
          <div className="flex border-b overflow-x-auto">
            <button
              onClick={() => setActiveTab('add')}
              className={`px-3 sm:px-6 py-3 sm:py-4 font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base ${
                activeTab === 'add' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Add Expense
            </button>
            <button
              onClick={() => setActiveTab('money')}
              className={`px-3 sm:px-6 py-3 sm:py-4 font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base ${
                activeTab === 'money' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Lend/Borrow
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-3 sm:px-6 py-3 sm:py-4 font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base ${
                activeTab === 'summary' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveTab('daywise')}
              className={`px-3 sm:px-6 py-3 sm:py-4 font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base ${
                activeTab === 'daywise' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Day-wise
            </button>
            <button
              onClick={() => setActiveTab('monthwise')}
              className={`px-3 sm:px-6 py-3 sm:py-4 font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base ${
                activeTab === 'monthwise' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Month-wise
            </button>
          </div>

          {/* Add Expense Tab */}
          {activeTab === 'add' && (
            <div className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4">Add New Expense</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <div className="flex gap-2">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="flex-1 p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8 text-sm"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => setShowCustomCategoryInput(!showCustomCategoryInput)}
                      className="px-2 sm:px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                      title="Add custom category"
                    >
                      <i className="ri-add-line w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center"></i>
                    </button>
                  </div>
                  {showCustomCategoryInput && (
                    <div className="flex gap-2 mt-2">
                      <input
                        type="text"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        placeholder="Enter custom category"
                        className="flex-1 p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={addCustomCategory}
                        className="px-2 sm:px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap text-xs sm:text-sm"
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional description"
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
              <button
                onClick={addExpense}
                className="mt-4 bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base"
              >
                Add Expense
              </button>
            </div>
          )}

          {/* Lend/Borrow Tab */}
          {activeTab === 'money' && (
            <div className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4">Lend/Borrow Money</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value as 'lend' | 'borrow')}
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-8 text-sm"
                  >
                    <option value="lend">Lend Money</option>
                    <option value="borrow">Borrow Money</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    value={transactionAmount}
                    onChange={(e) => setTransactionAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Person Name</label>
                  <input
                    type="text"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder="Enter person's name"
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional reason"
                    className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
              <button
                onClick={addTransaction}
                className="mt-4 bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-700 transition-colors font-medium whitespace-nowrap cursor-pointer text-sm sm:text-base"
              >
                Add {transactionType === 'lend' ? 'Lending' : 'Borrowing'} Record
              </button>

              {/* Recent Transactions */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {recentTransactions.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No transactions recorded yet</p>
                  ) : (
                    recentTransactions.map(transaction => (
                      <div key={transaction.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-3 bg-gray-50 rounded-lg gap-2">
                        <div className="flex-1">
                          <div className="font-medium flex items-center gap-2">
                            <span className={`inline-block w-2 h-2 rounded-full ${
                              transaction.type === 'lend' ? 'bg-red-500' : 'bg-green-500'
                            }`}></span>
                            {transaction.type === 'lend' ? 'Lent to' : 'Borrowed from'} {transaction.personName}
                            {transaction.isReturned && (
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">Returned</span>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">
                            {transaction.reason} • {new Date(transaction.date).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end space-x-3">
                          <span className={`font-semibold ${transaction.type === 'lend' ? 'text-red-600' : 'text-green-600'}`}>
                            {transaction.type === 'lend' ? '-' : '+'}₹{transaction.amount.toFixed(2)}
                          </span>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => toggleTransactionStatus(transaction.id)}
                              className={`text-xs px-2 py-1 rounded cursor-pointer whitespace-nowrap ${
                                transaction.isReturned 
                                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                                  : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              }`}
                            >
                              {transaction.isReturned ? 'Mark Pending' : 'Mark Returned'}
                            </button>
                            <button
                              onClick={() => deleteTransaction(transaction.id)}
                              className="text-red-500 hover:text-red-700 cursor-pointer"
                              title="Delete transaction"
                            >
                              <i className="ri-delete-bin-line w-4 h-4 flex items-center justify-center"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold mb-4">Financial Summary</h2>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-red-100 to-orange-100 p-4 sm:p-6 rounded-lg">
                      <div className="text-2xl sm:text-3xl font-bold text-red-600">₹{totalExpenses.toFixed(2)}</div>
                      <div className="text-gray-700 text-sm sm:text-base">Total Expenses</div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-2">
                        {expenses.length} transactions recorded
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gradient-to-r from-red-100 to-pink-100 p-4 rounded-lg">
                        <div className="text-lg sm:text-xl font-bold text-red-600">₹{totalLent.toFixed(2)}</div>
                        <div className="text-gray-700 text-xs sm:text-sm">Money Lent</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {transactions.filter(t => t.type === 'lend' && !t.isReturned).length} pending
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-lg">
                        <div className="text-lg sm:text-xl font-bold text-green-600">₹{totalBorrowed.toFixed(2)}</div>
                        <div className="text-gray-700 text-xs sm:text-sm">Money Borrowed</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {transactions.filter(t => t.type === 'borrow' && !t.isReturned).length} pending
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <h3 className="font-semibold mb-3 mt-6">Category Breakdown</h3>
                  <div className="space-y-3">
                    {categoryTotals
                      .filter(cat => cat.total > 0)
                      .sort((a, b) => b.total - a.total)
                      .map(cat => {
                        const percentage = totalExpenses > 0 ? (cat.total / totalExpenses) * 100 : 0;
                        return (
                          <div key={cat.category} className="space-y-1">
                            <div className="flex justify-between text-xs sm:text-sm">
                              <span>{cat.category}</span>
                              <span>₹{cat.total.toFixed(2)} ({percentage.toFixed(1)}%)</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })
                    }
                  </div>
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-semibold mb-4">Recent Expenses</h2>
                  <div className="space-y-3 max-h-80 sm:max-h-96 overflow-y-auto">
                    {recentExpenses.length === 0 ? (
                      <p className="text-gray-500 text-center py-4 text-sm">No expenses added yet</p>
                    ) : (
                      recentExpenses.map(expense => (
                        <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate text-sm">{expense.description}</div>
                            <div className="text-xs sm:text-sm text-gray-600">
                              {expense.category} • {new Date(expense.date).toLocaleDateString('en-IN')}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 sm:space-x-3 ml-2">
                            <span className="font-semibold text-red-600 text-sm">₹{expense.amount.toFixed(2)}</span>
                            <button
                              onClick={() => deleteExpense(expense.id)}
                              className="text-red-500 hover:text-red-700 cursor-pointer"
                              title="Delete expense"
                            >
                              <i className="ri-delete-bin-line w-4 h-4 flex items-center justify-center"></i>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Day-wise Tab */}
          {activeTab === 'daywise' && (
            <div className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4">Day-wise Expenses</h2>
              <div className="space-y-3 max-h-80 sm:max-h-96 overflow-y-auto">
                {sortedDayWise.length === 0 ? (
                  <p className="text-gray-500 text-center py-4 text-sm">No expenses recorded yet</p>
                ) : (
                  sortedDayWise.map(([date, total]) => (
                    <div key={date} className="flex justify-between items-center p-3 sm:p-4 bg-white border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-medium text-sm sm:text-base">{new Date(date).toLocaleDateString('en-IN', { 
                          weekday: 'short', 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}</div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          {expenses.filter(exp => exp.date === date).length} transactions
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-red-600 text-sm sm:text-base">₹{total.toFixed(2)}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Month-wise Tab */}
          {activeTab === 'monthwise' && (
            <div className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4">Month-wise Expenses</h2>
              <div className="space-y-3 max-h-80 sm:max-h-96 overflow-y-auto">
                {sortedMonthWise.length === 0 ? (
                  <p className="text-gray-500 text-center py-4 text-sm">No expenses recorded yet</p>
                ) : (
                  sortedMonthWise.map(([month, total]) => {
                    const monthExpenses = expenses.filter(exp => exp.date.startsWith(month));
                    const daysInMonth = new Date(parseInt(month.split('-')[0]), parseInt(month.split('-')[1]), 0).getDate();
                    const avgPerDay = total / daysInMonth;
                    
                    return (
                      <div key={month} className="p-3 sm:p-4 bg-white border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <div className="font-medium text-sm sm:text-base">{new Date(month + '-01').toLocaleDateString('en-IN', { 
                              year: 'numeric', 
                              month: 'long' 
                            })}</div>
                            <div className="text-xs sm:text-sm text-gray-600">
                              {monthExpenses.length} transactions • ₹{avgPerDay.toFixed(2)} avg/day
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-red-600 text-sm sm:text-base">₹{total.toFixed(2)}</div>
                          </div>
                        </div>
                        
                        {/* Month breakdown by category */}
                        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                          {categories
                            .map(cat => ({
                              category: cat,
                              total: monthExpenses.filter(exp => exp.category === cat).reduce((sum, exp) => sum + exp.amount, 0)
                            }))
                            .filter(item => item.total > 0)
                            .sort((a, b) => b.total - a.total)
                            .slice(0, 4)
                            .map(item => (
                              <div key={item.category} className="flex justify-between text-gray-600">
                                <span className="truncate pr-2">{item.category}:</span>
                                <span>₹{item.total.toFixed(0)}</span>
                              </div>
                            ))
                          }
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
