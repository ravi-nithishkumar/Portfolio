import express from 'express';
import {
  getPublicContent,
  getDashboardStats,
  getProfile,
  updateProfile,
  getHero,
  updateHero,
  getAbout,
  updateAbout,
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  reorderEducation,
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  reorderSkills,
  getProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
  duplicateProject,
  reorderProjects,
  getExperience,
  createExperience,
  updateExperience,
  deleteExperience,
  getAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
  getCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  getResumes,
  getCurrentResume,
  uploadResume,
  setCurrentResume,
  deleteResume,
  getSocialLinks,
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
  reorderSocialLinks,
  getMessages,
  updateMessageStatus,
  deleteMessage,
  exportMessages,
  getSEO,
  updateSEO,
  getSettings,
  updateSettings,
  getMedia,
  uploadMedia,
  deleteMedia,
  getActivityLogs,
  exportBackup,
  importBackup,
} from '../controllers/cmsController.js';
import { submitContact, getContactMessages } from '../controllers/contactController.js';
import { loginAdmin, getAdminProfile, updateAdminAccount, logoutAdmin } from '../controllers/authController.js';
import { getHealth } from '../controllers/portfolioController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimiter.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

/* ==========================================================================
   PUBLIC CONTENT ROUTES (DYNAMICALLY CONSUMED BY PUBLIC PORTFOLIO)
   ========================================================================== */
router.get('/content/all', getPublicContent);
router.get('/profile', getProfile);
router.get('/hero', getHero);
router.get('/about', getAbout);
router.get('/education', getEducation);
router.get('/skills', getSkills);
router.get('/projects', getProjects);
router.get('/projects/:id', getProjectBySlug);
router.get('/experience', getExperience);
router.get('/achievements', getAchievements);
router.get('/certificates', getCertificates);
router.get('/resume/current', getCurrentResume);
router.get('/social-links', getSocialLinks);
router.get('/settings', getSettings);
router.get('/seo', getSEO);
router.get('/health', getHealth);

// Contact message dispatch
router.post('/contact', contactLimiter, submitContact);

// Legacy contact route compatibility
router.get('/contact/messages', getContactMessages);
router.patch('/contact/messages/:id/status', verifyToken, requireAdmin, updateMessageStatus);
router.delete('/contact/messages/:id', verifyToken, requireAdmin, deleteMessage);
router.get('/contact/messages/export', verifyToken, requireAdmin, exportMessages);

/* ==========================================================================
   ADMIN AUTHENTICATION ROUTES
   ========================================================================== */
router.post('/auth/login', loginAdmin);
router.post('/auth/logout', verifyToken, logoutAdmin);
router.get('/auth/me', verifyToken, getAdminProfile);
router.put('/auth/account', verifyToken, requireAdmin, updateAdminAccount);

/* ==========================================================================
   ADMIN CMS PROTECTED ENDPOINTS
   ========================================================================== */
const adminGuard = [verifyToken, requireAdmin];

// Dashboard Analytics
router.get('/admin/dashboard/stats', ...adminGuard, getDashboardStats);

// Profile
router.get('/admin/profile', ...adminGuard, getProfile);
router.put('/admin/profile', ...adminGuard, updateProfile);

// Hero
router.get('/admin/hero', ...adminGuard, getHero);
router.put('/admin/hero', ...adminGuard, updateHero);

// About
router.get('/admin/about', ...adminGuard, getAbout);
router.put('/admin/about', ...adminGuard, updateAbout);

// Education
router.get('/admin/education', ...adminGuard, getEducation);
router.post('/admin/education', ...adminGuard, createEducation);
router.put('/admin/education/:id', ...adminGuard, updateEducation);
router.delete('/admin/education/:id', ...adminGuard, deleteEducation);
router.patch('/admin/education/reorder', ...adminGuard, reorderEducation);

// Skills
router.get('/admin/skills', ...adminGuard, getSkills);
router.post('/admin/skills', ...adminGuard, createSkill);
router.put('/admin/skills/:id', ...adminGuard, updateSkill);
router.delete('/admin/skills/:id', ...adminGuard, deleteSkill);
router.patch('/admin/skills/reorder', ...adminGuard, reorderSkills);

// Projects
router.get('/admin/projects', ...adminGuard, getProjects);
router.post('/admin/projects', ...adminGuard, createProject);
router.put('/admin/projects/:id', ...adminGuard, updateProject);
router.delete('/admin/projects/:id', ...adminGuard, deleteProject);
router.post('/admin/projects/:id/duplicate', ...adminGuard, duplicateProject);
router.patch('/admin/projects/reorder', ...adminGuard, reorderProjects);

// Experience
router.get('/admin/experience', ...adminGuard, getExperience);
router.post('/admin/experience', ...adminGuard, createExperience);
router.put('/admin/experience/:id', ...adminGuard, updateExperience);
router.delete('/admin/experience/:id', ...adminGuard, deleteExperience);

// Achievements
router.get('/admin/achievements', ...adminGuard, getAchievements);
router.post('/admin/achievements', ...adminGuard, createAchievement);
router.put('/admin/achievements/:id', ...adminGuard, updateAchievement);
router.delete('/admin/achievements/:id', ...adminGuard, deleteAchievement);

// Certificates
router.get('/admin/certificates', ...adminGuard, getCertificates);
router.post('/admin/certificates', ...adminGuard, createCertificate);
router.put('/admin/certificates/:id', ...adminGuard, updateCertificate);
router.delete('/admin/certificates/:id', ...adminGuard, deleteCertificate);

// Resumes
router.get('/admin/resumes', ...adminGuard, getResumes);
router.post('/admin/resumes', ...adminGuard, upload.single('resume'), uploadResume);
router.patch('/admin/resumes/:id/current', ...adminGuard, setCurrentResume);
router.delete('/admin/resumes/:id', ...adminGuard, deleteResume);

// Social Links
router.get('/admin/social-links', ...adminGuard, getSocialLinks);
router.post('/admin/social-links', ...adminGuard, createSocialLink);
router.put('/admin/social-links/:id', ...adminGuard, updateSocialLink);
router.delete('/admin/social-links/:id', ...adminGuard, deleteSocialLink);
router.patch('/admin/social-links/reorder', ...adminGuard, reorderSocialLinks);

// Messages
router.get('/admin/messages', ...adminGuard, getMessages);
router.patch('/admin/messages/:id/status', ...adminGuard, updateMessageStatus);
router.delete('/admin/messages/:id', ...adminGuard, deleteMessage);
router.get('/admin/messages/export', ...adminGuard, exportMessages);

// SEO & Settings
router.get('/admin/seo', ...adminGuard, getSEO);
router.put('/admin/seo', ...adminGuard, updateSEO);
router.get('/admin/settings', ...adminGuard, getSettings);
router.put('/admin/settings', ...adminGuard, updateSettings);

// Media Library
router.get('/admin/media', ...adminGuard, getMedia);
router.post('/admin/media/upload', ...adminGuard, upload.array('files', 10), uploadMedia);
router.delete('/admin/media/:id', ...adminGuard, deleteMedia);

// Activity Logs
router.get('/admin/logs', ...adminGuard, getActivityLogs);

// Backup Export & Import
router.get('/admin/backup/export', ...adminGuard, exportBackup);
router.post('/admin/backup/import', ...adminGuard, importBackup);

export default router;
