# Passage Flow Testing Guide

## ✅ Complete Flow Verification

### Flow Structure:
```
Add Passage → MongoDB → View Passages
                    ↓
            Assign to Test/Course
                    ↓
            Assigned Passages
```

### Current Implementation Status:

#### 1. **AddPassage Component** ✅
- **API Call**: `POST /api/passages`
- **Action**: Creates new passage in MongoDB
- **Updates**: AdminContext via `setPassages()`
- **Callback**: Calls `onPassageAdded()` to refresh parent

#### 2. **ViewPassages Component** ✅ (FIXED)
- **API Call**: `GET /api/passages`
- **Action**: Fetches ALL passages from MongoDB
- **Now has**: Local state + fetch functionality
- **Fallback**: Uses prop passages OR fetches own

#### 3. **AssignPassage Component** ✅
- **API Call**: `POST /api/passages/assign`
- **Action**: Assigns passage to test/course categories
- **Has**: Local fetch when props empty

#### 4. **AssignedPassages Component** ✅
- **API Call**: `GET /api/passages/test/{testType}`
- **Action**: Fetches passages assigned to specific test
- **Works**: Independently with own fetch

---

## 🧪 Testing Steps:

### Step 1: Check Backend is Running
```bash
# In backend directory
npm start
# OR
node server.js
```

**Expected**: Server running on http://localhost:5000 (or configured port)

### Step 2: Check MongoDB Connection
- Open MongoDB Compass or mongosh
- Connect to your database
- Check `passages` collection exists
- Verify passages are stored

### Step 3: Test Add Passage
1. Open Admin Dashboard
2. Click "Add Passage"
3. Fill title and content
4. Click "Add Passage" button
5. **Check**: Success toast appears
6. **Check MongoDB**: New passage saved
7. **Check Console**: "Successfully added passage: {id}"

### Step 4: Test View Passages
1. Click "View Passages" in sidebar
2. **Open Browser Console** (F12)
3. **Look for**: "Fetched passages in ViewPassages: [...]"
4. **Expected**: Array of passage objects
5. **UI Expected**: Table with passages

### Step 5: Test Assign Passage
1. Click "Assign Passage to Tests"
2. **Check**: Dropdown shows passages
3. Select a passage
4. Select test categories
5. Click "Assign Passage"
6. **Check**: Success toast

### Step 6: Test Assigned Passages
1. Click "Assigned Passages"
2. Select a test category
3. **Expected**: Popup shows assigned passages

---

## 🐛 Debugging Checklist:

### If ViewPassages is Empty:

#### A. Check Network Tab (F12 → Network)
- [ ] Request to `/api/passages` is made
- [ ] Response status is 200
- [ ] Response body contains passages array
- [ ] No CORS errors

#### B. Check Console (F12 → Console)
- [ ] "Fetched passages in ViewPassages: [...]" appears
- [ ] Array has objects with _id, title, content
- [ ] No JavaScript errors
- [ ] No authentication errors

#### C. Check Backend Logs
- [ ] Request received: "GET /api/passages"
- [ ] No errors in MongoDB query
- [ ] Response sent successfully

#### D. Check MongoDB
```javascript
// In mongosh or Compass
db.passages.find().pretty()
```
- [ ] Collection exists
- [ ] Passages have: _id, title, content, createdAt
- [ ] Passages are not deleted

---

## 🔧 Current Fix Applied:

### ViewPassages.tsx Changes:
1. ✅ Added local `passages` state
2. ✅ Added `fetchPassages()` function
3. ✅ Added `useEffect` to fetch when prop is empty
4. ✅ Added `API_CONFIG` import
5. ✅ Renamed prop to `propPassages` to avoid conflicts

### Code Added:
```typescript
const [passages, setPassages] = useState<Passage[]>([]);

useEffect(() => {
  if (propPassages && propPassages.length > 0) {
    setPassages(propPassages);
    setIsLoading(false);
  } else {
    fetchPassages();
  }
}, [propPassages]);

const fetchPassages = async () => {
  // Fetches from /api/passages
};
```

---

## 📊 Expected Console Output:

### When View Passages Loads:
```
Fetched passages in ViewPassages: [
  {
    _id: "65abc123...",
    title: "Sample Passage",
    content: "This is sample content...",
    createdAt: "2024-01-15T10:30:00.000Z",
    testTypes: []
  },
  // more passages...
]
```

### When Add Passage Succeeds:
```
Submitting new passage: { title: "New Passage" }
Successfully added passage: 65abc456...
```

---

## 🎯 Next Steps if Still Not Working:

1. **Refresh Browser** (Ctrl+Shift+R or Cmd+Shift+R)
2. **Clear Browser Cache**
3. **Check Backend Console** for errors
4. **Share Console Output** from browser
5. **Share Network Tab** response for /api/passages

---

## 📝 Notes:

- ViewPassages now works like AssignPassage (has own fetch)
- No longer depends ONLY on Dashboard's passages prop
- Falls back to API call if prop is empty
- Maintains backward compatibility with prop-based approach
