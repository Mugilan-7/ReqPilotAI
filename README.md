# ReqPilot AI - Intelligent Requirements Management

A modern, AI-powered requirements management system built with Next.js, Prisma, and cutting-edge web technologies. ReqPilot AI streamlines the process of gathering, organizing, and managing project requirements with intelligent automation and collaboration features.

## 🚀 Features

- **AI-Powered Chat**: Interactive AI assistant for requirement gathering and analysis
- **Document Management**: Create, edit, and manage requirement documents with markdown support
- **Project Management**: Organize requirements across multiple projects
- **Meeting Integration**: Record and transcribe meetings to extract requirements
- **Diagram Support**: Visualize requirements using Mermaid diagrams
- **Real-time Collaboration**: Share documents and collaborate with team members
- **Authentication**: Secure login with Google OAuth and email/password options
- **Export Options**: Generate PDF, DOCX, and other formats from documents
- **Dark Mode**: Full theme support with system preference detection

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Next.js API Routes
- **Database**: Prisma ORM with PostgreSQL
- **UI Components**: Radix UI, Tailwind CSS
- **Authentication**: JWT, bcryptjs, Google OAuth
- **Markdown**: React Markdown with syntax highlighting
- **Diagrams**: Mermaid.js for requirement visualization
- **PDF/Export**: jsPDF, docx, html-to-image
- **State Management**: React Context API
- **Form Handling**: React Hook Form with Zod validation

## 📋 Project Structure

```
src/
├── app/                      # Next.js app directory
│   ├── (auth)/              # Authentication routes (login, signup, password reset)
│   ├── (dashboard)/         # Main application routes
│   │   ├── ai-chat/         # AI chat interface
│   │   ├── dashboard/       # Main dashboard
│   │   ├── diagrams/        # Diagram viewer
│   │   ├── documents/       # Document management
│   │   ├── meetings/        # Meeting management
│   │   ├── projects/        # Project management
│   │   └── profile/         # User profile
│   ├── api/                 # API routes
│   └── shared/              # Shared document routes
├── components/              # Reusable UI components
├── features/                # Feature-specific components and logic
├── hooks/                   # Custom React hooks
├── lib/                     # Utilities and helpers
├── services/                # External service integrations
├── types/                   # TypeScript type definitions
└── utils/                   # Helper functions
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Mugilan-7/ReqPilotAI.git
   cd ReqPilotAI
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=your_postgresql_connection_string
   NEXTAUTH_SECRET=your_secret_key
   NEXTAUTH_URL=http://localhost:3000
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   JWT_SECRET=your_jwt_secret
   ```

4. **Initialize the database**
   ```bash
   npm run db:generate
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## 📦 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build the production bundle
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push database schema changes
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data

## 🔐 Authentication

ReqPilot AI supports multiple authentication methods:

- **Email & Password**: Secure authentication with bcryptjs hashing
- **Google OAuth**: Single sign-on via Google
- **JWT Tokens**: Stateless session management
- **Password Reset**: Email-based password recovery

## 🤖 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Resources
- `GET/POST /api/projects` - Project management
- `GET/POST /api/documents` - Document management
- `GET/POST /api/chats` - Chat messages
- `GET/POST /api/meetings` - Meeting management
- `GET/POST /api/templates` - Document templates

## 🎨 UI Components

Custom Radix UI-based components with Tailwind CSS:
- Button, Badge, Card
- Dialog, Popover, Dropdown Menu
- Select, Tabs, Toast Notifications
- Avatar, Label, Separator

## 📚 Database Schema

The application uses Prisma ORM with PostgreSQL. Key models include:
- `User` - User accounts and profiles
- `Project` - Project containers
- `Document` - Requirement documents
- `Chat` - Chat conversations
- `Meeting` - Meeting records
- `Template` - Document templates

See `prisma/schema.prisma` for the complete schema.

## 🚢 Deployment

### Vercel
This project is optimized for deployment on Vercel:

```bash
npm run build
npm start
```

### Railway / Docker
Docker support is available with Nixpacks configuration for containerized deployment.

## 🛠️ Development Workflow

1. Create a feature branch
2. Make your changes
3. Run tests and linting: `npm run lint`
4. Format code: `npm run format`
5. Commit with clear messages
6. Push to GitHub and create a pull request

## 📝 Code Quality

- **Linting**: ESLint with Next.js configuration
- **Formatting**: Prettier with Tailwind CSS plugin
- **Type Safety**: TypeScript for type checking
- **Pre-commit Hooks**: Husky for git hooks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

[Mugilan-7](https://github.com/Mugilan-7)

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Prisma](https://www.prisma.io/) - Database ORM
- [Radix UI](https://www.radix-ui.com/) - Component library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Mermaid](https://mermaid.js.org/) - Diagram rendering

## 📞 Support

For support, please open an issue on GitHub or contact the maintainers.

---

**Built with ❤️ using Next.js and modern web technologies**
