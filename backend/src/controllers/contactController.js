import ContactMessage from '../models/ContactMessage.js';
import { memoryStore } from '../utils/memoryStore.js';
import { sendContactNotification } from '../utils/mailer.js';
import { sanitizeInput, sanitizeEmail } from '../utils/sanitize.js';
import { getDBStatus } from '../config/db.js';
import validator from 'validator';

export const submitContact = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    // Field existence validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields (name, email, message) are required.'
      });
    }

    // Length and format validation
    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedMessage = String(message).trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 100 characters.'
      });
    }

    if (!validator.isEmail(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (trimmedMessage.length < 5 || trimmedMessage.length > 3000) {
      return res.status(400).json({
        success: false,
        message: 'Message must be between 5 and 3000 characters.'
      });
    }

    // Sanitize
    const cleanName = sanitizeInput(trimmedName);
    const cleanEmail = sanitizeEmail(trimmedEmail);
    const cleanMessage = sanitizeInput(trimmedMessage);

    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const userAgent = req.headers['user-agent'] || '';

    const payload = {
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      ipAddress: Array.isArray(clientIp) ? clientIp[0] : clientIp,
      userAgent: userAgent.slice(0, 200),
      status: 'new'
    };

    let savedRecord;
    const dbStatus = getDBStatus();

    if (dbStatus.connected) {
      const doc = new ContactMessage(payload);
      savedRecord = await doc.save();
    } else {
      // In-memory fallback
      savedRecord = memoryStore.create('messages', payload);
    }

    // Fire email notification in background (non-blocking)
    sendContactNotification({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      submittedAt: savedRecord.createdAt
    }).catch(err => console.error('Background mail error:', err.message));

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been received successfully. I will get back to you shortly.',
      data: {
        id: savedRecord._id || savedRecord.id,
        name: savedRecord.name,
        email: savedRecord.email,
        createdAt: savedRecord.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getContactMessages = async (req, res, next) => {
  try {
    const dbStatus = getDBStatus();
    let messages = [];

    if (dbStatus.connected) {
      messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(50);
    } else {
      messages = memoryStore.find('messages');
    }

    return res.status(200).json({
      success: true,
      count: messages.length,
      storageMode: dbStatus.connected ? 'mongodb' : 'memory_fallback',
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

export const updateMessageStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['new', 'read', 'replied'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const dbStatus = getDBStatus();
    let updated;

    if (dbStatus.connected) {
      updated = await ContactMessage.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
    } else {
      updated = memoryStore.findByIdAndUpdate('messages', id, { status });
    }

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Message with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: `Message status updated to '${status}'.`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dbStatus = getDBStatus();
    let deleted;

    if (dbStatus.connected) {
      deleted = await ContactMessage.findByIdAndDelete(id);
    } else {
      deleted = memoryStore.findByIdAndDelete('messages', id);
    }

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Message with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message successfully deleted.',
      data: { id }
    });
  } catch (error) {
    next(error);
  }
};

export const exportMessages = async (req, res, next) => {
  try {
    const dbStatus = getDBStatus();
    let messages = [];

    if (dbStatus.connected) {
      messages = await ContactMessage.find().sort({ createdAt: -1 });
    } else {
      messages = memoryStore.find('messages');
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=contact_messages_${Date.now()}.json`);
    return res.status(200).send(JSON.stringify(messages, null, 2));
  } catch (error) {
    next(error);
  }
};

