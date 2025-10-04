import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, isAfter, addDays } from 'date-fns';

import { useAuth } from '../../contexts/AuthContext';
import { giftsService } from '../../services/giftsService';
import { notificationsService } from '../../services/notificationsService';

const GiftExpirationTracker = ({ gift, onUpdate, showWarning = true }) => {
  const { user } = useAuth();
  const [expirationDate, setExpirationDate] = useState(gift.expirationDate);
  const [isEditing, setIsEditing] = useState(false);
  const [tempDate, setTempDate] = useState('');

  const calculateExpirationStatus = (date) => {
    if (!date) return { status: 'none', message: '', color: '', icon: null };
    
    const now = new Date();
    const expiration = new Date(date);
    const warningThreshold = addDays(now, 30); // 30 days warning
    const urgentThreshold = addDays(now, 7); // 7 days urgent
    
    if (isAfter(expiration, now)) {
      const daysUntil = Math.ceil((expiration - now) / (1000 * 60 * 60 * 24));
      
      if (daysUntil <= 7) {
        return {
          status: 'urgent',
          message: `${daysUntil} day${daysUntil !== 1 ? 's' : ''} until expiration`,
          color: 'text-red-600 bg-red-50 border-red-200',
          icon: <AlertTriangle className="w-4 h-4" />
        };
      } else if (daysUntil <= 30) {
        return {
          status: 'warning',
          message: `${daysUntil} day${daysUntil !== 1 ? 's' : ''} until expiration`,
          color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
          icon: <Clock className="w-4 h-4" />
        };
      } else {
        return {
          status: 'safe',
          message: `Expires in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}`,
          color: 'text-green-600 bg-green-50 border-green-200',
          icon: <Calendar className="w-4 h-4" />
        };
      }
    } else {
      return {
        status: 'expired',
        message: 'Gift has expired',
        color: 'text-gray-600 bg-gray-50 border-gray-200',
        icon: <AlertTriangle className="w-4 h-4" />
      };
    }
  };

  const expirationStatus = calculateExpirationStatus(expirationDate);

  const handleEditClick = () => {
    setTempDate(expirationDate ? expirationDate.split('T')[0] : '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!tempDate) {
      setIsEditing(false);
      return;
    }

    try {
      const updatedGift = await giftsService.updateGift(gift.id, {
        expirationDate: tempDate,
        updatedBy: user.id
      });

      setExpirationDate(tempDate);
      onUpdate && onUpdate(updatedGift);
      
      // Create notification for gift expiration
      if (tempDate) {
        await notificationsService.createNotification({
          userId: user.id,
          type: 'gift_expiration_set',
          title: 'Gift Expiration Date Set',
          message: `Expiration date set for ${gift.title}`,
          data: { giftId: gift.id, expirationDate: tempDate }
        });
      }
      
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update expiration date:', error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTempDate('');
  };

  // Auto-create warning notification for expiring gifts
  useEffect(() => {
    if (expirationDate && expirationStatus.status === 'warning' && user) {
      const createWarningNotification = async () => {
        try {
          await notificationsService.createNotification({
            userId: user.id,
            type: 'gift_expiring_soon',
            title: 'Gift Expiring Soon',
            message: `${gift.title} expires in ${formatDistanceToNow(new Date(expirationDate))}`,
            data: { giftId: gift.id, expirationDate },
            scheduledFor: addDays(new Date(), 1) // Send tomorrow
          });
        } catch (error) {
          console.error('Failed to create expiration warning:', error);
        }
      };

      createWarningNotification();
    }
  }, [expirationDate, expirationStatus.status, gift, user]);

  if (!showWarning && !expirationDate) return null;

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center space-x-2"
          >
            <input
              type="date"
              value={tempDate}
              onChange={(e) => setTempDate(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
              min={new Date().toISOString().split('T')[0]}
            />
            <button
              onClick={handleSave}
              className="px-3 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 transition-colors"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-2 bg-surface-elevated text-text-secondary rounded-lg text-sm hover:bg-surface transition-colors"
            >
              Cancel
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center space-x-2"
          >
            {expirationDate && (
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium border ${expirationStatus.color}`}>
                {expirationStatus.icon}
                <span>{expirationStatus.message}</span>
              </div>
            )}
            
            <button
              onClick={handleEditClick}
              className="flex items-center space-x-1 px-3 py-1 text-xs text-text-secondary hover:text-primary transition-colors"
            >
              <Calendar className="w-3 h-3" />
              <span>{expirationDate ? 'Edit Date' : 'Set Expiration'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GiftExpirationTracker;