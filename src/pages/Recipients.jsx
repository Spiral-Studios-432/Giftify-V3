import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, User, Gift, Trash2, Edit, MoreVertical, DollarSign, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';
import { recipientsService } from '../services/recipientsService';
import { giftsService } from '../services/giftsService';

import LoadingSpinner from '../components/common/LoadingSpinner';
import ProfileCard from '../components/profiles/ProfileCard';
import ProfileForm from '../components/profiles/ProfileForm';
import Modal from '../components/ui/Modal';
import Dropdown from '../components/ui/Dropdown';

const Recipients = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  // State management
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [editingRecipient, setEditingRecipient] = useState(null);
  const [deletingRecipient, setDeletingRecipient] = useState(null);

  // Fetch recipients
  const { data: recipients, isLoading } = useQuery({
    queryKey: ['recipients', user?.id],
    queryFn: async () => {
      return await recipientsService.getRecipients({
        userId: user.id,
        groupId: user.activeGroupId,
        search: searchQuery
      });
    },
    enabled: !!user?.id
  });

  // Fetch recipient statistics
  const { data: recipientStats } = useQuery({
    queryKey: ['recipient-stats', user?.id],
    queryFn: async () => {
      return await recipientsService.getRecipientStats({
        userId: user.id,
        groupId: user.activeGroupId
      });
    },
    enabled: !!user?.id
  });

  // Delete recipient mutation
  const deleteRecipientMutation = useMutation({
    mutationFn: async (recipientId) => {
      // Fixed: First delete all associated gifts
      const recipientGifts = await giftsService.getGifts({ 
        recipientId,
        userId: user.id 
      });
      
      // Delete all gifts for this recipient
      await Promise.all(
        recipientGifts.map(gift => giftsService.deleteGift(gift.id))
      );
      
      // Then delete the recipient
      return await recipientsService.deleteRecipient(recipientId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipients'] });
      queryClient.invalidateQueries({ queryKey: ['recipient-stats'] });
      queryClient.invalidateQueries({ queryKey: ['gifts'] });
      toast.success('Recipient and associated gifts deleted successfully');
      setDeletingRecipient(null);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete recipient');
    }
  });

  // Filter recipients based on search
  const filteredRecipients = useMemo(() => {
    if (!recipients) return [];
    
    return recipients.filter(recipient => {
      const matchesSearch = !searchQuery || 
        recipient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipient.relationship?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipient.interests?.some(interest => 
          interest.toLowerCase().includes(searchQuery.toLowerCase())
        );
      
      return matchesSearch;
    });
  }, [recipients, searchQuery]);

  const handleAddRecipient = () => {
    setEditingRecipient(null);
    setShowProfileForm(true);
  };

  const handleEditRecipient = (recipient) => {
    setEditingRecipient(recipient);
    setShowProfileForm(true);
  };

  const handleCloseForm = () => {
    setShowProfileForm(false);
    setEditingRecipient(null);
  };

  const handleFormSuccess = () => {
    handleCloseForm();
    queryClient.invalidateQueries({ queryKey: ['recipients'] });
    queryClient.invalidateQueries({ queryKey: ['recipient-stats'] });
  };

  const handleDeleteRecipient = (recipient) => {
    setDeletingRecipient(recipient);
  };

  const confirmDeleteRecipient = async () => {
    if (deletingRecipient) {
      await deleteRecipientMutation.mutateAsync(deletingRecipient.id);
    }
  };

  const handleViewGifts = (recipientId) => {
    navigate(`/gifts/${recipientId}`);
  };

  const getDropdownItems = (recipient) => [
    {
      label: 'View Gifts',
      icon: Gift,
      onClick: () => handleViewGifts(recipient.id)
    },
    {
      label: 'Edit Profile',
      icon: Edit,
      onClick: () => handleEditRecipient(recipient)
    },
    {
      label: 'Delete',
      icon: Trash2,
      onClick: () => handleDeleteRecipient(recipient),
      variant: 'danger'
    }
  ];

  if (isLoading) {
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
              <h1 className="text-2xl font-bold text-text-primary">Recipients</h1>
              <p className="text-text-secondary mt-1">
                Manage your gift recipients and their preferences
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleAddRecipient}
                className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Recipient</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Overview */}
        {recipientStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-surface rounded-lg p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Total Recipients</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {recipientStats.totalRecipients}
                  </p>
                </div>
                <User className="w-8 h-8 text-primary" />
              </div>
            </div>

            <div className="bg-surface rounded-lg p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">With Birthdays</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {recipientStats.withBirthdays}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-surface rounded-lg p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Total Budget</p>
                  <p className="text-2xl font-bold text-text-primary">
                    ${recipientStats.totalBudget.toLocaleString()}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-surface rounded-lg p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Avg. Budget</p>
                  <p className="text-2xl font-bold text-text-primary">
                    ${Math.round(recipientStats.averageBudget)}
                  </p>
                </div>
                <Gift className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-surface rounded-xl shadow-soft p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search recipients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <select className="px-4 py-3 border border-border rounded-lg bg-background text-text-primary">
                <option value="">All Relationships</option>
                <option value="family">Family</option>
                <option value="friend">Friends</option>
                <option value="colleague">Colleagues</option>
                <option value="other">Other</option>
              </select>

              <select className="px-4 py-3 border border-border rounded-lg bg-background text-text-primary">
                <option value="">Sort by</option>
                <option value="name">Name</option>
                <option value="birthday">Birthday</option>
                <option value="budget">Budget</option>
                <option value="created">Date Added</option>
              </select>
            </div>
          </div>
        </div>

        {/* Recipients Grid */}
        {filteredRecipients.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-surface rounded-xl p-8 shadow-soft">
              <div className="w-16 h-16 bg-surface-elevated rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-text-secondary" />
              </div>
              <h3 className="text-lg font-medium text-text-primary mb-2">
                {searchQuery ? 'No recipients found' : 'No recipients yet'}
              </h3>
              <p className="text-text-secondary mb-6">
                {searchQuery
                  ? 'Try adjusting your search criteria'
                  : 'Start adding recipients to organize your gift giving'}
              </p>
              <button
                onClick={handleAddRecipient}
                className="flex items-center space-x-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors mx-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Your First Recipient</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredRecipients.map((recipient) => (
                <motion.div
                  key={recipient.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="bg-surface rounded-xl shadow-soft overflow-hidden hover:shadow-soft-lg transition-shadow">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-text-primary">
                              {recipient.name}
                            </h3>
                            <p className="text-sm text-text-secondary">
                              {recipient.relationship || 'No relationship set'}
                            </p>
                          </div>
                        </div>
                        <Dropdown
                          items={getDropdownItems(recipient)}
                          trigger={
                            <button className="p-2 hover:bg-surface-elevated rounded-lg transition-colors">
                              <MoreVertical className="w-4 h-4 text-text-secondary" />
                            </button>
                          }
                        />
                      </div>

                      <div className="space-y-3">
                        {recipient.birthday && (
                          <div className="flex items-center space-x-2 text-sm">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            <span className="text-text-secondary">Birthday:</span>
                            <span className="text-text-primary">
                              {new Date(recipient.birthday).toLocaleDateString()}
                            </span>
                          </div>
                        )}

                        {recipient.budget > 0 && (
                          <div className="flex items-center space-x-2 text-sm">
                            <DollarSign className="w-4 h-4 text-green-500" />
                            <span className="text-text-secondary">Budget:</span>
                            <span className="text-text-primary font-medium">
                              ${recipient.budget}
                            </span>
                          </div>
                        )}

                        {recipient.interests && recipient.interests.length > 0 && (
                          <div>
                            <p className="text-sm text-text-secondary mb-2">Interests:</p>
                            <div className="flex flex-wrap gap-1">
                              {recipient.interests.slice(0, 3).map((interest) => (
                                <span
                                  key={interest}
                                  className="px-2 py-1 text-xs bg-primary/20 text-primary rounded-full"
                                >
                                  {interest}
                                </span>
                              ))}
                              {recipient.interests.length > 3 && (
                                <span className="px-2 py-1 text-xs bg-surface-elevated text-text-secondary rounded-full">
                                  +{recipient.interests.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-4 border-t border-border">
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => handleViewGifts(recipient.id)}
                            className="text-sm text-primary hover:text-primary/80 transition-colors"
                          >
                            View Gifts
                          </button>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditRecipient(recipient)}
                              className="p-2 text-text-secondary hover:text-primary transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteRecipient(recipient)}
                              className="p-2 text-text-secondary hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Profile Form Modal */}
        <Modal
          isOpen={showProfileForm}
          onClose={handleCloseForm}
          title={editingRecipient ? 'Edit Recipient' : 'Add New Recipient'}
          size="large"
        >
          <div className="max-h-[80vh] overflow-y-auto">
            <ProfileForm
              recipient={editingRecipient}
              onSuccess={handleFormSuccess}
              onCancel={handleCloseForm}
            />
          </div>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={!!deletingRecipient}
          onClose={() => setDeletingRecipient(null)}
          title="Delete Recipient"
          size="small"
        >
          <div className="p-6">
            <p className="text-text-primary mb-6">
              Are you sure you want to delete {deletingRecipient?.name}? This will also delete all associated gifts and cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeletingRecipient(null)}
                className="px-4 py-2 border border-border text-text-primary rounded-lg hover:bg-surface-elevated transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteRecipient}
                disabled={deleteRecipientMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleteRecipientMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default Recipients;