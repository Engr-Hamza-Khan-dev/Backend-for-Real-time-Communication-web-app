import { ROLES } from '../../middlewares/auth.js';
import { hashPassword } from '../../utils/bcrypt.js';
import { generateAccessToken } from '../../utils/jwt.js';
import { errorResponse, successResponse } from '../../utils/response.js';
import { canCreateRole, isValidRole } from '../../utils/roleUtils.js';
import { validateEmail, validatePassword, validateRequired } from '../../utils/validation.js';
import { findInvite, updateInvite } from '../inviteRegistration/invite.service.js';
import { createUser, findUser, updateUserById, findByEmail } from './user.service.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUser({ email }, '+password');

    if (!user) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 401, 'Account is deactivated');
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    // Update last login
    await updateUserById(user._id, { lastLogin: new Date() });
    // Generate JWT token
    const token = generateToken({
      userId: user._id,
      role: user.role,
      tenantId: user.tenantId,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(
      res,
      200,
      {
        user: userResponse,
        token,
      },
      'Login successful'
    );
  } catch (error) {
    return errorResponse(res, 500, 'Internal server error');
  }
};

export const loginStaff = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUser({ email }, '+password');
    console.log(user, "user");

    if (!user) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    if (user.role !== ROLES.STAFF && user.role !== ROLES.STAFF_ADMIN) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 401, 'Account is deactivated');
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    // Update last login
    await updateUserById(user._id, { lastLogin: new Date() });
    // Generate JWT token
    const token = generateToken({
      userId: user._id,
      role: user.role,
      tenantId: user.tenantId,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    const payload = {
      ...userResponse,
      token,
    };

    return successResponse(res, 200, payload, 'Login successful');
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Internal server error');
  }
};

export const register = async (req, res) => {
  try {
    const { fullName, email, password, phone, role, tenantId, bio, profileUrl } = req.body;


    // ✅ Check if user already exists
    const existingUser = await findUser({ email });
    if (existingUser) {
      return errorResponse(res, 400, 'User already exists with this email');
    }

    // ✅ Hash password
    const hashedPassword = await hashPassword(password);

    // ✅ Prepare user data
    const userData = {
      fullName,
      email,
      password: hashedPassword,
      phone,
      tenantId,
      role,
      bio: bio || '', // optional bio
      profileUrl: profileUrl || '', // optional image URL
    };

    // ✅ Create new user
    const user = await createUser(userData);

    // ✅ Remove password before sending response
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, 201, userResponse, 'User registered successfully');
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Internal server error');
  }
};


export const registerInviteUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    console.log(email, "email");

    // Check if user already exists
    const invite = await findInvite({ email }, '+expiryDate role tenantId');
    if (!invite) {
      return errorResponse(res, 400, 'Invitation not found');
    }

    // check for expiry data
    if (invite.expiryDate > Date.now()) {
      return errorResponse(res, 400, 'Invitation has been expired');
    }

    const existingUser = await findUser({ email });
    console.log(existingUser, "existingUser");
    if (existingUser) {
      return errorResponse(res, 400, 'User already exists with this email');
    }

    const hashedPassword = await hashPassword(password);

    // Create new user
    const userData = {
      fullName,
      email,
      password: hashedPassword,
      tenantId: invite.tenantId,
      role: invite.role,
    };

    const user = await createUser(userData);
    await updateInvite(invite._id, { isAccepted: true });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, 201, userResponse, 'User registered successfully');
  } catch (error) {
    return errorResponse(res, 500, 'Internal server error');
  }
};

export const updateUser = async (req, res) => {
  try {
    const userId = req.query.userId;
    const { fullName, email, phone, role, isActive } = req.body;
    const updaterRole = req.user.role;

    // Find user
    const existingUser = await findUser({ _id: userId });

    if (!existingUser) {
      return errorResponse(res, 404, 'User not found');
    }

    // Prevent role escalation or invalid roles
    if (role) {
      if (!isValidRole(role)) {
        return errorResponse(res, 400, `${role} is invalid`);
      }

      // Only allow role update if updater has permission
      const canUpdateRole = canCreateRole(updaterRole, role);
      if (!canUpdateRole.allowed) {
        return errorResponse(res, 403, canUpdateRole.message || "You can't assign this role");
      }
    }

    // Prepare update fields
    const updatedData = {};
    if (fullName) updatedData.fullName = fullName;
    if (email) updatedData.email = email;
    if (phone) updatedData.phone = phone;
    if (role) updatedData.role = role;
    if (isActive) updatedData.isActive = isActive;

    const updatedUser = await updateUserById(userId, updatedData);

    if (!updatedUser) {
      return errorResponse(res, 400, 'Failed to update user');
    }

    const userResponse = updatedUser.toObject();
    delete userResponse.password;

    return successResponse(res, 200, { user: userResponse }, 'User updated successfully');
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Internal server error');
  }
};

export const registerStaff = async (req, res) => {
  try {
    const { email, fullName, password, phone } = req.body;

    //check if the invite exists
    const invite = await findInvite({ email }, '+expiryDate role');
    if (!invite) {
      return (res, 400, 'Email is not register for this tenant');
    }

    // check for expiry data
    if (invite.expiryDate > Date.now()) {
      return errorResponse(res, 400, 'Invitation has been expired');
    }

    // Check if user already exists
    const existingUser = await findUser({ email });
    if (existingUser) {
      return errorResponse(res, 400, 'User already exists with this email');
    }

    const hashedPassword = await hashPassword(password);

    // Create new user
    const userData = {
      fullName,
      email,
      password: hashedPassword,
      phone,
      role: invite.role,
    };

    const user = await createUser(userData);

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, 201, { user: userResponse }, 'User registered successfully');
  } catch (error) {
    return errorResponse(res, 500, 'Internal server error');
  }
};
