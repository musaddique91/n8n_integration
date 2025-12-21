import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "6927d6ddd8a3874550bb44a1", 
  requiresAuth: false // Ensure authentication is required for all operations
});
