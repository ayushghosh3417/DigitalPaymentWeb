# FinTech Digital Wallet & Payments System

A comprehensive secure digital wallet for peer-to-peer payments built with React.js, Node.js, PostgreSQL, and Payment Gateway APIs.

## Features

### Core Features
- **Wallet Management**: Real-time balance tracking and secure fund storage
- **Peer-to-Peer Transfers**: Instant money transfers between users
- **Add Funds**: Secure payment processing via Stripe Elements
- **Withdraw Funds**: Multiple withdrawal methods (bank transfer, debit card)
- **Transaction History**: Complete transaction log with filtering and search

### Security & Authentication
- **Two-Factor Authentication**: Enhanced security via Clerk
- **Advanced Fraud Detection**: Multi-rule fraud detection system including:
  - Large transaction alerts
  - Transaction frequency monitoring
  - Unusual amount patterns
  - Round number transaction detection
  - Same recipient multiple transfer alerts
- **Secure Payment Processing**: PCI-compliant Stripe integration

### Analytics & Insights
- **Payment Analytics**: Comprehensive spending analysis with:
  - Monthly spending trends
  - Transaction type breakdown
  - Top recipients analysis
  - Daily spending patterns
  - Average and largest transaction tracking
- **Interactive Charts**: Bar charts, line graphs, and pie charts for data visualization

### User Experience
- **Professional UI**: Modern, responsive design with dark/light mode
- **Real-time Alerts**: Instant notifications for transactions and security events
- **Profile Management**: User settings, notification preferences, and account management
- **Mobile Responsive**: Optimized for all device sizes

## Tech Stack

- **Frontend**: React.js with Clerk authentication, Framer Motion animations, Lucide icons
- **Backend**: Node.js with Express, comprehensive REST API
- **Database**: PostgreSQL with optimized queries
- **Payment Processing**: Stripe Elements for secure payments
- **Authentication**: Clerk with 2FA support
- **Charts**: Chart.js with react-chartjs-2
- **Styling**: CSS with CSS variables for theming

## Setup

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn
- Clerk account (for authentication)
- Stripe account (for payments)

### Database Setup

1. Install PostgreSQL and create a database
2. Run the initialization script:
   ```sql
   -- Run the contents of backend/init.sql in your PostgreSQL database
   ```

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env`:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://username:password@localhost:5432/digitalwallet
   JWT_SECRET=your_jwt_secret_here
   CLERK_SECRET_KEY=your_clerk_secret_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   ```

4. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env`:
   ```env
   REACT_APP_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   REACT_APP_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   ```

4. Start the development server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication Required Endpoints
- `GET /api/wallet` - Get wallet balance
- `POST /api/transfer` - Transfer money to another user
- `GET /api/transactions` - Get transaction history
- `GET /api/alerts` - Get fraud alerts
- `GET /api/analytics` - Get payment analytics
- `POST /api/add-funds` - Create Stripe payment intent
- `POST /api/confirm-payment` - Confirm Stripe payment
- `POST /api/withdraw` - Request fund withdrawal
- `POST /api/notifications` - Update notification settings

## Usage

1. **Access the Application**:
   - Frontend: `http://localhost:3001`
   - Backend API: `http://localhost:5000`

2. **User Registration/Login**:
   - Sign up/in using Clerk authentication
   - Enable 2FA for enhanced security

3. **Wallet Operations**:
   - View real-time balance
   - Add funds via secure Stripe payment
   - Transfer money to other users
   - Withdraw funds to bank/debit card
   - Monitor transaction history

4. **Security & Monitoring**:
   - Review fraud alerts
   - Analyze spending patterns
   - Manage profile and security settings

## Clerk Setup

1. Create a Clerk application at [https://clerk.com](https://clerk.com)
2. Configure authentication settings and 2FA
3. Get publishable key and secret key from dashboard
4. Add keys to respective `.env` files

## Stripe Setup

1. Create a Stripe account at [https://stripe.com](https://stripe.com)
2. Enable test mode for development
3. Get publishable key and secret key
4. Configure in respective `.env` files
5. Test payments using Stripe test cards

## Security Features

### Fraud Detection Rules
- **Transaction Amount Monitoring**: Alerts for transactions over $1000
- **Frequency Analysis**: Detects high transaction volume in short periods
- **Pattern Recognition**: Identifies unusual spending compared to user averages
- **Structured Transaction Detection**: Flags suspicious round number transfers
- **Recipient Analysis**: Monitors multiple transfers to same recipient

### Payment Security
- **Stripe Elements**: Secure, PCI-compliant payment forms
- **Tokenization**: Sensitive payment data never touches your servers
- **SSL/TLS**: Encrypted data transmission
- **Input Validation**: Comprehensive client and server-side validation

## Development

### Available Scripts
- **Backend**: `npm start` (development), `npm test` (testing)
- **Frontend**: `npm start` (development), `npm run build` (production), `npm test` (testing)

### Project Structure
```
├── backend/
│   ├── index.js          # Main server file
│   ├── package.json      # Backend dependencies
│   ├── init.sql          # Database schema
│   └── .env             # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # React contexts
│   │   ├── App.js        # Main app component
│   │   └── index.js      # App entry point
│   ├── package.json      # Frontend dependencies
│   └── .env             # Environment variables
└── README.md
```

## Testing

### Manual Testing Checklist
- [ ] User registration and login
- [ ] 2FA setup and verification
- [ ] Wallet balance display
- [ ] Fund addition via Stripe
- [ ] Money transfers between users
- [ ] Fund withdrawal requests
- [ ] Transaction history viewing
- [ ] Fraud alert generation
- [ ] Analytics dashboard
- [ ] Profile management
- [ ] Dark/light mode toggle
- [ ] Mobile responsiveness

### Automated Testing
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

## Deployment

### Production Checklist
- [ ] Set production environment variables
- [ ] Configure production database
- [ ] Enable Stripe live mode
- [ ] Set up SSL certificates
- [ ] Configure CORS for production domain
- [ ] Set up monitoring and logging
- [ ] Configure backup systems

### Environment Variables for Production
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-host:5432/dbname
STRIPE_SECRET_KEY=sk_live_...
CLERK_SECRET_KEY=sk_live_...
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Create a Pull Request

## License

ISC License - see LICENSE file for details

## Support

For support, please contact the development team or create an issue in the repository.

## Roadmap

- [ ] Mobile app development
- [ ] Advanced fraud detection with AI/ML
- [ ] Multi-currency support
- [ ] Integration with more payment providers
- [ ] Advanced reporting and business analytics
- [ ] API for third-party integrations
3. Commit changes
4. Push to branch
5. Create a Pull Request

## License

ISC
