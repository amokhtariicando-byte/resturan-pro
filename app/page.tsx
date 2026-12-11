import React from 'react';
import { Preloader } from '@/components/Preloader';
import { Navbar } from '@/components/Navbar';
import { HeroRotatingTable } from '@/components/HeroRotatingTable';
import { SetYourOwnTable } from '@/components/SetYourOwnTable';
import { KitchenAndCombos } from '@/components/KitchenAndCombos';
import { DiningStrips } from '@/components/DiningStrips';
import { MenuBook3D } from '@/components/MenuBook3D';
import { BookATable } from '@/components/BookATable';
import { CocktailReel } from '@/components/CocktailReel';
import { OffersAndMoods } from '@/components/OffersAndMoods';
import { FireAndSteamWipe } from '@/components/FireAndSteamWipe';
import { Footer } from '@/components/Footer';
import { SeatPicker3DModal } from '@/components/SeatPicker3DModal';
import { ToastStack } from '@/components/ToastStack';

export default function HomePage() {
  return (
    <>
      {/* 1. Animated Preloader / Logo Reveal ("FIRING UP THE WOK...") */}
      <Preloader />

      {/* Floating Crimson Capsule Navigation */}
      <Navbar />

      <main className="relative w-full">
        {/* 2 & 3. Hero Rotating Round Dinner Table + Dish Detail State + Hero Bottom Ticker */}
        <HeroRotatingTable />

        {/* 4. SET YOUR OWN TABLE — Interactive Table Builder + Live Ticket */}
        <SetYourOwnTable />

        {/* 5. Choose by Craving + THE KITCHEN Cinema Banner + 4 Combo Cards */}
        <KitchenAndCombos />

        {/* 6. DINING AT THE WOK — 9 Expanding Photo Strips */}
        <DiningStrips />

        {/* 7. THE MENU — OPEN THE BOOK (Pure CSS 3D Scroll-Driven Book) */}
        <MenuBook3D />

        {/* 8. BOOK A TABLE — One-Screen Booking Card + Live Ticket */}
        <BookATable />

        {/* 9. Cocktail Reel — Interactive Jelly Ribbon + Pinned Horizontal Scroll */}
        <CocktailReel />

        {/* 10. Offers Slider + EVERY NIGHT HAS A MOOD Auto-Scrolling Strip */}
        <OffersAndMoods />

        {/* 11. FIRE & STEAM — Interactive Split Drag Wipe */}
        <FireAndSteamWipe />
      </main>

      {/* 12. Crimson Footer ("Let's Raise a Glass Together.") */}
      <Footer />

      {/* Pure CSS 3D Seat Picker Modal (triggered by BOOK IN 3D / BOOK IN 3D VIEW / EXPLORE THE VENUE) */}
      <SeatPicker3DModal />

      {/* Global Feedback & Undo Toast Stack */}
      <ToastStack />
    </>
  );
}
