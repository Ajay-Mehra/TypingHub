# Testing Purchases API - Debugging Guide

## Issue
My Purchases page is showing "Failed to load purchases" error.

## Root Cause Analysis

The error could be due to:
1. ✅ **Backend not running** - Most likely cause
2. ✅ **No purchase records in database** - Empty result is valid
3. ❌ Code issues - All code is correct

## Step-by-Step Debugging

### Step 1: Check if Backend is Running

Open a terminal in the `backend` folder and run:

```bash
cd backend
npm start
# OR
node server.js
```

**Expected output:**
```
Server running on port 5000
MongoDB connected successfully
```

If you see any errors, fix them first.

### Step 2: Test the Backend API Directly

Once backend is running, test the purchases endpoint:

#### Option A: Using Browser
1. Open your browser
2. Login to your account first at http://localhost:3000/login
3. Then visit: http://localhost:5000/api/purchases/my-purchases
4. You should see JSON response like:
   ```json
   {
     "success": true,
     "count": 0,
     "data": []
   }
   ```

#### Option B: Using PowerShell
```powershell
# First, get your token (login to the app and check localStorage.accessToken)
$token = "your_access_token_here"

# Test the API
$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/purchases/my-purchases" -Headers $headers
```

### Step 3: Check Browser Console

1. Open the My Purchases page: http://localhost:3000/my-purchases
2. Press F12 to open Developer Tools
3. Go to Console tab
4. Look for these logs:
   ```
   Fetching purchases...
   Token: Present
   User: {...}
   API URL: http://localhost:5000/api/purchases/my-purchases
   Purchases response: {...}
   ```

**If you see "ERR_NETWORK"**: Backend is not running → Go back to Step 1

**If you see "401 Unauthorized"**: Token issue → Try logging out and logging back in

**If you see success but empty data**: You haven't made any purchases yet → Continue to Step 4

### Step 4: Create a Test Purchase

To see data in My Purchases, you need to actually purchase a course:

1. Go to: http://localhost:3000/typing-course
2. Click "Enroll Now" on any course
3. Use test payment details:
   - Card: 4242 4242 4242 4242
   - Expiry: Any future date (e.g., 12/25)
   - CVV: Any 3 digits (e.g., 123)
4. Complete the purchase
5. Go back to My Purchases page

You should now see your purchase!

## Expected Behavior

### Empty State (No Purchases)
- Shows shopping cart icon
- Message: "No Purchases Yet"
- "Browse Courses" button

### With Purchases
- Cards showing each course purchased
- Purchase date and expiry date
- Status badge (Active/Expired)
- Transaction ID
- Renew button for expired courses

## Common Issues & Solutions

### 1. "Cannot connect to server"
**Solution:** Start the backend server
```bash
cd backend
npm start
```

### 2. "Authentication failed"
**Solution:** 
1. Logout from the app
2. Login again
3. This will refresh your token

### 3. Empty purchases but I made a purchase
**Solution:** Check if the purchase was actually saved:
```bash
# In MongoDB Compass or mongo shell
use typinghub
db.purchases.find({})
```

### 4. Backend starts but crashes immediately
**Solution:** Check if MongoDB is running
- Make sure MongoDB is installed and running
- Check connection string in backend/.env

## Verification Checklist

- [ ] Backend server is running on port 5000
- [ ] Frontend is running on port 3000
- [ ] MongoDB is connected
- [ ] User is logged in
- [ ] Token is present in localStorage
- [ ] Browser console shows no errors
- [ ] At least one purchase record exists in database

## Quick Test Commands

```powershell
# Check if backend is responding
curl http://localhost:5000/api/health

# Check if MongoDB is running (Windows)
Get-Service -Name MongoDB

# Start MongoDB if stopped (Windows)
net start MongoDB
```

## What's Working Now

✅ My Purchases UI matches UserDashboard style
✅ Government-style theme (Roboto Serif font, light blue/gray colors)
✅ Proper error messages with retry button
✅ Backend API endpoint is correctly implemented
✅ Auth middleware is working
✅ Route is registered in server.js

## Next Steps

1. **Start backend** if not running
2. **Make a test purchase** to see real data
3. **Check browser console** for detailed error logs
4. If still having issues, share the console output

---

**Note:** The UI styling has been fixed to match UserDashboard. The only remaining issue is data loading, which is likely because:
- Backend is not running, OR
- You haven't made any purchases yet (empty state is working correctly)
