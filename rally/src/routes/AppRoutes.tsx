import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminDashboardPage } from '../pages/Admin/AdminDashboardPage';
import { ArchitecturePage } from '../pages/Architecture/ArchitecturePage';
import { BookingPage } from '../pages/Booking/BookingPage';
import { DashboardPage } from '../pages/Dashboard/DashboardPage';
import { FoodPage } from '../pages/Food/FoodPage';
import { MatchmakingPage } from '../pages/Matchmaking/MatchmakingPage';
import { MyBookingsPage } from '../pages/MyBookings/MyBookingsPage';
import { ProfilePage } from '../pages/Profile/ProfilePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/book" element={<BookingPage />} />
      <Route path="/players" element={<MatchmakingPage />} />
      <Route path="/food" element={<FoodPage />} />
      <Route path="/bookings" element={<MyBookingsPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/architecture" element={<ArchitecturePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
