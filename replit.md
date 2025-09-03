# Cookie's Tournaments

## Overview

Cookie's Tournaments is a full-stack web application for managing gaming tournaments. The platform provides a playful, cookie-themed interface where users can register for tournaments, view leaderboards, participate in chat, and admins can manage tournaments and users. The application supports multiple gaming competitions including CS2, Valorant, and League of Legends.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with pages for home, tournaments, leaderboard, rules, chat, and admin
- **UI Components**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting both light and dark modes
- **State Management**: TanStack React Query for server state management and data fetching
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with route-based organization
- **Authentication**: Session-based authentication with bcrypt for password hashing
- **Data Storage**: In-memory storage implementation with interface for easy database migration
- **Middleware**: Custom logging, error handling, and authentication middleware

### Data Storage Solutions
- **Current Implementation**: In-memory storage using JavaScript Maps for development
- **Database Ready**: Drizzle ORM configured for PostgreSQL with Neon Database serverless driver
- **Schema Definition**: Shared schema between client and server using Drizzle and Zod
- **Tables**: Users, tournaments, tournament participants, and chat messages with proper relationships

### Authentication and Authorization
- **Strategy**: Session-based authentication with role-based access control
- **Password Security**: bcrypt hashing with salt rounds
- **Authorization Levels**: Regular users and admin users with different access permissions
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)

### External Dependencies
- **Database**: Neon Database (PostgreSQL serverless)
- **UI Framework**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS for utility-first styling
- **Build Tools**: Vite for fast development and optimized production builds
- **Development**: Replit-specific plugins for development environment integration
- **Fonts**: Google Fonts integration for custom typography
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date formatting and manipulation
- **Validation**: Zod for schema validation across client and server