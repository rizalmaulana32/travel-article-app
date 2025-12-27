# Travel Article App

A travel article platform where users can share and discover travel stories.

## Tech Stack

**Frontend**
- React 19 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Zustand (state management)
- React Router v6
- Axios
- React Hook Form + Zod

**Backend API**
- Strapi CMS (hosted on Koyeb)
- Base URL: `https://extra-brooke-yeremiadio-46b2183e.koyeb.app/api`

## Installation

1. Clone the repository
```bash
git clone https://github.com/rizalmaulana32/travel-article-app.git
cd travel-article-app
```

2. Install dependencies
```bash
npm install
```

3. Install shadcn/ui components
```bash
npx shadcn@latest add button input card label textarea select dialog alert skeleton badge separator avatar dropdown-menu
```

4. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env` and add your API base URL.

5. Run the development server
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Project Structure

```
src/
├── components/
│   ├── articles/     # Article-related components
│   ├── comments/     # Comment components
│   ├── layout/       # Header, footer, etc.
│   └── ui/           # shadcn UI components
├── pages/
│   ├── auth/         # Login, register pages
│   ├── articles/     # Article list, detail, form pages
│   └── ProfilePage.tsx
├── services/         # API service functions
├── store/            # Zustand state stores
├── types/            # TypeScript type definitions
├── routes/           # Route guards and protection
├── constants/        # API endpoints and constants
└── lib/              # Utility functions
```

## Naming Conventions

**Components**: PascalCase (e.g., `ArticleCard.tsx`, `Header.tsx`)
**Services**: camelCase with `.service.ts` suffix (e.g., `articles.service.ts`)
**Stores**: camelCase with `Store` suffix (e.g., `articlesStore.ts`, `authStore.ts`)
**Types**: PascalCase for interfaces (e.g., `Article`, `User`, `ApiResponse`)
**Pages**: PascalCase with `Page` suffix (e.g., `ArticlesListPage.tsx`)

## Key Features

- User authentication (login/register)
- Create, edit, and delete articles
- Filter articles by title, category, author, and date
- Comment on articles
- Image upload for article covers
- User profile page
- Dark mode support
- Responsive design

## Environment Variables

```env
VITE_API_BASE_URL=https://extra-brooke-yeremiadio-46b2183e.koyeb.app/api
```
