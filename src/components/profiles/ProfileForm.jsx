import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { User, Mail, Phone, MapPin, DollarSign, Heart, Calendar, Users, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

import { useAuth } from '../../contexts/AuthContext';
import { recipientsService } from '../../services/recipientsService';
import { formatCurrency } from '../../utils/formatters';

// Validation schema
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  birthday: z.string().optional(),
  anniversary: z.string().optional(),
  relationship: z.string().optional(),
  budget: z.string().transform((val) => {
    // Fixed: Convert string to number for budget input
    if (!val || val === '') return 0;
    return parseFloat(val.replace(/[^0-9.]/g, ''));
  }),
  interests: z.array(z.string()).optional(),
  notes: z.string().optional()
});

const ProfileForm = ({ recipient, onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState(recipient?.interests || []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: recipient?.name || '',
      email: recipient?.email || '',
      phone: recipient?.phone || '',
      address: recipient?.address || '',
      city: recipient?.city || '',
      state: recipient?.state || '',
      country: recipient?.country || '',
      postalCode: recipient?.postalCode || '',
      birthday: recipient?.birthday || '',
      anniversary: recipient?.anniversary || '',
      relationship: recipient?.relationship || '',
      budget: recipient?.budget?.toString() || '0',
      notes: recipient?.notes || ''
    }
  });

  const watchedBudget = watch('budget');

  useEffect(() => {
    if (recipient) {
      reset({
        name: recipient.name || '',
        email: recipient.email || '',
        phone: recipient.phone || '',
        address: recipient.address || '',
        city: recipient.city || '',
        state: recipient.state || '',
        country: recipient.country || '',
        postalCode: recipient.postalCode || '',
        birthday: recipient.birthday || '',
        anniversary: recipient.anniversary || '',
        relationship: recipient.relationship || '',
        budget: recipient.budget?.toString() || '0',
        notes: recipient.notes || ''
      });
      setInterests(recipient.interests || []);
    }
  }, [recipient, reset]);

  const handleAddInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      const newInterests = [...interests, interestInput.trim()];
      setInterests(newInterests);
      setValue('interests', newInterests);
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (interest) => {
    const newInterests = interests.filter(i => i !== interest);
    setInterests(newInterests);
    setValue('interests', newInterests);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddInterest();
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const profileData = {
        ...data,
        interests,
        userId: user.id,
        groupId: user.activeGroupId
      };

      if (recipient) {
        await recipientsService.updateRecipient(recipient.id, profileData);
        toast.success('Profile updated successfully!');
      } else {
        await recipientsService.createRecipient(profileData);
        toast.success('Profile created successfully!');
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const relationshipOptions = [
    { value: '', label: 'Select relationship' },
    { value: 'family', label: 'Family' },
    { value: 'parent', label: 'Parent' },
    { value: 'sibling', label: 'Sibling' },
    { value: 'child', label: 'Child' },
    { value: 'spouse', label: 'Spouse/Partner' },
    { value: 'friend', label: 'Friend' },
    { value: 'colleague', label: 'Colleague' },
    { value: 'teacher', label: 'Teacher' },
    { value: 'other', label: 'Other' }
  ];

  const interestSuggestions = [
    'Technology', 'Books', 'Fitness', 'Cooking', 'Travel', 'Art', 'Music',
    'Sports', 'Fashion', 'Gardening', 'Photography', 'Gaming', 'Crafts',
    'Movies', 'Hiking', 'Yoga', 'Wine', 'Coffee', 'Pets', 'Home Decor'
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information */}
        <div className="bg-surface rounded-xl shadow-soft p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
            <User className="w-5 h-5 mr-2 text-primary" />
            Basic Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="text"
                  {...register('name')}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                  placeholder="Enter full name"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Relationship
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <select
                  {...register('relationship')}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                >
                  {relationshipOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="email"
                  {...register('email')}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                  placeholder="Enter email address"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="tel"
                  {...register('phone')}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                  placeholder="Enter phone number"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Budget */}
        <div className="bg-surface rounded-xl shadow-soft p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-primary" />
            Budget
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Annual Budget
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="number"
                  step="0.01"
                  {...register('budget')}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                  placeholder="0.00"
                />
              </div>
              {errors.budget && (
                <p className="mt-1 text-sm text-red-600">{errors.budget.message}</p>
              )}
              <p className="mt-2 text-sm text-text-secondary">
                Current budget: {formatCurrency(parseFloat(watchedBudget) || 0)}
              </p>
            </div>

            <div className="flex items-end">
              <div className="w-full p-4 bg-surface-elevated rounded-lg">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Budget tracking</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(parseFloat(watchedBudget) || 0)}
                  </span>
                </div>
                <div className="mt-2 w-full bg-border rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((parseFloat(watchedBudget) || 0) / 1000 * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Important Dates */}
        <div className="bg-surface rounded-xl shadow-soft p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-primary" />
            Important Dates
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Birthday
              </label>
              <input
                type="date"
                {...register('birthday')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Anniversary
              </label>
              <input
                type="date"
                {...register('anniversary')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="bg-surface rounded-xl shadow-soft p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-primary" />
            Address
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-primary mb-2">
                Street Address
              </label>
              <input
                type="text"
                {...register('address')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                placeholder="Enter street address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                City
              </label>
              <input
                type="text"
                {...register('city')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                placeholder="Enter city"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                State/Province
              </label>
              <input
                type="text"
                {...register('state')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                placeholder="Enter state/province"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Country
              </label>
              <input
                type="text"
                {...register('country')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                placeholder="Enter country"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Postal Code
              </label>
              <input
                type="text"
                {...register('postalCode')}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                placeholder="Enter postal code"
              />
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="bg-surface rounded-xl shadow-soft p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
            <Heart className="w-5 h-5 mr-2 text-primary" />
            Interests & Preferences
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Add Interest
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                  placeholder="Type an interest and press Enter"
                />
                <button
                  type="button"
                  onClick={handleAddInterest}
                  className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Interest Suggestions */}
            <div>
              <p className="text-sm font-medium text-text-primary mb-2">Suggestions</p>
              <div className="flex flex-wrap gap-2">
                {interestSuggestions.filter(s => !interests.includes(s)).slice(0, 8).map(suggestion => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      const newInterests = [...interests, suggestion];
                      setInterests(newInterests);
                      setValue('interests', newInterests);
                    }}
                    className="px-3 py-1 text-sm bg-surface-elevated text-text-secondary rounded-full hover:bg-primary hover:text-white transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Interests */}
            {interests.length > 0 && (
              <div>
                <p className="text-sm font-medium text-text-primary mb-2">Selected Interests</p>
                <div className="flex flex-wrap gap-2">
                  {interests.map(interest => (
                    <span
                      key={interest}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary text-white"
                    >
                      {interest}
                      <button
                        type="button"
                        onClick={() => handleRemoveInterest(interest)}
                        className="ml-2 hover:text-red-200 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-surface rounded-xl shadow-soft p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6">Notes</h2>
          <textarea
            {...register('notes')}
            rows={4}
            className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background resize-none"
            placeholder="Add any additional notes about this person (sizes, preferences, etc.)"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-border text-text-primary rounded-lg hover:bg-surface-elevated transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving...' : recipient ? 'Update Profile' : 'Create Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;