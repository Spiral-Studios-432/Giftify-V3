import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Gift, DollarSign, Calendar, TrendingUp, Clock, MapPin, Heart } from 'lucide-react';

import BudgetTracker from './BudgetTracker';
import ActivityTimeline from './ActivityTimeline';

const ProfileCard = ({ recipient, onEdit, onViewGifts }) => {
  const [showBudget, setShowBudget] = useState(false);
  const [showActivity, setShowActivity] = useState(false);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const calculateAge = (birthday) => {
    if (!birthday) return null;
    const today = new Date();
    const birthDate = new Date(birthday);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const getNextBirthday = (birthday) => {
    if (!birthday) return null;
    
    const today = new Date();
    const birthDate = new Date(birthday);
    const nextBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
    
    if (nextBirthday < today) {
      nextBirthday.setFullYear(today.getFullYear() + 1);
    }
    
    return nextBirthday;
  };

  const age = calculateAge(recipient.birthday);
  const nextBirthday = getNextBirthday(recipient.birthday);
  const daysUntilBirthday = nextBirthday ? Math.ceil((nextBirthday - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-surface rounded-xl shadow-soft border border-border overflow-hidden hover:shadow-soft-lg transition-all duration-300"
    >
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-semibold text-text-primary mb-1">
                {recipient.name}
              </h3>
              <p className="text-text-secondary mb-2">
                {recipient.relationship || 'No relationship set'}
              </p>
              
              {/* Age and Birthday */}
              {age && (
                <div className="flex items-center space-x-4 text-sm text-text-secondary">
                  <span>Age {age}</span>
                  {daysUntilBirthday && (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      daysUntilBirthday <= 7 ? 'bg-red-100 text-red-800' :
                      daysUntilBirthday <= 30 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {daysUntilBirthday === 0 ? 'Birthday today!' :
                       daysUntilBirthday === 1 ? 'Birthday tomorrow!' :
                       `${daysUntilBirthday} days until birthday`}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onViewGifts && onViewGifts(recipient.id)}
              className="px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
            >
              View Gifts
            </button>
            <button
              onClick={() => onEdit && onEdit(recipient)}
              className="p-2 text-text-secondary hover:text-primary transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
            </button>
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-text-secondary">
          {recipient.email && (
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
              </svg>
              <span>{recipient.email}</span>
            </div>
          )}
          
          {recipient.phone && (
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
              </svg>
              <span>{recipient.phone}</span>
            </div>
          )}
          
          {recipient.address && (
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <span className="truncate">{recipient.address}</span>
            </div>
          )}
          
          {recipient.birthday && (
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              <span>{new Date(recipient.birthday).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Budget Section */}
      {recipient.budget > 0 && (
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-text-primary">Budget Tracking</h4>
            <button
              onClick={() => setShowBudget(!showBudget)}
              className="text-text-secondary hover:text-primary transition-colors"
            >
              <svg className={`w-5 h-5 transition-transform ${showBudget ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
          </div>
          
          <div className="flex items-center space-x-6 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {formatCurrency(recipient.budget)}
              </div>
              <div className="text-sm text-text-secondary">Annual Budget</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-text-primary mb-1">
                {formatCurrency(recipient.spent || 0)}
              </div>
              <div className="text-sm text-text-secondary">Spent</div>
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold mb-1 ${
                (recipient.budget - (recipient.spent || 0)) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(recipient.budget - (recipient.spent || 0))}
              </div>
              <div className="text-sm text-text-secondary">
                {(recipient.budget - (recipient.spent || 0)) >= 0 ? 'Remaining' : 'Overspent'}
              </div>
            </div>
          </div>
          
          <AnimatePresence>
            {showBudget && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <BudgetTracker 
                  recipient={recipient}
                  onUpdate={(updatedRecipient) => {
                    console.log('Budget updated:', updatedRecipient);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Interests */}
      {recipient.interests && recipient.interests.length > 0 && (
        <div className="p-6 border-b border-border">
          <h4 className="text-lg font-semibold text-text-primary mb-4">Interests</h4>
          <div className="flex flex-wrap gap-2">
            {recipient.interests.map((interest, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/20 text-primary"
              >
                <Heart className="w-4 h-4 mr-1" />
                {interest}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Activity Section */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold text-text-primary">Recent Activity</h4>
          <button
            onClick={() => setShowActivity(!showActivity)}
            className="text-text-secondary hover:text-primary transition-colors"
          >
            <svg className={`w-5 h-5 transition-transform ${showActivity ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {recipient.giftCount || 0}
            </div>
            <div className="text-sm text-text-secondary">Total Gifts</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {recipient.ideaCount || 0}
            </div>
            <div className="text-sm text-text-secondary">Ideas</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {recipient.givenCount || 0}
            </div>
            <div className="text-sm text-text-secondary">Given</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {recipient.purchasedCount || 0}
            </div>
            <div className="text-sm text-text-secondary">Purchased</div>
          </div>
        </div>
        
        <AnimatePresence>
          {showActivity && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <ActivityTimeline 
                recipientId={recipient.id}
                limit={5}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ProfileCard;