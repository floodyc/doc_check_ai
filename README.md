# DocCheck AI - NECB 2020 Compliance Checker

AI-powered building design compliance checking for Canadian National Energy Code for Buildings 2020 (NECB 2020) standards.

## Features

- **Multi-Format Support**: Upload PDF and image files (PNG, JPG)
- **AI-Powered Analysis**: OCR and text extraction from drawings
- **Comprehensive Compliance Checks**: Validates against NECB 2020 standards including:
  - Building Envelope (thermal insulation, air barriers, fenestration)
  - HVAC Systems (efficiency, ventilation, heat recovery)
  - Lighting (power density, controls)
  - Service Water Heating
  - Renewable Energy considerations
- **Credit-Based Pricing**: Pay only for what you use via Stripe
- **Detailed Reports**: Get compliance scores, identified issues, and actionable recommendations
- **Drawing Type Detection**: Automatically classifies architectural, electrical, and mechanical drawings

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with Google OAuth
- **Payments**: Stripe
- **File Processing**: PDF-parse, Tesseract.js (OCR)
- **Deployment**: Vercel (frontend), Railway (database)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account
- Google OAuth credentials (optional)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/doc_check_ai.git
cd doc_check_ai
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for local)
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: From Google Cloud Console
- `STRIPE_SECRET_KEY` & `STRIPE_PUBLISHABLE_KEY`: From Stripe Dashboard
- `STRIPE_WEBHOOK_SECRET`: From Stripe webhook configuration

4. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
doc_check_ai/
├── app/
│   ├── api/
│   │   ├── auth/           # NextAuth configuration
│   │   ├── compliance/     # Compliance check endpoints
│   │   └── stripe/         # Stripe payment endpoints
│   ├── dashboard/          # User dashboard
│   ├── pricing/            # Pricing page
│   ├── compliance/         # Compliance results pages
│   └── page.tsx            # Landing page
├── components/
│   ├── providers.tsx       # Session provider wrapper
│   └── ui/                 # Reusable UI components
├── lib/
│   ├── auth/               # Authentication utilities
│   ├── necb2020/           # NECB 2020 compliance rules
│   ├── pdf/                # PDF and OCR extraction
│   ├── prisma/             # Prisma client
│   └── stripe/             # Stripe configuration
├── prisma/
│   └── schema.prisma       # Database schema
└── types/                  # TypeScript type definitions
```

## Database Schema

The application uses PostgreSQL with the following main models:

- **User**: User accounts with credit balance
- **ComplianceCheck**: Compliance check records
- **Drawing**: Uploaded drawings and extracted data
- **ComplianceIssue**: Identified compliance issues
- **CreditTransaction**: Credit purchase and usage history

## NECB 2020 Compliance Rules

The system checks for:

### Building Envelope
- Thermal insulation requirements (RSI values)
- Air barrier systems
- Window and door performance (U-values, SHGC)

### HVAC Systems
- Equipment efficiency (COP, EER, AFUE)
- Ventilation requirements
- Heat recovery systems

### Lighting
- Lighting power density (LPD)
- Automatic lighting controls

### Service Water Heating
- Water heating efficiency

### Renewable Energy
- On-site renewable energy considerations

## Deployment

### Vercel (Frontend & API)

1. Push your code to GitHub
2. Import project in Vercel dashboard
3. Add environment variables
4. Deploy

### Railway (Database)

1. Create a new PostgreSQL database in Railway
2. Copy the `DATABASE_URL`
3. Add it to Vercel environment variables
4. Run migrations: `npx prisma db push`

### Stripe Webhook Setup

1. Create a webhook endpoint in Stripe Dashboard
2. Point it to: `https://your-domain.com/api/stripe/webhook`
3. Select events: `checkout.session.completed`, `payment_intent.payment_failed`
4. Copy the webhook secret to `STRIPE_WEBHOOK_SECRET`

## Usage

### For Users

1. **Sign Up**: Create an account using Google OAuth
2. **Purchase Credits**: Buy credits from the pricing page
3. **Upload Drawings**: Upload PDF or image files of building drawings
4. **Get Results**: Receive detailed compliance reports with:
   - Overall compliance score
   - Identified issues by severity (critical, major, minor, warning)
   - Specific NECB code references
   - Actionable recommendations

### Credit System

- 10 credits per compliance check
- Credit packages:
  - Starter: 100 credits for $10
  - Professional: 500 credits for $45 (10% discount)
  - Enterprise: 1000 credits for $80 (20% discount)

## Development

### Running Tests

```bash
npm test
```

### Type Checking

```bash
npx tsc --noEmit
```

### Linting

```bash
npm run lint
```

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues or questions:
- GitHub Issues: Create an issue on the repository
- Email: support@doccheck.ai

## Roadmap

- [ ] Support for DWG and DXF file formats
- [ ] Multi-language support (French for Quebec)
- [ ] Additional building codes (IBC, ASHRAE)
- [ ] API access for integration
- [ ] Batch processing for multiple projects
- [ ] Export reports as PDF
- [ ] Team collaboration features

## Acknowledgments

- NECB 2020 standards published by the National Research Council of Canada
- Built with Next.js, Prisma, and Stripe
- OCR powered by Tesseract.js

---

**Note**: This application provides automated compliance checking as a guidance tool. Always consult with qualified professionals for official building code compliance verification.
