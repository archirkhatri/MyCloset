-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create clothes table
CREATE TABLE IF NOT EXISTS clothes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    image TEXT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    subcategory VARCHAR(50) NOT NULL,
    primary_color VARCHAR(50) NOT NULL,
    secondary_color VARCHAR(50),
    pattern VARCHAR(50),
    material VARCHAR(50),
    brand VARCHAR(100),
    size VARCHAR(50),
    fit VARCHAR(50),
    season VARCHAR(50) NOT NULL,
    occasion VARCHAR(50) NOT NULL,
    purchase_date DATE,
    favorite BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'Available' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    
    -- AI Reserved Fields
    ai_tags JSONB,
    ai_embedding FLOAT[], -- Array of floats for embeddings representation
    ai_confidence FLOAT,
    ai_metadata JSONB
);

-- Index for user isolation on clothes
CREATE INDEX IF NOT EXISTS idx_clothes_user_id ON clothes(user_id);
CREATE INDEX IF NOT EXISTS idx_clothes_category ON clothes(category);
CREATE INDEX IF NOT EXISTS idx_clothes_status ON clothes(status);

-- Create outfits table
CREATE TABLE IF NOT EXISTS outfits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    occasion VARCHAR(50) NOT NULL,
    notes TEXT,
    favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Index for user isolation on outfits
CREATE INDEX IF NOT EXISTS idx_outfits_user_id ON outfits(user_id);

-- Create outfit_items association table (many-to-many)
CREATE TABLE IF NOT EXISTS outfit_items (
    outfit_id UUID REFERENCES outfits(id) ON DELETE CASCADE,
    clothing_id UUID REFERENCES clothes(id) ON DELETE CASCADE,
    PRIMARY KEY (outfit_id, clothing_id)
);

-- Triggers for updated_at automatic updates
DROP TRIGGER IF EXISTS update_clothes_updated_at ON clothes;
CREATE TRIGGER update_clothes_updated_at
    BEFORE UPDATE ON clothes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_outfits_updated_at ON outfits;
CREATE TRIGGER update_outfits_updated_at
    BEFORE UPDATE ON outfits
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
