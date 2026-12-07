import { memoryStore } from '../utils/memoryStore.js';
import { portfolioData } from '../data/portfolioData.js';
import { getDBStatus } from '../config/db.js';
import { sendContactNotification } from '../utils/mailer.js';
import { sanitizeInput, sanitizeEmail } from '../utils/sanitize.js';
import validator from 'validator';
import fs from 'fs';
import path from 'path';

// Helper to log activities
const logAction = (req, action, details) => {
  const adminName = req.user?.username || req.user?.email || 'admin';
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  memoryStore.logActivity(adminName, action, details, Array.isArray(ip) ? ip[0] : ip);
};

/* ==========================================================================
   PUBLIC COMPREHENSIVE CONTENT ENDPOINT
   ========================================================================== */
export const getPublicContent = async (req, res, next) => {
  try {
    const store = memoryStore.getStore();

    // Only return published projects and enabled skills
    const publishedProjects = (store.projects || []).filter(p => p.published !== false);
    const enabledSkills = (store.skills || []).filter(s => s.isEnabled !== false);
    const publishedExperience = (store.experience || []).filter(e => e.isPublished !== false);
    const visibleSocialLinks = (store.socialLinks || []).filter(s => s.isVisible !== false);
    const currentResume = (store.resumes || []).find(r => r.isCurrent) || store.resumes?.[0] || null;

    res.json({
      success: true,
      data: {
        profile: store.profile,
        hero: store.hero,
        about: store.about,
        skills: enabledSkills,
        projects: publishedProjects,
        education: store.education || [],
        experience: publishedExperience,
        achievements: store.achievements || [],
        certificates: store.certificates || [],
        currentResume,
        socialLinks: visibleSocialLinks,
        settings: store.siteSettings,
        seo: store.seoSettings,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ==========================================================================
   DASHBOARD ANALYTICS OVERVIEW
   ========================================================================== */
export const getDashboardStats = async (req, res, next) => {
  try {
    const store = memoryStore.getStore();
    const projects = store.projects || [];
    const skills = store.skills || [];
    const messages = store.contactMessages || [];
    const certificates = store.certificates || [];
    const profile = store.profile || {};

    const publishedProjects = projects.filter(p => p.published !== false).length;
    const unreadMessages = messages.filter(m => m.status === 'new').length;

    // Calculate approximate profile completion
    let filledFields = 0;
    const checkFields = ['name', 'title', 'tagline', 'bio', 'location', 'email', 'phone', 'avatarUrl'];
    checkFields.forEach(f => {
      if (profile[f] && String(profile[f]).trim().length > 0) filledFields++;
    });
    const profileCompletion = Math.round((filledFields / checkFields.length) * 100);

    res.json({
      success: true,
      data: {
        totalProjects: projects.length,
        publishedProjects,
        totalSkills: skills.length,
        totalCertificates: certificates.length,
        unreadMessages,
        totalMessages: messages.length,
        profileCompletion: `${profileCompletion}%`,
        lastUpdated: store.profile?.updatedAt || new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ==========================================================================
   PROFILE
   ========================================================================== */
export const getProfile = (req, res) => {
  res.json({ success: true, data: memoryStore.getItem('profile') });
};

export const updateProfile = (req, res) => {
  const updated = memoryStore.setItem('profile', req.body);
  if (req.body.avatarUrl) {
    const currentHero = memoryStore.getItem('hero') || {};
    memoryStore.setItem('hero', { ...currentHero, heroImage: req.body.avatarUrl });
  }
  logAction(req, 'PROFILE_UPDATED', `Updated profile information for ${updated.name}`);
  res.json({ success: true, message: 'Profile successfully updated.', data: updated });
};

/* ==========================================================================
   HERO SECTION
   ========================================================================== */
export const getHero = (req, res) => {
  res.json({ success: true, data: memoryStore.getItem('hero') });
};

export const updateHero = (req, res) => {
  const updated = memoryStore.setItem('hero', req.body);
  logAction(req, 'HERO_UPDATED', 'Updated hero section configurations');
  res.json({ success: true, message: 'Hero section successfully updated.', data: updated });
};

/* ==========================================================================
   ABOUT SECTION
   ========================================================================== */
export const getAbout = (req, res) => {
  res.json({ success: true, data: memoryStore.getItem('about') });
};

export const updateAbout = (req, res) => {
  const updated = memoryStore.setItem('about', req.body);
  logAction(req, 'ABOUT_UPDATED', 'Updated about section and philosophy');
  res.json({ success: true, message: 'About section successfully updated.', data: updated });
};

/* ==========================================================================
   EDUCATION
   ========================================================================== */
export const getEducation = (req, res) => {
  const list = memoryStore.getCollection('education');
  list.sort((a, b) => (a.order || 0) - (b.order || 0));
  res.json({ success: true, data: list });
};

export const createEducation = (req, res) => {
  const { degree, institution } = req.body;
  if (!degree || !institution) {
    return res.status(400).json({ success: false, message: 'Degree and Institution are required.' });
  }
  const created = memoryStore.create('education', req.body);
  logAction(req, 'EDUCATION_CREATED', `Added education record: ${degree}`);
  res.status(201).json({ success: true, message: 'Education record added.', data: created });
};

export const updateEducation = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('education', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Record not found.' });
  logAction(req, 'EDUCATION_UPDATED', `Updated education record: ${updated.degree}`);
  res.json({ success: true, message: 'Education record updated.', data: updated });
};

export const deleteEducation = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('education', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Record not found.' });
  logAction(req, 'EDUCATION_DELETED', `Deleted education record ID: ${id}`);
  res.json({ success: true, message: 'Education record deleted.' });
};

export const reorderEducation = (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'Array of ids required.' });
  const reordered = memoryStore.reorder('education', ids);
  logAction(req, 'EDUCATION_REORDERED', 'Reordered education records');
  res.json({ success: true, data: reordered });
};

/* ==========================================================================
   SKILLS
   ========================================================================== */
export const getSkills = (req, res) => {
  const list = memoryStore.getCollection('skills');
  list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  res.json({ success: true, data: list });
};

export const createSkill = (req, res) => {
  const { name, category } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Skill name is required.' });
  const created = memoryStore.create('skills', {
    ...req.body,
    category: category || 'Programming',
    isEnabled: req.body.isEnabled !== false,
  });
  logAction(req, 'SKILL_CREATED', `Created skill: ${name}`);
  res.status(201).json({ success: true, message: 'Skill created successfully.', data: created });
};

export const updateSkill = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('skills', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Skill not found.' });
  logAction(req, 'SKILL_UPDATED', `Updated skill: ${updated.name}`);
  res.json({ success: true, message: 'Skill updated successfully.', data: updated });
};

export const deleteSkill = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('skills', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Skill not found.' });
  logAction(req, 'SKILL_DELETED', `Deleted skill: ${deleted.name}`);
  res.json({ success: true, message: 'Skill deleted.' });
};

export const reorderSkills = (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'Array of ids required.' });
  const reordered = memoryStore.reorder('skills', ids);
  logAction(req, 'SKILLS_REORDERED', 'Reordered skills matrix');
  res.json({ success: true, data: reordered });
};

/* ==========================================================================
   PROJECTS
   ========================================================================== */
export const getProjects = (req, res) => {
  const { category, featured, published } = req.query;
  let list = memoryStore.getCollection('projects');

  if (published !== undefined) {
    list = list.filter(p => String(p.published) === String(published));
  }
  if (category && category.toLowerCase() !== 'all') {
    list = list.filter(p => p.category?.toLowerCase().includes(category.toLowerCase()));
  }
  if (featured === 'true') {
    list = list.filter(p => p.featured === true);
  }

  list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  res.json({ success: true, total: list.length, data: list });
};

export const getProjectBySlug = (req, res) => {
  const { id } = req.params;
  let project = memoryStore.findById('projects', id);
  if (!project) {
    project = (portfolioData.projects || []).find(p => p.id === id || p.slug === id);
  }
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  res.json({ success: true, data: project });
};

export const createProject = (req, res) => {
  const { title, slug } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'Project title is required.' });

  const projectSlug = (slug || title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const created = memoryStore.create('projects', {
    ...req.body,
    slug: projectSlug,
    published: req.body.published !== false,
  });

  logAction(req, 'PROJECT_CREATED', `Created project: ${title} (${projectSlug})`);
  res.status(201).json({ success: true, message: 'Project created successfully.', data: created });
};

export const updateProject = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('projects', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Project not found.' });
  logAction(req, 'PROJECT_UPDATED', `Updated project: ${updated.title}`);
  res.json({ success: true, message: 'Project updated successfully.', data: updated });
};

export const deleteProject = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('projects', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Project not found.' });
  logAction(req, 'PROJECT_DELETED', `Deleted project: ${deleted.title}`);
  res.json({ success: true, message: 'Project deleted successfully.' });
};

export const duplicateProject = (req, res) => {
  const { id } = req.params;
  const source = memoryStore.findById('projects', id);
  if (!source) return res.status(404).json({ success: false, message: 'Source project not found.' });

  const duplicatedData = {
    ...source,
    id: undefined,
    _id: undefined,
    title: `${source.title} (Copy)`,
    slug: `${source.slug}-copy-${Date.now().toString().slice(-4)}`,
    published: false,
  };

  const created = memoryStore.create('projects', duplicatedData);
  logAction(req, 'PROJECT_DUPLICATED', `Duplicated project ${source.title} -> ${created.title}`);
  res.status(201).json({ success: true, message: 'Project duplicated as draft.', data: created });
};

export const reorderProjects = (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'Array of ids required.' });
  const reordered = memoryStore.reorder('projects', ids);
  logAction(req, 'PROJECTS_REORDERED', 'Reordered projects portfolio display');
  res.json({ success: true, data: reordered });
};

/* ==========================================================================
   EXPERIENCE
   ========================================================================== */
export const getExperience = (req, res) => {
  const list = memoryStore.getCollection('experience');
  list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  res.json({ success: true, data: list });
};

export const createExperience = (req, res) => {
  const { jobTitle, company } = req.body;
  if (!jobTitle || !company) return res.status(400).json({ success: false, message: 'Job Title and Company are required.' });
  const created = memoryStore.create('experience', req.body);
  logAction(req, 'EXPERIENCE_CREATED', `Added experience: ${jobTitle} at ${company}`);
  res.status(201).json({ success: true, message: 'Experience record created.', data: created });
};

export const updateExperience = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('experience', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Record not found.' });
  logAction(req, 'EXPERIENCE_UPDATED', `Updated experience: ${updated.jobTitle}`);
  res.json({ success: true, message: 'Experience updated.', data: updated });
};

export const deleteExperience = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('experience', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Record not found.' });
  logAction(req, 'EXPERIENCE_DELETED', `Deleted experience ID: ${id}`);
  res.json({ success: true, message: 'Experience deleted.' });
};

/* ==========================================================================
   ACHIEVEMENTS
   ========================================================================== */
export const getAchievements = (req, res) => {
  const list = memoryStore.getCollection('achievements');
  list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  res.json({ success: true, data: list });
};

export const createAchievement = (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'Achievement title is required.' });
  const created = memoryStore.create('achievements', req.body);
  logAction(req, 'ACHIEVEMENT_CREATED', `Added achievement: ${title}`);
  res.status(201).json({ success: true, message: 'Achievement added.', data: created });
};

export const updateAchievement = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('achievements', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Record not found.' });
  logAction(req, 'ACHIEVEMENT_UPDATED', `Updated achievement: ${updated.title}`);
  res.json({ success: true, message: 'Achievement updated.', data: updated });
};

export const deleteAchievement = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('achievements', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Record not found.' });
  logAction(req, 'ACHIEVEMENT_DELETED', `Deleted achievement ID: ${id}`);
  res.json({ success: true, message: 'Achievement deleted.' });
};

/* ==========================================================================
   CERTIFICATES
   ========================================================================== */
export const getCertificates = (req, res) => {
  const list = memoryStore.getCollection('certificates');
  list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  res.json({ success: true, data: list });
};

export const createCertificate = (req, res) => {
  const { title, issuer } = req.body;
  if (!title || !issuer) return res.status(400).json({ success: false, message: 'Title and Issuer are required.' });
  const created = memoryStore.create('certificates', req.body);
  logAction(req, 'CERTIFICATE_CREATED', `Added certificate: ${title}`);
  res.status(201).json({ success: true, message: 'Certificate added.', data: created });
};

export const updateCertificate = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('certificates', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Certificate not found.' });
  logAction(req, 'CERTIFICATE_UPDATED', `Updated certificate: ${updated.title}`);
  res.json({ success: true, message: 'Certificate updated.', data: updated });
};

export const deleteCertificate = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('certificates', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Certificate not found.' });
  logAction(req, 'CERTIFICATE_DELETED', `Deleted certificate ID: ${id}`);
  res.json({ success: true, message: 'Certificate deleted.' });
};

/* ==========================================================================
   RESUME MANAGEMENT
   ========================================================================== */
export const getResumes = (req, res) => {
  const list = memoryStore.getCollection('resumes');
  res.json({ success: true, data: list });
};

export const getCurrentResume = (req, res) => {
  const list = memoryStore.getCollection('resumes');
  const current = list.find(r => r.isCurrent) || list[0] || null;
  if (!current) return res.status(404).json({ success: false, message: 'No resume available.' });
  res.json({ success: true, data: current });
};

export const uploadResume = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });
  }

  const { title, setAsCurrent } = req.body;
  const fileUrl = `/uploads/${req.file.filename}`;
  const isCurrentBool = setAsCurrent === 'true' || setAsCurrent === true;

  if (isCurrentBool) {
    const all = memoryStore.getCollection('resumes');
    all.forEach(r => { r.isCurrent = false; });
  }

  const created = memoryStore.create('resumes', {
    title: title || req.file.originalname,
    filename: req.file.filename,
    fileUrl,
    fileSizeBytes: req.file.size,
    isCurrent: isCurrentBool,
  });

  // Track in media library too
  memoryStore.create('media', {
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    url: fileUrl,
  });

  logAction(req, 'RESUME_UPLOADED', `Uploaded resume PDF: ${created.title}`);
  res.status(201).json({ success: true, message: 'Resume uploaded successfully.', data: created });
};

export const setCurrentResume = (req, res) => {
  const { id } = req.params;
  const all = memoryStore.getCollection('resumes');
  let selected = null;

  all.forEach(r => {
    if (r.id === id || r._id === id) {
      r.isCurrent = true;
      selected = r;
    } else {
      r.isCurrent = false;
    }
  });

  if (!selected) return res.status(404).json({ success: false, message: 'Resume not found.' });
  memoryStore.save();
  logAction(req, 'RESUME_SET_CURRENT', `Selected active resume: ${selected.title}`);
  res.json({ success: true, message: 'Active resume updated.', data: selected });
};

export const deleteResume = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('resumes', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Resume not found.' });

  // Delete file from disk
  try {
    const filePath = path.resolve(__dirname, '../../uploads', deleted.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {}

  logAction(req, 'RESUME_DELETED', `Deleted resume: ${deleted.title}`);
  res.json({ success: true, message: 'Resume deleted.' });
};

/* ==========================================================================
   SOCIAL LINKS
   ========================================================================== */
export const getSocialLinks = (req, res) => {
  const list = memoryStore.getCollection('socialLinks');
  list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  res.json({ success: true, data: list });
};

export const createSocialLink = (req, res) => {
  const { platform, url } = req.body;
  if (!platform || !url) return res.status(400).json({ success: false, message: 'Platform and URL are required.' });
  const created = memoryStore.create('socialLinks', {
    ...req.body,
    isVisible: req.body.isVisible !== false,
  });
  logAction(req, 'SOCIAL_LINK_CREATED', `Added social link: ${platform}`);
  res.status(201).json({ success: true, message: 'Social link added.', data: created });
};

export const updateSocialLink = (req, res) => {
  const { id } = req.params;
  const updated = memoryStore.findByIdAndUpdate('socialLinks', id, req.body);
  if (!updated) return res.status(404).json({ success: false, message: 'Social link not found.' });
  logAction(req, 'SOCIAL_LINK_UPDATED', `Updated social link: ${updated.platform}`);
  res.json({ success: true, message: 'Social link updated.', data: updated });
};

export const deleteSocialLink = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('socialLinks', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Social link not found.' });
  logAction(req, 'SOCIAL_LINK_DELETED', `Deleted social link: ${deleted.platform}`);
  res.json({ success: true, message: 'Social link deleted.' });
};

export const reorderSocialLinks = (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'Array of ids required.' });
  const reordered = memoryStore.reorder('socialLinks', ids);
  logAction(req, 'SOCIAL_LINKS_REORDERED', 'Reordered social links');
  res.json({ success: true, data: reordered });
};

/* ==========================================================================
   CONTACT MESSAGES (CMS ENHANCED)
   ========================================================================== */
export const getMessages = (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  let list = memoryStore.getCollection('contactMessages');

  if (status && status !== 'all') {
    list = list.filter(m => m.status === status);
  }

  if (search) {
    const s = search.toLowerCase();
    list = list.filter(m =>
      m.name?.toLowerCase().includes(s) ||
      m.email?.toLowerCase().includes(s) ||
      m.message?.toLowerCase().includes(s)
    );
  }

  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const total = list.length;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = list.slice(startIndex, startIndex + limitNum);

  res.json({
    success: true,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
    data: paginated,
  });
};

export const updateMessageStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const valid = ['new', 'read', 'replied', 'archived'];
  if (!valid.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status.' });

  const updated = memoryStore.findByIdAndUpdate('contactMessages', id, { status });
  if (!updated) return res.status(404).json({ success: false, message: 'Message not found.' });

  logAction(req, 'MESSAGE_STATUS_CHANGED', `Changed message ${id} status to ${status}`);
  res.json({ success: true, message: `Status updated to ${status}.`, data: updated });
};

export const deleteMessage = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('contactMessages', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Message not found.' });
  logAction(req, 'MESSAGE_DELETED', `Deleted contact inquiry from ${deleted.name}`);
  res.json({ success: true, message: 'Message deleted successfully.' });
};

export const exportMessages = (req, res) => {
  const list = memoryStore.getCollection('contactMessages');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=inquiries_${Date.now()}.json`);
  res.send(JSON.stringify(list, null, 2));
};

/* ==========================================================================
   SEO & SITE SETTINGS
   ========================================================================== */
export const getSEO = (req, res) => {
  res.json({ success: true, data: memoryStore.getItem('seoSettings') });
};

export const updateSEO = (req, res) => {
  const updated = memoryStore.setItem('seoSettings', req.body);
  logAction(req, 'SEO_UPDATED', 'Updated SEO & Open Graph meta configuration');
  res.json({ success: true, message: 'SEO settings successfully updated.', data: updated });
};

export const getSettings = (req, res) => {
  res.json({ success: true, data: memoryStore.getItem('siteSettings') });
};

export const updateSettings = (req, res) => {
  const updated = memoryStore.setItem('siteSettings', req.body);
  logAction(req, 'SETTINGS_UPDATED', 'Updated site theme, section order, and configuration');
  res.json({ success: true, message: 'Site settings updated successfully.', data: updated });
};

/* ==========================================================================
   MEDIA LIBRARY
   ========================================================================== */
export const getMedia = (req, res) => {
  const list = memoryStore.getCollection('media');
  res.json({ success: true, data: list });
};

export const uploadMedia = (req, res) => {
  if (!req.file && (!req.files || req.files.length === 0)) {
    return res.status(400).json({ success: false, message: 'No file uploaded.' });
  }

  const files = req.files || [req.file];
  const results = [];

  files.forEach(f => {
    const fileUrl = `/uploads/${f.filename}`;
    const entry = memoryStore.create('media', {
      filename: f.filename,
      originalName: f.originalname,
      mimeType: f.mimetype,
      sizeBytes: f.size,
      url: fileUrl,
    });
    results.push(entry);
  });

  logAction(req, 'MEDIA_UPLOADED', `Uploaded ${results.length} asset(s) to media library`);
  res.status(201).json({ success: true, message: 'Media uploaded successfully.', data: results });
};

export const deleteMedia = (req, res) => {
  const { id } = req.params;
  const deleted = memoryStore.findByIdAndDelete('media', id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Media record not found.' });

  try {
    const filePath = path.resolve(__dirname, '../../uploads', deleted.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {}

  logAction(req, 'MEDIA_DELETED', `Deleted media asset: ${deleted.filename}`);
  res.json({ success: true, message: 'Media deleted successfully.' });
};

/* ==========================================================================
   ACTIVITY AUDIT LOGS
   ========================================================================== */
export const getActivityLogs = (req, res) => {
  const list = memoryStore.getCollection('activityLogs');
  res.json({ success: true, data: list });
};

/* ==========================================================================
   BACKUP / EXPORT & IMPORT
   ========================================================================== */
export const exportBackup = (req, res) => {
  const store = memoryStore.getStore();
  const backup = {
    exportDate: new Date().toISOString(),
    profile: store.profile,
    hero: store.hero,
    about: store.about,
    skills: store.skills,
    projects: store.projects,
    education: store.education,
    experience: store.experience,
    achievements: store.achievements,
    certificates: store.certificates,
    socialLinks: store.socialLinks,
    siteSettings: store.siteSettings,
    seoSettings: store.seoSettings,
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=portfolio_backup_${Date.now()}.json`);
  res.send(JSON.stringify(backup, null, 2));
};

export const importBackup = (req, res) => {
  const backupData = req.body;
  if (!backupData || typeof backupData !== 'object') {
    return res.status(400).json({ success: false, message: 'Invalid backup JSON data.' });
  }

  const allowedCollections = [
    'profile',
    'hero',
    'about',
    'skills',
    'projects',
    'education',
    'experience',
    'achievements',
    'certificates',
    'socialLinks',
    'siteSettings',
    'seoSettings',
  ];

  allowedCollections.forEach(col => {
    if (backupData[col] !== undefined) {
      memoryStore.setItem(col, backupData[col]);
    }
  });

  logAction(req, 'BACKUP_IMPORTED', 'Restored portfolio content from JSON backup');
  res.json({ success: true, message: 'Portfolio backup successfully restored!' });
};
