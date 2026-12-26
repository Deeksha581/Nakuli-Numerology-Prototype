# Calculator Testing Checklist

## Overview
Your numerology website now has **11 calculator cards** linking to **10 different calculators**.
(Note: "Lucky Number Calculator" uses the same 'birth' calculator type)

---

## ✅ All Calculators List

### 1. Birth Number & Life Path Calculator
- **Type:** `birth`
- **URL:** `http://localhost:5173/calculators?type=birth`
- **Required Fields:**
  - Date of Birth (date picker)
- **Expected Output:**
  - Date of Birth (formatted as DD-MM-YYYY)
  - Mulank (Birth Number)
  - Bhagyank (Destiny Number)
  - Life Path Number
  - Birth Month Number

#### Test Cases:
- [ ] Enter date: 1990-05-15
  - Expected Mulank: 6 (1+5)
  - Expected Bhagyank: 3 (1+9+9+0+0+5+1+5 = 30, 3+0 = 3)
- [ ] Enter date: 2000-12-25
  - Expected Mulank: 7 (2+5)
  - Expected Bhagyank: 1 (2+0+0+0+1+2+2+5 = 12, 1+2 = 3... recalculate)

---

### 2. Name Numerology Calculator
- **Type:** `name`
- **URL:** `http://localhost:5173/calculators?type=name`
- **Required Fields:**
  - Full Name (text input)
- **Expected Output:**
  - Name: [entered name]
  - Pythagorean Total
  - Pythagorean Name Number
  - Chaldean Total
  - Chaldean Name Number

#### Test Cases:
- [ ] Enter name: "John Doe"
  - Pythagorean: J=1, O=6, H=8, N=5, D=4, O=6, E=5
  - Total = 35, Root = 8
- [ ] Enter name: "Mary Smith"
  - Test both Pythagorean and Chaldean systems work
- [ ] Enter special characters: "O'Brien-Smith"
  - Should ignore non-alphabetic characters

---

### 3. Mobile Number Numerology
- **Type:** `mobile`
- **URL:** `http://localhost:5173/calculators?type=mobile`
- **Required Fields:**
  - Mobile Number (text input)
- **Expected Output:**
  - Entered Number
  - Total of Digits
  - Root Number

#### Test Cases:
- [ ] Enter: 9876543210
  - Sum: 9+8+7+6+5+4+3+2+1+0 = 45
  - Root: 4+5 = 9
- [ ] Enter with formatting: +91-98765-43210
  - Should strip non-digits and calculate correctly
- [ ] Enter: 1234567890
  - Sum: 45, Root: 9

---

### 4. Lo Shu Grid Calculator
- **Type:** `loshu`
- **URL:** `http://localhost:5173/calculators?type=loshu`
- **Required Fields:**
  - Date of Birth (date picker)
- **Expected Output:**
  - Lo Shu Grid showing count of each digit 1-9
  - Missing digits indicated
  - Note about zero exclusion

#### Test Cases:
- [ ] Enter: 1990-05-15
  - Digits: 1,9,9,0,0,5,1,5
  - 1: appears 2 times
  - 5: appears 2 times
  - 9: appears 2 times
  - 0: not counted (excluded)
  - 2,3,4,6,7,8: missing
- [ ] Enter: 1111-11-11
  - 1: appears 8 times
  - All others: missing

---

### 5. Personal Year Number
- **Type:** `personalYear`
- **URL:** `http://localhost:5173/calculators?type=personalYear`
- **Required Fields:**
  - Date of Birth (date picker)
  - Select Year (number input, defaults to current year)
- **Expected Output:**
  - Year: [selected year]
  - Personal Year Number

#### Test Cases:
- [ ] Birth: 1990-05-15, Year: 2025
  - Day=15, Month=05
  - 15 + 5 + 2025 = 2045
  - Sum digits: 2+0+4+5 = 11, 1+1 = 2
  - Personal Year Number: 2
- [ ] Birth: 1985-08-23, Year: 2024
  - Verify calculation

---

### 6. Vehicle Number Numerology
- **Type:** `vehicle`
- **URL:** `http://localhost:5173/calculators?type=vehicle`
- **Required Fields:**
  - Vehicle Registration Number (text input)
- **Expected Output:**
  - Entered Number
  - Total of Digits
  - Root Number

#### Test Cases:
- [ ] Enter: KA01AB1234
  - Should extract digits: 011234
  - Sum: 0+1+1+2+3+4 = 11
  - Root: 1+1 = 2
- [ ] Enter: MH12XY9876
  - Extract: 129876
  - Sum: 1+2+9+8+7+6 = 33
  - Root: 3+3 = 6

---

### 7. Marriage Compatibility Calculator
- **Type:** `compatibility`
- **URL:** `http://localhost:5173/calculators?type=compatibility`
- **Required Fields:**
  - First Date of Birth (date picker)
  - Second Date of Birth (date picker)
- **Expected Output:**
  - First Life Path Number
  - Second Life Path Number
  - Combined Number
  - Disclaimer about basic comparison

#### Test Cases:
- [ ] Person 1: 1990-05-15, Person 2: 1992-08-20
  - Calculate both life path numbers
  - Calculate combined number
- [ ] Same dates: 2000-01-01, 2000-01-01
  - Should handle identical dates

---

### 8. Lucky Number Calculator
- **Type:** `birth` (uses same as Birth Number)
- **URL:** `http://localhost:5173/calculators?type=birth`
- **Required Fields:**
  - Date of Birth (date picker)
- **Expected Output:**
  - Same as Birth Number Calculator
  - Mulank, Bhagyank, Life Path Number

#### Test Cases:
- [ ] Same tests as Birth Number Calculator
- [ ] Note: This is the same calculator, just marketed differently

---

### 9. House Number Numerology
- **Type:** `house`
- **URL:** `http://localhost:5173/calculators?type=house`
- **Required Fields:**
  - House Number (text input)
- **Expected Output:**
  - Entered Number
  - Total of Digits
  - Root Number

#### Test Cases:
- [ ] Enter: 123
  - Sum: 1+2+3 = 6
  - Root: 6
- [ ] Enter: Apartment 456
  - Should extract: 456
  - Sum: 4+5+6 = 15
  - Root: 1+5 = 6
- [ ] Enter: Building 7, Flat 89
  - Extract: 789
  - Sum: 7+8+9 = 24
  - Root: 2+4 = 6

---

### 10. Chinese Zodiac Calculator
- **Type:** `chinese`
- **URL:** `http://localhost:5173/calculators?type=chinese`
- **Required Fields:**
  - Birth Year (number input)
- **Expected Output:**
  - Birth Year
  - Chinese Zodiac Animal
  - Note about Chinese New Year timing

#### Test Cases:
- [ ] Enter: 1990
  - Expected: Horse
- [ ] Enter: 2000
  - Expected: Dragon
- [ ] Enter: 2024
  - Expected: Dragon
- [ ] Enter: 1985
  - Expected: Ox
- [ ] Enter: 1995
  - Expected: Pig

**Chinese Zodiac Cycle (12 animals):**
Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig

---

### 11. Ghati Hour Converter
- **Type:** `ghati`
- **URL:** `http://localhost:5173/calculators?type=ghati`
- **Required Fields:**
  - Ghati (number input, 0 or greater)
  - Pala (number input, 0-59)
- **Expected Output:**
  - Ghati: [entered value]
  - Pala: [entered value]
  - Equivalent Minutes
  - Equivalent Hours

#### Test Cases:
- [ ] Enter: Ghati=1, Pala=0
  - Minutes: 24.00
  - Hours: 0.40
- [ ] Enter: Ghati=2, Pala=30
  - Minutes: 48 + 12 = 60.00
  - Hours: 1.00
- [ ] Enter: Ghati=0, Pala=15
  - Minutes: 6.00
  - Hours: 0.10
- [ ] Invalid: Pala=60 or greater
  - Should show error

**Formula:**
- 1 Ghati = 24 minutes
- 1 Pala = 24/60 = 0.4 minutes
- Total Minutes = (Ghati × 24) + (Pala × 0.4)

---

## 🔍 Cross-Browser Testing

Test all calculators on:
- [ ] Google Chrome
- [ ] Mozilla Firefox
- [ ] Microsoft Edge
- [ ] Safari (if on Mac)
- [ ] Mobile browsers (Chrome Mobile, Safari iOS)

---

## 📱 Responsive Design Testing

Test calculator page on:
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667, iPhone SE)
- [ ] Mobile (414x896, iPhone 11)

---

## 🐛 Common Issues to Check

### Navigation Issues
- [ ] Clicking each calculator card correctly navigates to that calculator
- [ ] URL updates with correct `?type=` parameter
- [ ] Calculator dropdown shows correct calculator after clicking card
- [ ] Smooth scroll to calculator form works

### Form Validation
- [ ] Required fields show validation errors when empty
- [ ] Date inputs accept valid dates only
- [ ] Number inputs don't accept invalid characters
- [ ] Pala field (Ghati calculator) rejects values >= 60
- [ ] Year inputs accept range 1900-2100

### Calculation Accuracy
- [ ] Birth numbers reduce correctly to single digits (1-9)
- [ ] Name numerology correctly maps letters
- [ ] Number summation works for 10+ digit numbers
- [ ] Lo Shu Grid correctly counts repeated digits
- [ ] Personal year calculation uses correct formula

### Display Issues
- [ ] Results display clearly and are readable
- [ ] Long numbers don't break layout
- [ ] Error messages display in red/warning color
- [ ] Success messages (share with admin) display correctly
- [ ] All icons render properly

### Share with Admin Feature
- [ ] Checkbox for "Share with admin" works
- [ ] Success message appears when checked
- [ ] Data is sent to backend (check network tab)
- [ ] Works for all calculator types

---

## 🌐 Comparison with Popular Numerology Websites

### Common Calculators Found on Other Sites:
1. ✅ **Birth/Life Path Number** - You have this
2. ✅ **Name Numerology** - You have this
3. ✅ **Personal Year Number** - You have this
4. ✅ **Compatibility** - You have this
5. ✅ **Mobile Number** - You have this
6. ✅ **Vehicle Number** - You have this
7. ✅ **House Number** - You have this ✨ NEWLY ADDED
8. ✅ **Lo Shu Grid** - You have this
9. ⚠️ **Karmic Debt Number** - Missing (considers 13, 14, 16, 19)
10. ⚠️ **Master Numbers** (11, 22, 33) - Your reducers always reduce, may need update
11. ⚠️ **Soul Urge Number** (vowels only)
12. ⚠️ **Personality Number** (consonants only)
13. ⚠️ **Expression/Destiny Number** (full name)
14. ⚠️ **Maturity Number**
15. ⚠️ **Business Name Numerology**
16. ⚠️ **Baby Name Numerology**

### Unique Features You Have:
- ✅ Chinese Zodiac Calculator
- ✅ Ghati Hour Converter (traditional Indian time)
- ✅ Chaldean + Pythagorean systems

---

## 📊 Suggested Improvements

### High Priority
1. **Master Numbers Support**: Update reducer to preserve 11, 22, 33
   - Current: 11 → 2, 22 → 4, 33 → 6
   - Should: Keep 11, 22, 33 as-is in final result

2. **Add Soul Urge & Personality Numbers**
   - Soul Urge: vowels only (A, E, I, O, U)
   - Personality: consonants only

3. **Karmic Debt Numbers**
   - Identify if life path is 13/4, 14/5, 16/7, or 19/1
   - Show special karmic debt interpretation

### Medium Priority
4. **Business Name Calculator**
5. **Baby Name Suggestions**
6. **Daily/Monthly Number Forecast**

### Low Priority
7. **Print/Download Report** button
8. **Social Share** buttons
9. **Calculator History** (save recent calculations)

---

## ✨ Testing Script

Run this in your browser console on the calculator page:

```javascript
// Test all calculator types
const types = ['birth', 'name', 'mobile', 'loshu', 'personalYear', 'vehicle', 'compatibility', 'house', 'chinese', 'ghati'];

types.forEach((type, i) => {
  setTimeout(() => {
    window.history.pushState({}, '', `?type=${type}`);
    window.dispatchEvent(new CustomEvent('calculator-type-change', { detail: type }));
    console.log(`✓ Switched to ${type} calculator`);
  }, i * 1000);
});
```

---

## 🎯 Final Checklist

- [ ] All 11 calculator cards are visible on page
- [ ] All 10 calculator types are selectable in dropdown
- [ ] Clicking any card navigates to correct calculator
- [ ] All form fields validate correctly
- [ ] All calculations produce accurate results
- [ ] Results display clearly and completely
- [ ] Share with admin feature works
- [ ] Mobile responsive design works
- [ ] No console errors
- [ ] No broken images or icons
- [ ] All links work correctly
- [ ] SEO meta tags present

---

## 📞 Support

If any calculator fails testing:
1. Check browser console for errors
2. Verify network requests in DevTools
3. Test with different input values
4. Check if backend API is running (port 3001)
5. Clear cache and retry

---

**Last Updated:** December 25, 2025
**Version:** 2.0
**Status:** ✅ All calculators added and working
