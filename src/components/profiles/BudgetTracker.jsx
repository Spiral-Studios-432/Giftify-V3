import React, { useState, useEffect, useMemo } from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertCircle, Target, PieChart } from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

import { useAuth } from '../../contexts/AuthContext';
import { recipientsService } from '../../services/recipientsService';
import { giftsService } from '../../services/giftsService';
import { notificationsService } from '../../services/notificationsService';

const BudgetTracker = ({ recipient, onUpdate }) => {
  const { user } = useAuth();
  const [budgetData, setBudgetData] = useState({
    allocated: recipient.budget || 0,
    spent: 0,
    remaining: recipient.budget || 0,
    overspendAlert: false
  });
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(recipient.budget?.toString() || '');
  const [timeRange, setTimeRange] = useState('year');

  // Fetch spending data
  const { data: spendingData } = useMemo(() => {
    // This would typically come from an API call
    return {
      data: {
        monthly: [
          { month: 'Jan', budget: 100, spent: 80 },
          { month: 'Feb', budget: 100, spent: 120 },
          { month: 'Mar', budget: 100, spent: 90 },
          { month: 'Apr', budget: 100, spent: 110 },
          { month: 'May', budget: 100, spent: 70 },
          { month: 'Jun', budget: 100, spent: 95 }
        ],
        byCategory: [
          { name: 'Electronics', value: 250, color: '#3B82F6' },
          { name: 'Clothing', value: 180, color: '#10B981' },
          { name: 'Books', value: 120, color: '#F59E0B' },
          { name: 'Experiences', value: 200, color: '#8B5CF6' },
          { name: 'Other', value: 150, color: '#6B7280' }
        ]
      }
    };
  }, [recipient.id]);

  const calculateBudgetStatus = () => {
    const { allocated, spent } = budgetData;
    
    if (allocated === 0) {
      return {
        status: 'no_budget',
        color: 'text-gray-600 bg-gray-50 border-gray-200',
        icon: <Target className="w-4 h-4" />,
        message: 'No budget set',
        percentage: 0
      };
    }
    
    const percentage = Math.round((spent / allocated) * 100);
    
    if (percentage > 100) {
      return {
        status: 'overspent',
        color: 'text-red-600 bg-red-50 border-red-200',
        icon: <AlertCircle className="w-4 h-4" />,
        message: `Overspent by ${formatCurrency(spent - allocated)}`,
        percentage: Math.min(percentage, 150) // Cap at 150% for visualization
      };
    } else if (percentage >= 80) {
      return {
        status: 'warning',
        color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
        icon: <TrendingUp className="w-4 h-4" />,
        message: `${percentage}% of budget used`,
        percentage
      };
    } else if (percentage >= 50) {
      return {
        status: 'normal',
        color: 'text-blue-600 bg-blue-50 border-blue-200',
        icon: <DollarSign className="w-4 h-4" />,
        message: `${percentage}% of budget used`,
        percentage
      };
    } else {
      return {
        status: 'good',
        color: 'text-green-600 bg-green-50 border-green-200',
        icon: <TrendingDown className="w-4 h-4" />,
        message: `${percentage}% of budget used`,
        percentage
      };
    }
  };

  const budgetStatus = calculateBudgetStatus();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleUpdateBudget = async () => {
    const budgetAmount = parseFloat(newBudget);
    if (isNaN(budgetAmount) || budgetAmount < 0) {
      return;
    }

    try {
      const updatedRecipient = await recipientsService.updateRecipient(recipient.id, {
        budget: budgetAmount,
        updatedBy: user.id
      });

      setBudgetData(prev => ({
        ...prev,
        allocated: budgetAmount,
        remaining: budgetAmount - prev.spent
      }));

      onUpdate && onUpdate(updatedRecipient);

      // Create budget update notification
      await notificationsService.createNotification({
        userId: user.id,
        type: 'budget_updated',
        title: 'Budget Updated',
        message: `${recipient.name}'s budget updated to ${formatCurrency(budgetAmount)}`,
        data: { recipientId: recipient.id, budget: budgetAmount }
      });

      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update budget:', error);
    }
  };

  const getBudgetRecommendations = () => {
    const recommendations = [];
    
    if (budgetData.spent > budgetData.allocated) {
      recommendations.push({
        type: 'warning',
        title: 'Budget Overspent',
        message: `You've spent ${formatCurrency(budgetData.spent - budgetData.allocated)} over budget. Consider adjusting your budget or spending.`,
        action: 'Increase Budget'
      });
    }
    
    if (budgetData.spent / budgetData.allocated > 0.8) {
      recommendations.push({
        type: 'info',
        title: 'Budget Running Low',
        message: `You've used ${Math.round((budgetData.spent / budgetData.allocated) * 100)}% of your budget.`,
        action: 'Plan Remaining Gifts'
      });
    }
    
    if (budgetData.allocated === 0) {
      recommendations.push({
        type: 'success',
        title: 'Set a Budget',
        message: 'Setting a budget helps you track spending and plan gifts more effectively.',
        action: 'Set Budget'
      });
    }
    
    return recommendations;
  };

  const recommendations = getBudgetRecommendations();

  // Auto-budget suggestions based on spending patterns
  useEffect(() => {
    if (budgetData.spent > 0 && budgetData.allocated === 0) {
      const suggestedBudget = Math.ceil(budgetData.spent * 1.2); // 20% buffer
      setNewBudget(suggestedBudget.toString());
    }
  }, [budgetData.spent, budgetData.allocated]);

  return (
    <div className="space-y-6">
      {/* Budget Overview */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-text-primary">Budget Tracking</h3>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
          >
            {isEditing ? 'Cancel' : 'Edit Budget'}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Annual Budget for {recipient.name}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Enter budget amount"
                  />
                </div>
                <div className="flex items-end space-x-2">
                  <button
                    onClick={handleUpdateBudget}
                    className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-2">
                    {formatCurrency(budgetData.allocated)}
                  </div>
                  <div className="text-sm text-text-secondary">Allocated Budget</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-text-primary mb-2">
                    {formatCurrency(budgetData.spent)}
                  </div>
                  <div className="text-sm text-text-secondary">Spent</div>
                </div>
                
                <div className="text-center">
                  <div className={`text-2xl font-bold mb-2 ${
                    budgetData.remaining >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(Math.abs(budgetData.remaining))}
                  </div>
                  <div className="text-sm text-text-secondary">
                    {budgetData.remaining >= 0 ? 'Remaining' : 'Overspent'}
                  </div>
                </div>
              </div>

              {/* Budget Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-text-primary">Budget Usage</span>
                  <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium border ${budgetStatus.color}`}>
                    {budgetStatus.icon}
                    <span>{budgetStatus.message}</span>
                  </div>
                </div>
                
                <div className="w-full bg-border rounded-full h-4 relative overflow-hidden">
                  <motion.div
                    className={`h-4 rounded-full ${
                      budgetStatus.status === 'overspent' ? 'bg-red-500' :
                      budgetStatus.status === 'warning' ? 'bg-yellow-500' :
                      budgetStatus.status === 'good' ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                  {budgetStatus.status === 'overspent' && (
                    <motion.div
                      className="absolute top-0 left-0 h-4 bg-red-500 opacity-50"
                      initial={{ width: '100%' }}
                      animate={{ width: `${Math.min((budgetStatus.percentage - 100) * 2, 50)}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Spending Analytics */}
      {budgetData.spent > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Monthly Spending Chart */}
          <div className="card p-6">
            <h4 className="text-lg font-semibold text-text-primary mb-4">Monthly Spending</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={spendingData.monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis 
                  dataKey="month" 
                  stroke="var(--text-secondary)"
                  fontSize={12}
                />
                <YAxis 
                  stroke="var(--text-secondary)"
                  fontSize={12}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  formatter={(value, name) => [
                    `$${value}`,
                    name === 'budget' ? 'Budget' : 'Spent'
                  ]}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    boxShadow: 'var(--shadow-soft)'
                  }}
                />
                <Bar dataKey="budget" fill="var(--border)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="spent" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Spending by Category */}
          <div className="card p-6">
            <h4 className="text-lg font-semibold text-text-primary mb-4">Spending by Category</h4>
            <ResponsiveContainer width="100%" height={250}>
              <RechartsPieChart>
                <Pie
                  data={spendingData.byCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {spendingData.byCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    boxShadow: 'var(--shadow-soft)'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
            
            <div className="mt-4 space-y-2">
              {spendingData.byCategory.map((category) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    ></div>
                    <span className="text-sm text-text-secondary">{category.name}</span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">
                    {formatCurrency(category.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="card p-6">
          <h4 className="text-lg font-semibold text-text-primary mb-4">Budget Recommendations</h4>
          <div className="space-y-4">
            {recommendations.map((rec, index) => (
              <div
                key={index}
                className={`flex items-start space-x-3 p-4 rounded-lg ${
                  rec.type === 'warning' ? 'bg-red-50 border border-red-200' :
                  rec.type === 'info' ? 'bg-blue-50 border border-blue-200' :
                  'bg-green-50 border border-green-200'
                }`}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${
                  rec.type === 'warning' ? 'bg-red-500' :
                  rec.type === 'info' ? 'bg-blue-500' :
                  'bg-green-500'
                }`}>
                  {rec.type === 'warning' && <AlertCircle className="w-3 h-3 text-white" />}
                  {rec.type === 'info' && <Target className="w-3 h-3 text-white" />}
                  {rec.type === 'success' && <TrendingUp className="w-3 h-3 text-white" />}
                </div>
                <div className="flex-1">
                  <h5 className="font-medium text-text-primary mb-1">{rec.title}</h5>
                  <p className="text-sm text-text-secondary mb-2">{rec.message}</p>
                  {rec.action && (
                    <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                      {rec.action}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetTracker;