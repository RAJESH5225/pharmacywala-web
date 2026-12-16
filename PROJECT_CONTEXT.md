# PharmacyWala — Project Context & Handoff

## Overview
**PharmacyWala** is an India-focused medicine delivery and lab-test booking platform consisting of:
1. **1 Customer Mobile App** (this Expo React Native repository).
2. **1 Role-Based Admin & Staff Website** (planned next) for **1 Owner**, **5 Store Managers**, and **Delivery Employees**, sharing a single **Supabase** backend and **Razorpay** payment flow.

---

## Tech Stack (Customer App)
- **Framework:** Expo SDK 56 (`expo ~56.0.4`, `expo-router ~56.2.6`, React `19.2.3`, React Native `0.85.3`)
- **Styling & Icons:** NativeWind (`tailwindcss ^3.4.0`), `lucide-react-native`, `react-native-svg`
- **Animations & Gestures:** `react-native-reanimated 4.3.1`, `react-native-gesture-handler ~2.31.1`
- **State Management:** Zustand (`^4.5.1`)
- **Media & Backend SDKs:** `expo-image-picker`, `@supabase/supabase-js` (`^2.38.4`)
- **Startup Patch:** [scripts/patch-expo-router.js](scripts/patch-expo-router.js) runs on `postinstall` to guard `NavigationContainer.js` `onUnhandledLinking` until mount on React 19 Fabric.

---

## Visual & Theme Conventions
- **Surfaces:** Clean `#FFFFFF` and `#F5F6F8` backgrounds, `#F5F4F0` circular icon buttons.
- **Accents:**
  - Brand / Primary Sky: `#009DE0` / `#0284C7` (onboarding CTAs use `#56C2EC` & `#181920`).
  - Cart / Checkout / Profile Highlight: `#DAD1FF` (border `#BFB2FC`) paired strictly with `#181920` (black) and `#FFFFFF` (white).
  - Labs Accent: Medical Teal `#0B7A75` (with `#0284C7` Diabetes sky accent + `#F5F4F0` background on the draggable Call-to-Book button).
- **Formatting:** All phone numbers are India-only (`+91 XXXXX XXXXX`, no flag on Profile/Account); addresses use `street` + 6-digit `pincode` (`locationType` is selected later at order/checkout time).

---

## Implemented Screens & Modules

### 1. Navigation & State
- [app/_layout.tsx](app/_layout.tsx): Uses `Stack.Protected` gated by `useOnboardingStore((s) => s.isOnboarded)`.
- [store/onboardingStore.ts](store/onboardingStore.ts): Stores `isOnboarded`, `email`, `isEmailVerified`, `firstName`, `lastName`, `phoneNumber`, and `address` (`street`, `pincode`, `locationType`).
- [store/cartStore.ts](store/cartStore.ts): Stores `items` (medicines & lab tests via `CartProduct`), `wishlist`, `paymentMethod` (`'razorpay' | 'cod'`), and `prescriptionUri`.

### 2. Onboarding Flow (`app/onboarding/`)
1. [index.tsx](app/onboarding/index.tsx): Welcome screen with animated 3-column pastel collage ([WelcomeCollage.tsx](components/onboarding/WelcomeCollage.tsx)), custom app icon ([assets/icon.png](assets/icon.png)), `"Continue with Email"`, `"Other options"` sheet, and Privacy modal.
2. [email.tsx](app/onboarding/email.tsx): Email input with validation.
3. [otp.tsx](app/onboarding/otp.tsx): 6-digit Email OTP verification (frontend demo accepts any 6 digits, 30s resend cooldown).
4. [profile.tsx](app/onboarding/profile.tsx): Read-only verified email, **First name**, and **Last name** (no country selector, no character counter).
5. [phone.tsx](app/onboarding/phone.tsx): Compact `+91` India badge + 10-digit mobile input formatted `XXXXX XXXXX`.
6. [address.tsx](app/onboarding/address.tsx): Street + 6-digit Pincode + `"Set location on a map"` pin sheet + [MedicalStorefrontIllustration.tsx](components/onboarding/MedicalStorefrontIllustration.tsx); completes onboarding directly.

### 3. Home Screen ([app/(drawer)/index.tsx](app/(drawer)/index.tsx))
- **Header:** Truncating delivery address pill (`AddressSheetModal`), Account button (`/account`), Cart button with badge (`/checkout`). No hamburger icon.
- **Hero & Actions:** `"Health & Wellbeing"`, [AnimatedSearchBar.tsx](components/home/AnimatedSearchBar.tsx) (auto-typing placeholder that stops immediately on focus), and **Upload Prescription** (real Camera & Gallery via `expo-image-picker` in [HomeModals.tsx](components/home/HomeModals.tsx) with tap spring animations).
- **4 Quick-Action Tiles:** `Book Labs` ([AnimatedHumanLabsLogo.tsx](components/home/AnimatedHumanLabsLogo.tsx) → `/labs`), `Book via Call`, `Order via WhatsApp`, `Upload Prescription`.
- **Catalog & Promos:**
  - `PromoBannerCarousel` ([HomePromos.tsx](components/home/HomePromos.tsx)): Auto-slides every 3.5s (`Up to 45% Off Healthcare`, `Best Skin Care`, `Free Delivery Above ₹499`).
  - `Shop by care` (12 categories) & `Quick Order Medicines` ([constants/catalog.ts](constants/catalog.ts)).
  - `WellnessShowcaseSection`, `TrustPromiseStrip`, and `NearbyPharmaciesSection` ([NearbyPharmaciesSection.tsx](components/home/NearbyPharmaciesSection.tsx) — 5 nearby pharmacy cards with Directions & Call Shop).
  - [FloatingCartBar.tsx](components/home/FloatingCartBar.tsx) (`#DAD1FF` + `#181920` → `/checkout`).

### 4. Labs Screen ([app/labs.tsx](app/labs.tsx))
- Sample pickup address header, search bar, auto-sliding [AnimatedLabBanner.tsx](components/labs/AnimatedLabBanner.tsx) (3.5s), **Doctor Created Health Checks** (18 categories in [constants/labs.ts](constants/labs.ts)), **Top Booked Tests** carousel, expandable **Lab Test Prices** table, and elastic edge-snapping draggable `CallToBookButton` (collapsed phone icon → tap to expand `"Call to Book"` → tap to dial).

### 5. Checkout Screen ([app/checkout.tsx](app/checkout.tsx))
- Cart item list with `#DAD1FF` `- 1 +` steppers, `Move to wishlist`, `You might also like` carousel, ₹499 free delivery progress bar (`DELIVERY_FEE = 29`), and bill details.
- White bottom dock extending flush to screen bottom with upward gradient shadow: `Delivering to` (`Apartment` / `House` / `Office` / `Hotel` / `Other` selector via `AddressSheetModal`), `PAY USING` (**Razorpay** default / **Cash on Delivery**), and black `Place Order >` button.

### 6. Account Screen ([app/account.tsx](app/account.tsx))
- `#DAD1FF` hero card with initials, verified email, `+91 XXXXX XXXXX` phone, cart/wishlist/labs quick tiles, Edit Profile modal, Saved Delivery Address, Orders/Labs/Prescriptions, Wishlist, Payment Preferences, Support/Privacy, and Log Out / Restart Onboarding.

---

## Planned Next Phase: Website & Backend
### Role-Based Website (1 Portal for Admin, Store Managers & Delivery)
- **Owner (`/admin`):** Multi-store analytics across all 5 stores, master medicine & lab catalog, pricing/discounts, Razorpay settlements, and staff management.
- **5 Store Managers (`/store`):** Store-scoped dashboard (enforced via Supabase RLS) to review uploaded prescriptions, accept/pack orders, manage local stock, and assign riders.
- **Delivery Employees (`/delivery`):** Mobile-responsive browser/PWA route with large tap targets for customer call, Google Maps directions, and status updates (`Picked Up → Out for Delivery → Delivered`).

### Backend Integration Tasks (Not Yet Wired — Currently Frontend Preview)
1. Connect **Supabase Auth** (Email + OTP) and **Row-Level Security** policies by role (`customer`, `owner`, `store_manager`, `delivery`).
2. Create tables for `stores` (5 pharmacies), `medicines`, `lab_tests`, `orders`, `prescriptions` (Supabase Storage), and `user_addresses`.
3. Integrate **Razorpay** checkout SDK / Edge Function order verification.
4. Fix pre-existing strict TypeScript check on `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` in [utils/supabase.ts](utils/supabase.ts).
