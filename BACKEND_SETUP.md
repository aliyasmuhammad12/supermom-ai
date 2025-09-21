# Backend Migration Setup

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://postgres.hhdwnjezntztueiuznwn:blamed-MARIGOLD-front@aws-0-us-east-1.pooler.supabase.com:6543/postgres"

# Session Secret
SESSION_SECRET="FRYsQ2d6ACY_NRB*zvfHKX9g-u*_fTx"

# Anthropic AI
ANTHROPIC_API_KEY="your-anthropic-api-key-here"

# Stripe
STRIPE_SECRET_KEY="your-stripe-secret-key-here"
NEXT_PUBLIC_STRIPE_PUBLIC_KEY="your-stripe-public-key-here"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://hhdwnjezntztueiuznwn.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjQ0ODYsImV4cCI6MjA2OTgwMDQ4Nn0.BNLNGtz-oPEXngCfyXtu8fF0dXyH6upmO3DmcBfqvrw"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDIyNDQ4NiwiZXhwIjoyMDY5ODAwNDg2fQ.wFgZpNbch7DC0pQwPhGT3R52L-jz7dNnDjvkZnlRrN0"

# Site URL (for password reset redirects)
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

## Database Setup

1. Push the database schema:
```bash
npm run db:push
```

## API Routes Migrated

### Authentication
- ✅ `POST /api/auth/signup` - User registration
- ✅ `POST /api/auth/login` - User login with session management
- ✅ `POST /api/auth/logout` - User logout
- ✅ `GET /api/auth/me` - Get current user info
- ✅ `POST /api/auth/forgot-password` - Password reset
- ⏳ `POST /api/auth/magic-link` - Magic link authentication
- ⏳ `POST /api/auth/2fa/*` - Two-factor authentication

### User Management
- ✅ `GET /api/user/profile` - Get user profile
- ✅ `POST /api/user/profile` - Create/update user profile
- ✅ `PATCH /api/user/profile` - Update user profile

### Chat & AI
- ✅ `GET /api/conversations` - Get user conversations
- ✅ `POST /api/conversations` - Create new conversation
- ✅ `DELETE /api/conversations` - Delete all conversations
- ✅ `GET /api/conversations/[id]/messages` - Get conversation messages
- ✅ `POST /api/conversations/[id]/messages` - Send message and get AI response

### Payment & Subscription
- ✅ `POST /api/stripe/webhook` - Stripe webhook handler
- ✅ `POST /api/stripe/manual-update` - Manual subscription sync

### Admin Management
- ✅ `GET /api/admin/users` - Get all users (admin only)
- ✅ `GET /api/admin/conversations` - Get all conversations (admin only)
- ✅ `GET /api/admin/prompts` - Get all system prompts
- ✅ `POST /api/admin/prompts` - Create system prompt
- ✅ `GET /api/admin/prompts/active` - Get active system prompt
- ✅ `PATCH /api/admin/prompts/[id]` - Update system prompt
- ✅ `POST /api/admin/prompts/[id]/activate` - Activate system prompt

### Completed Features
- ✅ Authentication middleware with session management
- ✅ Database schema and Drizzle ORM integration
- ✅ AI integration with Anthropic Claude
- ✅ Stripe payment processing
- ✅ Admin functionality
- ✅ System prompts management

## Frontend Integration

The following pages have been updated to use the new API:
- ✅ Register page - Uses `/api/auth/signup`
- ✅ Login page - Uses `/api/auth/login`
- ✅ Chat page - Uses conversation and message APIs
- ✅ Trial modal - Updated for new API structure

## Next Steps

1. ✅ Set up authentication middleware for session management
2. ✅ Migrate payment and subscription routes
3. ✅ Add admin functionality
4. ⏳ Implement 2FA features
5. ⏳ Add proper error handling and logging
6. ⏳ Set up environment variables
7. ⏳ Test all API endpoints
8. ⏳ Deploy to production

## Testing the Backend

1. **Set up environment variables** in `.env.local` (copy from the example above):
   ```env
   DATABASE_URL="postgresql://postgres.hhdwnjezntztueiuznwn:blamed-MARIGOLD-front@aws-0-us-east-1.pooler.supabase.com:6543/postgres"
   SESSION_SECRET="FRYsQ2d6ACY_NRB*zvfHKX9g-u*_fTx"
   ANTHROPIC_API_KEY="your-anthropic-api-key-here"
   STRIPE_SECRET_KEY="your-stripe-secret-key-here"
   NEXT_PUBLIC_STRIPE_PUBLIC_KEY="your-stripe-public-key-here"
   NEXT_PUBLIC_SUPABASE_URL="https://hhdwnjezntztueiuznwn.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjQ0ODYsImV4cCI6MjA2OTgwMDQ4Nn0.BNLNGtz-oPEXngCfyXtu8fF0dXyH6upmO3DmcBfqvrw"
   SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDIyNDQ4NiwiZXhwIjoyMDY5ODAwNDg2fQ.wFgZpNbch7DC0pQwPhGT3R52L-jz7dNnDjvkZnlRrN0"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   ```

2. **Push database schema**:
   ```bash
   npm run db:push
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Test the endpoints**:
   - Register: `POST /api/auth/signup`
   - Login: `POST /api/auth/login`
   - Get user: `GET /api/auth/me`
   - Create conversation: `POST /api/conversations`
   - Send message: `POST /api/conversations/[id]/messages`
