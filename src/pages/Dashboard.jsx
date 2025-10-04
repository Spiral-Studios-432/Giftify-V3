import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Gift, 
  Users, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Clock,
  Package,
  Heart,
  Star,
  ArrowRight,
  Plus,
  Search
} from 'lucide-react';
import { motion } from 'framer-motion';

import { useAuth } from '../contexts/AuthContext';
import { recipientsService } from '../services/recipientsService';
import { giftsService } from '../services/giftsService';
import { aiService } from '../services/aiService';

import LoadingSpinner from '../components/common/LoadingSpinner';
import GiftCard from '../components/gifts/GiftCard';
import RecipientCard from '../components/profiles/RecipientCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [selectedTimeRange, setSelectedTimeRange] = useState('month');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch dashboard data
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', user?.id, selectedTimeRange],
    queryFn: async () => {
      const [recipients, gifts, stats] = await Promise.all([
        recipientsService.getRecipients({
          userId: user.id,
          groupId: user.activeGroupId,
          limit: 6
        }),
        giftsService.getGifts({
          userId: user.id,
          groupId: user.activeGroupId,
          limit: 6,
          sortBy: 'updated_at'
        }),
        giftsService.getDashboardStats({
          userId: user.id,
          groupId: user.activeGroupId,
          timeRange: selectedTimeRange
        })
      ]);

      return { recipients, gifts, stats };
    },
    enabled: !!user?.id
  });

  // Fetch AI recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['recommendations', user?.id],
    queryFn: async () => {
      return await aiService.getDashboardRecommendations({
        userId: user.id,
        groupId: user.activeGroupId
      });
    },
    enabled: !!user?.id
  });

  const { recipients = [], gifts = [], stats = {} } = dashboardData || {};

  // Calculate spending data for chart
  const spendingData = useMemo(() => {
    if (!stats.spendingByMonth) return [];
    
    return stats.spendingByMonth.map(item => ({
      month: new Date(item.month).toLocaleDateString('en-US', { month: 'short' }),
      spent: item.spent,
      budget: item.budget
    }));
  }, [stats.spendingByMonth]);

  // Calculate status distribution for pie chart
  const statusData = useMemo(() => {
    if (!stats.statusDistribution) return [];
    
    const colors = {
      idea: '#f59e0b',
      purchased: '#3b82f6',
      wrapped: '#8b5cf6',
      shipped: '#06b6d4',
      delivered: '#10b981',
      given: '#059669'
    };

    return Object.entries(stats.statusDistribution).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      color: colors[status] || '#6b7280'
    }));
  }, [stats.statusDistribution]);

  // Filter recent gifts and recipients
  const recentGifts = useMemo(() => {
    return gifts.slice(0, 4);
  }, [gifts]);

  const recentRecipients = useMemo(() => {
    return recipients.slice(0, 4);
  }, [recipients]);

  // Upcoming occasions
  const upcomingOccasions = useMemo(() => {
    if (!recipients) return [];
    
    const today = new Date();
    const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    return recipients
      .filter(recipient => {
        if (!recipient.birthday) return false;
        const birthday = new Date(recipient.birthday);
        const thisYearBirthday = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate());
        return thisYearBirthday >= today && thisYearBirthday <= nextMonth;
      })
      .sort((a, b) => new Date(a.birthday) - new Date(b.birthday))
      .slice(0, 3);
  }, [recipients]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">
                Welcome back, {user?.name || 'Gift Giver'}! 🎁
              </h1>
              <p className="text-text-secondary mt-2">
                Here's what's happening with your gift tracking
              </p>
            </div>
            
            <div className="mt-4 lg:mt-0 flex items-center space-x-3">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-4 py-2 border border-border rounded-lg bg-surface text-text-primary"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Total Gifts</p>
                <p className="text-3xl font-bold text-text-primary">
                  {stats.totalGifts || 0}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {stats.giftsChange > 0 ? '+' : ''}{stats.giftsChange || 0} from last period
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                <Gift className="w-6 h-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Recipients</p>
                <p className="text-3xl font-bold text-text-primary">
                  {stats.totalRecipients || 0}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {stats.recipientsChange > 0 ? '+' : ''}{stats.recipientsChange || 0} from last period
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Total Spent</p>
                <p className="text-3xl font-bold text-text-primary">
                  ${stats.totalSpent?.toLocaleString() || 0}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {stats.spentChange > 0 ? '+' : ''}{stats.spentChange || 0}% from last period
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Budget Remaining</p>
                <p className="text-3xl font-bold text-text-primary">
                  ${stats.budgetRemaining?.toLocaleString() || 0}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {stats.budgetRemaining > 0 ? 'Under budget' : 'Over budget'}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Spending Chart */}
          <div className="lg:col-span-2 bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Spending Overview</h2>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <span className="text-text-secondary">Spent</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-accent rounded-full"></div>
                  <span className="text-text-secondary">Budget</span>
                </div>
              </div>
            </div>
            
            {spendingData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={spendingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis 
                    dataKey="month" 
                    stroke="var(--text-secondary)"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="var(--text-secondary)"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      boxShadow: 'var(--shadow-soft)'
                    }}
                  />
                  <Bar dataKey="spent" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="budget" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-text-secondary mx-auto mb-4" />
                  <p className="text-text-secondary">No spending data available</p>
                </div>
              </div>
            )}
          </div>

          {/* Gift Status Distribution */}
          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <h2 className="text-xl font-semibold text-text-primary mb-6">Gift Status</h2>
            
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <Package className="w-12 h-12 text-text-secondary mx-auto mb-4" />
                  <p className="text-text-secondary">No gift status data</p>
                </div>
              </div>
            )}
            
            <div className="mt-4 space-y-2">
              {statusData.map((status) => (
                <div key={status.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: status.color }}
                    ></div>
                    <span className="text-sm text-text-secondary">{status.name}</span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">
                    {status.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity and Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Gifts */}
          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Recent Gifts</h2>
              <Link
                to="/gifts"
                className="text-sm text-primary hover:text-primary/80 transition-colors flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            {recentGifts.length > 0 ? (
              <div className="space-y-4">
                {recentGifts.map((gift) => (
                  <div
                    key={gift.id}
                    className="flex items-center space-x-4 p-4 bg-surface-elevated rounded-lg hover:bg-surface-elevated/80 transition-colors cursor-pointer"
                    onClick={() => navigate(`/gifts/${gift.recipientId}`)}
                  >
                    {gift.imageUrl ? (
                      <img
                        src={gift.imageUrl}
                        alt={gift.title}
                        className="w-12 h-12 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.src = '/placeholder-gift.jpg';
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                        <Gift className="w-6 h-6 text-primary" />
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text-primary truncate">
                        {gift.title}
                      </p>
                      <p className="text-sm text-text-secondary">
                        For {gift.recipient?.name || 'Unknown'}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          gift.status === 'idea' ? 'bg-yellow-100 text-yellow-800' :
                          gift.status === 'purchased' ? 'bg-blue-100 text-blue-800' :
                          gift.status === 'given' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {gift.status}
                        </span>
                        {gift.price && (
                          <span className="text-xs text-text-secondary">
                            ${gift.price}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Gift className="w-12 h-12 text-text-secondary mx-auto mb-4" />
                <p className="text-text-secondary">No recent gifts</p>
                <Link
                  to="/gifts"
                  className="inline-flex items-center space-x-2 mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Gift</span>
                </Link>
              </div>
            )}
          </div>

          {/* Upcoming Occasions */}
          <div className="bg-surface rounded-xl p-6 shadow-soft">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Upcoming Occasions</h2>
              <Link
                to="/recipients"
                className="text-sm text-primary hover:text-primary/80 transition-colors flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            {upcomingOccasions.length > 0 ? (
              <div className="space-y-4">
                {upcomingOccasions.map((recipient) => {
                  const birthday = new Date(recipient.birthday);
                  const today = new Date();
                  const daysUntil = Math.ceil((birthday - today) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <div
                      key={recipient.id}
                      className="flex items-center space-x-4 p-4 bg-surface-elevated rounded-lg"
                    >
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-blue-600" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text-primary">
                          {recipient.name}'s Birthday
                        </p>
                        <p className="text-sm text-text-secondary">
                          {birthday.toLocaleDateString('en-US', { 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {daysUntil === 0 ? 'Today!' : 
                           daysUntil === 1 ? 'Tomorrow' : 
                           `${daysUntil} days`}
                        </p>
                      </div>
                      
                      <Link
                        to={`/gifts/${recipient.id}`}
                        className="px-3 py-1 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                      >
                        Add Gift
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-text-secondary mx-auto mb-4" />
                <p className="text-text-secondary">No upcoming occasions</p>
                <Link
                  to="/recipients"
                  className="inline-flex items-center space-x-2 mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Recipient</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Star className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-semibold text-text-primary">Smart Recommendations</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.slice(0, 4).map((rec, index) => (
                <div
                  key={index}
                  className="bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-soft"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Heart className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary mb-1">
                        {rec.title}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {rec.description}
                      </p>
                      {rec.action && (
                        <Link
                          to={rec.action.link}
                          className="inline-flex items-center space-x-1 mt-2 text-sm text-primary hover:text-primary/80 transition-colors"
                        >
                          <span>{rec.action.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;