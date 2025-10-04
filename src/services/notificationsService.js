import { useAuth } from '../contexts/AuthContext';

class NotificationsService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || '/api';
  }

  async createNotification(notificationData) {
    try {
      const response = await fetch(`${this.baseURL}/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`
        },
        body: JSON.stringify(notificationData)
      });

      if (!response.ok) {
        throw new Error('Failed to create notification');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  async getNotifications(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${this.baseURL}/notifications?${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  async markAsRead(notificationId) {
    try {
      const response = await fetch(`${this.baseURL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }

      return await response.json();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async markAllAsRead() {
    try {
      const response = await fetch(`${this.baseURL}/notifications/mark-all-read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read');
      }

      return await response.json();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  async deleteNotification(notificationId) {
    try {
      const response = await fetch(`${this.baseURL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete notification');
      }

      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  async getUnreadCount() {
    try {
      const response = await fetch(`${this.baseURL}/notifications/unread-count`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to get unread count');
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  }

  getAuthToken() {
    // This would typically come from your auth context or localStorage
    return localStorage.getItem('authToken') || '';
  }
}

// Create a singleton instance
const notificationsService = new NotificationsService();

export { notificationsService };

// Hook for using notifications in React components
export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = async (params = {}) => {
    try {
      setIsLoading(true);
      const data = await notificationsService.getNotifications({
        userId: user?.id,
        ...params
      });
      setNotifications(data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const count = await notificationsService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await notificationsService.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, isRead: true }
            : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead();
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await notificationsService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  // Auto-refresh notifications every 30 seconds
  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      fetchUnreadCount();

      const interval = setInterval(() => {
        fetchUnreadCount();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user?.id]);

  return {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };
};

// Notification types and their configurations
export const notificationTypes = {
  // Gift-related notifications
  GIFT_CREATED: {
    type: 'gift_created',
    title: 'Gift Added',
    message: 'New gift added to your list',
    icon: 'gift',
    priority: 'low'
  },
  GIFT_UPDATED: {
    type: 'gift_updated',
    title: 'Gift Updated',
    message: 'Gift details have been updated',
    icon: 'package',
    priority: 'low'
  },
  GIFT_GIVEN: {
    type: 'gift_given',
    title: 'Gift Given',
    message: 'Gift marked as given',
    icon: 'check-circle',
    priority: 'medium'
  },
  GIFT_PURCHASED: {
    type: 'gift_purchased',
    title: 'Gift Purchased',
    message: 'Gift purchase recorded',
    icon: 'dollar-sign',
    priority: 'medium'
  },
  
  // Expiration notifications
  GIFT_EXPIRATION_SET: {
    type: 'gift_expiration_set',
    title: 'Expiration Date Set',
    message: 'Expiration date set for gift',
    icon: 'calendar',
    priority: 'low'
  },
  GIFT_EXPIRING_SOON: {
    type: 'gift_expiring_soon',
    title: 'Gift Expiring Soon',
    message: 'Gift expires in {days} days',
    icon: 'alert-circle',
    priority: 'high'
  },
  GIFT_EXPIRED: {
    type: 'gift_expired',
    title: 'Gift Expired',
    message: 'Gift has expired',
    icon: 'alert-circle',
    priority: 'high'
  },
  
  // Gift card notifications
  GIFT_CARD_BALANCE_UPDATED: {
    type: 'gift_card_balance_updated',
    title: 'Gift Card Balance Updated',
    message: 'Gift card balance has been updated',
    icon: 'credit-card',
    priority: 'medium'
  },
  GIFT_CARD_BALANCE_LOW: {
    type: 'gift_card_balance_low',
    title: 'Gift Card Balance Low',
    message: 'Gift card balance is low - consider using soon',
    icon: 'alert-circle',
    priority: 'medium'
  },
  
  // Budget notifications
  BUDGET_UPDATED: {
    type: 'budget_updated',
    title: 'Budget Updated',
    message: 'Budget has been updated',
    icon: 'trending-up',
    priority: 'low'
  },
  BUDGET_OVERSPENT: {
    type: 'budget_overspent',
    title: 'Budget Overspent',
    message: 'You have exceeded your budget',
    icon: 'alert-circle',
    priority: 'high'
  },
  
  // Recipient notifications
  RECIPIENT_CREATED: {
    type: 'recipient_created',
    title: 'Recipient Added',
    message: 'New recipient added to your list',
    icon: 'user',
    priority: 'low'
  },
  RECIPIENT_UPDATED: {
    type: 'recipient_updated',
    title: 'Recipient Updated',
    message: 'Recipient details have been updated',
    icon: 'user',
    priority: 'low'
  },
  
  // Price alerts
  PRICE_DROP: {
    type: 'price_drop',
    title: 'Price Drop Alert',
    message: 'Gift price has dropped',
    icon: 'trending-down',
    priority: 'medium'
  },
  PRICE_INCREASE: {
    type: 'price_increase',
    title: 'Price Increase Alert',
    message: 'Gift price has increased',
    icon: 'trending-up',
    priority: 'medium'
  },
  
  // Group notifications
  GROUP_GIFT_CREATED: {
    type: 'group_gift_created',
    title: 'Group Gift Created',
    message: 'New group gift created',
    icon: 'users',
    priority: 'medium'
  },
  GROUP_GIFT_CONTRIBUTION: {
    type: 'group_gift_contribution',
    title: 'Group Gift Contribution',
    message: 'New contribution to group gift',
    icon: 'dollar-sign',
    priority: 'medium'
  },
  
  // AI recommendations
  AI_RECOMMENDATION: {
    type: 'ai_recommendation',
    title: 'Gift Recommendation',
    message: 'New gift recommendation available',
    icon: 'lightbulb',
    priority: 'low'
  },
  
  // System notifications
  SYSTEM_MAINTENANCE: {
    type: 'system_maintenance',
    title: 'System Maintenance',
    message: 'System will be under maintenance',
    icon: 'settings',
    priority: 'low'
  },
  SYSTEM_UPDATE: {
    type: 'system_update',
    title: 'System Update',
    message: 'System has been updated',
    icon: 'download',
    priority: 'low'
  }
};

export default notificationsService;