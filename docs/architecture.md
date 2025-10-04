# Ethical Gift Tracking App - Architecture

## System Architecture

### Frontend Architecture
```
src/
├── components/
│   ├── common/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── ErrorBoundary.jsx
│   ├── profiles/
│   │   ├── ProfileForm.jsx
│   │   ├── ProfileCard.jsx
│   │   └── ProfileList.jsx
│   ├── gifts/
│   │   ├── GiftForm.jsx
│   │   ├── GiftCard.jsx
│   │   ├── GiftList.jsx
│   │   └── GiftStatusFilter.jsx
│   ├── stores/
│   │   ├── StoreFinder.jsx
│   │   ├── StoreCard.jsx
│   │   └── LocationPicker.jsx
│   ├── chat/
│   │   ├── MessageBubble.jsx
│   │   ├── ChatInterface.jsx
│   │   └── AIConcierge.jsx
│   └── ui/
│       ├── Button.jsx
│       ├── Input.jsx
│       ├── Card.jsx
│       └── Modal.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── GiftManagement.jsx
│   ├── Recipients.jsx
│   ├── StoreFinder.jsx
│   ├── Profile.jsx
│   └── Settings.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useGifts.js
│   ├── useRecipients.js
│   ├── useStores.js
│   └── useTheme.js
├── services/
│   ├── api.js
│   ├── auth.js
│   ├── stripe.js
│   └── ai.js
├── utils/
│   ├── formatters.js
│   ├── validators.js
│   └── constants.js
└── styles/
    ├── globals.css
    ├── theme.css
    └── components.css
```

### Backend Architecture
```
api/
├── routes/
│   ├── auth.js
│   ├── recipients.js
│   ├── gifts.js
│   ├── stores.js
│   ├── payments.js
│   └── ai.js
├── controllers/
│   ├── authController.js
│   ├── recipientController.js
│   ├── giftController.js
│   ├── storeController.js
│   ├── paymentController.js
│   └── aiController.js
├── models/
│   ├── User.js
│   ├── Recipient.js
│   ├── Gift.js
│   ├── Store.js
│   └── Payment.js
├── middleware/
│   ├── auth.js
│   ├── validation.js
│   ├── rateLimit.js
│   └── errorHandler.js
├── services/
│   ├── stripeService.js
│   ├── brightDataService.js
│   ├── emailService.js
│   └── aiService.js
└── utils/
    ├── database.js
    ├── logger.js
    └── helpers.js
```

### Database Schema
```sql
-- Users Table
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Groups Table (for multi-tenancy)
CREATE TABLE groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    owner_id TEXT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Group Members Table
CREATE TABLE group_members (
    id TEXT PRIMARY KEY,
    group_id TEXT REFERENCES groups(id),
    user_id TEXT REFERENCES users(id),
    role TEXT DEFAULT 'member',
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recipients Table
CREATE TABLE recipients (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    group_id TEXT REFERENCES groups(id),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    birthday DATE,
    interests TEXT[], -- JSON array
    relationship TEXT,
    budget DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Gifts Table
CREATE TABLE gifts (
    id TEXT PRIMARY KEY,
    recipient_id TEXT REFERENCES recipients(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    currency TEXT DEFAULT 'USD',
    store_url TEXT,
    image_url TEXT,
    status TEXT DEFAULT 'idea', -- idea, purchased, given, received
    occasion TEXT,
    purchase_date DATE,
    give_date DATE,
    is_ethical BOOLEAN DEFAULT false,
    carbon_footprint DECIMAL(10,2),
    tags TEXT[], -- JSON array
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stores Table
CREATE TABLE stores (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT UNIQUE NOT NULL,
    logo_url TEXT,
    is_ethical BOOLEAN DEFAULT false,
    sustainability_score INTEGER CHECK (sustainability_score >= 0 AND sustainability_score <= 100),
    api_endpoint TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE payments (
    id TEXT PRIMARY KEY,
    gift_id TEXT REFERENCES gifts(id),
    payer_id TEXT REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL,
    stripe_payment_intent_id TEXT UNIQUE,
    status TEXT DEFAULT 'pending', -- pending, completed, failed, refunded
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Group Gifts Table (for split payments)
CREATE TABLE group_gifts (
    id TEXT PRIMARY KEY,
    gift_id TEXT REFERENCES gifts(id),
    organizer_id TEXT REFERENCES users(id),
    total_amount DECIMAL(10,2),
    contribution_amount DECIMAL(10,2),
    deadline DATE,
    status TEXT DEFAULT 'active', -- active, completed, cancelled
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Group Gift Contributions
CREATE TABLE group_gift_contributions (
    id TEXT PRIMARY KEY,
    group_gift_id TEXT REFERENCES group_gifts(id),
    contributor_id TEXT REFERENCES users(id),
    amount DECIMAL(10,2),
    payment_id TEXT REFERENCES payments(id),
    contributed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Price Alerts Table
CREATE TABLE price_alerts (
    id TEXT PRIMARY KEY,
    gift_id TEXT REFERENCES gifts(id),
    user_id TEXT REFERENCES users(id),
    target_price DECIMAL(10,2),
    current_price DECIMAL(10,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Occasions Table
CREATE TABLE occasions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    date DATE,
    type TEXT, -- birthday, anniversary, holiday, custom
    recurring BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Gift Occasions Junction Table
CREATE TABLE gift_occasions (
    gift_id TEXT REFERENCES gifts(id),
    occasion_id TEXT REFERENCES occasions(id),
    PRIMARY KEY (gift_id, occasion_id)
);
```

## Key Features Implementation

### 1. Multi-Tenancy (Group-based RLS)
- Each user belongs to groups
- All data scoped to group_id
- RLS policies enforce group-level access

### 2. Universal Cart
- Integrates with multiple retailers via APIs
- Single checkout experience
- Stripe payment processing

### 3. AI Gift Genome
- Vector embeddings for recipients
- Machine learning recommendations
- Continuous learning from purchases

### 4. Ethical Product Filtering
- Sustainability scores from multiple sources
- Carbon footprint calculations
- Certified ethical product database

### 5. Group Gifting
- Split payment functionality
- Progress tracking
- Automated reminders

## Security Considerations
- JWT authentication
- Row-level security (RLS)
- Input validation and sanitization
- Rate limiting
- HTTPS enforcement
- CORS configuration

## Performance Optimization
- Database indexing
- Caching strategies
- Lazy loading
- Image optimization
- CDN integration
- Service worker for offline functionality

## Monitoring and Analytics
- Error tracking
- Performance monitoring
- User analytics
- A/B testing framework
- Feature flags