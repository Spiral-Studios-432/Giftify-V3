import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '../../contexts/AuthContext';
import { giftsService } from '../../services/giftsService';
import { notificationsService } from '../../services/notificationsService';

const GiftCardBalanceTracker = ({ gift, onUpdate }) => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(gift.cardBalance || { current: 0, initial: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [newBalance, setNewBalance] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const calculateBalancePercentage = () => {
    if (!balance.initial || balance.initial === 0) return 0;
    return Math.round((balance.current / balance.initial) * 100);
  };

  const getBalanceStatus = () => {
    const percentage = calculateBalancePercentage();
    
    if (percentage <= 10) {
      return {
        status: 'low',
        color: 'text-red-600 bg-red-50 border-red-200',
        icon: <AlertCircle className="w-4 h-4" />,
        message: 'Low Balance'
      };
    } else if (percentage <= 25) {
      return {
        status: 'warning',
        color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
        icon: <TrendingDown className="w-4 h-4" />,
        message: 'Balance Running Low'
      };
    } else if (percentage >= 75) {
      return {
        status: 'good',
        color: 'text-green-600 bg-green-50 border-green-200',
        icon: <TrendingUp className="w-4 h-4" />,
        message: 'Good Balance'
      };
    } else {
      return {
        status: 'normal',
        color: 'text-blue-600 bg-blue-50 border-blue-200',
        icon: <DollarSign className="w-4 h-4" />,
        message: 'Available Balance'
      };
    }
  };

  const balanceStatus = getBalanceStatus();
  const balancePercentage = calculateBalancePercentage();

  const handleUpdateBalance = async () => {
    if (!newBalance || isNaN(newBalance) || parseFloat(newBalance) < 0) {
      return;
    }

    const oldBalance = balance.current;
    const updatedBalance = parseFloat(newBalance);
    
    try {
      // Create balance history entry
      const balanceHistory = balance.history || [];
      balanceHistory.push({
        amount: updatedBalance,
        previousAmount: oldBalance,
        change: updatedBalance - oldBalance,
        timestamp: new Date().toISOString(),
        updatedBy: user.id
      });

      const updatedCardBalance = {
        current: updatedBalance,
        initial: balance.initial || updatedBalance, // Set initial if first time
        history: balanceHistory
      };

      const updatedGift = await giftsService.updateGift(gift.id, {
        cardBalance: updatedCardBalance,
        updatedBy: user.id
      });

      setBalance(updatedCardBalance);
      onUpdate && onUpdate(updatedGift);

      // Create notification for balance update
      await notificationsService.createNotification({
        userId: user.id,
        type: 'gift_card_balance_updated',
        title: 'Gift Card Balance Updated',
        message: `${gift.title} balance updated to $${updatedBalance}`,
        data: { 
          giftId: gift.id, 
          oldBalance: oldBalance, 
          newBalance: updatedBalance 
        }
      });

      // Alert if balance is low
      if (updatedBalance <= 10) {
        await notificationsService.createNotification({
          userId: user.id,
          type: 'gift_card_balance_low',
          title: 'Gift Card Balance Low',
          message: `${gift.title} balance is $${updatedBalance} - consider using soon!`,
          data: { giftId: gift.id, balance: updatedBalance }
        });
      }

      setNewBalance('');
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update gift card balance:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getBalanceHistory = () => {
    return balance.history || [];
  };

  // Auto-track gift card usage (simulated - in real app would integrate with retailer APIs)
  useEffect(() => {
    if (gift.isGiftCard && balance.current > 0) {
      const trackUsage = async () => {
        // Simulate occasional balance decrease (in real app, would check with retailer)
        if (Math.random() < 0.1) { // 10% chance of usage per day
          const usageAmount = Math.random() * 20 + 5; // $5-$25 usage
          const newBalance = Math.max(0, balance.current - usageAmount);
          
          if (newBalance !== balance.current) {
            setNewBalance(newBalance.toString());
            await handleUpdateBalance();
          }
        }
      };

      const interval = setInterval(trackUsage, 24 * 60 * 60 * 1000); // Check daily
      return () => clearInterval(interval);
    }
  }, [gift.isGiftCard, balance.current]);

  if (!gift.isGiftCard) return null;

  return (
    <div className="space-y-4">
      {/* Balance Display */}
      <div className="flex items-center justify-between p-4 bg-surface-elevated rounded-lg">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-blue-600" />
          </div>
          
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-text-primary">
                {formatCurrency(balance.current)}
              </span>
              {balance.initial > 0 && (
                <span className="text-sm text-text-secondary">
                  of {formatCurrency(balance.initial)}
                </span>
              )}
            </div>
            
            {balance.initial > 0 && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-text-secondary">Balance Used</span>
                  <span className="text-text-primary font-medium">
                    {100 - balancePercentage}%
                  </span>
                </div>
                <div className="w-full bg-border rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      balanceStatus.status === 'low' ? 'bg-red-500' :
                      balanceStatus.status === 'warning' ? 'bg-yellow-500' :
                      balanceStatus.status === 'good' ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${balancePercentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium border ${balanceStatus.color}`}>
            {balanceStatus.icon}
            <span>{balanceStatus.message}</span>
          </div>
          
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-xs text-text-secondary hover:text-primary transition-colors"
          >
            Update Balance
          </button>
        </div>
      </div>

      {/* Balance Update Form */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-surface-elevated rounded-lg">
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newBalance}
                  onChange={(e) => setNewBalance(e.target.value)}
                  className="flex-1 px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter current balance"
                />
                <button
                  onClick={handleUpdateBalance}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Update
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setNewBalance('');
                  }}
                  className="px-4 py-2 bg-surface-elevated text-text-secondary rounded-lg hover:bg-surface transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Balance History */}
      {getBalanceHistory().length > 0 && (
        <div className="border-t border-border pt-4">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center space-x-2 text-sm text-text-secondary hover:text-primary transition-colors"
          >
            <span>Balance History</span>
            <svg
              className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 space-y-2 overflow-hidden"
              >
                {getBalanceHistory().slice(-5).map((entry, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-surface rounded-lg text-sm"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        entry.change > 0 ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <div>
                        <div className="font-medium text-text-primary">
                          {entry.change > 0 ? 'Added' : 'Used'} {formatCurrency(Math.abs(entry.change))}
                        </div>
                        <div className="text-text-secondary text-xs">
                          {new Date(entry.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-text-primary font-medium">
                      {formatCurrency(entry.amount)}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default GiftCardBalanceTracker;