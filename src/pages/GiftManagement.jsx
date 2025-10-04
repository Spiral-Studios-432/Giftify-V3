import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Filter, Search, Grid, List, Calendar, DollarSign, User, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';
import { recipientsService } from '../services/recipientsService';
import { giftsService } from '../services/giftsService';

import LoadingSpinner from '../components/common/LoadingSpinner';
import GiftCard from '../components/gifts/GiftCard';
import GiftForm from '../components/gifts/GiftForm';
import GiftStatusFilter from '../components/gifts/GiftStatusFilter';
import Modal from '../components/ui/Modal';

const GiftManagement = () => {
  const { recipientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State management
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showGiftForm, setShowGiftForm] = useState(false);
  const [editingGift, setEditingGift] = useState(null);
  const [selectedRecipient, setSelectedRecipient] = useState(null);

  // Fixed: Reset status filter when recipientId changes
  useEffect(() => {
    setStatusFilter('all');
  }, [recipientId]);

  // Fetch recipient data
  const { data: recipient, isLoading: recipientLoading } = useQuery({
    queryKey: ['recipient', recipientId],
    queryFn: async () => {
      if (!recipientId) return null;
      return await recipientsService.getRecipient(recipientId);
    },
    enabled: !!recipientId
  });

  // Fetch all recipients for filter
  const { data: recipients } = useQuery({
    queryKey: ['recipients', user?.id],
    queryFn: async () => {
      return await recipientsService.getRecipients({
        userId: user.id,
        groupId: user.activeGroupId
      });
    },
    enabled: !!user?.id
  });

  // Fetch gifts
  const { data: gifts, isLoading: giftsLoading, refetch } = useQuery({
    queryKey: ['gifts', recipientId, user?.id, statusFilter],
    queryFn: async () => {
      const params = {
        userId: user.id,
        groupId: user.activeGroupId
      };

      if (recipientId) {
        params.recipientId = recipientId;
      }

      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      return await giftsService.getGifts(params);
    },
    enabled: !!user?.id
  });

  // Filter gifts based on search query
  const filteredGifts = useMemo(() => {
    if (!gifts) return [];
    
    return gifts.filter(gift => {
      const matchesSearch = !searchQuery || 
        gift.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        gift.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        gift.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      return matchesSearch;
    });
  }, [gifts, searchQuery]);

  const handleAddGift = () => {
    setEditingGift(null);
    setShowGiftForm(true);
  };

  const handleEditGift = (gift) => {
    setEditingGift(gift);
    setShowGiftForm(true);
  };

  const handleCloseForm = () => {
    setShowGiftForm(false);
    setEditingGift(null);
  };

  const handleFormSuccess = () => {
    handleCloseForm();
    refetch();
  };

  const handleDeleteGift = async (giftId) => {
    if (window.confirm('Are you sure you want to delete this gift?')) {
      try {
        await giftsService.deleteGift(giftId);
        toast.success('Gift deleted successfully');
        refetch();
      } catch (error) {
        toast.error('Failed to delete gift');
      }
    }
  };

  const handleStatusChange = async (giftId, newStatus) => {
    try {
      await giftsService.updateGift(giftId, { status: newStatus });
      toast.success('Gift status updated');
      refetch();
    } catch (error) {
      toast.error('Failed to update gift status');
    }
  };

  // Calculate statistics
  const stats = useMemo(() => {
    if (!gifts) return { total: 0, idea: 0, purchased: 0, given: 0, totalValue: 0 };
    
    return {
      total: gifts.length,
      idea: gifts.filter(g => g.status === 'idea').length,
      purchased: gifts.filter(g => g.status === 'purchased').length,
      given: gifts.filter(g => g.status === 'given').length,
      totalValue: gifts.reduce((sum, gift) => sum + (gift.price || 0), 0)
    };
  }, [gifts]);

  if (recipientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-surface shadow-soft sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h1 className="text-2xl font-bold text-text-primary">
                {recipient ? `${recipient.name}'s Gifts` : 'Gift Management'}
              </h1>
              <p className="text-text-secondary mt-1">
                {recipient ? `Manage gifts for ${recipient.name}` : 'Track and manage all your gifts'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              {/* Recipient Filter */}
              {!recipientId && recipients && recipients.length > 0 && (
                <select
                  value={selectedRecipient || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value) {
                      navigate(`/gifts/${value}`);
                    } else {
                      navigate('/gifts');
                    }
                  }}
                  className="px-4 py-2 border border-border rounded-lg bg-background text-text-primary"
                >
                  <option value="">All Recipients</option>
                  {recipients.map(recipient => (
                    <option key={recipient.id} value={recipient.id}>
                      {recipient.name}
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={handleAddGift}
                className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Gift</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface rounded-lg p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Total Gifts</p>
                <p className="text-2xl font-bold text-text-primary">{stats.total}</p>
              </div>
              <Tag className="w-8 h-8 text-primary" />
            </div>
          </div>

          <div className="bg-surface rounded-lg p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Ideas</p>
                <p className="text-2xl font-bold text-status-idea">{stats.idea}</p>
              </div>
              <div className="w-8 h-8 bg-status-idea/20 rounded-full flex items-center justify-center">
                <span className="text-status-idea font-bold text-sm">I</span>
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-lg p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Purchased</p>
                <p className="text-2xl font-bold text-status-purchased">{stats.purchased}</p>
              </div>
              <div className="w-8 h-8 bg-status-purchased/20 rounded-full flex items-center justify-center">
                <span className="text-status-purchased font-bold text-sm">P</span>
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-lg p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary">Total Value</p>
                <p className="text-2xl font-bold text-text-primary">
                  ${stats.totalValue.toFixed(0)}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-surface rounded-xl shadow-soft p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search gifts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                />
              </div>
            </div>

            {/* Status Filter */}
            <GiftStatusFilter
              selectedStatus={statusFilter}
              onStatusChange={setStatusFilter}
            />

            {/* View Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary text-white'
                    : 'bg-surface-elevated text-text-secondary hover:bg-surface'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary text-white'
                    : 'bg-surface-elevated text-text-secondary hover:bg-surface'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Gifts Grid/List */}
        {giftsLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filteredGifts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-12"
              >
                <div className="bg-surface rounded-xl p-8 shadow-soft">
                  <div className="w-16 h-16 bg-surface-elevated rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-text-secondary" />
                  </div>
                  <h3 className="text-lg font-medium text-text-primary mb-2">
                    {searchQuery ? 'No gifts found' : 'No gifts yet'}
                  </h3>
                  <p className="text-text-secondary mb-6">
                    {searchQuery
                      ? 'Try adjusting your search criteria'
                      : 'Start adding gifts to track your gift giving'}
                  </p>
                  <button
                    onClick={handleAddGift}
                    className="flex items-center space-x-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors mx-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Your First Gift</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'space-y-4'
                }
              >
                {filteredGifts.map((gift) => (
                  <GiftCard
                    key={gift.id}
                    gift={gift}
                    viewMode={viewMode}
                    onEdit={() => handleEditGift(gift)}
                    onDelete={() => handleDeleteGift(gift.id)}
                    onStatusChange={(newStatus) => handleStatusChange(gift.id, newStatus)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Gift Form Modal */}
      <Modal
        isOpen={showGiftForm}
        onClose={handleCloseForm}
        title={editingGift ? 'Edit Gift' : 'Add New Gift'}
        size="large"
      >
        <GiftForm
          gift={editingGift}
          recipientId={recipientId}
          onSuccess={handleFormSuccess}
          onCancel={handleCloseForm}
        />
      </Modal>
    </div>
  );
};

export default GiftManagement;