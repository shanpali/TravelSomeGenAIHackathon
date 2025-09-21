export interface Expense {
  id: string;
  tripId?: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  paidBy: string;
  participants: string[];
  splitType: 'equal' | 'exact' | 'percentage';
  splitDetails?: { [userId: string]: number };
  date: string;
  location?: string;
  receipt?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
}

export interface TripExpenseSummary {
  tripId: string;
  totalExpenses: number;
  totalParticipants: number;
  expensesByCategory: { [category: string]: number };
  expensesByUser: { [userId: string]: { paid: number; owes: number; balance: number } };
  recentExpenses: Expense[];
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

class ExpenseService {
  private static instance: ExpenseService;
  private expenses: Expense[] = [];
  private users: User[] = [];
  private categories: ExpenseCategory[] = [
    { id: 'food', name: 'Food & Dining', icon: '🍽️', color: '#FF6B6B' },
    { id: 'transport', name: 'Transportation', icon: '🚗', color: '#4ECDC4' },
    { id: 'accommodation', name: 'Accommodation', icon: '🏨', color: '#45B7D1' },
    { id: 'activities', name: 'Activities', icon: '🎯', color: '#96CEB4' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#FFEAA7' },
    { id: 'entertainment', name: 'Entertainment', icon: '🎭', color: '#DDA0DD' },
    { id: 'utilities', name: 'Utilities', icon: '⚡', color: '#98D8C8' },
    { id: 'other', name: 'Other', icon: '📝', color: '#F7DC6F' }
  ];

  private constructor() {
    this.loadData();
  }

  static getInstance(): ExpenseService {
    if (!ExpenseService.instance) {
      ExpenseService.instance = new ExpenseService();
    }
    return ExpenseService.instance;
  }

  private loadData(): void {
    try {
      const savedExpenses = localStorage.getItem('travelsome_expenses');
      const savedUsers = localStorage.getItem('travelsome_users');
      
      if (savedExpenses) {
        this.expenses = JSON.parse(savedExpenses);
      }
      
      if (savedUsers) {
        this.users = JSON.parse(savedUsers);
      } else {
        // Add default user
        this.users = [{
          id: 'user_123',
          name: 'You',
          email: 'you@example.com',
          color: '#3B82F6'
        }];
        this.saveUsers();
      }
    } catch (error) {
      console.error('Error loading expense data:', error);
    }
  }

  private saveExpenses(): void {
    localStorage.setItem('travelsome_expenses', JSON.stringify(this.expenses));
  }

  private saveUsers(): void {
    localStorage.setItem('travelsome_users', JSON.stringify(this.users));
  }

  // Expense Management
  addExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Expense {
    const newExpense: Expense = {
      ...expense,
      id: `expense_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.expenses.push(newExpense);
    this.saveExpenses();
    return newExpense;
  }

  updateExpense(id: string, updates: Partial<Expense>): Expense | null {
    const index = this.expenses.findIndex(expense => expense.id === id);
    if (index === -1) return null;

    this.expenses[index] = {
      ...this.expenses[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.saveExpenses();
    return this.expenses[index];
  }

  deleteExpense(id: string): boolean {
    const index = this.expenses.findIndex(expense => expense.id === id);
    if (index === -1) return false;

    this.expenses.splice(index, 1);
    this.saveExpenses();
    return true;
  }

  getExpenseById(id: string): Expense | null {
    return this.expenses.find(expense => expense.id === id) || null;
  }

  getExpensesByTrip(tripId: string): Expense[] {
    return this.expenses.filter(expense => expense.tripId === tripId);
  }

  getAllExpenses(): Expense[] {
    return [...this.expenses];
  }

  // User Management
  addUser(user: Omit<User, 'id'>): User {
    const newUser: User = {
      ...user,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    this.users.push(newUser);
    this.saveUsers();
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) return null;

    this.users[index] = { ...this.users[index], ...updates };
    this.saveUsers();
    return this.users[index];
  }

  deleteUser(id: string): boolean {
    if (id === 'user_123') return false; // Cannot delete default user

    const index = this.users.findIndex(user => user.id === id);
    if (index === -1) return false;

    this.users.splice(index, 1);
    this.saveUsers();
    return true;
  }

  getUserById(id: string): User | null {
    return this.users.find(user => user.id === id) || null;
  }

  getAllUsers(): User[] {
    return [...this.users];
  }

  // Categories
  getCategories(): ExpenseCategory[] {
    return [...this.categories];
  }

  getCategoryById(id: string): ExpenseCategory | null {
    return this.categories.find(category => category.id === id) || null;
  }

  // Trip Expense Summary
  getTripExpenseSummary(tripId: string): TripExpenseSummary {
    const tripExpenses = this.getExpensesByTrip(tripId);
    const totalExpenses = tripExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Get all unique participants
    const allParticipants = new Set<string>();
    tripExpenses.forEach(expense => {
      allParticipants.add(expense.paidBy);
      expense.participants.forEach(participant => allParticipants.add(participant));
    });

    // Calculate expenses by category
    const expensesByCategory: { [category: string]: number } = {};
    tripExpenses.forEach(expense => {
      expensesByCategory[expense.category] = (expensesByCategory[expense.category] || 0) + expense.amount;
    });

    // Calculate expenses by user
    const expensesByUser: { [userId: string]: { paid: number; owes: number; balance: number } } = {};
    
    // Initialize user balances
    allParticipants.forEach(userId => {
      expensesByUser[userId] = { paid: 0, owes: 0, balance: 0 };
    });

    // Calculate what each user paid
    tripExpenses.forEach(expense => {
      expensesByUser[expense.paidBy].paid += expense.amount;
    });

    // Calculate what each user owes
    tripExpenses.forEach(expense => {
      const splitAmount = this.calculateSplitAmount(expense);
      expense.participants.forEach(participantId => {
        if (participantId !== expense.paidBy) {
          expensesByUser[participantId].owes += splitAmount;
        }
      });
    });

    // Calculate balances
    Object.keys(expensesByUser).forEach(userId => {
      expensesByUser[userId].balance = expensesByUser[userId].paid - expensesByUser[userId].owes;
    });

    return {
      tripId,
      totalExpenses,
      totalParticipants: allParticipants.size,
      expensesByCategory,
      expensesByUser,
      recentExpenses: tripExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)
    };
  }

  private calculateSplitAmount(expense: Expense): number {
    switch (expense.splitType) {
      case 'equal':
        return expense.amount / expense.participants.length;
      case 'exact':
        return expense.splitDetails?.[expense.participants[0]] || 0;
      case 'percentage':
        const percentage = expense.splitDetails?.[expense.participants[0]] || 0;
        return (expense.amount * percentage) / 100;
      default:
        return expense.amount / expense.participants.length;
    }
  }

  // Settle up calculations
  getSettleUpSuggestions(tripId: string): Array<{ from: string; to: string; amount: number }> {
    const summary = this.getTripExpenseSummary(tripId);
    const suggestions: Array<{ from: string; to: string; amount: number }> = [];
    
    const balances = Object.entries(summary.expensesByUser)
      .map(([userId, data]) => ({ userId, balance: data.balance }))
      .sort((a, b) => a.balance - b.balance);

    let i = 0;
    let j = balances.length - 1;

    while (i < j) {
      const debtor = balances[i];
      const creditor = balances[j];

      if (Math.abs(debtor.balance) < 0.01 && Math.abs(creditor.balance) < 0.01) break;

      const amount = Math.min(Math.abs(debtor.balance), creditor.balance);
      
      if (amount > 0.01) {
        suggestions.push({
          from: debtor.userId,
          to: creditor.userId,
          amount: Math.round(amount * 100) / 100
        });
      }

      debtor.balance += amount;
      creditor.balance -= amount;

      if (Math.abs(debtor.balance) < 0.01) i++;
      if (Math.abs(creditor.balance) < 0.01) j--;
    }

    return suggestions;
  }

  // Search and filter
  searchExpenses(query: string, tripId?: string): Expense[] {
    let filteredExpenses = tripId ? this.getExpensesByTrip(tripId) : this.expenses;
    
    if (!query) return filteredExpenses;

    const lowercaseQuery = query.toLowerCase();
    return filteredExpenses.filter(expense =>
      expense.description.toLowerCase().includes(lowercaseQuery) ||
      expense.category.toLowerCase().includes(lowercaseQuery) ||
      expense.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  getExpensesByDateRange(startDate: string, endDate: string, tripId?: string): Expense[] {
    let filteredExpenses = tripId ? this.getExpensesByTrip(tripId) : this.expenses;
    
    return filteredExpenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return expenseDate >= start && expenseDate <= end;
    });
  }

  // Statistics
  getTotalExpenses(tripId?: string): number {
    const expenses = tripId ? this.getExpensesByTrip(tripId) : this.expenses;
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  getAverageExpensePerDay(tripId?: string): number {
    const expenses = tripId ? this.getExpensesByTrip(tripId) : this.expenses;
    if (expenses.length === 0) return 0;

    const dates = expenses.map(expense => new Date(expense.date));
    const uniqueDays = new Set(dates.map(date => date.toDateString())).size;
    
    return this.getTotalExpenses(tripId) / uniqueDays;
  }

  getTopCategories(tripId?: string, limit: number = 5): Array<{ category: string; amount: number; percentage: number }> {
    const summary = tripId ? this.getTripExpenseSummary(tripId) : this.getTripExpenseSummary('all');
    const total = summary.totalExpenses;
    
    return Object.entries(summary.expensesByCategory)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, limit);
  }
}

// Export singleton instance
export const expenseService = ExpenseService.getInstance();
