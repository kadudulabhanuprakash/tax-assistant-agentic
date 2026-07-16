# Tax Assistant - Quick Feature Guide

## 🚀 New Features Overview

### 1. **Multi-File Upload**
**How to use:**
1. Click on the upload area in Step 1
2. Select multiple Form 16 files at once (Ctrl+Click or Cmd+Click)
3. See all uploaded files listed with status indicators
4. Proceed to Step 2 to add bank statements
5. Upload multiple bank statements/receipts
6. Click "Start Analysis with X File(s)"

**Benefits:**
- Upload all documents at once
- Save time with batch processing
- Visual confirmation of each upload

---

### 2. **UPI Transaction Review**
**How to use:**
1. Upload a bank statement containing UPI transactions
2. After processing, see "Review Transactions" section
3. Review AI-classified transactions with confidence scores
4. For each transaction:
   - ✅ **Confirm** if correct
   - ✏️ **Edit** to change category/section
   - ❌ **Reject** if not a deduction
5. Tax recalculates automatically after confirmation

**What gets classified:**
- Insurance payments (80D)
- Rent payments (HRA)
- Education fees (80E)
- Medical expenses (80D)

**Confidence Indicators:**
- 🟢 Green (>75%): High confidence
- 🟡 Yellow (50-75%): Medium confidence
- 🔴 Red (<50%): Low confidence - needs review

---

### 3. **Tax Slab Version Badge**
**How to use:**
1. Look at the top-right corner of the dashboard
2. Click on the "Tax Slabs" badge
3. View current version (e.g., FY 2024-25)
4. Click "Check for Updates"
5. Get notified if new tax slabs are available

**Why it matters:**
- Ensures calculations use latest tax rates
- Alerts you to budget changes
- Provides transparency on data source

---

### 4. **Interactive Tax Simulator**
**How to use:**
1. After analysis completes, scroll to "Tax Regime Comparison"
2. See bar chart comparing Old vs New regime
3. Use the slider to simulate additional deductions
4. Watch the "Simulated Tax" bar update in real-time
5. See potential savings amount

**Use cases:**
- Plan additional 80C investments
- See impact of increasing insurance premium
- Compare scenarios before making decisions

---

### 5. **Theme Switcher**
**How to use:**
1. Click the sun/moon icon in top-right corner
2. Choose:
   - ☀️ **Light Mode** - Bright, daytime theme
   - 🌙 **Dark Mode** - Easy on eyes, night theme
   - 🔄 **System** - Follows your OS preference
3. Theme persists across sessions

---

### 6. **Onboarding Carousel**
**First-time users:**
1. Swipe or click arrows to navigate
2. Auto-advances every 5 seconds
3. Click "Get Started" to skip
4. Won't show again after first visit

**To see again:**
- Clear browser localStorage
- Or delete `tax_assistant_onboarding_seen` key

---

### 7. **Smart Toasts**
**What you'll see:**
- ✅ **Success toasts** (green) - Upload complete, transaction confirmed
- ❌ **Error toasts** (red) - Upload failed, network error
- ℹ️ **Info toasts** (blue) - Processing updates, tips

**Features:**
- Auto-dismiss after 3-5 seconds
- Click to dismiss early
- Non-intrusive positioning

---

## 🔒 Security Features

### File Encryption
- All uploaded files encrypted immediately
- Automatic deletion after 24 hours
- No permanent storage of sensitive data

### Authentication
- Secure login with JWT tokens
- 30-minute session timeout
- Auto-logout on expiry

### Rate Limiting
- Maximum 20 requests per minute
- Prevents abuse and overload
- Automatic throttling

### PII Masking
- PAN numbers masked (XXXXX1234)
- Account numbers masked
- Privacy-first approach

---

## 💡 Pro Tips

### For Best Results:
1. **Upload clear PDFs** - Better OCR accuracy
2. **Review UPI transactions** - Confirm AI classifications
3. **Use simulator** - Plan tax-saving investments
4. **Check tax slabs** - Ensure latest rates
5. **Upload all documents** - More accurate analysis

### Keyboard Shortcuts:
- `Tab` - Navigate between elements
- `Enter` - Confirm actions
- `Esc` - Close modals/dropdowns

### Mobile Users:
- Swipe onboarding carousel
- Tap to upload files
- Pinch to zoom charts
- Pull to refresh (coming soon)

---

## 🐛 Troubleshooting

### Upload Failed?
- Check file format (PDF, JPG, PNG)
- Ensure file size < 10MB
- Verify backend is running
- Check network connection

### No UPI Transactions Detected?
- Ensure bank statement has UPI section
- Check if transactions are in text format (not image)
- Try uploading a different statement

### Tax Calculation Seems Wrong?
- Verify all deductions are correct
- Check if using correct regime
- Review UPI transaction confirmations
- Ensure Form 16 data is accurate

### Session Expired?
- Login again
- Token expires after 30 minutes
- Use "Remember Me" (coming soon)

---

## 📞 Support

**Found a bug?**
- Check console for errors (F12)
- Note the steps to reproduce
- Report to development team

**Feature request?**
- Submit via feedback form (coming soon)
- Or contact: support@taxassistant.ai

---

## 🎯 Quick Start Checklist

- [ ] Login/Register
- [ ] Accept consent banner
- [ ] Complete onboarding (or skip)
- [ ] Upload Form 16
- [ ] Upload bank statement (optional)
- [ ] Review UPI transactions (if any)
- [ ] Confirm/edit classifications
- [ ] View tax calculation
- [ ] Use regime simulator
- [ ] Check tax slab version
- [ ] Download report (coming soon)

---

**Happy Tax Planning! 🎉**

*Last Updated: January 23, 2026*
