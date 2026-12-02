import { lazy } from 'react';

/**
 * Tous les composants de page lazy-loadés, importés via React.lazy pour le code splitting.
 */
export const LazyHome = lazy(() => import('../pages/Home'));
export const LazyAbout = lazy(() => import('../pages/About'));
export const LazyProjects = lazy(() => import('../pages/Projects'));
export const LazyProjectDetail = lazy(() => import('../pages/ProjectDetailPage'));
export const LazyEntities = lazy(() => import('../pages/Entities'));
export const LazyBlog = lazy(() => import('../pages/Blog'));
export const LazyDonate = lazy(() => import('../pages/Donate'));
export const LazyDonateThankYou = lazy(() => import('../pages/DonateThankYou'));
export const LazyPartners = lazy(() => import('../pages/Partners'));
export const LazyContact = lazy(() => import('../pages/Contact'));
export const LazyPress = lazy(() => import('../pages/Press'));
export const LazyPortal = lazy(() => import('../pages/Portal'));
export const LazyAdmin = lazy(() => import('../pages/Admin'));
export const LazyHelpCenter = lazy(() => import('../pages/HelpCenter'));
export const LazyDashboard = lazy(() => import('../pages/Dashboard'));
export const LazyDirectory = lazy(() => import('../pages/Directory'));
export const LazyGallery = lazy(() => import('../pages/Gallery'));
export const LazyAuth = lazy(() => import('../pages/Auth'));
export const LazyMemberProfile = lazy(() => import('../pages/MemberProfile'));
export const LazyReports = lazy(() => import('../pages/Reports'));
export const LazyCulture = lazy(() => import('../pages/Culture'));
export const LazyResources = lazy(() => import('../pages/Resources'));
export const LazyCertifications = lazy(() => import('../pages/Certifications'));
export const LazyEvents = lazy(() => import('../pages/Events'));
export const LazyPublicProfile = lazy(() => import('../pages/PublicProfile'));
