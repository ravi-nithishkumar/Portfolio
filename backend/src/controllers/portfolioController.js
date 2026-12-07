import { portfolioData } from '../data/portfolioData.js';
import { getDBStatus } from '../config/db.js';
import Project from '../models/Project.js';

const startTime = Date.now();

export const getProfile = (req, res) => {
  res.json({
    success: true,
    data: portfolioData.profile
  });
};

export const getProjects = async (req, res, next) => {
  try {
    const { category, featured } = req.query;
    let list = [...portfolioData.projects];

    if (category && category.toLowerCase() !== 'all') {
      list = list.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
    }

    if (featured === 'true') {
      list = list.filter(p => p.featured === true);
    }

    res.json({
      success: true,
      total: list.length,
      data: list
    });
  } catch (err) {
    next(err);
  }
};

export const getProjectById = (req, res) => {
  const { id } = req.params;
  const project = portfolioData.projects.find(p => p.id === id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: `Project with id '${id}' not found.`
    });
  }

  res.json({
    success: true,
    data: project
  });
};

export const getSkills = (req, res) => {
  res.json({
    success: true,
    data: portfolioData.skills
  });
};

export const getExperience = (req, res) => {
  res.json({
    success: true,
    data: {
      experiences: portfolioData.experiences,
      education: portfolioData.education
    }
  });
};

export const getHealth = (req, res) => {
  const dbStatus = getDBStatus();
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: `${uptimeSeconds}s`,
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development',
    server: 'Node.js Express API'
  });
};
