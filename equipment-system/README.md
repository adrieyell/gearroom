# Gear Room: Photography Equipment MERN System

This project keeps the existing React/Next.js interface and uses an Express API
with MongoDB for authentication, equipment inventory, profiles, and borrowing
requests.

## Start locally

1. Start MongoDB locally, or set `MONGODB_URI` in `server/.env`.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Seed the equipment inventory:
   ```bash
   npm run seed
   ```
4. Start the API and web app:
   ```bash
   npm run dev
   ```

The web app runs at `http://localhost:3000` and the API at
`http://localhost:5000`.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
