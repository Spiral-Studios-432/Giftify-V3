import React, { useState, useEffect } from 'react';
import { Clock, Gift, User, DollarSign, Calendar, AlertCircle, TrendingUp, Package, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format } from 'date-fns';

import { useAuth } from '../../contexts/AuthContext';
import { activityService } from '../../services/activityService';

const ActivityTimeline = ({ recipientId, userId, limit = 10 }) => {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]
  );
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);

  const activityIcons = {
    gift_created: <Gift className="w-4 h-4" />,
    gift_updated: <Package className="w-4 h-4" />,
    gift_given: <CheckCircle className="w-4 h-4" />,
    gift_purchased: <DollarSign className="w-4 h-4" />,
    gift_expiration_set: <Calendar className="w-4 h-4" />,
    gift_expiring_soon: <AlertCircle className="w-4 h-4" />,
    budget_updated: <TrendingUp className="w-4 h-4" />,
    recipient_created: <User className="w-4 h-4" />,
    recipient_updated: <User className="w-4 h-4" />,
    default: <Clock className="w-4 h-4" />
  };

  const activityColors = {
    gift_created: 'bg-blue-100 text-blue-600',
    gift_updated: 'bg-purple-100 text-purple-600',
    gift_given: 'bg-green-100 text-green-600',
    gift_purchased: 'bg-indigo-100 text-indigo-600',
    gift_expiration_set: 'bg-yellow-100 text-yellow-600',
    gift_expiring_soon: 'bg-red-100 text-red-600',
    budget_updated: 'bg-orange-100 text-orange-600',
    recipient_created: 'bg-teal-100 text-teal-600',
    recipient_updated: 'bg-cyan-100 text-cyan-600',
    default: 'bg-gray-100 text-gray-600'
  };

  const activityMessages = {
    gift_created: (data) => `Added "${data.giftTitle}" to gift list`,
    gift_updated: (data) => `Updated "${data.giftTitle}" details`,
    gift_given: (data) => `Gave "${data.giftTitle}" to ${data.recipientName}`,
    gift_purchased: (data) => `Purchased "${data.giftTitle}" for ${data.price}`,
    gift_expiration_set: (data) => `Set expiration date for "${data.giftTitle}"`,
    gift_expiring_soon: (data) => `"${data.giftTitle}" expires in ${data.daysUntil} days`,
    budget_updated: (data) => `Updated budget to ${data.budget}`,
    recipient_created: (data) => `Added ${data.recipientName} as recipient`,
    recipient_updated: (data) => `Updated ${data.recipientName}'s profile`,
    default: (data) => data.message || 'Activity recorded'
  };

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setIsLoading(true);
        const params = {
          limit: showAll ? undefined : limit,
          ...(recipientId && { recipientId }),
          ...(userId && { userId }),
          ...(filter !== 'all' && { type: filter })
        };

        const data = await activityService.getActivities(params);
        setActivities(data);
      } catch (error) {
        console.error('Failed to fetch activities:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, [recipientId, userId, filter, limit, showAll]);

  const getActivityIcon = (type) => {
    return activityIcons[type] || activityIcons.default;
  };

  const getActivityColor = (type) => {
    return activityColors[type] || activityColors.default;
  };

  const getActivityMessage = (activity) => {
    const messageFn = activityMessages[activity.type] || activityMessages.default;
    return messageFn(activity.data);
  };

  const filterOptions = [
    { value: 'all', label: 'All Activities' },
    { value: 'gift_created', label: 'Gifts Added' },
    { value: 'gift_given', label: 'Gifts Given' },
    { value: 'gift_purchased', label: 'Purchases' },
    { value: 'budget_updated', label: 'Budget Changes' },
    { value: 'recipient_updated', label: 'Profile Updates' }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="w-12 h-12 text-text-secondary mx-auto mb-4" />
        <h3 className="text-lg font-medium text-text-primary mb-2">No Activity Yet</h3>
        <p className="text-text-secondary">
          {recipientId ? 
            `No activity recorded for ${recipientId ? 'this recipient' : 'you'} yet.` :
            'Start adding gifts to see activity here.'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Filter */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-text-primary">
          {recipientId ? 'Gift History' : 'Activity Timeline'}
        </h3>
        
        <div className="flex items-center space-x-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg bg-surface text-text-primary text-sm"
          >
            {filterOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          
          {activities.length >= limit && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="px-4 py-2 text-sm text-text-secondary hover:text-primary transition-colors"
            >
              {showAll ? 'Show Less' : 'Show All'}
            </button>
          )}
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border"></div>

        <div className="space-y-6">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="relative flex items-start space-x-4"
            >
              {/* Timeline Dot */}
              <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center ${getActivityColor(activity.type)}`}>
                {getActivityIcon(activity.type)}
              </div>

              {/* Activity Content */}
              <div className="flex-1 min-w-0 bg-surface-elevated rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="text-text-primary font-medium">
                      {getActivityMessage(activity)}
                    </p>
                    
                    {activity.data && activity.data.price && (
                      <p className="text-sm text-text-secondary mt-1">
                        Amount: {formatCurrency(activity.data.price)}
                      </p>
                    )}
                    
                    {activity.data && activity.data.daysUntil && (
                      <p className="text-sm text-text-secondary mt-1">
                        Expires in {activity.data.daysUntil} days
                      </p>
                    )}
                    
                    {activity.data && activity.data.budget && (
                      <p className="text-sm text-text-secondary mt-1">
                        New budget: {formatCurrency(activity.data.budget)}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end space-y-1">
                    <span className="text-xs text-text-secondary">
                      {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                    </span>
                    <span className="text-xs text-text-secondary">
                      {format(new Date(activity.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>

                {/* Additional Activity Details */}
                {activity.data && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {activity.data.giftTitle && (
                        <div>
                          <span className="text-text-secondary">Gift:</span>
                          <span className="text-text-primary ml-1">{activity.data.giftTitle}</span>
                        </div>
                      )}
                      
                      {activity.data.recipientName && (
                        <div>
                          <span className="text-text-secondary">Recipient:</span>
                          <span className="text-text-primary ml-1">{activity.data.recipientName}</span>
                        </div>
                      )}
                      
                      {activity.data.updatedBy && activity.data.updatedBy !== user?.id && (
                        <div>
                          <span className="text-text-secondary">Updated by:</span>
                          <span className="text-text-primary ml-1">Team Member</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Activity Summary */}
      {activities.length > 0 && (
        <div className="card p-6">
          <h4 className="text-lg font-semibold text-text-primary mb-4">Activity Summary</h4>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {activities.filter(a => a.type === 'gift_created').length}
              </div>
              <div className="text-sm text-text-secondary">Gifts Added</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {activities.filter(a => a.type === 'gift_given').length}
              </div>
              <div className="text-sm text-text-secondary">Gifts Given</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {activities.filter(a => a.type === 'gift_purchased').length}
              </div>
              <div className="text-sm text-text-secondary">Purchases</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                {activities.length}
              </div>
              <div className="text-sm text-text-secondary">Total Activities</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityTimeline;