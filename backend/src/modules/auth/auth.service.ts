import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomInt, randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { signMobileVerification } from '../../common/utils/mobile-verification.util';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { Franchise, FranchiseDocument } from '../../database/schemas/franchise.schema';
import { AuditLog } from '../../database/schemas/audit-log.schema';
import { OtpVerification, OtpVerificationDocument } from '../../database/schemas/otp-verification.schema';
import { FirebaseService } from '../firebase/firebase.service';
import { SmsService } from './sms.service';
import { RegisterDto } from './dto/register.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { LoginSendOtpDto, LoginVerifyOtpDto } from './dto/login-otp.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { MembershipType, UserRole } from '../../common/enums/user-role.enum';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_MAX_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Franchise.name) private franchiseModel: Model<FranchiseDocument>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>,
    @InjectModel(OtpVerification.name) private otpModel: Model<OtpVerificationDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private firebaseService: FirebaseService,
    private smsService: SmsService,
  ) {}

  /**
   * The number set aside for app-store review, if one is configured.
   *
   * Compared on the last ten digits, the same way `mobileVariants` resolves an
   * account, so +91/91/0 prefixes all land on the same answer.
   */
  private isDemoMobile(mobile: string): boolean {
    const demo = `${this.configService.get<string>('sms.demoMobile') ?? ''}`.replace(/\D/g, '').slice(-10);
    if (demo.length !== 10) return false;
    return `${mobile ?? ''}`.replace(/\D/g, '').slice(-10) === demo;
  }

  /** That number paired with its fixed code — the only way past a real OTP in production. */
  private isDemoLogin(mobile: string, otp: string): boolean {
    const code = `${this.configService.get<string>('sms.demoOtp') ?? ''}`.trim();
    return code.length > 0 && otp === code && this.isDemoMobile(mobile);
  }

  private async generateAndSendOtp(mobile: string) {
    // The review account is never texted. Its code is fixed and checked in
    // verifyOtp, and a number of this shape is a real, reachable Indian mobile
    // that belongs to somebody — sending them a message every time a reviewer
    // taps "Send OTP" would be texting a stranger who never asked for it.
    if (this.isDemoMobile(mobile)) return;

    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.otpModel.findOneAndUpdate(
      { mobile },
      { mobile, otpHash, expiresAt, attempts: 0 },
      { upsert: true, new: true },
    );

    await this.smsService.sendOtp(mobile, otp);
  }

  // ─── Guest mobile verification (website) ───────────────────────────────────
  //
  // A visitor books on the website without an account, so neither of the other
  // two OTP flows fits: login refuses an unregistered number, registration
  // refuses a registered one, and a guest can be either. This pair verifies the
  // NUMBER and nothing else — it issues no session, no tokens and no account.
  //
  // Same OTP machinery as everywhere else (6 digits, hashed, five minutes, five
  // attempts, same SMS sender), so there is one OTP implementation to trust.

  /** Text an OTP to any number so a website guest can prove it is theirs. */
  async sendGuestOtp(mobile: string) {
    const m = `${mobile ?? ''}`.trim();
    if (!/^[6-9]\d{9}$/.test(m)) {
      throw new BadRequestException('Enter a valid 10-digit mobile number');
    }
    await this.generateAndSendOtp(m);
    return { message: 'OTP sent successfully' };
  }

  /**
   * Check the OTP and hand back proof the number was verified.
   *
   * The proof is a short-lived signed token, not a login: it is presented with
   * the booking so the server can tell a verified number from one somebody
   * simply typed into the API.
   */
  async verifyGuestOtp(mobile: string, otp: string) {
    const m = `${mobile ?? ''}`.trim();
    if (!/^[6-9]\d{9}$/.test(m)) {
      throw new BadRequestException('Enter a valid 10-digit mobile number');
    }
    await this.verifyOtp(m, `${otp ?? ''}`.trim());
    // Spent — the same code cannot be replayed for a second booking.
    await this.otpModel.deleteOne({ mobile: m });
    return {
      message: 'Mobile number verified',
      data: { verificationToken: signMobileVerification(m) },
    };
  }

  // Step 1 of registration: validate uniqueness, then text an OTP to the mobile.
  async sendRegistrationOtp(dto: SendOtpDto) {
    await this.ensureUnique(dto.email, dto.mobile);
    await this.generateAndSendOtp(dto.mobile);
    return { message: 'OTP sent successfully' };
  }

  // Login step 1: the number must already be registered, then text an OTP.
  async sendLoginOtp(dto: LoginSendOtpDto) {
    const user = await this.findUserByMobile(dto.mobile);
    if (!user) throw new NotFoundException('This number is not registered');
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');

    await this.generateAndSendOtp(dto.mobile);
    return { message: 'OTP sent successfully' };
  }

  // Login step 2: verify the OTP and issue tokens.
  async loginWithOtp(dto: LoginVerifyOtpDto) {
    await this.verifyOtp(dto.mobile, dto.otp);

    const user = await this.findUserByMobile(dto.mobile);
    if (!user) throw new NotFoundException('This number is not registered');
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);
    await this.userModel.findByIdAndUpdate(user._id, {
      lastActive: new Date(),
      ...(dto.fcmToken ? { $addToSet: { fcmTokens: dto.fcmToken } } : {}),
    });
    await this.otpModel.deleteOne({ mobile: dto.mobile });
    await this.auditLog(user._id.toString(), 'LOGIN_OTP', 'user', user._id.toString());

    return {
      message: 'Login successful',
      data: { user: this.sanitizeUser(user), ...tokens },
    };
  }

  /**
   * Every way the same Indian number can be stored.
   *
   * One person ends up written two ways. Firebase phone auth hands back E.164,
   * so accounts created that way are `+919876543210`; the SMS flow stores the
   * ten digits the user typed, so those are `9876543210`. An exact match on
   * what they type therefore tells a Firebase-created user that their own
   * number "is not registered" — and `ensureUnique` then happily lets them
   * register it a second time, splitting their wallet and trip history across
   * two accounts. `resolveReferrer` already matches on the last ten digits for
   * exactly this reason; the login and signup paths did not.
   */
  private mobileVariants(mobile: string): string[] {
    const raw = `${mobile ?? ''}`.trim();
    const d10 = raw.replace(/\D/g, '').slice(-10);
    // Too short to be a mobile number — match it literally rather than
    // widening into something that could collide.
    if (d10.length < 10) return [raw];
    return [...new Set([raw, d10, `+91${d10}`, `91${d10}`, `0${d10}`])];
  }

  /** The account for this number, however it happens to be stored. */
  private findUserByMobile(mobile: string) {
    return this.userModel.findOne({ mobile: { $in: this.mobileVariants(mobile) } });
  }

  private async ensureUnique(email: string | undefined, mobile: string) {
    // Email is optional; only include it in the uniqueness check when provided.
    const or: Record<string, any>[] = [{ mobile: { $in: this.mobileVariants(mobile) } }];
    if (email) or.push({ email: email.toLowerCase() });

    const existingUser = await this.userModel.findOne({ $or: or });
    if (existingUser) {
      if (email && existingUser.email === email.toLowerCase()) {
        throw new ConflictException('Email already registered');
      }
      throw new ConflictException('Mobile number already registered');
    }
  }

  private async verifyOtp(mobile: string, otp: string) {
    // The app-store review account, and only it. This one DOES apply in
    // production — a reviewer logs into the live app — which is why it is
    // pinned to a single configured number rather than to any number.
    if (this.isDemoLogin(mobile, otp)) return;

    // TESTING ONLY: a configured bypass code is accepted for any number — but
    // NEVER in production (in prod it was a full auth bypass / account takeover).
    const bypass = this.configService.get<string>('sms.bypassOtp');
    if (bypass && otp === bypass && process.env.NODE_ENV !== 'production') return;

    const record = await this.otpModel.findOne({ mobile });
    if (!record) throw new BadRequestException('Please request an OTP first');
    if (record.expiresAt < new Date()) {
      await this.otpModel.deleteOne({ _id: record._id });
      throw new BadRequestException('OTP has expired. Please request a new one');
    }
    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      throw new BadRequestException('Too many attempts. Please request a new OTP');
    }
    const valid = await bcrypt.compare(otp, record.otpHash);
    if (!valid) {
      await this.otpModel.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      throw new BadRequestException('Invalid OTP');
    }
  }

  // ─── Admin / super-admin forgot password (phone OTP) ────────────────────────
  // Restricted to admin & super_admin accounts only — never regular users or
  // franchises. Reuses the same OTP machinery as registration/login.
  async adminForgotPasswordSendOtp(mobile: string) {
    const m = (mobile || '').trim();
    if (!m) throw new BadRequestException('Mobile number is required');
    const user = await this.userModel
      .findOne({ mobile: m, role: { $in: ['admin', 'super_admin'] } })
      .select('_id')
      .lean();
    // Only send when it's genuinely an admin account, but never reveal whether
    // one exists (avoids account enumeration).
    if (user) await this.generateAndSendOtp(m);
    return { message: 'If an admin account is registered with this number, an OTP has been sent.' };
  }

  async adminForgotPasswordReset(mobile: string, otp: string, newPassword: string) {
    const m = (mobile || '').trim();
    if (!m || !otp || !newPassword) {
      throw new BadRequestException('Mobile, OTP and new password are required');
    }
    if (newPassword.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters');
    }
    const user = await this.userModel
      .findOne({ mobile: m, role: { $in: ['admin', 'super_admin'] } })
      .select('+password');
    if (!user) throw new BadRequestException('No admin account found for this mobile number');
    await this.verifyOtp(m, otp); // throws on invalid / expired / too many attempts
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    await this.otpModel.deleteOne({ mobile: m });
    return { message: 'Password reset successful. You can now sign in with your new password.' };
  }

  // Roles a person may self-register with. admin/super_admin/franchise are
  // created only by internal tooling — NEVER via the public register endpoint.
  private static readonly PUBLIC_ROLES: UserRole[] = [
    UserRole.DRIVER,
    UserRole.TRAVEL_AGENCY,
    UserRole.FLEET_OWNER,
    UserRole.CUSTOMER,
  ];

  async register(dto: RegisterDto) {
    // SECURITY: block privilege escalation — a public request must not be able to
    // create an admin/super_admin/franchise by passing `role`. Coerce to driver.
    const role = AuthService.PUBLIC_ROLES.includes(dto.role as UserRole)
      ? (dto.role as UserRole)
      : UserRole.DRIVER;

    // Account is only created after the OTP is verified.
    await this.verifyOtp(dto.mobile, dto.otp);
    await this.ensureUnique(dto.email, dto.mobile);

    // Email and password are optional (mobile users sign in with an OTP). Only set
    // them when provided so the sparse unique email index isn't hit with a null.
    const hashedPassword = dto.password ? await bcrypt.hash(dto.password, 12) : undefined;

    // Resolve the referrer (if a valid code was entered).
    const referredBy = await this.resolveReferrer(dto.referralCode);

    const user = await this.userModel.create({
      fullName: dto.fullName,
      ...(dto.email ? { email: dto.email.toLowerCase() } : {}),
      mobile: dto.mobile,
      ...(hashedPassword ? { password: hashedPassword } : {}),
      agencyName: dto.agencyName,
      city: dto.city,
      state: dto.state,
      role,
      // Whichever side they register on counts as onboarded for that side.
      customerOnboarded: role === UserRole.CUSTOMER,
      driverOnboarded: role !== UserRole.CUSTOMER,
      membershipType: MembershipType.NEW,
      isActive: true,
      // The referral code IS the user's mobile number — one less thing to explain
      // to someone sharing it. `mobile` is uniquely indexed, so it's collision-free.
      referralCode: dto.mobile,
      referredBy,
    });

    // Credit the referrer's invite count.
    if (referredBy) {
      await this.userModel.findByIdAndUpdate(referredBy, { $inc: { referralCount: 1 } });
    }

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);

    // OTP consumed — remove it so it can't be reused.
    await this.otpModel.deleteOne({ mobile: dto.mobile });

    await this.auditLog(user._id.toString(), 'REGISTER', 'user', user._id.toString());

    return {
      message: 'Registration successful',
      data: {
        user: this.sanitizeUser(user),
        ...tokens,
      },
    };
  }

  /**
   * Find who referred this signup. The code is now a mobile number, so match on
   * the last 10 digits — the sharer may type "9876543210" while the account is
   * stored as "+919876543210". Falls back to the old GORAxxxxxx codes so invites
   * shared before this change still work.
   */
  private async resolveReferrer(code?: string): Promise<Types.ObjectId | null> {
    const entered = (code || '').trim();
    if (!entered) return null;

    const digits = entered.replace(/\D/g, '');
    if (digits.length >= 10) {
      const byMobile = await this.userModel
        .findOne({ mobile: new RegExp(`${digits.slice(-10)}$`) })
        .select('_id');
      if (byMobile) return byMobile._id;
    }

    const legacy = await this.userModel
      .findOne({ referralCode: entered.toUpperCase() })
      .select('_id');
    return legacy?._id ?? null;
  }

  async login(dto: LoginDto) {
    const user = await this.userModel
      .findOne({ $or: [{ email: dto.identifier.toLowerCase() }, { mobile: dto.identifier }] })
      .select('+password +refreshToken');

    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');

    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new UnauthorizedException('Account temporarily locked. Try again later');
    }

    // Accounts created with mobile + OTP never get a password. bcrypt.compare()
    // throws "Illegal arguments: string, undefined" on those, which reached the
    // client as a 500 instead of a failed login — answer like any other bad
    // credential and point them at the sign-in they actually have. No
    // handleFailedLogin() here: these accounts can never pass this check, so
    // counting attempts would only let anyone lock a stranger out.
    if (!user.password) {
      throw new UnauthorizedException(
        'This account signs in with a mobile number and OTP, not a password.',
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      await this.handleFailedLogin(user);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset login attempts on success
    await this.userModel.findByIdAndUpdate(user._id, {
      loginAttempts: 0,
      lockUntil: null,
      lastActive: new Date(),
    });

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);

    // Update FCM token if provided
    if (dto.fcmToken) {
      await this.userModel.findByIdAndUpdate(user._id, {
        $addToSet: { fcmTokens: dto.fcmToken },
        deviceInfo: dto.deviceInfo,
      });
    }

    await this.auditLog(user._id.toString(), 'LOGIN', 'user', user._id.toString());

    return {
      message: 'Login successful',
      data: {
        user: this.sanitizeUser(user),
        ...tokens,
      },
    };
  }

  async verifyFirebaseOtp(dto: VerifyOtpDto) {
    const decodedToken = await this.firebaseService.verifyIdToken(dto.firebaseIdToken);
    if (!decodedToken) throw new BadRequestException('Invalid Firebase token');

    const mobile = decodedToken.phone_number;
    // Firebase gives E.164. Look the account up by the number rather than by
    // that spelling, so a user who already exists as plain ten digits signs in
    // to the account they have instead of getting a second, empty one.
    let user = await this.findUserByMobile(mobile);

    if (!user) {
      user = await this.userModel.create({
        mobile,
        fullName: dto.fullName || 'New User',
        email: dto.email || `${mobile.replace('+', '')}@goracabs.com`,
        firebaseUid: decodedToken.uid,
        membershipType: MembershipType.NEW,
        isActive: true,
        role: UserRole.DRIVER,
      });
    } else {
      await this.userModel.findByIdAndUpdate(user._id, {
        firebaseUid: decodedToken.uid,
        lastActive: new Date(),
      });
    }

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);

    return {
      message: 'OTP verified successfully',
      data: {
        user: this.sanitizeUser(user),
        ...tokens,
        isNewUser: !user.fullName || user.fullName === 'New User',
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Franchise authentication (separate identity space from app users / admins).
  // A franchise logs into the SAME admin login form; NextAuth tries the normal
  // /auth/login first, then falls back to this endpoint. Tokens carry
  // `type: 'franchise'` + `role: 'franchise'` so JwtStrategy scopes them.
  // ---------------------------------------------------------------------------
  async franchiseLogin(dto: LoginDto) {
    const email = (dto.identifier || '').toLowerCase().trim();
    const franchise = await this.franchiseModel
      .findOne({ email })
      .select('+password');

    if (!franchise || !franchise.password) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!franchise.isActive) {
      throw new UnauthorizedException('Franchise account is inactive');
    }

    const ok = await bcrypt.compare(dto.password, franchise.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.generateFranchiseTokens(franchise);
    await this.saveFranchiseRefreshToken(franchise._id.toString(), tokens.refreshToken);

    return {
      message: 'Franchise login successful',
      data: {
        franchise: {
          id: franchise._id.toString(),
          name: franchise.name,
          email: franchise.email,
          city: franchise.city || null,
          state: franchise.state || null,
          agencyName: franchise.agencyName || null,
          role: 'franchise',
        },
        ...tokens,
      },
    };
  }

  // The logged-in franchise's own profile (password/refreshToken excluded by select:false).
  async franchiseProfile(franchiseId: string) {
    const franchise = await this.franchiseModel.findById(franchiseId).lean();
    if (!franchise) throw new NotFoundException('Franchise not found');
    return { data: franchise };
  }

  private async generateFranchiseTokens(franchise: FranchiseDocument) {
    const payload = {
      sub: franchise._id.toString(),
      email: franchise.email,
      role: 'franchise',
      type: 'franchise',
      city: franchise.city || null,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get<string>('jwt.expiresIn', '1h'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn', '30d'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async saveFranchiseRefreshToken(franchiseId: string, refreshToken: string) {
    const hashedToken = await bcrypt.hash(refreshToken, 10);
    await this.franchiseModel.findByIdAndUpdate(franchiseId, { refreshToken: hashedToken });
  }

  // Refresh a franchise's access token. Mirrors refreshTokens() (no rotation).
  private async refreshFranchiseTokens(franchise: FranchiseDocument, refreshToken: string) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: franchise._id.toString(),
        email: franchise.email,
        role: 'franchise',
        type: 'franchise',
        city: franchise.city || null,
      },
      {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get<string>('jwt.expiresIn', '1h'),
      },
    );
    return { message: 'Tokens refreshed', data: { accessToken, refreshToken } };
  }

  /**
   * A staff account must never be switched into an app role.
   *
   * `changeRole` below already refuses to switch anyone INTO admin — but until
   * this guard existed nothing stopped an admin switching OUT. `role` is a
   * single field, so one tap on "Change Role" in the app overwrote it, and on
   * 11 Dec 2026 that left the live server with zero admin and zero super_admin
   * accounts and nobody able to open the panel. The role had to be restored
   * directly in the database.
   *
   * Staff who also use the app need a separate account with its own number.
   */
  private assertNotStaffRole(role: UserRole) {
    const staff: UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.FRANCHISE];
    if (staff.includes(role)) {
      throw new BadRequestException(
        'This is a staff account and cannot be switched to an app role. Use a separate account for the app.',
      );
    }
  }

  /**
   * Switch the logged-in user between app-user roles (Customer / Driver /
   * Travel Agency / Fleet Owner) — "Profile → Change Role". Never allows admin/
   * super_admin/franchise, in either direction. Re-issues tokens (role lives in
   * the JWT) so the new mode takes effect immediately, and rotates the
   * single-device session.
   */
  async changeRole(userId: string, role: string) {
    const allowed = [
      UserRole.CUSTOMER,
      UserRole.DRIVER,
      UserRole.TRAVEL_AGENCY,
      UserRole.FLEET_OWNER,
    ];
    if (!allowed.includes(role as UserRole)) {
      throw new BadRequestException('Invalid role');
    }
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    this.assertNotStaffRole(user.role);

    // Opportunistic backfill: if the account currently holds a driver-family role
    // it has clearly been a driver, so mark it driver-onboarded (covers legacy
    // accounts created before the flag existed) before we flip the role.
    if (this.isDriverRole(user.role)) user.driverOnboarded = true;

    // Smart switch: block a direct switch until the account has been onboarded on
    // the target side — the app then runs the quick setup first.
    if (role === UserRole.CUSTOMER && !user.customerOnboarded) {
      throw new BadRequestException('CUSTOMER_ONBOARDING_REQUIRED');
    }
    if (this.isDriverRole(role as UserRole) && !user.driverOnboarded) {
      throw new BadRequestException('DRIVER_ONBOARDING_REQUIRED');
    }

    user.role = role as UserRole;
    await user.save();

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);
    return { message: 'Role updated', data: { role: user.role, customerOnboarded: user.customerOnboarded, driverOnboarded: user.driverOnboarded, ...tokens } };
  }

  private isDriverRole(role: UserRole): boolean {
    return role === UserRole.DRIVER || role === UserRole.TRAVEL_AGENCY || role === UserRole.FLEET_OWNER;
  }

  /**
   * Complete customer onboarding for an existing (logged-in) account and switch
   * it into Customer Mode. Used when a driver/vendor picks "Customer" for the
   * first time — name & mobile already exist, so we only collect city (+ optional
   * photo/email), mark the account customer-onboarded, and re-issue tokens.
   */
  async switchToCustomer(
    userId: string,
    dto: { city?: string; profileImage?: string; email?: string },
  ) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    this.assertNotStaffRole(user.role);

    // Keep driver capability if they've been a driver (so switching back is direct).
    if (this.isDriverRole(user.role)) user.driverOnboarded = true;
    if (dto.city) user.city = dto.city;
    if (dto.profileImage) user.profileImage = dto.profileImage;
    if (dto.email && !user.email) {
      // `email` is a unique index, so an address another member already uses
      // made user.save() throw E11000 and the switch failed with a 500. Say so
      // instead; the member can retype it or leave it blank.
      const email = dto.email.toLowerCase().trim();
      const taken = await this.userModel.exists({ email, _id: { $ne: user._id } });
      if (taken) {
        throw new BadRequestException('That email is already registered to another account.');
      }
      user.email = email;
    }
    user.customerOnboarded = true;
    user.role = UserRole.CUSTOMER;
    await user.save();

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);
    return { message: 'Welcome to Customer Mode', data: { role: user.role, customerOnboarded: true, ...tokens } };
  }

  /**
   * First-time driver onboarding for a logged-in (customer-first) account, then
   * switch into Driver Mode. Collects the driver basics that a customer account
   * may lack; full KYC is still completed later from the driver profile.
   */
  async switchToDriver(
    userId: string,
    dto: { city?: string; state?: string; agencyName?: string; role?: string; referralCode?: string },
  ) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    this.assertNotStaffRole(user.role);

    // Only driver-family roles are valid targets here; default to plain driver.
    const target = this.isDriverRole(dto.role as UserRole) ? (dto.role as UserRole) : UserRole.DRIVER;
    if (dto.city) user.city = dto.city;
    if (dto.state) user.state = dto.state;
    if (dto.agencyName) user.agencyName = dto.agencyName;
    user.driverOnboarded = true;
    user.role = target;

    // An invite code entered on the driver setup form. Only honoured when this
    // account has never been referred and the code is not their own: a referrer
    // is credited once per person, and switching roles does not make someone a
    // new person. A bad code is ignored rather than refused — it must never
    // block the switch itself.
    let newlyReferred: Types.ObjectId | null = null;
    if (dto.referralCode && !user.referredBy) {
      const referrer = await this.resolveReferrer(dto.referralCode);
      if (referrer && referrer.toString() !== user._id.toString()) {
        user.referredBy = referrer;
        newlyReferred = referrer;
      }
    }

    await user.save();
    if (newlyReferred) {
      await this.userModel.findByIdAndUpdate(newlyReferred, { $inc: { referralCount: 1 } });
    }

    const sessionId = randomUUID();
    const tokens = await this.generateTokens(user, sessionId);
    await this.saveRefreshToken(user._id.toString(), tokens.refreshToken, sessionId);
    return { message: 'Welcome to Driver Mode', data: { role: user.role, driverOnboarded: true, ...tokens } };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    // A refresh may belong to either a normal user/admin OR a franchise; both
    // share the /auth/refresh endpoint. Try the franchise space first only when
    // the user space has no such id, to avoid an extra query on the hot path.
    const user = await this.userModel.findById(userId).select('+refreshToken');
    if (!user) {
      const franchise = await this.franchiseModel.findById(userId).select('+refreshToken');
      if (franchise && franchise.refreshToken) {
        const valid = await bcrypt.compare(refreshToken, franchise.refreshToken);
        if (!valid) throw new UnauthorizedException('Invalid refresh token');
        return this.refreshFranchiseTokens(franchise, refreshToken);
      }
      throw new UnauthorizedException('Access denied');
    }
    if (!user.refreshToken) throw new UnauthorizedException('Access denied');

    // Single-device: a newer login on another phone rotated user.sessionId, so a
    // refresh carrying the old session belongs to a replaced device — reject with
    // a clear marker so the app can show "logged in on another device". Admins /
    // super-admins are exempt (they legitimately use several devices/browsers).
    const isAdmin = user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;
    const decodedRefresh: any = this.jwtService.decode(refreshToken);
    if (!isAdmin && decodedRefresh?.sessionId && user.sessionId && decodedRefresh.sessionId !== user.sessionId) {
      throw new UnauthorizedException('SESSION_REPLACED');
    }

    const isTokenValid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isTokenValid) throw new UnauthorizedException('Invalid refresh token');

    // A blocked / deactivated account must not be able to renew its session.
    // Without this the app refreshes forever (access token 401s, refresh succeeds,
    // repeat) and the user is never actually logged out. Throwing here makes the
    // client's refresh call fail with 401 → it signs the user out immediately.
    if (user.isBlocked) throw new UnauthorizedException('Account has been blocked');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');

    // Issue only a fresh access token and KEEP the same refresh token (no rotation).
    // Rotating here caused logouts: on a page reload NextAuth fires the refresh from
    // both the server (getServerSession) and the client at once with the same token —
    // rotation invalidates one of them, and server-side rotations can't be persisted
    // back into the cookie. A stable refresh token (still valid its full 30d) avoids
    // that race entirely, so the admin stays logged in across refreshes / tab reopens.
    const accessToken = await this.jwtService.signAsync(
      {
        sub: user._id.toString(),
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        membershipType: user.membershipType,
        ...(user.sessionId ? { sessionId: user.sessionId } : {}),
      },
      {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get<string>('jwt.expiresIn', '1h'),
      },
    );

    return { message: 'Tokens refreshed', data: { accessToken, refreshToken } };
  }

  async logout(userId: string, fcmToken?: string) {
    const update: any = { refreshToken: null };
    if (fcmToken) {
      await this.userModel.findByIdAndUpdate(userId, { $pull: { fcmTokens: fcmToken } });
    } else {
      await this.userModel.findByIdAndUpdate(userId, { $set: update });
    }
    await this.auditLog(userId, 'LOGOUT', 'user', userId);
    return { message: 'Logged out successfully' };
  }

  private async generateTokens(user: UserDocument, sessionId?: string) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      membershipType: user.membershipType,
      // Single-device: this login's session. Rotated on every new login.
      ...(sessionId ? { sessionId } : {}),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get<string>('jwt.expiresIn', '1h'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn', '30d'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(userId: string, refreshToken: string, sessionId?: string) {
    const hashedToken = await bcrypt.hash(refreshToken, 10);
    await this.userModel.findByIdAndUpdate(userId, {
      refreshToken: hashedToken,
      ...(sessionId ? { sessionId } : {}),
    });
  }

  private async handleFailedLogin(user: UserDocument) {
    const attempts = (user.loginAttempts || 0) + 1;
    const update: any = { loginAttempts: attempts };
    if (attempts >= 5) {
      update.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lock
    }
    await this.userModel.findByIdAndUpdate(user._id, update);
  }

  private sanitizeUser(user: UserDocument) {
    const { password, refreshToken, fcmTokens, ...safeUser } = user.toObject();
    return safeUser;
  }

  private async auditLog(userId: string, action: string, resource: string, resourceId: string) {
    await this.auditLogModel.create({ userId, action, resource, resourceId });
  }
}
