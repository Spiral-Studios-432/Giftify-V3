import React from 'react';
import { motion } from 'framer-motion';
import { User, Bot, Clock, Check, AlertCircle } from 'lucide-react';

const MessageBubble = ({ message, isUser, timestamp, status, toolCall, toolResult }) => {
  // Fixed: Handle null or undefined tool results gracefully
  const displayToolResult = () => {
    if (!toolResult) {
      return (
        <div className="mt-2 p-3 bg-surface-elevated rounded-lg">
          <div className="flex items-center space-x-2 text-text-secondary">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">No result available</span>
          </div>
        </div>
      );
    }

    if (typeof toolResult === 'string') {
      return (
        <div className="mt-2 p-3 bg-surface-elevated rounded-lg">
          <p className="text-sm text-text-primary">{toolResult}</p>
        </div>
      );
    }

    if (typeof toolResult === 'object') {
      return (
        <div className="mt-2 p-3 bg-surface-elevated rounded-lg">
          <pre className="text-xs text-text-primary overflow-x-auto">
            {JSON.stringify(toolResult, null, 2)}
          </pre>
        </div>
      );
    }

    return null;
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`flex ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3 max-w-lg`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser 
            ? 'bg-primary text-white' 
            : 'bg-surface-elevated text-text-secondary'
        }`}>
          {isUser ? (
            <User className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4" />
          )}
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          {/* Tool Call (if present) */}
          {toolCall && (
            <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg text-sm">
              <div className="flex items-center space-x-2 text-blue-700">
                <Clock className="w-3 h-3" />
                <span>Calling {toolCall.name}...</span>
              </div>
            </div>
          )}

          {/* Message Bubble */}
          <div className={`px-4 py-3 rounded-2xl max-w-xs lg:max-w-md ${
            isUser
              ? 'bg-primary text-white rounded-br-sm'
              : 'bg-surface text-text-primary rounded-bl-sm shadow-soft'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
            
            {/* Tool Result (if present) */}
            {displayToolResult()}
          </div>

          {/* Message Footer */}
          <div className="flex items-center space-x-2 mt-1">
            {timestamp && (
              <span className="text-xs text-text-secondary">
                {formatTime(timestamp)}
              </span>
            )}
            
            {isUser && status && (
              <div className="flex items-center">
                {status === 'sending' && (
                  <Clock className="w-3 h-3 text-text-secondary" />
                )}
                {status === 'sent' && (
                  <Check className="w-3 h-3 text-text-secondary" />
                )}
                {status === 'delivered' && (
                  <Check className="w-3 h-3 text-primary" />
                )}
                {status === 'failed' && (
                  <AlertCircle className="w-3 h-3 text-red-500" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MessageBubble;