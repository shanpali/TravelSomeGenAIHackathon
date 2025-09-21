import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Download,
  Users,
  Calculator,
  TrendingUp,
  PieChart,
  Receipt,
  MapPin,
  Calendar,
  Tag,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  PlusCircle,
  UserPlus,
  Settings
} from 'lucide-react';
import toast from 'react-hot-toast';
import { expenseService, Expense, User, TripExpenseSummary, ExpenseCategory } from '../services/expenseService';
import { tripPlans } from '../database/database';

export const ExpenseTrackerPage: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showSettleUp, setShowSettleUp] = useState(false);
  const [activeTab, setActiveTab] = useState<'expenses' | 'summary' | 'settle'>('expenses');
  const [summary, setSummary] = useState<TripExpenseSummary | null>(null);
  const [customPlace, setCustomPlace] = useState<string>('');
  const [useCustomPlace, setUseCustomPlace] = useState<boolean>(false);

  useEffect(() => {
    loadData();
  }, [selectedTrip]);

  const loadData = async () => {
    const allExpenses = expenseService.getAllExpenses();
    const allUsers = expenseService.getAllUsers();
    const allCategories = expenseService.getCategories();
    const allTrips = await tripPlans.getAll();

    setExpenses(allExpenses);
    setUsers(allUsers);
    setCategories(allCategories);
    setTrips(allTrips);

    if (selectedTrip !== 'all') {
      const tripSummary = expenseService.getTripExpenseSummary(selectedTrip);
      setSummary(tripSummary);
    }
  };

  const filteredExpenses = expenses.filter(expense => {
    let matchesTrip = false;
    
    if (selectedTrip === 'all') {
      matchesTrip = true;
    } else if (selectedTrip === 'custom') {
      // For custom places, check if the expense has a custom place tag or location
      matchesTrip = (expense.tags?.some(tag => 
        tag.toLowerCase().includes(customPlace.toLowerCase())
      ) || false) || 
      (expense.location && expense.location.toLowerCase().includes(customPlace.toLowerCase())) || false;
    } else {
      matchesTrip = expense.tripId === selectedTrip;
    }
    
    const matchesSearch = searchQuery === '' || 
      expense.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTrip && matchesSearch;
  });

  const handleAddExpense = (expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newExpense = expenseService.addExpense(expenseData);
    setExpenses(prev => [...prev, newExpense]);
    toast.success('Expense added successfully!');
    setShowAddExpense(false);
  };

  const handleDeleteExpense = (id: string) => {
    if (expenseService.deleteExpense(id)) {
      setExpenses(prev => prev.filter(expense => expense.id !== id));
      toast.success('Expense deleted successfully!');
    } else {
      toast.error('Failed to delete expense');
    }
  };

  const handleAddUser = (userData: Omit<User, 'id'>) => {
    const newUser = expenseService.addUser(userData);
    setUsers(prev => [...prev, newUser]);
    toast.success('User added successfully!');
    setShowAddUser(false);
  };

  const getSettleUpSuggestions = () => {
    if (selectedTrip === 'all') return [];
    return expenseService.getSettleUpSuggestions(selectedTrip);
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.icon || '📝';
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || '#6B7280';
  };

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown User';
  };

  const getUserColor = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user?.color || '#6B7280';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Expense Tracker</h1>
              <div className="flex items-center space-x-2">
                <Calculator className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-gray-500">Split expenses like Splitwise</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowAddUser(true)}
                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add User</span>
              </button>
              <button
                onClick={() => setShowAddExpense(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Expense</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Trip/Place Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Trip or Enter Custom Place</label>
          <div className="flex flex-col space-y-3">
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="placeType"
                  checked={!useCustomPlace}
                  onChange={() => setUseCustomPlace(false)}
                  className="mr-2"
                />
                <span>Use Existing Trip</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="placeType"
                  checked={useCustomPlace}
                  onChange={() => setUseCustomPlace(true)}
                  className="mr-2"
                />
                <span>Custom Place</span>
              </label>
            </div>
            
            {!useCustomPlace ? (
              <select
                value={selectedTrip}
                onChange={(e) => setSelectedTrip(e.target.value)}
                className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Expenses</option>
                {trips.map(trip => (
                  <option key={trip.id} value={trip.id}>
                    {trip.destination} ({new Date(trip.startDate).toLocaleDateString()})
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customPlace}
                  onChange={(e) => setCustomPlace(e.target.value)}
                  placeholder="Enter place name (e.g., Mumbai Office, Delhi Meeting, etc.)"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => {
                    if (customPlace.trim()) {
                      setSelectedTrip('custom');
                      toast.success(`Now tracking expenses for: ${customPlace}`);
                    }
                  }}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Start Tracking
                </button>
              </div>
            )}
          </div>
          
          {/* Custom Places Quick Access */}
          {useCustomPlace && customPlace && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-blue-700">
                    Currently tracking: {customPlace}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setUseCustomPlace(false);
                    setCustomPlace('');
                    setSelectedTrip('all');
                  }}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  Change Place
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Total Amount Display */}
        {selectedTrip !== 'all' && (
          <div className="mb-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    {selectedTrip === 'custom' ? 'Custom Place Total' : 'Trip Total'}
                  </h2>
                  <p className="text-blue-100">
                    {selectedTrip === 'custom' 
                      ? customPlace || 'Custom Place'
                      : trips.find(t => t.id === selectedTrip)?.destination || 'Selected Trip'
                    }
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold">
                    {formatCurrency(filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0))}
                  </div>
                  <div className="text-blue-100 mt-1">
                    {filteredExpenses.length} expenses
                  </div>
                </div>
              </div>
              
              {/* Individual Shares */}
              {users.length > 0 && (
                <div className="mt-6 pt-6 border-t border-blue-400">
                  <h3 className="text-lg font-semibold mb-3">Individual Shares</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {users.map(user => {
                      const userExpenses = filteredExpenses.filter(expense => 
                        expense.participants.includes(user.id)
                      );
                      const userTotal = userExpenses.reduce((sum, expense) => {
                        const share = expense.amount / expense.participants.length;
                        return sum + share;
                      }, 0);
                      const userPaid = filteredExpenses
                        .filter(expense => expense.paidBy === user.id)
                        .reduce((sum, expense) => sum + expense.amount, 0);
                      const balance = userPaid - userTotal;
                      
                      return (
                        <div key={user.id} className="bg-white bg-opacity-20 rounded-lg p-4">
                          <div className="flex items-center space-x-3 mb-2">
                            <div 
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold"
                              style={{ backgroundColor: user.color }}
                            >
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold">{user.name}</span>
                          </div>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-blue-100">Owes:</span>
                              <span className="font-medium">{formatCurrency(userTotal)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-100">Paid:</span>
                              <span className="font-medium">{formatCurrency(userPaid)}</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-blue-300">
                              <span className="font-semibold">
                                {balance > 0 ? 'Gets back:' : 'Balance:'}
                              </span>
                              <span className={`font-bold ${balance >= 0 ? 'text-green-200' : 'text-red-200'}`}>
                                {formatCurrency(Math.abs(balance))}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'expenses', name: 'Expenses', icon: Receipt },
                { id: 'summary', name: 'Summary', icon: PieChart },
                { id: 'settle', name: 'Settle Up', icon: CheckCircle }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Search and Filter */}
        {activeTab === 'expenses' && (
          <div className="mb-6 flex items-center space-x-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <button className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
              <Filter className="w-4 h-4" />
              <span>Filter</span>
            </button>
          </div>
        )}

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'expenses' && (
            <motion.div
              key="expenses"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Expenses List */}
              <div className="space-y-4">
                {filteredExpenses.length === 0 ? (
                  <div className="text-center py-12">
                    <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses found</h3>
                    <p className="text-gray-500 mb-4">Start by adding your first expense</p>
                    <button
                      onClick={() => setShowAddExpense(true)}
                      className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Expense</span>
                    </button>
                  </div>
                ) : (
                  filteredExpenses.map(expense => (
                    <motion.div
                      key={expense.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
                            style={{ backgroundColor: getCategoryColor(expense.category) }}
                          >
                            {getCategoryIcon(expense.category)}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900">{expense.description}</h3>
                            <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(expense.date).toLocaleDateString()}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Users className="w-3 h-3" />
                                <span>{expense.participants.length} people</span>
                              </span>
                              {expense.location && (
                                <span className="flex items-center space-x-1">
                                  <MapPin className="w-3 h-3" />
                                  <span>{expense.location}</span>
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                              <span className="text-sm text-gray-600">
                                Paid by <span className="font-medium" style={{ color: getUserColor(expense.paidBy) }}>
                                  {getUserName(expense.paidBy)}
                                </span>
                              </span>
                              <span className="text-sm text-gray-400">•</span>
                              <span className="text-sm text-gray-600">
                                Split {expense.splitType === 'equal' ? 'equally' : expense.splitType}
                              </span>
                            </div>
                            {expense.tags.length > 0 && (
                              <div className="flex items-center space-x-1 mt-2">
                                <Tag className="w-3 h-3 text-gray-400" />
                                <div className="flex space-x-1">
                                  {expense.tags.map(tag => (
                                    <span
                                      key={tag}
                                      className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-gray-900">
                            {formatCurrency(expense.amount)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatCurrency(expense.amount / expense.participants.length)} per person
                          </div>
                          
                          {/* Participant breakdown */}
                          <div className="mt-2 text-xs text-gray-400">
                            <div className="flex items-center justify-end space-x-1 mb-1">
                              <Users className="w-3 h-3" />
                              <span>Split between:</span>
                            </div>
                            <div className="flex items-center justify-end space-x-1">
                              {expense.participants.slice(0, 3).map(participantId => {
                                const participant = users.find(u => u.id === participantId);
                                return (
                                  <div
                                    key={participantId}
                                    className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                                    style={{ backgroundColor: participant?.color || '#6B7280' }}
                                    title={participant?.name || 'Unknown'}
                                  >
                                    {participant?.name.charAt(0).toUpperCase() || '?'}
                                  </div>
                                );
                              })}
                              {expense.participants.length > 3 && (
                                <span className="text-xs text-gray-400">
                                  +{expense.participants.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 mt-2">
                            <button
                              onClick={() => {/* Edit expense */}}
                              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(expense.id)}
                              className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {selectedTrip !== 'all' ? (
                <div className="space-y-6">
                  {/* Payment Summary - Who needs to pay whom */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span>Payment Summary</span>
                    </h3>
                    {(() => {
                      const userBalances = users.map(user => {
                        const userExpenses = filteredExpenses.filter(expense => 
                          expense.participants.includes(user.id)
                        );
                        const userTotal = userExpenses.reduce((sum, expense) => {
                          const share = expense.amount / expense.participants.length;
                          return sum + share;
                        }, 0);
                        const userPaid = filteredExpenses
                          .filter(expense => expense.paidBy === user.id)
                          .reduce((sum, expense) => sum + expense.amount, 0);
                        const balance = userPaid - userTotal;
                        
                        return { user, balance };
                      });

                      const creditors = userBalances.filter(u => u.balance > 0).sort((a, b) => b.balance - a.balance);
                      const debtors = userBalances.filter(u => u.balance < 0).sort((a, b) => a.balance - b.balance);

                      if (creditors.length === 0 && debtors.length === 0) {
                        return (
                          <div className="text-center py-8">
                            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                            <h4 className="text-lg font-medium text-gray-900 mb-2">All settled up!</h4>
                            <p className="text-gray-500">No outstanding balances for this trip</p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-4">
                          {creditors.map(creditor => {
                            let remainingCredit = creditor.balance;
                            const payments = [];
                            
                            for (const debtor of debtors) {
                              if (remainingCredit <= 0) break;
                              if (debtor.balance >= 0) continue;
                              
                              const paymentAmount = Math.min(remainingCredit, Math.abs(debtor.balance));
                              payments.push({
                                from: debtor.user,
                                to: creditor.user,
                                amount: paymentAmount
                              });
                              
                              remainingCredit -= paymentAmount;
                              debtor.balance += paymentAmount;
                            }
                            
                            return payments.map((payment, index) => (
                              <div key={`${creditor.user.id}-${index}`} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center space-x-4">
                                  <div className="flex items-center space-x-2">
                                    <div 
                                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                                      style={{ backgroundColor: payment.from.color }}
                                    >
                                      {payment.from.name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="font-medium text-gray-900">{payment.from.name}</span>
                                  </div>
                                  <ArrowLeft className="w-4 h-4 text-gray-400" />
                                  <div className="flex items-center space-x-2">
                                    <div 
                                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                                      style={{ backgroundColor: payment.to.color }}
                                    >
                                      {payment.to.name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="font-medium text-gray-900">{payment.to.name}</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-bold text-gray-900">
                                    {formatCurrency(payment.amount)}
                                  </div>
                                  <div className="text-sm text-gray-500">Payment needed</div>
                                </div>
                              </div>
                            ));
                          }).flat()}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Total Expenses */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0))}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-blue-600" />
                        </div>
                      </div>
                    </div>

                    {/* Participants */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Participants</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {users.length}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-green-600" />
                        </div>
                      </div>
                    </div>

                    {/* Average per Person */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Avg per Person</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0) / Math.max(users.length, 1))}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                          <Calculator className="w-6 h-6 text-purple-600" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expenses by Category */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Expenses by Category</h3>
                    <div className="space-y-3">
                      {(() => {
                        const categoryTotals: { [key: string]: number } = {};
                        filteredExpenses.forEach(expense => {
                          categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
                        });
                        
                        const totalAmount = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);
                        
                        return Object.entries(categoryTotals)
                          .sort(([,a], [,b]) => b - a)
                          .map(([category, amount]) => {
                            const categoryInfo = categories.find(c => c.id === category);
                            const percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0;
                            
                            return (
                              <div key={category} className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                                    style={{ backgroundColor: categoryInfo?.color || '#6B7280' }}
                                  >
                                    {categoryInfo?.icon || '📝'}
                                  </div>
                                  <span className="font-medium text-gray-900">
                                    {categoryInfo?.name || category}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-3">
                                  <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div
                                      className="h-2 rounded-full"
                                      style={{
                                        width: `${percentage}%`,
                                        backgroundColor: categoryInfo?.color || '#6B7280'
                                      }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium text-gray-900 w-20 text-right">
                                    {formatCurrency(amount)}
                                  </span>
                                </div>
                              </div>
                            );
                          });
                      })()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No trip selected</h3>
                  <p className="text-gray-500">Select a trip to view expense summary</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'settle' && (
            <motion.div
              key="settle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {selectedTrip !== 'all' ? (
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Settle Up Suggestions</h3>
                    {getSettleUpSuggestions().length > 0 ? (
                      <div className="space-y-3">
                        {getSettleUpSuggestions().map((suggestion, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                <ArrowLeft className="w-4 h-4 text-red-600" />
                              </div>
                              <span className="font-medium text-gray-900">
                                {getUserName(suggestion.from)} owes {getUserName(suggestion.to)}
                              </span>
                            </div>
                            <span className="text-lg font-semibold text-gray-900">
                              {formatCurrency(suggestion.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                        <h4 className="text-lg font-medium text-gray-900 mb-2">All settled up!</h4>
                        <p className="text-gray-500">No outstanding balances for this trip</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a trip</h3>
                  <p className="text-gray-500">Choose a specific trip to view settle up suggestions</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Expense Modal */}
      {showAddExpense && (
        <AddExpenseModal
          onClose={() => setShowAddExpense(false)}
          onSave={handleAddExpense}
          users={users}
          categories={categories}
          trips={trips}
          selectedTrip={selectedTrip}
          customPlace={customPlace}
          useCustomPlace={useCustomPlace}
        />
      )}

      {/* Add User Modal */}
      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onSave={handleAddUser}
        />
      )}
    </div>
  );
};

// Add Expense Modal Component
const AddExpenseModal: React.FC<{
  onClose: () => void;
  onSave: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  users: User[];
  categories: ExpenseCategory[];
  trips: any[];
  selectedTrip: string;
  customPlace?: string;
  useCustomPlace?: boolean;
}> = ({ onClose, onSave, users, categories, trips, selectedTrip, customPlace = '', useCustomPlace = false }) => {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'food',
    paidBy: users[0]?.id || '',
    participants: [users[0]?.id || ''],
    splitType: 'equal' as 'equal' | 'exact' | 'percentage',
    date: new Date().toISOString().split('T')[0],
    location: useCustomPlace ? customPlace : '',
    tags: useCustomPlace ? customPlace : '',
    tripId: selectedTrip === 'all' ? trips[0]?.id || '' : selectedTrip
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prepare tags array
    let tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    
    // If using custom place, add it as a tag if not already present
    if (useCustomPlace && customPlace && !tags.some(tag => tag.toLowerCase() === customPlace.toLowerCase())) {
      tags.unshift(customPlace);
    }
    
    const expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'> = {
      description: formData.description,
      amount: parseFloat(formData.amount),
      currency: 'INR',
      category: formData.category,
      paidBy: formData.paidBy,
      participants: formData.participants,
      splitType: formData.splitType,
      date: formData.date,
      location: formData.location || undefined,
      tags: tags,
      tripId: formData.tripId || undefined
    };

    onSave(expenseData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Add Expense</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Paid by</label>
              <select
                value={formData.paidBy}
                onChange={(e) => setFormData(prev => ({ ...prev, paidBy: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Participants</label>
              <div className="space-y-2">
                {formData.participants.map((participant, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <select
                      value={participant}
                      onChange={(e) => {
                        const newParticipants = [...formData.participants];
                        newParticipants[index] = e.target.value;
                        setFormData(prev => ({ ...prev, participants: newParticipants }));
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {users.map(user => (
                        <option key={user.id} value={user.id}>{user.name}</option>
                      ))}
                    </select>
                    {formData.participants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newParticipants = formData.participants.filter((_, i) => i !== index);
                          setFormData(prev => ({ ...prev, participants: newParticipants }));
                        }}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ 
                    ...prev, 
                    participants: [...prev.participants, users[0]?.id || ''] 
                  }))}
                  className="flex items-center space-x-2 text-blue-500 hover:text-blue-700"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add participant</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={useCustomPlace ? customPlace : "Optional"}
                  disabled={useCustomPlace}
                />
                {useCustomPlace && (
                  <p className="text-xs text-gray-500 mt-1">
                    Location set to: {customPlace}
                  </p>
                )}
              </div>
            </div>

            {/* Trip Selection - Only show if not using custom place */}
            {!useCustomPlace && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trip (Optional)</label>
                <select
                  value={formData.tripId}
                  onChange={(e) => setFormData(prev => ({ ...prev, tripId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">No specific trip</option>
                  {trips.map(trip => (
                    <option key={trip.id} value={trip.id}>
                      {trip.destination} ({new Date(trip.startDate).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder={useCustomPlace ? `e.g., ${customPlace}, work, meeting` : "Comma separated tags"}
              />
              {useCustomPlace && (
                <p className="text-xs text-gray-500 mt-1">
                  Custom place "{customPlace}" will be automatically added as a tag
                </p>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add Expense
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

// Add User Modal Component
const AddUserModal: React.FC<{
  onClose: () => void;
  onSave: (user: Omit<User, 'id'>) => void;
}> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    color: '#3B82F6'
  });

  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
    '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Add User</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
              <div className="flex space-x-2">
                {colors.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, color }))}
                    className={`w-8 h-8 rounded-full border-2 ${
                      formData.color === color ? 'border-gray-900' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add User
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
