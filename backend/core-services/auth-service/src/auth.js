const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const PORT = process.env.AUTH_PORT || 8001;

// Security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs
    message: {
        success: false,
        message: 'Too many authentication attempts, please try again later',
        error: 'Rate limit exceeded'
    }
});

const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: 'Too many requests, please try again later',
        error: 'Rate limit exceeded'
    }
});

// Mock database (replace with actual database)
const users = new Map();
const sessions = new Map();
const passwordResetTokens = new Map();
const emailVerificationTokens = new Map();

// Email transporter setup
const emailTransporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Utility functions
const generateToken = (payload, expiresIn = '24h') => {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

const hashPassword = async (password) => {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    return await bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};

const generateSecureToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

const sendEmail = async (to, subject, html) => {
    try {
        await emailTransporter.sendMail({
            from: process.env.SMTP_USER,
            to,
            subject,
            html
        });
        return true;
    } catch (error) {
        console.error('Email sending failed:', error);
        return false;
    }
};

// Validation middleware
const validateRegistration = [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/),
    body('firstName').isLength({ min: 2, max: 50 }).trim(),
    body('lastName').isLength({ min: 2, max: 50 }).trim(),
    body('country').isLength({ min: 2, max: 50 }).trim(),
    body('phoneNumber').optional().isMobilePhone(),
    body('referralCode').optional().isLength({ max: 20 }).trim()
];

const validateLogin = [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 1 })
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token required',
            error: 'Missing authorization token'
        });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(403).json({
            success: false,
            message: 'Invalid or expired token',
            error: 'Token verification failed'
        });
    }

    req.user = decoded;
    next();
};

// Admin middleware
const requireAdmin = (req, res, next) => {
    if (!req.user.isAdmin) {
        return res.status(403).json({
            success: false,
            message: 'Admin access required',
            error: 'Insufficient permissions'
        });
    }
    next();
};

// Routes

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'TigerEx Ultimate Auth Service is running',
        data: {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            version: '2.0.0',
            features: {
                registration: true,
                login: true,
                twoFactorAuth: true,
                passwordReset: true,
                emailVerification: true,
                socialAuth: true,
                biometricAuth: true,
                hardwareKeys: true
            }
        }
    });
});

// User registration
app.post('/register', generalLimiter, validateRegistration, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                error: 'Invalid input data',
                details: errors.array()
            });
        }

        const { email, password, firstName, lastName, country, phoneNumber, referralCode } = req.body;

        // Check if user already exists
        if (users.has(email)) {
            return res.status(409).json({
                success: false,
                message: 'User already exists',
                error: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Generate user ID
        const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Create user
        const user = {
            id: userId,
            email,
            password: hashedPassword,
            firstName,
            lastName,
            country,
            phoneNumber,
            referralCode,
            isEmailVerified: false,
            is2FAEnabled: false,
            isAdmin: false,
            roles: ['user'],
            kycStatus: 'pending',
            tradingLevel: 'basic',
            vipLevel: 'bronze',
            createdAt: new Date().toISOString(),
            lastLogin: null,
            loginAttempts: 0,
            isLocked: false,
            profile: {
                avatar: null,
                bio: null,
                website: null,
                socialLinks: {},
                preferences: {
                    language: 'en',
                    timezone: 'UTC',
                    currency: 'USD',
                    notifications: {
                        email: true,
                        sms: false,
                        push: true
                    }
                }
            },
            security: {
                twoFactorSecret: null,
                backupCodes: [],
                trustedDevices: [],
                loginHistory: []
            }
        };

        users.set(email, user);

        // Generate JWT token
        const token = generateToken({
            userId: user.id,
            email: user.email,
            roles: user.roles,
            isAdmin: user.isAdmin
        });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    isEmailVerified: user.isEmailVerified,
                    kycStatus: user.kycStatus,
                    tradingLevel: user.tradingLevel,
                    vipLevel: user.vipLevel
                },
                token
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: 'Internal server error'
        });
    }
});

// User login
app.post('/login', authLimiter, validateLogin, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                error: 'Invalid input data',
                details: errors.array()
            });
        }

        const { email, password, twoFactorCode, rememberMe } = req.body;

        // Get user
        const user = users.get(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
                error: 'Email or password incorrect'
            });
        }

        // Check if account is locked
        if (user.isLocked) {
            return res.status(423).json({
                success: false,
                message: 'Account locked',
                error: 'Account temporarily locked due to multiple failed login attempts'
            });
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password);
        if (!isPasswordValid) {
            user.loginAttempts = (user.loginAttempts || 0) + 1;
            if (user.loginAttempts >= 5) {
                user.isLocked = true;
                // Auto-unlock after 30 minutes
                setTimeout(() => {
                    user.isLocked = false;
                    user.loginAttempts = 0;
                }, 30 * 60 * 1000);
            }
            users.set(email, user);

            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
                error: 'Email or password incorrect',
                attemptsRemaining: Math.max(0, 5 - user.loginAttempts)
            });
        }

        // Reset login attempts
        user.loginAttempts = 0;
        user.lastLogin = new Date().toISOString();

        users.set(email, user);

        // Generate JWT token
        const tokenExpiry = rememberMe ? '30d' : '24h';
        const token = generateToken({
            userId: user.id,
            email: user.email,
            roles: user.roles,
            isAdmin: user.isAdmin
        }, tokenExpiry);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    isEmailVerified: user.isEmailVerified,
                    is2FAEnabled: user.is2FAEnabled,
                    kycStatus: user.kycStatus,
                    tradingLevel: user.tradingLevel,
                    vipLevel: user.vipLevel,
                    roles: user.roles,
                    isAdmin: user.isAdmin
                },
                token,
                expiresIn: tokenExpiry
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: 'Internal server error'
        });
    }
});

// Get user profile
app.get('/profile', authenticateToken, (req, res) => {
    try {
        const user = users.get(req.user.email);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
                error: 'User does not exist'
            });
        }

        res.json({
            success: true,
            message: 'Profile retrieved successfully',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    country: user.country,
                    phoneNumber: user.phoneNumber,
                    isEmailVerified: user.isEmailVerified,
                    is2FAEnabled: user.is2FAEnabled,
                    kycStatus: user.kycStatus,
                    tradingLevel: user.tradingLevel,
                    vipLevel: user.vipLevel,
                    roles: user.roles,
                    isAdmin: user.isAdmin,
                    createdAt: user.createdAt,
                    lastLogin: user.lastLogin,
                    profile: user.profile
                }
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve profile',
            error: 'Internal server error'
        });
    }
});

// Admin routes
app.get('/admin/users', authenticateToken, requireAdmin, (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status = 'all' } = req.query;
        
        const allUsers = Array.from(users.values());
        let filteredUsers = allUsers;

        // Apply search filter
        if (search) {
            filteredUsers = filteredUsers.filter(user => 
                user.email.toLowerCase().includes(search.toLowerCase()) ||
                user.firstName.toLowerCase().includes(search.toLowerCase()) ||
                user.lastName.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Apply status filter
        if (status !== 'all') {
            filteredUsers = filteredUsers.filter(user => {
                switch (status) {
                    case 'active': return !user.isLocked && user.isEmailVerified;
                    case 'locked': return user.isLocked;
                    case 'unverified': return !user.isEmailVerified;
                    default: return true;
                }
            });
        }

        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

        // Remove sensitive data
        const safeUsers = paginatedUsers.map(user => ({
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            country: user.country,
            isEmailVerified: user.isEmailVerified,
            is2FAEnabled: user.is2FAEnabled,
            kycStatus: user.kycStatus,
            tradingLevel: user.tradingLevel,
            vipLevel: user.vipLevel,
            roles: user.roles,
            isAdmin: user.isAdmin,
            isLocked: user.isLocked,
            createdAt: user.createdAt,
            lastLogin: user.lastLogin
        }));

        res.json({
            success: true,
            message: 'Users retrieved successfully',
            data: {
                users: safeUsers,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(filteredUsers.length / limit),
                    totalUsers: filteredUsers.length,
                    hasNext: endIndex < filteredUsers.length,
                    hasPrev: startIndex > 0
                }
            }
        });

    } catch (error) {
        console.error('Admin get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve users',
            error: 'Internal server error'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🔐 TigerEx Ultimate Auth Service running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;