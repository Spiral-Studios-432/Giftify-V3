import React from 'react';
import { motion } from 'framer-motion';
import { Gift, DollarSign, Calendar, User, Tag, Edit, Trash2, Package, AlertCircle } from 'lucide-react';

import GiftExpirationTracker from './GiftExpirationTracker';
import GiftCardBalanceTracker from './GiftCardBalanceTracker';

const GiftCard = ({ gift, viewMode = 'grid', onEdit, onDelete, onStatusChange }) => {
  const statusColors = {
    idea: 'bg-yellow-100 text-yellow-800',
    purchased: 'bg-blue-100 text-blue-800',
    wrapped: 'bg-purple-100 text-purple-800',
    shipped: 'bg-cyan-100 text-cyan-800',
    delivered: 'bg-green-100 text-green-800',
    given: 'bg-green-100 text-green-800'
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: gift.currency || 'USD'
    }).format(amount);
  };

  const handleStatusChange = (newStatus) => {
    onStatusChange && onStatusChange(gift.id, newStatus);
  };

  const GiftCardContent = () => (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-surface rounded-xl shadow-soft border border-border overflow-hidden hover:shadow-soft-lg transition-all duration-300 cursor-pointer"
    >
      {/* Gift Image */}
      {gift.imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={gift.imageUrl}
            alt={gift.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = '/placeholder-gift.jpg';
            }}
          />
          <div className="absolute top-3 right-3 flex space-x-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[gift.status] || 'bg-gray-100 text-gray-800'}`}>
              {gift.status}
            </span>
            {gift.priority && (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[gift.priority] || 'bg-gray-100 text-gray-800'}`}>
                {gift.priority}
              </span>
            )}
          </div>
          
          {/* Ethical Badge */}
          {gift.isEthical && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                </svg>
                Ethical
              </span>
            </div>
          )}
        </div>
      )}

      {/* Gift Content */}
      <div className="p-6">
        {/* Title and Description */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-text-primary mb-2 truncate">
            {gift.title}
          </h3>
          {gift.description && (
            <p className="text-sm text-text-secondary line-clamp-2">
              {gift.description}
            </p>
          )}
        </div>

        {/* Recipient Info */}
        {gift.recipient && (
          <div className="flex items-center space-x-2 mb-4 text-sm text-text-secondary">
            <User className="w-4 h-4" />
            <span>For {gift.recipient.name}</span>
          </div>
        )}

        {/* Price and Store */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-text-secondary" />
            <span className="text-lg font-semibold text-text-primary">
              {formatCurrency(gift.price)}
            </span>
          </div>
          
          {gift.storeName && (
            <span className="text-sm text-text-secondary">
              {gift.storeName}
            </span>
          )}
        </div>

        {/* Occasion */}
        {gift.occasion && (
          <div className="flex items-center space-x-2 mb-4 text-sm text-text-secondary">
            <Calendar className="w-4 h-4" />
            <span>{gift.occasion}</span>
          </div>
        )}

        {/* Gift Card Balance Tracker */}
        {gift.isGiftCard && (
          <div className="mb-4">
            <GiftCardBalanceTracker 
              gift={gift} 
              onUpdate={(updatedGift) => {
                // Handle gift update in parent component
                console.log('Gift card balance updated:', updatedGift);
              }}
            />
          </div>
        )}

        {/* Gift Expiration Tracker */}
        <div className="mb-4">
          <GiftExpirationTracker 
            gift={gift}
            onUpdate={(updatedGift) => {
              // Handle gift update in parent component
              console.log('Gift expiration updated:', updatedGift);
            }}
          />
        </div>

        {/* Tags */}
        {gift.tags && gift.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {gift.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-surface-elevated text-text-secondary"
              >
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Status Actions */}
        <div className="flex items-center justify-between">
          <select
            value={gift.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg bg-surface text-text-primary text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="idea">Idea</option>
            <option value="purchased">Purchased</option>
            <option value="wrapped">Wrapped</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="given">Given</option>
          </select>

          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit && onEdit(gift);
              }}
              className="p-2 text-text-secondary hover:text-primary transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete && onDelete(gift.id);
              }}
              className="p-2 text-text-secondary hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface rounded-xl shadow-soft border border-border p-6 hover:shadow-soft-lg transition-all duration-300"
      >
        <div className="flex items-start space-x-6">
          {/* Gift Image */}
          {gift.imageUrl && (
            <div className="flex-shrink-0">
              <img
                src={gift.imageUrl}
                alt={gift.title}
                className="w-20 h-20 rounded-lg object-cover"
                onError={(e) => {
                  e.target.src = '/placeholder-gift.jpg';
                }}
              />
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-text-primary mb-1 truncate">
                  {gift.title}
                </h3>
                
                <div className="flex items-center space-x-4 text-sm text-text-secondary">
                  {gift.recipient && (
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{gift.recipient.name}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-1">
                    <DollarSign className="w-4 h-4" />
                    <span>{formatCurrency(gift.price)}</span>
                  </div>
                  
                  {gift.occasion && (
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{gift.occasion}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[gift.status] || 'bg-gray-100 text-gray-800'}`}>
                  {gift.status}
                </span>
                
                {gift.priority && (
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[gift.priority] || 'bg-gray-100 text-gray-800'}`}>
                    {gift.priority}
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            {gift.description && (
              <p className="text-sm text-text-secondary mb-4 line-clamp-2">
                {gift.description}
              </p>
            )}

            {/* Gift Card Balance & Expiration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {gift.isGiftCard && (
                <div>
                  <GiftCardBalanceTracker 
                    gift={gift} 
                    onUpdate={(updatedGift) => {
                      console.log('Gift card balance updated:', updatedGift);
                    }}
                  />
                </div>
              )}
              
              <div>
                <GiftExpirationTracker 
                  gift={gift}
                  onUpdate={(updatedGift) => {
                    console.log('Gift expiration updated:', updatedGift);
                  }}
                />
              </div>
            </div>

            {/* Tags */}
            {gift.tags && gift.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {gift.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-surface-elevated text-text-secondary"
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Ethical Badge */}
            {gift.isEthical && (
              <div className="mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                  Ethical Product
                </span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between">
              <select
                value={gift.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-3 py-2 border border-border rounded-lg bg-surface text-text-primary text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="idea">Idea</option>
                <option value="purchased">Purchased</option>
                <option value="wrapped">Wrapped</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="given">Given</option>
              </select>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onEdit && onEdit(gift)}
                  className="p-2 text-text-secondary hover:text-primary transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete && onDelete(gift.id)}
                  className="p-2 text-text-secondary hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return <GiftCardContent />;
};

export default GiftCard;