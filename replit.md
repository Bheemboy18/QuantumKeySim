# BB84 Quantum Key Distribution Simulator

## Overview

This is an interactive educational simulator for the BB84 Quantum Key Distribution protocol, built as a full-stack web application. The simulator demonstrates how quantum cryptography enables secure key exchange between two parties (Alice and Bob) while detecting potential eavesdropping attempts by a third party (Eve). The application features real-time visualization of quantum states, protocol steps, and cryptographic statistics to help users understand the fundamental principles of quantum key distribution.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and component-based development
- **UI Library**: Radix UI primitives with shadcn/ui components for consistent, accessible interface design
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: React hooks and context for local state, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Development**: tsx for TypeScript execution in development mode
- **Production Build**: esbuild for fast, optimized server bundling

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless hosting for scalable data persistence
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: User authentication table with username/password fields
- **Storage Interface**: Abstracted storage layer with in-memory fallback for development

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **User Model**: Basic username/password authentication with UUID primary keys
- **Security**: Prepared for secure session handling and user state management

### Core Application Logic
- **BB84 Protocol**: Custom TypeScript implementation simulating quantum key distribution
- **Quantum Simulation**: Models qubit states, basis choices, measurements, and eavesdropping detection
- **Real-time Updates**: Observer pattern for state synchronization between protocol engine and UI
- **Educational Features**: Step-by-step protocol visualization with statistical analysis

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database URL**: Environment-based configuration for flexible deployment

### UI Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible React primitives
- **Lucide React**: Feather-inspired icon library for consistent iconography
- **TanStack Query**: Powerful data synchronization for server state management

### Development Tools
- **Replit Integration**: Custom development environment with error overlay and cartographer support
- **TypeScript**: Static type checking for improved code quality and developer experience
- **ESLint/Prettier**: Code formatting and linting for consistent code style

### Build and Deployment
- **Vite Plugins**: React support, runtime error handling, and development tooling
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer
- **Environment Variables**: Secure configuration management for database connections

### Educational and Visualization
- **Custom Quantum Simulator**: Pure TypeScript implementation of BB84 protocol
- **Real-time Statistics**: Live computation of quantum bit error rates and key efficiency
- **Interactive Controls**: User-friendly interface for protocol experimentation