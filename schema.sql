-- Ethical Gift Tracking App Database Schema
-- Comprehensive schema with multi-tenancy, ethical tracking, and advanced features

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar TEXT,
    phone VARCHAR(20),
    timezone VARCHAR(50) DEFAULT 'UTC',
    currency VARCHAR(3) DEFAULT 'USD',
    language VARCHAR(5) DEFAULT 'en',
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    two_factor_enabled BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Groups Table (for multi-tenancy)
CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    avatar TEXT,
    is_active BOOLEAN DEFAULT true,
    max_members INTEGER DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Group Members Table
CREATE TABLE group_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member', -- admin, member, viewer
    permissions JSONB DEFAULT '{}',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    invited_by UUID REFERENCES users(id),
    UNIQUE(group_id, user_id)
);

-- Recipients Table
CREATE TABLE recipients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(2),
    postal_code VARCHAR(20),
    birthday DATE,
    anniversary DATE,
    interests TEXT[], -- Array of interest tags
    preferences JSONB DEFAULT '{}', -- Size, color, brand preferences
    relationship VARCHAR(50),
    budget DECIMAL(10,2) DEFAULT 0,
    notes TEXT,
    avatar TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Gifts Table
CREATE TABLE gifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID REFERENCES recipients(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    store_name VARCHAR(255),
    store_url TEXT,
    product_url TEXT,
    image_url TEXT,
    sku VARCHAR(100),
    status VARCHAR(20) DEFAULT 'idea', -- idea, purchased, wrapped, shipped, delivered, given
    occasion VARCHAR(50),
    priority VARCHAR(10) DEFAULT 'medium', -- low, medium, high
    purchase_date DATE,
    give_date DATE,
    delivery_date DATE,
    is_ethical BOOLEAN DEFAULT false,
    sustainability_score INTEGER CHECK (sustainability_score >= 0 AND sustainability_score <= 100),
    carbon_footprint DECIMAL(10,2),
    tags TEXT[], -- Array of custom tags
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Stores Table
CREATE TABLE stores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE NOT NULL,
    logo_url TEXT,
    description TEXT,
    is_ethical BOOLEAN DEFAULT false,
    sustainability_score INTEGER CHECK (sustainability_score >= 0 AND sustainability_score <= 100),
    ethical_certifications TEXT[], -- Array of certification IDs
    api_endpoint TEXT,
    affiliate_program BOOLEAN DEFAULT false,
    commission_rate DECIMAL(5,2),
    shipping_countries TEXT[], -- Array of country codes
    return_policy TEXT,
    customer_rating DECIMAL(3,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Occasions Table
CREATE TABLE occasions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    date DATE,
    type VARCHAR(20), -- birthday, anniversary, holiday, custom
    recurring BOOLEAN DEFAULT false,
    recurrence_pattern VARCHAR(20), -- yearly, monthly, weekly
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Gift Occasions Junction Table
CREATE TABLE gift_occasions (
    gift_id UUID REFERENCES gifts(id) ON DELETE CASCADE,
    occasion_id UUID REFERENCES occasions(id) ON DELETE CASCADE,
    PRIMARY KEY (gift_id, occasion_id)
);

-- Price Alerts Table
CREATE TABLE price_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    gift_id UUID REFERENCES gifts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    target_price DECIMAL(10,2) NOT NULL,
    current_price DECIMAL(10,2),
    price_drop_threshold DECIMAL(5,2) DEFAULT 10.00, -- Percentage
    is_active BOOLEAN DEFAULT true,
    last_checked TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    notification_sent BOOLEAN DEFAULT false
);

-- Group Gifts Table (for collaborative gifting)
CREATE TABLE group_gifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    gift_id UUID REFERENCES gifts(id) ON DELETE CASCADE,
    organizer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    total_amount DECIMAL(10,2) NOT NULL,
    contribution_amount DECIMAL(10,2),
    min_contribution DECIMAL(10,2),
    max_contribution DECIMAL(10,2),
    deadline DATE,
    status VARCHAR(20) DEFAULT 'active', -- active, completed, cancelled, expired
    message TEXT,
    is_anonymous BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Group Gift Contributions
CREATE TABLE group_gift_contributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_gift_id UUID REFERENCES group_gifts(id) ON DELETE CASCADE,
    contributor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    message TEXT,
    is_anonymous BOOLEAN DEFAULT false,
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, completed, refunded
    contributed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    gift_id UUID REFERENCES gifts(id) ON DELETE CASCADE,
    group_gift_contribution_id UUID REFERENCES group_gift_contributions(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    stripe_payment_intent_id VARCHAR(255) UNIQUE,
    stripe_customer_id VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed, refunded
    payment_method VARCHAR(20), -- card, paypal, apple_pay, google_pay
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Ethical Certifications Table
CREATE TABLE ethical_certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    organization VARCHAR(255),
    description TEXT,
    logo_url TEXT,
    website_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Store Certifications Junction Table
CREATE TABLE store_certifications (
    store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
    certification_id UUID REFERENCES ethical_certifications(id) ON DELETE CASCADE,
    certified_at DATE,
    expires_at DATE,
    PRIMARY KEY (store_id, certification_id)
);

-- Gift Genome Profiles (AI-driven personalization)
CREATE TABLE gift_genome_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID REFERENCES recipients(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    personality_traits JSONB DEFAULT '{}', -- Big Five personality traits
    interests_vector JSONB DEFAULT '{}', -- Vector of interest scores
    style_preferences JSONB DEFAULT '{}', -- Fashion, home, tech preferences
    price_sensitivity DECIMAL(3,2), -- 0.0 (price insensitive) to 1.0 (very price sensitive)
    brand_loyalty DECIMAL(3,2), -- Brand preference strength
    sustainability_preference DECIMAL(3,2), -- Environmental consciousness
    social_influence DECIMAL(3,2), -- Peer influence on choices
    innovation_adoption DECIMAL(3,2), -- Early adopter tendency
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Recommendations Table
CREATE TABLE ai_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID REFERENCES recipients(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    gift_id UUID REFERENCES gifts(id) ON DELETE CASCADE,
    recommendation_score DECIMAL(3,2), -- 0.0 to 1.0 confidence score
    recommendation_reason TEXT,
    algorithm_version VARCHAR(20),
    context JSONB DEFAULT '{}', -- Context used for recommendation
    was_accepted BOOLEAN,
    was_purchased BOOLEAN,
    feedback_score INTEGER, -- User rating of recommendation (1-5)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Sessions Table
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Activity Logs Table
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50), -- gift, recipient, group, etc.
    entity_id UUID,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- price_drop, occasion_reminder, group_gift_update, etc.
    title VARCHAR(255) NOT NULL,
    message TEXT,
    data JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT false,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

CREATE INDEX idx_group_members_group_id ON group_members(group_id);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);

CREATE INDEX idx_recipients_user_id ON recipients(user_id);
CREATE INDEX idx_recipients_group_id ON recipients(group_id);
CREATE INDEX idx_recipients_name ON recipients(name);

CREATE INDEX idx_gifts_recipient_id ON gifts(recipient_id);
CREATE INDEX idx_gifts_user_id ON gifts(user_id);
CREATE INDEX idx_gifts_group_id ON gifts(group_id);
CREATE INDEX idx_gifts_status ON gifts(status);
CREATE INDEX idx_gifts_created_at ON gifts(created_at);

CREATE INDEX idx_gift_occasions_gift_id ON gift_occasions(gift_id);
CREATE INDEX idx_gift_occasions_occasion_id ON gift_occasions(occasion_id);

CREATE INDEX idx_price_alerts_gift_id ON price_alerts(gift_id);
CREATE INDEX idx_price_alerts_user_id ON price_alerts(user_id);
CREATE INDEX idx_price_alerts_active ON price_alerts(is_active);

CREATE INDEX idx_group_gifts_gift_id ON group_gifts(gift_id);
CREATE INDEX idx_group_gifts_organizer_id ON group_gifts(organizer_id);

CREATE INDEX idx_group_gift_contributions_group_gift_id ON group_gift_contributions(group_gift_id);
CREATE INDEX idx_group_gift_contributions_contributor_id ON group_gift_contributions(contributor_id);

CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_gift_id ON payments(gift_id);
CREATE INDEX idx_payments_status ON payments(status);

CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_group_id ON activity_logs(group_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON groups 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recipients_updated_at BEFORE UPDATE ON recipients 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gifts_updated_at BEFORE UPDATE ON gifts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON stores 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_group_gifts_updated_at BEFORE UPDATE ON group_gifts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create RLS policies (to be configured in platform)
-- These will be implemented based on the group_id field for multi-tenancy

-- Insert default ethical certifications
INSERT INTO ethical_certifications (name, organization, description) VALUES
('B Corp Certified', 'B Lab', 'Certified B Corporations are businesses that meet the highest standards of verified social and environmental performance, public transparency, and legal accountability.'),
('Fair Trade Certified', 'Fair Trade USA', 'Fair Trade certification ensures that products were made with respect to people and planet.'),
('Carbon Neutral Certified', 'Climate Neutral', 'Companies that have measured their carbon footprint, reduced what they can, and offset the rest.'),
('1% for the Planet', '1% for the Planet', 'Members donate at least 1% of annual sales to environmental nonprofits.'),
('Cruelty Free Certified', 'Leaping Bunny', 'Products and ingredients that are free from animal testing.'),
('Organic Certified', 'USDA Organic', 'Products made with at least 95% organic ingredients.'),
('FSC Certified', 'Forest Stewardship Council', 'Products from responsibly managed forests.');

-- Insert sample stores
INSERT INTO stores (name, domain, is_ethical, sustainability_score) VALUES
('Etsy', 'etsy.com', true, 85),
('Uncommon Goods', 'uncommongoods.com', true, 90),
('Made Trade', 'madetrade.com', true, 95),
('The Citizenry', 'the-citizenry.com', true, 88),
('Patagonia', 'patagonia.com', true, 92),
('Everlane', 'everlane.com', true, 80),
('REI', 'rei.com', true, 85),
('Package Free Shop', 'packagefreeshop.com', true, 93),
('EarthHero', 'earthhero.com', true, 91),
('DoneGood', 'donegood.com', true, 87);

-- Insert sample occasions
INSERT INTO occasions (name, date, type, recurring, recurrence_pattern) VALUES
('Christmas', '2024-12-25', 'holiday', true, 'yearly'),
('Birthday', NULL, 'birthday', false, NULL),
('Anniversary', NULL, 'anniversary', false, NULL),
('Valentine''s Day', '2024-02-14', 'holiday', true, 'yearly'),
('Mother''s Day', '2024-05-12', 'holiday', true, 'yearly'),
('Father''s Day', '2024-06-16', 'holiday', true, 'yearly'),
('Graduation', NULL, 'custom', false, NULL),
('Wedding', NULL, 'custom', false, NULL),
('Housewarming', NULL, 'custom', false, NULL),
('Baby Shower', NULL, 'custom', false, NULL);

-- Create views for common queries
CREATE VIEW user_gift_summary AS
SELECT 
    u.id as user_id,
    u.name as user_name,
    COUNT(DISTINCT r.id) as recipient_count,
    COUNT(DISTINCT g.id) as gift_count,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'idea') as idea_count,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'purchased') as purchased_count,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'given') as given_count,
    COALESCE(SUM(g.price), 0) as total_spent,
    COALESCE(SUM(g.price) FILTER (WHERE g.status = 'purchased'), 0) as spent_purchased,
    COALESCE(SUM(g.price) FILTER (WHERE g.status = 'idea'), 0) as budget_planned
FROM users u
LEFT JOIN recipients r ON u.id = r.user_id
LEFT JOIN gifts g ON r.id = g.recipient_id
GROUP BY u.id, u.name;

CREATE VIEW recipient_gift_summary AS
SELECT 
    r.id as recipient_id,
    r.name as recipient_name,
    r.relationship,
    r.budget,
    COUNT(DISTINCT g.id) as gift_count,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'idea') as idea_count,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'purchased') as purchased_count,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'given') as given_count,
    COALESCE(SUM(g.price), 0) as total_spent,
    COALESCE(SUM(g.price) FILTER (WHERE g.status = 'purchased'), 0) as spent_purchased,
    r.budget - COALESCE(SUM(g.price) FILTER (WHERE g.status = 'purchased'), 0) as budget_remaining
FROM recipients r
LEFT JOIN gifts g ON r.id = g.recipient_id
GROUP BY r.id, r.name, r.relationship, r.budget;

CREATE VIEW monthly_gift_activity AS
SELECT 
    DATE_TRUNC('month', created_at) as month,
    COUNT(DISTINCT g.id) as gifts_created,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'purchased') as gifts_purchased,
    COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'given') as gifts_given,
    COALESCE(SUM(g.price), 0) as total_value,
    COUNT(DISTINCT r.id) as recipients_added
FROM gifts g
LEFT JOIN recipients r ON g.recipient_id = r.id
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC;