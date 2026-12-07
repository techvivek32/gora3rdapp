import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, DOCUMENT_KEYS } from '../../database/schemas/user.schema';
import { Requirement, RequirementDocument } from '../../database/schemas/requirement.schema';
import { AvailableVehicle, AvailableVehicleDocument } from '../../database/schemas/available-vehicle.schema';
import { Payment, PaymentDocument } from '../../database/schemas/payment.schema';
import { WalletTransaction, WalletTransactionDocument } from '../../database/schemas/wallet-transaction.schema';
import { WithdrawalRequest, WithdrawalRequestDocument } from '../../database/schemas/withdrawal-request.schema';
import { Rating, RatingDocument } from '../../database/schemas/rating.schema';
import { Subscription, SubscriptionDocument, SubscriptionPlan, SubscriptionPlanDocument, SubscriptionStatus } from '../../database/schemas/subscription.schema';
import { Report, ReportDocument, ReportStatus } from '../../database/schemas/report.schema';
import { Banner, BannerDocument } from '../../database/schemas/banner.schema';
import { City, CityDocument } from '../../database/schemas/city.schema';
import { AuditLog, AuditLogDocument } from '../../database/schemas/audit-log.schema';
import {
  AccountDeletionRequest,
  AccountDeletionRequestDocument,
} from '../../database/schemas/account-deletion-request.schema';
import { Franchise, FranchiseDocument } from '../../database/schemas/franchise.schema';
import { FranchiseSettlement, FranchiseSettlementDocument } from '../../database/schemas/franchise-settlement.schema';
import { GarageVehicle, GarageVehicleDocument } from '../../database/schemas/garage-vehicle.schema';
import { CustomerBooking, CustomerBookingDocument, CustomerBookingStatus } from '../../database/schemas/customer-booking.schema';
import { GarageDriver, GarageDriverDocument } from '../../database/schemas/garage-driver.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { RequirementsService } from '../requirements/requirements.service';
import { AvailableVehiclesService } from '../available-vehicles/available-vehicles.service';
import { GarageService } from '../garage/garage.service';
import { CreateGarageVehicleDto } from '../garage/dto/garage-vehicle.dto';
import { CreateGarageDriverDto } from '../garage/dto/garage-driver.dto';
import { MembershipType, UserRole, VerificationStatus } from '../../common/enums/user-role.enum';
import { BookingStatus } from '../../common/enums/vehicle-type.enum';
import { getPaginationParams, buildPaginatedResult, dateRangeFilter } from '../../common/utils/pagination.util';
import { safeRegex } from '../../common/utils/regex.util';


@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Requirement.name) private requirementModel: Model<RequirementDocument>,
    @InjectModel(AvailableVehicle.name) private vehicleModel: Model<AvailableVehicleDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(WalletTransaction.name) private walletTxModel: Model<WalletTransactionDocument>,
    @InjectModel(WithdrawalRequest.name) private withdrawalModel: Model<WithdrawalRequestDocument>,
    @InjectModel(Rating.name) private ratingModel: Model<RatingDocument>,
    @InjectModel(Subscription.name) private subscriptionModel: Model<SubscriptionDocument>,
    @InjectModel(SubscriptionPlan.name) private planModel: Model<SubscriptionPlanDocument>,
    @InjectModel(Report.name) private reportModel: Model<ReportDocument>,
    @InjectModel(Banner.name) private bannerModel: Model<BannerDocument>,
    @InjectModel(City.name) private cityModel: Model<CityDocument>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
    @InjectModel(AccountDeletionRequest.name)
    private deletionRequestModel: Model<AccountDeletionRequestDocument>,
    @InjectModel(Franchise.name) private franchiseModel: Model<FranchiseDocument>,
    @InjectModel(FranchiseSettlement.name) private franchiseSettlementModel: Model<FranchiseSettlementDocument>,
    @InjectModel(GarageVehicle.name) private garageVehicleModel: Model<GarageVehicleDocument>,
    @InjectModel(CustomerBooking.name) private customerBookingModel: Model<CustomerBookingDocument>,
    @InjectModel(GarageDriver.name) private garageDriverModel: Model<GarageDriverDocument>,
    private notificationsService: NotificationsService,
    private requirementsService: RequirementsService,
    private availableVehiclesService: AvailableVehiclesService,
    private garageService: GarageService,
  ) {}

  // ─── Franchise scoping helpers ──────────────────────────────────────────────
  // Every franchise-facing method receives an optional `franchiseCity` — despite
  // the legacy name it is now a SCOPE OBJECT `{ cities: string[]; states: string[] }`
  // (set by the JWT strategy from the franchise record). A franchise sees data for
  // users whose city is one of `cities` OR whose state is one of `states` (so a
  // whole-state franchise automatically covers every city in that state). It is
  // null/undefined for admins, who see everything. An empty scope matches NOTHING.

  /** Case-insensitive exact match on a single city/state name. */
  private cityRx(city: string) {
    return new RegExp(`^${city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }

  /** Anchored, case-insensitive regexes for a list of city/state names (blanks dropped). */
  private rxList(vals?: string[]): RegExp[] {
    return (vals || [])
      .map((v) => (v || '').trim())
      .filter(Boolean)
      .map((v) => this.cityRx(v));
  }

  /**
   * Mongo condition matching a USER document (by its `city` or `state`) within the
   * scope. Returns a match-nothing condition for an empty scope, or null when there
   * is no scope at all (admin).
   */
  private userScopeMatch(scope?: any): Record<string, any> | null {
    if (!scope) return null;
    const cityRxs = this.rxList(scope.cities);
    const stateRxs = this.rxList(scope.states);
    const or: any[] = [];
    if (cityRxs.length) or.push({ city: { $in: cityRxs } });
    if (stateRxs.length) or.push({ state: { $in: stateRxs } });
    return or.length ? { $or: or } : { _id: { $in: [] } };
  }

  /** Build a scope from a franchise record (legacy single `city` merged with the new arrays). */
  private franchiseScope(f: any): { cities: string[]; states: string[] } {
    return {
      cities: [...(f?.cities || []), ...(f?.city ? [f.city] : [])].map((c: string) => (c || '').trim()).filter(Boolean),
      states: [...(f?.states || [])].map((s: string) => (s || '').trim()).filter(Boolean),
    };
  }

  /** Like userScopeMatch but for the `cities` collection (matches its `name`/`state`). */
  private cityDocScopeMatch(scope?: any): Record<string, any> | null {
    if (!scope) return null;
    const cityRxs = this.rxList(scope.cities);
    const stateRxs = this.rxList(scope.states);
    const or: any[] = [];
    if (cityRxs.length) or.push({ name: { $in: cityRxs } });
    if (stateRxs.length) or.push({ state: { $in: stateRxs } });
    return or.length ? { $or: or } : { _id: { $in: [] } };
  }

  /** True if a user (needs `city` + `state`) falls within the scope. Admin scope → always true. */
  private userInScope(user: any, scope?: any): boolean {
    if (!scope) return true;
    const city = (user?.city || '').trim().toLowerCase();
    const state = (user?.state || '').trim().toLowerCase();
    const inCity = !!city && (scope.cities || []).some((c: string) => (c || '').trim().toLowerCase() === city);
    const inState = !!state && (scope.states || []).some((s: string) => (s || '').trim().toLowerCase() === state);
    return inCity || inState;
  }

  /** _ids of all users within the scope — used to scope owner-referenced collections. */
  private async cityUserIds(scope?: any): Promise<Types.ObjectId[]> {
    const cond = this.userScopeMatch(scope);
    if (!cond) return [];
    const rows = await this.userModel.find(cond).select('_id').lean();
    return rows.map((r) => r._id as Types.ObjectId);
  }

  /** Throws NotFound unless the target user belongs to the franchise's scope. No-op for admins. */
  private async assertUserInCity(userId: string, franchiseCity?: any) {
    if (!franchiseCity) return;
    if (!Types.ObjectId.isValid(userId)) throw new NotFoundException('Not found');
    const u = await this.userModel.findById(userId).select('city state').lean();
    if (!u || !this.userInScope(u, franchiseCity)) {
      throw new NotFoundException('Not found');
    }
  }

  // ─── Franchise leaderboard (admin panel) ─────────────────────────────────────
  /**
   * Ranks every franchise by the activity across its FULL scope — all of its
   * cities AND any whole states it covers (users, drivers, agencies, requirements,
   * available cabs, plan revenue). Computed per franchise so multi-city / whole-
   * state coverage is summed correctly. The admin UI sorts by any returned metric.
   */
  async getFranchiseLeaderboard(query?: any) {
    const franchises = await this.franchiseModel
      .find()
      .select('name city state cities states agencyName commissionPercent isActive')
      .lean();

    // Period filter (year/month/week): scope every metric to the window (empty = all-time).
    const range = dateRangeFilter(query || {}) as { createdAt?: { $gte?: Date; $lte?: Date } };
    const cr: any = range.createdAt ? { createdAt: range.createdAt } : {};

    const rows = await Promise.all(
      franchises.map(async (f: any) => {
        const scope = this.franchiseScope(f);
        const cond = this.userScopeMatch(scope) || { _id: { $in: [] } };
        // Users within the franchise's cities/states, with their role for the breakdown.
        const scopedUsers = await this.userModel.find(cond).select('_id role').lean();
        const ids = scopedUsers.map((u) => u._id);
        const nonAdmin = scopedUsers.filter((u) => !['admin', 'super_admin'].includes((u as any).role));
        const users = nonAdmin.length;
        const drivers = nonAdmin.filter((u) => (u as any).role === 'driver').length;
        const agencies = nonAdmin.filter((u) => (u as any).role === 'travel_agency').length;

        const [requirements, vehicles, revAgg] = await Promise.all([
          this.requirementModel.countDocuments({ postedBy: { $in: ids }, isDeleted: { $ne: true }, ...cr }),
          this.vehicleModel.countDocuments({ postedBy: { $in: ids }, isDeleted: { $ne: true }, ...cr }),
          this.paymentModel.aggregate([
            { $match: { userId: { $in: ids }, status: 'success', ...this._realPlanPayment, ...cr } },
            { $group: { _id: null, paise: { $sum: '$amount' } } },
          ]),
        ]);
        const revenue = Math.round(((revAgg[0]?.paise as number) || 0) / 100);

        return {
          _id: f._id,
          name: f.name,
          city: f.city || '',
          state: f.state || '',
          cities: scope.cities,
          states: scope.states,
          // Human-readable coverage summary for the UI (e.g. "Rajkot, Surat, Gujarat (whole state)").
          coverage: [...scope.cities, ...scope.states.map((s) => `${s} (whole state)`)].join(', '),
          agencyName: f.agencyName || '',
          commissionPercent: f.commissionPercent ?? 0,
          isActive: f.isActive !== false,
          users,
          drivers,
          agencies,
          requirements,
          vehicles,
          revenue,
        };
      }),
    );

    // Default ordering by total activity; the UI re-sorts by the chosen metric.
    rows.sort((a, b) =>
      (b.users + b.requirements + b.vehicles) - (a.users + a.requirements + a.vehicles),
    );

    return { message: 'Franchise leaderboard', data: rows };
  }

  // ─── Franchise earnings & settlements ────────────────────────────────────────
  /**
   * A franchise earns `commissionPercent` of the PLAN revenue generated in its
   * city (real Razorpay plan/subscription payments by that city's users). This
   * returns the monthly + total revenue, the commission on it, how much the admin
   * has already settled (paid out), and the remaining pending balance.
   */
  async getFranchiseEarnings(franchiseId: string) {
    if (!Types.ObjectId.isValid(franchiseId)) throw new NotFoundException('Franchise not found');
    const franchise = await this.franchiseModel
      .findById(franchiseId)
      .select('name city state cities states commissionPercent')
      .lean();
    if (!franchise) throw new NotFoundException('Franchise not found');

    const pct = (franchise as any).commissionPercent ?? 0;
    const ids = await this.cityUserIds(this.franchiseScope(franchise));

    // Plan revenue per month (paise → rupees), real Razorpay plan payments only.
    const monthlyAgg = ids.length
      ? await this.paymentModel.aggregate([
          { $match: { status: 'success', ...this._realPlanPayment, userId: { $in: ids } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: AdminService.REPORT_TZ } }, paise: { $sum: '$amount' } } },
          { $sort: { _id: -1 } },
        ])
      : [];

    let totalRevenue = 0;
    const months = (monthlyAgg as any[]).map((m) => {
      const revenue = Math.round((m.paise || 0) / 100);
      totalRevenue += revenue;
      return { month: m._id, revenue, commission: Math.round((revenue * pct) / 100) };
    });
    const totalCommission = Math.round((totalRevenue * pct) / 100);

    const settlements = await this.franchiseSettlementModel
      .find({ franchiseId: new Types.ObjectId(franchiseId) })
      .populate('paidBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    const totalSettled = settlements.reduce((s, x: any) => s + (x.amount || 0), 0);

    return {
      message: 'Franchise earnings',
      data: {
        commissionPercent: pct,
        city: (franchise as any).city || '',
        totalRevenue,
        totalCommission,
        totalSettled,
        pending: Math.max(0, totalCommission - totalSettled),
        months,
        settlements,
      },
    };
  }

  /** Record a payout the admin made to a franchise (reduces its pending balance). */
  async settleFranchise(franchiseId: string, adminId: string, amount: number, note?: string) {
    if (!Types.ObjectId.isValid(franchiseId)) throw new NotFoundException('Franchise not found');
    const franchise = await this.franchiseModel.findById(franchiseId).select('_id');
    if (!franchise) throw new NotFoundException('Franchise not found');
    const amt = Math.round(Number(amount) || 0);
    if (amt <= 0) throw new BadRequestException('Enter a valid amount');
    const settlement = await this.franchiseSettlementModel.create({
      franchiseId: new Types.ObjectId(franchiseId),
      amount: amt,
      note: (note || '').trim(),
      paidBy: adminId && Types.ObjectId.isValid(adminId) ? new Types.ObjectId(adminId) : undefined,
    });
    return { message: 'Settlement recorded', data: settlement };
  }

  // ── Account deletion requests ───────────────────────────────────────────────

  async getDeletionRequests(query: any, franchiseCity?: any) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: any = { ...dateRangeFilter(query) };
    if (query.status) filter.status = query.status;
    if (query.search) {
      const rx = new RegExp(String(query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ fullName: rx }, { mobile: rx }, { email: rx }, { reason: rx }];
    }
    if (franchiseCity) filter.userId = { $in: await this.cityUserIds(franchiseCity) };

    const [requests, total] = await Promise.all([
      this.deletionRequestModel
        .find(filter)
        .populate('userId', 'fullName mobile email membershipType profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.deletionRequestModel.countDocuments(filter),
    ]);

    return { message: 'Deletion requests retrieved', data: buildPaginatedResult(requests, total, page, limit) };
  }

  /** Approving permanently removes the user and hides everything they posted. */
  async approveDeletionRequest(id: string, adminId: string, franchiseCity?: any) {
    const request = await this.deletionRequestModel.findById(id);
    if (!request) throw new NotFoundException('Deletion request not found');
    await this.assertUserInCity(request.userId.toString(), franchiseCity);
    if (request.status !== 'pending') {
      throw new BadRequestException(`This request is already ${request.status}.`);
    }

    const userId = request.userId;
    // Hide their content first, then remove the account itself.
    await Promise.all([
      this.requirementModel.updateMany({ postedBy: userId }, { isDeleted: true, deletedAt: new Date() }),
      this.vehicleModel.updateMany({ postedBy: userId }, { isDeleted: true, deletedAt: new Date() }),
      this.ratingModel.deleteMany({ $or: [{ rater: userId }, { ratedUser: userId }] }),
    ]);
    await this.userModel.findByIdAndDelete(userId);

    request.status = 'approved';
    request.processedBy = new Types.ObjectId(adminId);
    request.processedAt = new Date();
    await request.save();

    await this.auditLogModel.create({
      userId: new Types.ObjectId(adminId),
      action: 'DELETE_ACCOUNT_APPROVED',
      resource: 'user',
      resourceId: userId.toString(),
    });
    return { message: 'Account deleted', data: request };
  }

  async rejectDeletionRequest(id: string, adminId: string, reason?: string, franchiseCity?: any) {
    const request = await this.deletionRequestModel.findById(id);
    if (!request) throw new NotFoundException('Deletion request not found');
    await this.assertUserInCity(request.userId.toString(), franchiseCity);
    if (request.status !== 'pending') {
      throw new BadRequestException(`This request is already ${request.status}.`);
    }

    request.status = 'rejected';
    request.rejectionReason = reason?.trim();
    request.processedBy = new Types.ObjectId(adminId);
    request.processedAt = new Date();
    await request.save();

    await this.auditLogModel.create({
      userId: new Types.ObjectId(adminId),
      action: 'DELETE_ACCOUNT_REJECTED',
      resource: 'user',
      resourceId: request.userId.toString(),
    });
    return { message: 'Deletion request rejected', data: request };
  }

  async getDashboardStats(query?: any, franchiseCity?: any) {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Period filter (year/month/week): when set, EVERY card is scoped to records
    // created in the window, so the whole dashboard reflects the chosen period
    // consistently. Only the explicit "today" change-labels stay pinned to today.
    const range = dateRangeFilter(query || {}) as { createdAt?: { $gte?: Date; $lte?: Date } };
    const created = range.createdAt;
    const cr: any = created ? { createdAt: created } : {};

    // City scoping: users match by their own `city`; requirements/vehicles/reports
    // match by their owner being one of this city's users; revenue by those users.
    const ids = franchiseCity ? await this.cityUserIds(franchiseCity) : null;
    const uCity: any = franchiseCity ? { _id: { $in: ids } } : {};
    const owner: any = ids ? { postedBy: { $in: ids } } : {};
    const reportOwner: any = ids ? { reportedBy: { $in: ids } } : {};
    // Customer bookings belong to the rider; garage vehicles/drivers to the
    // member who listed them. Both scope by the owning user, like the rest.
    const customerOwner: any = ids ? { customerId: { $in: ids } } : {};
    const garageOwner: any = ids ? { userId: { $in: ids } } : {};
    // A booking still in play — what the Customer Bookings screen opens on.
    const liveBooking = {
      $in: [CustomerBookingStatus.OPEN, CustomerBookingStatus.CONFIRMED, CustomerBookingStatus.ONGOING],
    };

    const [
      totalUsers, activeUsers, verifiedUsers, premiumUsers, goldenUsers,
      totalRequirements, activeRequirements,
      totalVehicles, activeVehicles,
      totalRevenue, monthlyRevenue,
      pendingReports, totalNotifications,
      todayRegistrations, todayRequirements,
      pendingVerifications,
      liveBookings, todayBookings,
      pendingGarageVehicles, pendingGarageDrivers,
    ] = await Promise.all([
      this.userModel.countDocuments({ isActive: true, ...uCity, ...cr }),
      this.userModel.countDocuments({ isActive: true, isBlocked: false, lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, ...uCity, ...cr }),
      this.userModel.countDocuments({ isVerified: true, ...uCity, ...cr }),
      this.userModel.countDocuments({ membershipType: MembershipType.PREMIUM, ...uCity, ...cr }),
      this.userModel.countDocuments({ membershipType: MembershipType.GOLDEN, ...uCity, ...cr }),
      this.requirementModel.countDocuments({ isDeleted: false, ...owner, ...cr }),
      this.requirementModel.countDocuments({ status: BookingStatus.ACTIVE, isDeleted: false, ...owner, ...cr }),
      this.vehicleModel.countDocuments({ isDeleted: false, ...owner, ...cr }),
      this.vehicleModel.countDocuments({ status: 'available', isDeleted: false, ...owner, ...cr }),
      // Franchise revenue = plan/subscription purchases only (no wallet top-ups).
      // When a period is selected, bound revenue to that window.
      this.razorpayRevenue(created?.$gte, ids, !!franchiseCity, created?.$lte),
      this.razorpayRevenue(monthStart, ids, !!franchiseCity),
      this.reportModel.countDocuments({ status: ReportStatus.PENDING, ...reportOwner, ...cr }),
      this.notificationsService ? 0 : 0,
      this.userModel.countDocuments({ createdAt: { $gte: todayStart }, ...uCity }),
      this.requirementModel.countDocuments({ createdAt: { $gte: todayStart }, ...owner }),
      // Matches the default filter on the Verification Requests page.
      this.userModel.countDocuments({ verificationStatus: VerificationStatus.PENDING, ...uCity, ...cr }),
      this.customerBookingModel.countDocuments({ status: liveBooking, ...customerOwner, ...cr }),
      this.customerBookingModel.countDocuments({ createdAt: { $gte: todayStart }, ...customerOwner }),
      // Both garage queues default to `pending` on their page, so the card
      // counts exactly what opening it would show.
      this.garageVehicleModel.countDocuments({ approvalStatus: 'pending', ...garageOwner, ...cr }),
      this.garageDriverModel.countDocuments({ approvalStatus: 'pending', ...garageOwner, ...cr }),
    ]);

    return {
      message: 'Dashboard stats',
      data: {
        users: { total: totalUsers, active: activeUsers, verified: verifiedUsers, premium: premiumUsers, golden: goldenUsers },
        requirements: { total: totalRequirements, active: activeRequirements, today: todayRequirements },
        vehicles: { total: totalVehicles, active: activeVehicles },
        // Cab bookings placed by riders (open / confirmed / ongoing).
        bookings: { live: liveBookings, today: todayBookings },
        // Garage listings waiting for an admin to approve them.
        garage: {
          pending: pendingGarageVehicles + pendingGarageDrivers,
          vehicles: pendingGarageVehicles,
          drivers: pendingGarageDrivers,
        },
        revenue: {
          total: totalRevenue,
          monthly: monthlyRevenue,
        },
        reports: { pending: pendingReports },
        verifications: { pending: pendingVerifications },
        today: { registrations: todayRegistrations, requirements: todayRequirements },
      },
    };
  }

  async getUsers(query: any, franchiseCity?: any) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter: any = {};

    if (query.search) {
      filter.$or = [
        { fullName: safeRegex(query.search) },
        { email: safeRegex(query.search) },
        { mobile: safeRegex(query.search) },
        { agencyName: safeRegex(query.search) },
      ];
    }

    // The Users list is for platform users (drivers / agencies) — never the admin
    // accounts themselves. Respect an explicit role filter; otherwise hide admins.
    if (query.role) filter.role = query.role;
    else filter.role = { $nin: ['admin', 'super_admin'] };
    if (query.membershipType) filter.membershipType = query.membershipType;
    if (query.isVerified !== undefined) filter.isVerified = query.isVerified === 'true';
    if (query.isBlocked !== undefined) filter.isBlocked = query.isBlocked === 'true';
    // Account status (what the Status column shows) — distinct from `active` below,
    // which means "seen in the last 7 days".
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    if (query.city) filter.city = safeRegex(query.city);
    // "Active" = same definition as the dashboard card: not blocked and seen in the last 7 days.
    if (query.active === 'true') {
      filter.isActive = true;
      filter.isBlocked = false;
      filter.lastActive = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
    }
    // Franchise: force the city filter to their own city (overrides any query.city).
    if (franchiseCity) filter._id = { $in: await this.cityUserIds(franchiseCity) };
    // Period filter (year/month/week) → createdAt window.
    Object.assign(filter, dateRangeFilter(query));

    const [users, total] = await Promise.all([
      this.userModel.find(filter).select('-password -refreshToken -fcmTokens').sort(sort).skip(skip).limit(limit).lean(),
      this.userModel.countDocuments(filter),
    ]);

    return { message: 'Users retrieved', data: buildPaginatedResult(users, total, page, limit) };
  }

  // Single user detail for the admin user page.
  async getUser(id: string, franchiseCity?: any) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('User not found');
    const user = await this.userModel
      .findById(id)
      .select('-password -refreshToken -fcmTokens')
      .lean();
    if (!user) throw new NotFoundException('User not found');
    // A franchise may only open users in its own city.
    if (franchiseCity && !this.userInScope(user, franchiseCity)) {
      throw new NotFoundException('User not found');
    }
    return { message: 'User retrieved', data: user };
  }

  /**
   * Other accounts that look like they belong to the same person.
   *
   * Account KYC captures the Aadhaar PHOTO but not the number (that field was
   * removed on purpose), so there is no identifier to match on and nothing can
   * be blocked automatically. These are HINTS for a human to judge, never a
   * verdict — which is why this is a separate panel the admin reads rather
   * than a rule that refuses anything.
   *
   * Two signals, both cheap:
   *  - the same uploaded document FILE referenced by two accounts. Each upload
   *    gets its own UUID filename, so an identical URL means the record was
   *    literally copied — the strongest signal available here.
   *  - the same full name on another account that has also submitted KYC.
   *    Weak on its own (names repeat), which is why it is labelled as such.
   *
   * Deliberately capped and lean: an admin opening a user profile must not pay
   * for a collection scan.
   */
  async getUserDuplicates(id: string, franchiseCity?: any) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('User not found');
    const user: any = await this.userModel
      .findById(id)
      .select('fullName documents verificationStatus')
      .lean();
    if (!user) throw new NotFoundException('User not found');
    if (franchiseCity && !this.userInScope(user, franchiseCity)) {
      throw new NotFoundException('User not found');
    }

    const hits = new Map<string, { _id: string; fullName: string; mobile: string; verificationStatus: string; reasons: string[] }>();
    const add = (u: any, reason: string) => {
      const key = u._id.toString();
      const row = hits.get(key) ?? {
        _id: key,
        fullName: u.fullName ?? '',
        mobile: u.mobile ?? '',
        verificationStatus: u.verificationStatus ?? 'none',
        reasons: [],
      };
      if (!row.reasons.includes(reason)) row.reasons.push(reason);
      hits.set(key, row);
    };

    const SELECT = 'fullName mobile verificationStatus';

    // 1. The same document file on another account.
    const urls = Object.values(user.documents ?? {})
      .flatMap((d: any) => [d?.image, d?.backImage])
      .filter((u: any) => typeof u === 'string' && u.trim().length > 0);
    if (urls.length) {
      const sameFile = await this.userModel
        .find({
          _id: { $ne: user._id },
          $or: urls.flatMap((u: string) =>
            DOCUMENT_KEYS.flatMap((k) => [
              { [`documents.${k}.image`]: u },
              { [`documents.${k}.backImage`]: u },
            ]),
          ),
        })
        .select(SELECT)
        .limit(10)
        .lean();
      sameFile.forEach((u) => add(u, 'Same document image file'));
    }

    // 2. The same name on another account that has also submitted KYC.
    const name = (user.fullName ?? '').trim().replace(/\s+/g, ' ');
    if (name.length >= 3) {
      const sameName = await this.userModel
        .find({
          _id: { $ne: user._id },
          // Case-insensitive EXACT match via $expr rather than a RegExp: a name
          // is user input, and an exact comparison cannot be turned into a
          // pattern the way an unescaped regex could.
          $expr: { $eq: [{ $toLower: { $trim: { input: '$fullName' } } }, name.toLowerCase()] },
          verificationStatus: { $in: ['pending', 'verified'] },
        })
        .select(SELECT)
        .limit(10)
        .lean();
      sameName.forEach((u) => add(u, 'Same name, KYC also submitted'));
    }

    return { message: 'Possible duplicates', data: [...hits.values()] };
  }

  // The logged-in admin's own profile (for the admin panel's Profile page).
  async getMyProfile(userId: string) {
    const user = await this.userModel
      .findById(userId)
      .select('-password -refreshToken -fcmTokens')
      .lean();
    if (!user) throw new NotFoundException('Profile not found');
    return { message: 'Profile retrieved', data: user };
  }

  /**
   * Grants the logged-in admin/super-admin a free lifetime Golden membership.
   * Admins aren't in the Users list, so they can't be given a plan the usual way
   * — this lets them self-activate premium access from their Profile page.
   * `membershipExpiresAt: null` = never expires (immune to the downgrade cron).
   */
  async activateGoldenForSelf(userId: string) {
    const user = await this.userModel.findById(userId).select('role');
    if (!user) throw new NotFoundException('User not found');
    if (![UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(user.role as UserRole)) {
      throw new ForbiddenException('Only admins can activate the free plan here');
    }
    const updated = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $set: {
            membershipType: MembershipType.GOLDEN,
            isPremium: true,
            isGolden: true,
            membershipExpiresAt: null,
          },
        },
        { new: true },
      )
      .select('-password -refreshToken -fcmTokens')
      .lean();
    return { message: 'Golden plan activated (lifetime)', data: updated };
  }

  // Update the logged-in admin's own basic details (name / email / mobile only).
  async updateMyProfile(userId: string, dto: { fullName?: string; email?: string; mobile?: string }) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    const update: any = {};

    if (dto.fullName !== undefined) {
      const name = (dto.fullName || '').trim();
      if (!name) throw new BadRequestException('Name cannot be empty');
      update.fullName = name;
    }
    if (dto.email !== undefined) {
      const email = (dto.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new BadRequestException('Enter a valid email address');
      }
      const clash = await this.userModel.findOne({ email, _id: { $ne: user._id } }).select('_id').lean();
      if (clash) throw new BadRequestException('That email is already in use');
      update.email = email;
    }
    if (dto.mobile !== undefined) {
      const mobile = (dto.mobile || '').trim();
      if (!/^[0-9+\-\s]{7,15}$/.test(mobile)) {
        throw new BadRequestException('Enter a valid mobile number');
      }
      const clash = await this.userModel.findOne({ mobile, _id: { $ne: user._id } }).select('_id').lean();
      if (clash) throw new BadRequestException('That mobile number is already in use');
      update.mobile = mobile;
    }

    await this.userModel.findByIdAndUpdate(user._id, update);
    const fresh = await this.userModel
      .findById(user._id)
      .select('-password -refreshToken -fcmTokens')
      .lean();
    return { message: 'Profile updated', data: fresh };
  }

  // Change the logged-in admin's password: verify the current one, then set the new.
  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    if (!oldPassword || !newPassword) {
      throw new BadRequestException('Both current and new password are required');
    }
    if (newPassword.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters');
    }
    const user = await this.userModel.findById(userId).select('+password');
    if (!user) throw new NotFoundException('User not found');
    if (!user.password) {
      throw new BadRequestException('No password is set on this account');
    }
    const ok = await bcrypt.compare(oldPassword, user.password);
    if (!ok) throw new BadRequestException('Current password is incorrect');
    if (oldPassword === newPassword) {
      throw new BadRequestException('New password must be different from the current one');
    }
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    return { message: 'Password changed successfully' };
  }

  // Invitation leaderboard — all users ranked by how many they referred.
  /**
   * `period`: 'all' (default) | 'YYYY-MM' (a month) | 'YYYY' (a year).
   *
   * For a period we can't use the stored `referralCount` — it's a lifetime total
   * with no time dimension. Instead we count the referred users who SIGNED UP in
   * that window, which is what "invites in June 2026" actually means.
   */
  private periodRange(period?: string): { start: Date; end: Date } | null {
    const p = (period || 'all').trim();
    if (!p || p === 'all') return null;

    const month = /^(\d{4})-(\d{2})$/.exec(p);
    if (month) {
      const y = +month[1];
      const m = +month[2] - 1;
      return { start: new Date(y, m, 1), end: new Date(y, m + 1, 1) };
    }
    const year = /^(\d{4})$/.exec(p);
    if (year) {
      const y = +year[1];
      return { start: new Date(y, 0, 1), end: new Date(y + 1, 0, 1) };
    }
    return null;
  }

  async getReferralLeaderboard(query: any, franchiseCity?: any) {
    const filter: any = { role: { $nin: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } };
    // A franchise defaults to its own city's leaderboard, but may switch to the
    // all-India view with ?scope=all. Admins are never city-scoped here.
    if (franchiseCity && query.scope !== 'all') filter._id = { $in: await this.cityUserIds(franchiseCity) };
    const search = (query.search || '').trim();
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ fullName: rx }, { mobile: rx }, { agencyName: rx }, { referralCode: rx }];
    }

    const range = this.periodRange(query.period);
    const select = 'fullName agencyName mobile city profileImage referralCode referralCount';

    // ── All time: the stored lifetime counter (also carries admin +/- tweaks) ──
    if (!range) {
      Object.assign(filter, dateRangeFilter(query));
      const users = await this.userModel
        .find(filter)
        .select(select)
        .sort({ referralCount: -1, createdAt: 1 })
        .limit(200)
        .lean();

      return {
        message: 'Referral leaderboard retrieved',
        data: users.map((u, i) => ({
          rank: i + 1,
          _id: u._id,
          name: u.fullName || u.agencyName || 'User',
          mobile: u.mobile ?? '',
          city: u.city ?? '',
          profileImage: u.profileImage ?? '',
          referralCode: u.referralCode ?? '',
          count: u.referralCount ?? 0,
        })),
      };
    }

    // ── A month or a year: count invitees by their signup date ────────────────
    const grouped = await this.userModel.aggregate([
      { $match: { referredBy: { $ne: null, $exists: true }, createdAt: { $gte: range.start, $lt: range.end } } },
      { $group: { _id: '$referredBy', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 200 },
    ]);

    if (grouped.length === 0) return { message: 'Referral leaderboard retrieved', data: [] };

    const counts = new Map<string, number>(grouped.map((g: any) => [String(g._id), g.count]));
    const referrers = await this.userModel
      .find({ ...filter, _id: { $in: grouped.map((g: any) => g._id) } })
      .select(select)
      .lean();

    const data = referrers
      .map((u: any) => ({
        _id: u._id,
        name: u.fullName || u.agencyName || 'User',
        mobile: u.mobile ?? '',
        city: u.city ?? '',
        profileImage: u.profileImage ?? '',
        referralCode: u.referralCode ?? '',
        count: counts.get(String(u._id)) ?? 0,
      }))
      .sort((a, b) => b.count - a.count)
      .map((u, i) => ({ rank: i + 1, ...u }));

    return { message: 'Referral leaderboard retrieved', data };
  }

  /**
   * Admin edit of a user's profile.
   *
   * Whitelisted rather than a blind `findByIdAndUpdate(id, data)`: that would let
   * anything in the request body through — role, walletBalance, isVerified — and
   * a duplicate mobile/email would surface as a raw E11000 instead of a message.
   */
  async updateUser(id: string, data: Partial<any>, franchiseCity?: any) {
    await this.assertUserInCity(id, franchiseCity);
    const EDITABLE = [
      'fullName', 'agencyName', 'mobile', 'email',
      'city', 'state', 'profileImage',
      // The user page's Active / Inactive buttons go through here too.
      'isActive',
    ];

    const update: Record<string, any> = {};
    for (const key of EDITABLE) {
      if (data[key] === undefined) continue;
      update[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
    }

    if (update.mobile !== undefined) {
      if (!/^[6-9]\d{9}$/.test(`${update.mobile}`.replace(/\D/g, '').slice(-10))) {
        throw new BadRequestException('Enter a valid 10-digit mobile number');
      }
      const clash = await this.userModel.exists({ mobile: update.mobile, _id: { $ne: id } });
      if (clash) throw new BadRequestException('Another user already has this mobile number');
    }

    if (update.email !== undefined) {
      const email = `${update.email}`.toLowerCase();
      if (email) {
        const clash = await this.userModel.exists({ email, _id: { $ne: id } });
        if (clash) throw new BadRequestException('Another user already has this email');
        update.email = email;
      } else {
        // Blank clears it — the email index is sparse, so unset rather than store ''.
        delete update.email;
        (update as any).$unset = { email: '' };
      }
    }

    const { $unset, ...set } = update as any;
    const user = await this.userModel
      .findByIdAndUpdate(id, { $set: set, ...($unset ? { $unset } : {}) }, { new: true })
      .select('-password -refreshToken');
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User updated', data: user };
  }

  async verifyUser(id: string, franchiseCity?: any) {
    await this.assertUserInCity(id, franchiseCity);
    const user = await this.userModel.findByIdAndUpdate(id, { isVerified: true, isAdminApproved: true }, { new: true });
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User verified', data: user };
  }

  async blockUser(id: string, reason?: string, franchiseCity?: any) {
    await this.assertUserInCity(id, franchiseCity);
    const user = await this.userModel.findByIdAndUpdate(id, { isBlocked: true }, { new: true });
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User blocked' };
  }

  async unblockUser(id: string, franchiseCity?: any) {
    await this.assertUserInCity(id, franchiseCity);
    const user = await this.userModel.findByIdAndUpdate(id, { isBlocked: false }, { new: true });
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User unblocked' };
  }

  // ─── Verification Requests ─────────────────────────────────────────────────
  async getVerificationRequests(query: any, franchiseCity?: any) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter: any = {};
    if (franchiseCity) filter._id = { $in: await this.cityUserIds(franchiseCity) };

    // Default to pending requests; allow ?status=all or a specific status.
    filter.verificationStatus = query.status && query.status !== 'all'
      ? query.status
      : (query.status === 'all' ? { $ne: VerificationStatus.NONE } : VerificationStatus.PENDING);

    if (query.search) {
      filter.$or = [
        { fullName: safeRegex(query.search) },
        { email: safeRegex(query.search) },
        { mobile: safeRegex(query.search) },
        { agencyName: safeRegex(query.search) },
      ];
    }
    if (query.role) filter.role = query.role;
    Object.assign(filter, dateRangeFilter(query, 'verificationSubmittedAt'));

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('fullName email mobile agencyName role profileImage membershipType isVerified verificationStatus verificationSubmittedAt verificationRejectionReason documents city state createdAt')
        .sort({ verificationSubmittedAt: -1, ...sort })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.userModel.countDocuments(filter),
    ]);

    return { message: 'Verification requests retrieved', data: buildPaginatedResult(users, total, page, limit) };
  }

  async getVerificationRequest(id: string, franchiseCity?: any) {
    const user = await this.userModel
      .findById(id)
      .select('fullName email mobile agencyName role profileImage membershipType isVerified isAdminApproved verificationStatus verificationSubmittedAt verificationRejectionReason documents city state createdAt')
      .lean();
    if (!user) throw new NotFoundException('User not found');
    if (franchiseCity && !this.userInScope(user, franchiseCity)) {
      throw new NotFoundException('User not found');
    }
    return { message: 'Verification request retrieved', data: user };
  }

  /**
   * Upload KYC documents on a user's behalf (for people who can't manage it in the
   * app). Behaves exactly like the user's own submission: it MERGES, so an already
   * approved document is never overwritten, and it puts the account into PENDING
   * for review.
   */
  async submitDocumentsFor(userId: string, documents: Record<string, any>, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const user = await this.userModel.findById(userId).select('documents');
    if (!user) throw new NotFoundException('User not found');

    const incoming = Object.entries(documents ?? {}).filter(
      ([key, value]: any) =>
        DOCUMENT_KEYS.includes(key as any) &&
        value && (value.number || value.image || value.backImage),
    );
    if (incoming.length === 0) throw new BadRequestException('No documents provided');

    const existing: Record<string, any> = { ...(user.documents ?? {}) };
    const merged: Record<string, any> = { ...existing };

    for (const [key, value] of incoming as any[]) {
      if (existing[key]?.status === 'approved') continue; // approved is final
      merged[key] = { ...value, status: 'pending', rejectionReason: null };
    }

    const updated = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          documents: merged,
          verificationStatus: VerificationStatus.PENDING,
          verificationSubmittedAt: new Date(),
          verificationRejectionReason: null,
          isVerified: false,
          isAdminApproved: false,
        },
        { new: true },
      )
      .select('-password -refreshToken -fcmTokens');

    return { message: 'Documents submitted for verification', data: updated };
  }

  /**
   * Approve or reject ONE document. The user's overall verification status is then
   * derived from all their submitted documents:
   *   every one approved  → VERIFIED
   *   any one rejected    → REJECTED (only the rejected ones need re-uploading)
   *   otherwise           → PENDING
   */
  async reviewDocument(userId: string, docKey: string, status: 'approved' | 'rejected', reason?: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    if (!DOCUMENT_KEYS.includes(docKey as any)) {
      throw new BadRequestException('Unknown document');
    }
    if (status !== 'approved' && status !== 'rejected') {
      throw new BadRequestException('Status must be approved or rejected');
    }

    const user = await this.userModel.findById(userId).select('documents');
    if (!user) throw new NotFoundException('User not found');

    const docs: Record<string, any> = { ...(user.documents ?? {}) };
    if (!docs[docKey]) throw new BadRequestException('This document was not submitted');

    docs[docKey] = {
      ...docs[docKey],
      status,
      rejectionReason: status === 'rejected' ? (reason || 'Document could not be verified') : null,
      reviewedAt: new Date(),
    };

    // Only documents the user actually submitted count towards the overall status.
    const submitted = Object.entries(docs).filter(([, d]: any) => d && (d.image || d.backImage || d.number));
    const anyRejected = submitted.some(([, d]: any) => d.status === 'rejected');
    const allApproved = submitted.length > 0 && submitted.every(([, d]: any) => d.status === 'approved');

    const verificationStatus = allApproved
      ? VerificationStatus.VERIFIED
      : anyRejected
        ? VerificationStatus.REJECTED
        : VerificationStatus.PENDING;

    const rejectedReasons = submitted
      .filter(([, d]: any) => d.status === 'rejected')
      .map(([k, d]: any) => `${k}: ${d.rejectionReason}`)
      .join(' · ');

    const updated = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          documents: docs,
          verificationStatus,
          isVerified: allApproved,
          isAdminApproved: allApproved,
          verificationRejectionReason: anyRejected ? rejectedReasons : null,
        },
        { new: true },
      )
      .select('-password -refreshToken -fcmTokens');

    return { message: `Document ${status}`, data: updated };
  }

  /** Stamp every submitted document with the same status (the bulk buttons). */
  private stampAllDocuments(
    documents: Record<string, any> | undefined,
    status: 'approved' | 'rejected',
    reason?: string,
  ) {
    const docs: Record<string, any> = { ...(documents ?? {}) };
    for (const key of Object.keys(docs)) {
      if (!docs[key]) continue;
      docs[key] = {
        ...docs[key],
        status,
        rejectionReason: status === 'rejected' ? (reason || 'Document could not be verified') : null,
        reviewedAt: new Date(),
      };
    }
    return docs;
  }

  async approveVerification(id: string, franchiseCity?: any) {
    await this.assertUserInCity(id, franchiseCity);
    const existing = await this.userModel.findById(id).select('documents');
    if (!existing) throw new NotFoundException('User not found');

    const user = await this.userModel.findByIdAndUpdate(
      id,
      {
        // Keep the per-document statuses in step with the overall one.
        documents: this.stampAllDocuments(existing.documents, 'approved'),
        isVerified: true,
        isAdminApproved: true,
        verificationStatus: VerificationStatus.VERIFIED,
        verificationRejectionReason: null,
      },
      { new: true },
    ).select('-password -refreshToken -fcmTokens');
    return { message: 'Verification approved', data: user };
  }

  async rejectVerification(id: string, reason?: string, franchiseCity?: any) {
    await this.assertUserInCity(id, franchiseCity);
    const existing = await this.userModel.findById(id).select('documents');
    if (!existing) throw new NotFoundException('User not found');

    const user = await this.userModel.findByIdAndUpdate(
      id,
      {
        documents: this.stampAllDocuments(existing.documents, 'rejected', reason),
        isVerified: false,
        isAdminApproved: false,
        verificationStatus: VerificationStatus.REJECTED,
        verificationRejectionReason: reason || 'Documents could not be verified',
      },
      { new: true },
    ).select('-password -refreshToken -fcmTokens');
    return { message: 'Verification rejected', data: user };
  }

  // ─── Garage approvals (My Vehicles / My Drivers) ────────────────────────────
  // Drivers add vehicles & drivers to their garage; each one is PENDING until an
  // admin approves it, and only approved entries can be used to accept bookings.

  /** List garage vehicles for review, newest first, joined with the owner. */
  async getGarageVehicles(query: any, franchiseCity?: any) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: any = {};
    // Default to pending; ?status=approved|rejected|all narrows/widens it.
    if (!query.status || query.status === 'pending') filter.approvalStatus = 'pending';
    else if (query.status !== 'all') filter.approvalStatus = query.status;
    if (franchiseCity) filter.userId = { $in: await this.cityUserIds(franchiseCity) };

    const [rows, total] = await Promise.all([
      this.garageVehicleModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.garageVehicleModel.countDocuments(filter),
    ]);
    const data = await this.attachGarageOwners(rows);
    return { message: 'Garage vehicles retrieved', data: buildPaginatedResult(data, total, page, limit) };
  }

  /** List garage drivers for review, newest first, joined with the owner. */
  async getGarageDrivers(query: any, franchiseCity?: any) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: any = {};
    if (!query.status || query.status === 'pending') filter.approvalStatus = 'pending';
    else if (query.status !== 'all') filter.approvalStatus = query.status;
    if (franchiseCity) filter.userId = { $in: await this.cityUserIds(franchiseCity) };

    const [rows, total] = await Promise.all([
      this.garageDriverModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.garageDriverModel.countDocuments(filter),
    ]);
    const data = await this.attachGarageOwners(rows);
    return { message: 'Garage drivers retrieved', data: buildPaginatedResult(data, total, page, limit) };
  }

  /** Attach a compact `owner` {name, mobile, city} to each garage row. */
  private async attachGarageOwners(rows: any[]) {
    const ids = [...new Set(rows.map((r) => r.userId?.toString()).filter(Boolean))];
    const users = await this.userModel
      .find({ _id: { $in: ids } })
      .select('fullName agencyName mobile city state')
      .lean();
    const byId = new Map(users.map((u: any) => [u._id.toString(), u]));
    return rows.map((r) => {
      const u: any = byId.get(r.userId?.toString()) || {};
      return {
        ...r,
        owner: {
          _id: r.userId,
          name: u.agencyName || u.fullName || 'User',
          mobile: u.mobile || '',
          city: u.city || '',
          state: u.state || '',
        },
      };
    });
  }

  async approveGarageVehicle(id: string, adminId: string, franchiseCity?: any) {
    const v = await this.loadGarageVehicleInScope(id, franchiseCity);
    v.approvalStatus = 'approved';
    v.rejectionReason = '';
    v.reviewedAt = new Date();
    v.reviewedBy = new Types.ObjectId(adminId);
    await v.save();
    await this.notifyGarageOwner(v.userId, 'vehicle', 'approved', this.vehicleLabel(v));
    return { message: 'Vehicle approved', data: v };
  }

  async rejectGarageVehicle(id: string, reason: string, adminId: string, franchiseCity?: any) {
    const v = await this.loadGarageVehicleInScope(id, franchiseCity);
    v.approvalStatus = 'rejected';
    v.rejectionReason = reason || 'Vehicle details could not be verified';
    v.reviewedAt = new Date();
    v.reviewedBy = new Types.ObjectId(adminId);
    await v.save();
    await this.notifyGarageOwner(v.userId, 'vehicle', 'rejected', this.vehicleLabel(v), v.rejectionReason);
    return { message: 'Vehicle rejected', data: v };
  }

  /**
   * Ban a vehicle outright.
   *
   * Different from `reject`, which invites a resubmission: a blacklisted
   * vehicle stays blocked, keeps its registration reserved (so nobody can add
   * it under a fresh account), and drops off the owner's public profile.
   * `value: false` lifts the ban back to `pending` for a fresh review rather
   * than straight to approved — an un-ban should still be looked at.
   */
  async blacklistGarageVehicle(id: string, reason: string, adminId: string, value = true, franchiseCity?: any) {
    const v = await this.loadGarageVehicleInScope(id, franchiseCity);
    v.approvalStatus = value ? 'blacklisted' : 'pending';
    v.rejectionReason = value ? (reason || 'Blacklisted by admin') : '';
    v.reviewedAt = new Date();
    v.reviewedBy = new Types.ObjectId(adminId);
    await v.save();
    await this.notifyGarageOwner(
      v.userId, 'vehicle', value ? 'blacklisted' : 'pending', this.vehicleLabel(v), v.rejectionReason,
    );
    return { message: value ? 'Vehicle blacklisted' : 'Vehicle removed from blacklist', data: v };
  }

  /** Ban a driver outright. See blacklistGarageVehicle for the reasoning. */
  async blacklistGarageDriver(id: string, reason: string, adminId: string, value = true, franchiseCity?: any) {
    const d = await this.loadGarageDriverInScope(id, franchiseCity);
    d.approvalStatus = value ? 'blacklisted' : 'pending';
    d.rejectionReason = value ? (reason || 'Blacklisted by admin') : '';
    d.reviewedAt = new Date();
    d.reviewedBy = new Types.ObjectId(adminId);
    await d.save();
    await this.notifyGarageOwner(
      d.userId, 'driver', value ? 'blacklisted' : 'pending', d.fullName, d.rejectionReason,
    );
    return { message: value ? 'Driver blacklisted' : 'Driver removed from blacklist', data: d };
  }

  /**
   * Delete a garage vehicle outright.
   *
   * NOTE: this also frees the registration number — the duplicate guard in
   * GarageService matches on existing rows, so once the row is gone anyone can
   * add that plate again. To keep a vehicle out for good, BLACKLIST it instead
   * of deleting; deleting is for junk/duplicate entries.
   */
  async deleteGarageVehicle(id: string, franchiseCity?: any) {
    const v = await this.loadGarageVehicleInScope(id, franchiseCity);
    await this.garageVehicleModel.findByIdAndDelete(v._id);
    return { message: 'Vehicle deleted', data: { _id: id } };
  }

  /** Delete a garage driver. Same caveat as deleteGarageVehicle: it releases
   *  the phone number for re-adding, so prefer blacklisting for a real ban. */
  async deleteGarageDriver(id: string, franchiseCity?: any) {
    const d = await this.loadGarageDriverInScope(id, franchiseCity);
    await this.garageDriverModel.findByIdAndDelete(d._id);
    return { message: 'Driver deleted', data: { _id: id } };
  }

  /** Every garage vehicle + driver for ONE member, for their admin page. */
  async getGarageForUser(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const uid = new Types.ObjectId(userId);
    const [vehicles, drivers] = await Promise.all([
      this.garageVehicleModel.find({ userId: uid }).sort({ createdAt: -1 }).lean(),
      this.garageDriverModel.find({ userId: uid }).sort({ createdAt: -1 }).lean(),
    ]);
    return { message: 'Garage retrieved', data: { vehicles, drivers } };
  }

  /**
   * Add a vehicle to a member's garage from the admin panel.
   *
   * Delegates to GarageService so this behaves exactly like the member adding
   * it themselves — the cross-account duplicate check on the registration
   * number, the RC name-match rule and the DTO validation all still apply.
   * Reimplementing the insert here would have made the admin a hole in rules
   * the app enforces.
   *
   * Approved straight away: an admin adding it IS the review, and leaving it
   * `pending` would mean the same person has to go and approve their own entry
   * before the member can use it.
   */
  async addGarageVehicleFor(userId: string, dto: CreateGarageVehicleDto, adminId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const { data } = await this.garageService.create(userId, dto);
    const v = await this.garageVehicleModel.findById((data as any)._id);
    if (v) {
      v.approvalStatus = 'approved';
      v.reviewedAt = new Date();
      v.reviewedBy = new Types.ObjectId(adminId);
      await v.save();
    }
    await this.auditLogModel.create({
      userId: new Types.ObjectId(adminId),
      action: 'ADMIN_ADD_GARAGE_VEHICLE',
      resource: 'garageVehicle',
      resourceId: `${(data as any)._id}`,
    });
    return { message: 'Vehicle added', data: v ?? data };
  }

  /** Same as addGarageVehicleFor, for a driver. */
  async addGarageDriverFor(userId: string, dto: CreateGarageDriverDto, adminId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const { data } = await this.garageService.createDriver(userId, dto);
    const d = await this.garageDriverModel.findById((data as any)._id);
    if (d) {
      d.approvalStatus = 'approved';
      d.reviewedAt = new Date();
      d.reviewedBy = new Types.ObjectId(adminId);
      await d.save();
    }
    await this.auditLogModel.create({
      userId: new Types.ObjectId(adminId),
      action: 'ADMIN_ADD_GARAGE_DRIVER',
      resource: 'garageDriver',
      resourceId: `${(data as any)._id}`,
    });
    return { message: 'Driver added', data: d ?? data };
  }

  async approveGarageDriver(id: string, adminId: string, franchiseCity?: any) {
    const d = await this.loadGarageDriverInScope(id, franchiseCity);
    d.approvalStatus = 'approved';
    d.rejectionReason = '';
    d.reviewedAt = new Date();
    d.reviewedBy = new Types.ObjectId(adminId);
    await d.save();
    await this.notifyGarageOwner(d.userId, 'driver', 'approved', d.fullName);
    return { message: 'Driver approved', data: d };
  }

  async rejectGarageDriver(id: string, reason: string, adminId: string, franchiseCity?: any) {
    const d = await this.loadGarageDriverInScope(id, franchiseCity);
    d.approvalStatus = 'rejected';
    d.rejectionReason = reason || 'Driver details could not be verified';
    d.reviewedAt = new Date();
    d.reviewedBy = new Types.ObjectId(adminId);
    await d.save();
    await this.notifyGarageOwner(d.userId, 'driver', 'rejected', d.fullName, d.rejectionReason);
    return { message: 'Driver rejected', data: d };
  }

  private async loadGarageVehicleInScope(id: string, franchiseCity?: any): Promise<GarageVehicleDocument> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Vehicle not found');
    const v = await this.garageVehicleModel.findById(id);
    if (!v) throw new NotFoundException('Vehicle not found');
    await this.assertUserInCity(v.userId.toString(), franchiseCity);
    return v;
  }

  private async loadGarageDriverInScope(id: string, franchiseCity?: any): Promise<GarageDriverDocument> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Driver not found');
    const d = await this.garageDriverModel.findById(id);
    if (!d) throw new NotFoundException('Driver not found');
    await this.assertUserInCity(d.userId.toString(), franchiseCity);
    return d;
  }

  private vehicleLabel(v: any): string {
    const base = (v.modelName || v.vehicleType || 'Vehicle').toString().trim();
    const reg = (v.registrationNumber || '').toString().trim();
    return reg ? `${base} (${reg})` : base;
  }

  private async notifyGarageOwner(
    userId: Types.ObjectId,
    kind: 'vehicle' | 'driver',
    outcome: 'approved' | 'rejected' | 'blacklisted' | 'pending',
    label: string,
    reason?: string,
  ): Promise<void> {
    try {
      const noun = kind === 'vehicle' ? 'Vehicle' : 'Driver';
      // A ban is not a rejection: telling someone to "update and resubmit" when
      // they have been blacklisted would just generate support tickets.
      const copy: Record<string, { title: string; body: string }> = {
        approved: {
          title: `${noun} approved`,
          body: `Your ${kind} "${label}" is approved. You can now use it to accept bookings.`,
        },
        rejected: {
          title: `${noun} needs changes`,
          body: `Your ${kind} "${label}" was not approved${reason ? `: ${reason}` : '.'} Please update it and resubmit.`,
        },
        blacklisted: {
          title: `${noun} blocked`,
          body: `Your ${kind} "${label}" has been blocked${reason ? `: ${reason}` : '.'} Contact support if you believe this is a mistake.`,
        },
        pending: {
          title: `${noun} under review`,
          body: `Your ${kind} "${label}" is being reviewed again. We will let you know the outcome.`,
        },
      };
      const { title, body } = copy[outcome] ?? copy.rejected;
      await this.notificationsService.notifyUser(userId, title, body, { type: 'garage_review', kind, outcome });
    } catch {
      /* best-effort — the status badge in the app is the source of truth */
    }
  }

  private readonly TIER_RANK: Record<string, number> = {
    new: 0, active: 1, verified: 2, premium: 3, golden: 4,
  };

  async upgradeMembership(
    id: string,
    membershipType: MembershipType,
    daysToAdd?: number,
    planId?: string,
    franchiseCity?: any,
  ) {
    await this.assertUserInCity(id, franchiseCity);
    const plan = planId
      ? await this.planModel.findById(planId).lean()
      : await this.planModel.findOne({ membershipType, isActive: true }).sort({ price: 1 }).lean();

    const currentUser = await this.userModel.findById(id).select('membershipType membershipExpiresAt').lean();
    if (!currentUser) throw new NotFoundException('User not found');

    const currentSub = await this.subscriptionModel
      .findOne({ userId: new Types.ObjectId(id), status: SubscriptionStatus.ACTIVE })
      .sort({ endDate: -1 })
      .lean();

    const currentTier = this.TIER_RANK[currentUser.membershipType ?? 'new'] ?? 0;
    const newTier = this.TIER_RANK[membershipType] ?? 0;
    const days = daysToAdd ?? plan?.durationDays ?? 30;
    const now = new Date();

    let startDate: Date;
    let expiresAt: Date;

    if (currentSub && currentSub.endDate > now) {
      if (newTier === currentTier) {
        // Same tier — extend from current end date
        startDate = new Date(currentSub.endDate);
        expiresAt = new Date(currentSub.endDate);
        expiresAt.setDate(expiresAt.getDate() + days);
      } else if (newTier > currentTier) {
        // Higher tier — carry remaining days into new plan
        const remainingDays = Math.ceil((currentSub.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        startDate = now;
        expiresAt = new Date(now);
        expiresAt.setDate(expiresAt.getDate() + days + remainingDays);
      } else {
        // Lower tier — replace
        startDate = now;
        expiresAt = new Date(now);
        expiresAt.setDate(expiresAt.getDate() + days);
      }
      await this.subscriptionModel.findByIdAndUpdate(currentSub._id, { status: SubscriptionStatus.EXPIRED });
    } else {
      startDate = now;
      expiresAt = new Date(now);
      expiresAt.setDate(expiresAt.getDate() + days);
    }

    const user = await this.userModel.findByIdAndUpdate(id, {
      membershipType,
      isPremium: [MembershipType.PREMIUM, MembershipType.GOLDEN].includes(membershipType),
      isGolden: membershipType === MembershipType.GOLDEN,
      membershipExpiresAt: expiresAt,
    }, { new: true });

    if (!user) throw new NotFoundException('User not found');

    if (plan) {
      await this.subscriptionModel.create({
        userId: new Types.ObjectId(id),
        planId: plan._id,
        status: SubscriptionStatus.ACTIVE,
        startDate,
        endDate: expiresAt,
        amount: plan.discountedPrice > 0 && plan.discountedPrice < plan.price ? plan.discountedPrice : plan.price,
        membershipType: plan.membershipType,
      });
    }

    return { message: `Membership upgraded to ${membershipType}`, data: user };
  }

  // ─── Subscription Plan management ────────────────────────────────────────────
  async getPlans() {
    const plans = await this.planModel.find().sort({ sortOrder: 1, price: 1 }).lean();
    return { message: 'Plans retrieved', data: plans };
  }

  async createPlan(data: any) {
    const plan = await this.planModel.create({
      name: data.name,
      description: data.description ?? '',
      membershipType: data.membershipType,
      duration: data.duration,
      price: Math.round(Number(data.price) || 0),
      discountedPrice: Math.round(Number(data.discountedPrice) || 0),
      durationDays: Math.round(Number(data.durationDays) || 30),
      features: Array.isArray(data.features) ? data.features : [],
      isActive: data.isActive ?? true,
      isPopular: data.isPopular ?? false,
      sortOrder: Math.round(Number(data.sortOrder) || 0),
    });
    return { message: 'Plan created', data: plan };
  }

  async updatePlan(id: string, data: any) {
    const update: any = {};
    for (const k of ['name', 'description', 'membershipType', 'duration', 'features', 'isActive', 'isPopular']) {
      if (data[k] !== undefined) update[k] = data[k];
    }
    for (const k of ['price', 'discountedPrice', 'durationDays', 'sortOrder']) {
      if (data[k] !== undefined) update[k] = Math.round(Number(data[k]) || 0);
    }
    const plan = await this.planModel.findByIdAndUpdate(id, update, { new: true });
    if (!plan) throw new NotFoundException('Plan not found');
    return { message: 'Plan updated', data: plan };
  }

  async deletePlan(id: string) {
    const plan = await this.planModel.findByIdAndDelete(id);
    if (!plan) throw new NotFoundException('Plan not found');
    return { message: 'Plan deleted' };
  }

  async getRequirements(query: any, franchiseCity?: any) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter: any = { isDeleted: false };

    if (query.search) {
      const rx = safeRegex(query.search);
      filter.$or = [{ bookingId: rx }, { pickupCity: rx }, { dropCity: rx }, { pickupCityName: rx }, { dropCityName: rx }];
    }
    if (query.pickupCity) filter.pickupCity = safeRegex(query.pickupCity);
    if (query.status) filter.status = query.status;
    if (franchiseCity) filter.postedBy = { $in: await this.cityUserIds(franchiseCity) };
    Object.assign(filter, dateRangeFilter(query));

    const [requirements, total] = await Promise.all([
      this.requirementModel
        .find(filter)
        .populate('postedBy', 'fullName agencyName mobile membershipType')
        .sort(sort).skip(skip).limit(limit).lean(),
      this.requirementModel.countDocuments(filter),
    ]);

    return { message: 'Requirements retrieved', data: buildPaginatedResult(requirements, total, page, limit) };
  }

  async getSubscriptions(query: any, franchiseCity?: any) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter: any = {};
    if (query.status) filter.status = query.status;
    Object.assign(filter, dateRangeFilter(query));

    // Search by the subscriber's name / mobile (resolve matching users first).
    // For a franchise the user query is additionally restricted to their city.
    if (query.search) {
      const rx = safeRegex(query.search);
      const userFilter: any = { $or: [{ fullName: rx }, { mobile: rx }, { agencyName: rx }] };
      if (franchiseCity) userFilter._id = { $in: await this.cityUserIds(franchiseCity) };
      const matchedUsers = await this.userModel.find(userFilter).select('_id').lean();
      filter.userId = { $in: matchedUsers.map((u) => u._id) };
    } else if (franchiseCity) {
      filter.userId = { $in: await this.cityUserIds(franchiseCity) };
    }

    const [subscriptions, total] = await Promise.all([
      this.subscriptionModel
        .find(filter)
        .populate('userId', 'fullName mobile')
        .populate('planId', 'name membershipType')
        .sort(sort).skip(skip).limit(limit).lean(),
      this.subscriptionModel.countDocuments(filter),
    ]);

    return { message: 'Subscriptions retrieved', data: buildPaginatedResult(subscriptions, total, page, limit) };
  }

  async getVehicles(query: any, franchiseCity?: any) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter: any = { isDeleted: false };

    if (query.search) {
      filter.$or = [
        { listingId: safeRegex(query.search) },
        { currentCity: safeRegex(query.search) },
        { destinationCity: safeRegex(query.search) },
        { vehicleNumber: safeRegex(query.search) },
        { driverName: safeRegex(query.search) },
      ];
    }
    if (query.status) filter.status = query.status;
    if (franchiseCity) filter.postedBy = { $in: await this.cityUserIds(franchiseCity) };
    Object.assign(filter, dateRangeFilter(query));

    const [vehicles, total] = await Promise.all([
      this.vehicleModel
        .find(filter)
        .populate('postedBy', 'fullName agencyName mobile membershipType')
        .sort(sort).skip(skip).limit(limit).lean(),
      this.vehicleModel.countDocuments(filter),
    ]);

    return { message: 'Vehicles retrieved', data: buildPaginatedResult(vehicles, total, page, limit) };
  }

  // ─── Admin edit/delete for requirements & vehicles (bypass ownership) ──────
  /**
   * Post a requirement on behalf of a user. Delegates to the app's own create so
   * the booking id, expiry and "new requirement" alerts all behave identically —
   * the only difference is who clicked the button.
   */
  async createRequirementFor(userId: string, dto: any, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const user = await this.userModel.findById(userId).select('_id');
    if (!user) throw new NotFoundException('User not found');
    // Posting on a member's behalf: the admin/franchise operator has already
    // decided who this is, so the KYC gate that applies in the app is skipped.
    return this.requirementsService.create(userId, dto, { enforceVerification: false });
  }

  /** Same, for an available-cab listing. */
  async createVehicleFor(userId: string, dto: any, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const user = await this.userModel.findById(userId).select('_id');
    if (!user) throw new NotFoundException('User not found');
    return this.availableVehiclesService.create(userId, dto);
  }

  /** Guard: the requirement/vehicle's owner must be in the franchise's city. */
  private async assertRequirementInCity(id: string, franchiseCity?: any) {
    if (!franchiseCity) return;
    const doc = await this.requirementModel.findById(id).select('postedBy').lean();
    if (!doc) throw new NotFoundException('Requirement not found');
    await this.assertUserInCity((doc as any).postedBy?.toString(), franchiseCity);
  }
  private async assertVehicleInCity(id: string, franchiseCity?: any) {
    if (!franchiseCity) return;
    const doc = await this.vehicleModel.findById(id).select('postedBy').lean();
    if (!doc) throw new NotFoundException('Vehicle not found');
    await this.assertUserInCity((doc as any).postedBy?.toString(), franchiseCity);
  }

  async updateRequirement(id: string, data: Partial<any>, franchiseCity?: any) {
    await this.assertRequirementInCity(id, franchiseCity);
    const req = await this.requirementModel
      .findByIdAndUpdate(id, data, { new: true })
      .populate('postedBy', 'fullName agencyName mobile membershipType');
    if (!req) throw new NotFoundException('Requirement not found');
    return { message: 'Requirement updated', data: req };
  }

  async deleteRequirement(id: string, franchiseCity?: any) {
    await this.assertRequirementInCity(id, franchiseCity);
    const req = await this.requirementModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
    if (!req) throw new NotFoundException('Requirement not found');
    await this.userModel.findByIdAndUpdate(req.postedBy, {
      $inc: { requirementsPosted: -1 },
    });
    return { message: 'Requirement deleted' };
  }

  async updateVehicle(id: string, data: Partial<any>, franchiseCity?: any) {
    await this.assertVehicleInCity(id, franchiseCity);
    const vehicle = await this.vehicleModel
      .findByIdAndUpdate(id, data, { new: true })
      .populate('postedBy', 'fullName agencyName mobile membershipType');
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    return { message: 'Vehicle updated', data: vehicle };
  }

  async deleteVehicle(id: string, franchiseCity?: any) {
    await this.assertVehicleInCity(id, franchiseCity);
    const vehicle = await this.vehicleModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    await this.userModel.findByIdAndUpdate(vehicle.postedBy, {
      $inc: { vehiclesPosted: -1 },
    });
    return { message: 'Vehicle deleted' };
  }

  // Cities CRUD
  /**
   * One slug per city, derived rather than typed.
   *
   * `replace(/\s+/g, '-')` only dealt with spaces, so "Jammu & Kashmir" kept
   * its ampersand and "New  Delhi" kept its double gap. The slug is what the
   * app matches a city on, so it has to be the same shape every time.
   */
  private static citySlug(name: string): string {
    return String(name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * The chip colours the website knows how to draw. Anything else would fall
   * back to soft and leave the operator wondering why their choice did
   * nothing, so it is refused here instead.
   */
  private static readonly CITY_COLOURS = ['auto', 'soft', 'orange', 'teal', 'gold', 'slate'];

  private static assertColour(data: Partial<any>) {
    if (data.color == null) return;
    if (!AdminService.CITY_COLOURS.includes(String(data.color))) {
      throw new BadRequestException(
        `Colour must be one of: ${AdminService.CITY_COLOURS.join(', ')}`,
      );
    }
  }

  async createCity(data: Partial<any>) {
    AdminService.assertColour(data);
    const slug = AdminService.citySlug(data.name);
    if (!slug) throw new BadRequestException('That name has no letters or digits in it');
    const clash = await this.cityModel.findOne({ slug }).lean();
    if (clash) throw new BadRequestException(`${(clash as any).name} is already on the list`);

    const city = await this.cityModel.create({ ...data, slug });
    return { message: 'City created', data: city };
  }

  async getCities(query: any, franchiseCity?: any) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: any = {};
    if (query.search) filter.name = safeRegex(query.search);
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    // A franchise only sees cities within its scope (its cities and/or whole states).
    if (franchiseCity) Object.assign(filter, this.cityDocScopeMatch(franchiseCity) || {});

    const [cities, total] = await Promise.all([
      this.cityModel.find(filter).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(limit).lean(),
      this.cityModel.countDocuments(filter),
    ]);

    return { message: 'Cities retrieved', data: buildPaginatedResult(cities, total, page, limit) };
  }

  async updateCity(id: string, data: Partial<any>) {
    AdminService.assertColour(data);
    const patch: any = { ...data };
    // A rename has to carry the slug with it, or the row keeps the slug of
    // the city it used to be.
    if (data.name != null) {
      const slug = AdminService.citySlug(data.name);
      if (!slug) throw new BadRequestException('That name has no letters or digits in it');
      const clash = await this.cityModel.findOne({ slug, _id: { $ne: id } }).lean();
      if (clash) throw new BadRequestException(`${(clash as any).name} is already on the list`);
      patch.slug = slug;
    }
    const city = await this.cityModel.findByIdAndUpdate(id, patch, { new: true });
    if (!city) throw new NotFoundException('City not found');
    return { message: 'City updated', data: city };
  }

  /**
   * City-wise activity across the platform — where the demand (requirements),
   * supply (available cabs) and members (agencies/drivers) actually are. Built
   * live from the requirement / vehicle / user collections (not the manually
   * managed cities list), grouped by a normalized city key so "Rajkot" and
   * "rajkot " collapse together, then ranked by total activity.
   */
  async getCityInsights(query?: any, franchiseCity?: any) {
    // Group requirements by their clean pickup city (fallback to the raw city).
    const cityKey = { $toLower: { $trim: { input: { $ifNull: ['$pickupCityName', '$pickupCity'] } } } };

    // Period filter (year/month/week) → createdAt window on both requirements + users.
    const range = dateRangeFilter(query || {}) as { createdAt?: { $gte?: Date; $lte?: Date } };
    const cr = range.createdAt;

    // Franchise scoping: show ONLY the franchise's own city — requirements whose
    // PICKUP is that city (its demand), and drivers/agencies whose profile city
    // matches. This collapses the insights to a single-city view for the franchise.
    const reqMatch: any = { isDeleted: { $ne: true } };
    if (franchiseCity) {
      const cityRxs = this.rxList(franchiseCity.cities);
      const stateRxs = this.rxList(franchiseCity.states);
      const or: any[] = [];
      if (cityRxs.length) or.push({ pickupCityName: { $in: cityRxs } }, { pickupCity: { $in: cityRxs } });
      if (stateRxs.length) or.push({ pickupState: { $in: stateRxs } });
      reqMatch.$or = or.length ? or : [{ _id: null }]; // empty scope → match nothing
    }
    if (cr) reqMatch.createdAt = cr;
    const userMatch: any = { role: { $nin: ['admin', 'super_admin'] }, city: { $nin: [null, ''] } };
    if (franchiseCity) Object.assign(userMatch, this.userScopeMatch(franchiseCity) || {});
    if (cr) userMatch.createdAt = cr;

    const [reqAgg, userAgg] = await Promise.all([
      this.requirementModel.aggregate([
        { $match: reqMatch },
        { $group: {
          _id: cityKey,
          city: { $first: { $ifNull: ['$pickupCityName', '$pickupCity'] } },
          state: { $first: '$pickupState' },
          count: { $sum: 1 },
        } },
      ]),
      // Split by role: drivers and agencies are counted separately (the old query
      // lumped every role together and then labelled the total "Agencies").
      this.userModel.aggregate([
        { $match: userMatch },
        { $group: {
          _id: { $toLower: { $trim: { input: '$city' } } },
          city: { $first: '$city' },
          state: { $first: '$state' },
          drivers: { $sum: { $cond: [{ $eq: ['$role', 'driver'] }, 1, 0] } },
          agencies: { $sum: { $cond: [{ $eq: ['$role', 'travel_agency'] }, 1, 0] } },
        } },
      ]),
    ]);

    const map = new Map<string, { key: string; city: string; state: string; requirements: number; drivers: number; agencies: number }>();
    const upsert = (k: string, city: string, state: string) => {
      if (!k) return null;
      if (!map.has(k)) map.set(k, { key: k, city: city || k, state: state || '', requirements: 0, drivers: 0, agencies: 0 });
      const e = map.get(k)!;
      if (state && !e.state) e.state = state;
      if (city && (!e.city || e.city === k)) e.city = city;
      return e;
    };

    for (const r of reqAgg as any[]) { const e = upsert(r._id, r.city, r.state); if (e) e.requirements = r.count; }
    for (const u of userAgg as any[]) {
      const e = upsert(u._id, u.city, u.state);
      if (e) { e.drivers = u.drivers; e.agencies = u.agencies; }
    }

    const rows = [...map.values()]
      .map((e) => ({ ...e, total: e.requirements + e.drivers + e.agencies }))
      .filter((e) => e.total > 0)
      .sort((a, b) => b.total - a.total);

    const totals = rows.reduce(
      (acc, r) => ({
        cities: acc.cities + 1,
        requirements: acc.requirements + r.requirements,
        drivers: acc.drivers + r.drivers,
        agencies: acc.agencies + r.agencies,
      }),
      { cities: 0, requirements: 0, drivers: 0, agencies: 0 },
    );

    return { message: 'City insights retrieved', data: { rows, totals } };
  }

  async deleteCity(id: string) {
    await this.cityModel.findByIdAndDelete(id);
    return { message: 'City deleted' };
  }

  // Banners CRUD
  async createBanner(data: Partial<any>) {
    const banner = await this.bannerModel.create(data);
    return { message: 'Banner created', data: banner };
  }

  async getBanners(isActive?: boolean) {
    const filter: any = {};
    if (isActive !== undefined) filter.isActive = isActive;
    const banners = await this.bannerModel.find(filter).sort({ sortOrder: 1 }).lean();
    return { message: 'Banners retrieved', data: banners };
  }

  async updateBanner(id: string, data: Partial<any>) {
    const banner = await this.bannerModel.findByIdAndUpdate(id, data, { new: true });
    if (!banner) throw new NotFoundException('Banner not found');
    return { message: 'Banner updated', data: banner };
  }

  async deleteBanner(id: string) {
    await this.bannerModel.findByIdAndDelete(id);
    return { message: 'Banner deleted' };
  }

  // Reports
  async getReports(query: any, franchiseCity?: any) {
    const { page, limit, skip } = getPaginationParams(query);
    const filter: any = {};
    if (query.status) filter.status = query.status;
    if (query.search) {
      const rx = safeRegex(query.search);
      filter.$or = [{ reason: rx }, { description: rx }, { targetType: rx }];
    }
    // Scope to reports raised by this city's users.
    if (franchiseCity) filter.reportedBy = { $in: await this.cityUserIds(franchiseCity) };
    Object.assign(filter, dateRangeFilter(query));

    const [reports, total] = await Promise.all([
      this.reportModel
        .find(filter)
        .populate('reportedBy', 'fullName email mobile agencyName city state membershipType profileImage')
        .sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.reportModel.countDocuments(filter),
    ]);

    // Attach the reported user's details (targetId is polymorphic, so resolve manually).
    const userTargetIds = reports
      .filter((r: any) => r.targetType === 'user' && r.targetId)
      .map((r: any) => r.targetId);
    if (userTargetIds.length) {
      const targets = await this.userModel
        .find({ _id: { $in: userTargetIds } })
        .select('fullName email mobile agencyName city state membershipType profileImage')
        .lean();
      const map = Object.fromEntries(targets.map((t: any) => [t._id.toString(), t]));
      for (const r of reports as any[]) {
        if (r.targetType === 'user') r.target = map[r.targetId?.toString()] ?? null;
      }
    }

    return { message: 'Reports retrieved', data: buildPaginatedResult(reports, total, page, limit) };
  }

  async resolveReport(id: string, adminId: string, action: string, notes?: string, franchiseCity?: any) {
    if (franchiseCity) {
      const existing = await this.reportModel.findById(id).select('reportedBy').lean();
      if (!existing) throw new NotFoundException('Report not found');
      await this.assertUserInCity((existing as any).reportedBy?.toString(), franchiseCity);
    }
    const report = await this.reportModel.findByIdAndUpdate(id, {
      status: ReportStatus.RESOLVED,
      reviewedBy: new Types.ObjectId(adminId),
      reviewedAt: new Date(),
      actionTaken: action,
      adminNotes: notes,
    }, { new: true });

    if (!report) throw new NotFoundException('Report not found');
    return { message: 'Report resolved', data: report };
  }

  async sendAdminNotification(data: {
    title: string;
    body: string;
    imageUrl?: string;
    actionUrl?: string;
    type?: string;
    targetRoles?: string[];
    targetCities?: string[];
    targetMemberships?: string[];
  }) {
    return this.notificationsService.sendAdminNotification(data);
  }

  async getSentNotifications(page = 1, limit = 20) {
    return this.notificationsService.getSentNotifications(page, limit);
  }

  /**
   * Admin activity feed (the header bell): plan purchases, wallet top-ups and
   * withdrawal requests, newest first.
   *
   * Derived from the existing collections rather than stored as its own
   * notification records — the events already exist, so a separate table would
   * only be a second copy that can drift out of sync.
   */
  async getAdminActivity(limit = 20) {
    const perSource = Math.max(1, +limit);
    const name = (u: any) => u?.agencyName || u?.fullName || 'A user';

    const [plans, topUps, withdrawals] = await Promise.all([
      // Plan purchases — a Payment carrying a planId that actually went through.
      this.paymentModel
        .find({ status: 'success', planId: { $exists: true, $ne: null }, ...this._realPlanPayment })
        .sort({ createdAt: -1 })
        .limit(perSource)
        .populate('userId', 'fullName agencyName mobile')
        .populate('planId', 'name')
        .lean(),
      // Wallet top-ups — amounts here are already in rupees.
      this.walletTxModel
        .find({ type: 'credit', status: 'success', razorpayPaymentId: this._hasRazorpayId })
        .sort({ createdAt: -1 })
        .limit(perSource)
        .populate('userId', 'fullName agencyName mobile')
        .lean(),
      this.withdrawalModel
        .find({})
        .sort({ createdAt: -1 })
        .limit(perSource)
        .populate('userId', 'fullName agencyName mobile')
        .lean(),
    ]);

    const items = [
      ...plans.map((p: any) => ({
        id: `plan_${p._id}`,
        type: 'plan',
        title: 'Plan purchased',
        // Payment amounts are stored in paise.
        message: `${name(p.userId)} bought ${p.planId?.name ?? 'a plan'} for ₹${Math.round((p.amount || 0) / 100).toLocaleString('en-IN')}`,
        amount: Math.round((p.amount || 0) / 100),
        href: '/payments',
        createdAt: p.createdAt,
      })),
      ...topUps.map((t: any) => ({
        id: `topup_${t._id}`,
        type: 'payment',
        title: 'Wallet top-up',
        message: `${name(t.userId)} added ₹${(t.amount || 0).toLocaleString('en-IN')} to their wallet`,
        amount: t.amount || 0,
        // The Wallet Management route is /wallets (plural) — /wallet 404s → redirects.
        href: '/payments',
        createdAt: t.createdAt,
      })),
      ...withdrawals.map((w: any) => ({
        id: `wd_${w._id}`,
        type: 'withdrawal',
        title: w.status === 'pending' ? 'Withdrawal request' : `Withdrawal ${w.status}`,
        message: `${name(w.userId)} requested ₹${(w.amount || 0).toLocaleString('en-IN')} via ${w.method === 'upi' ? 'UPI' : 'bank transfer'}`,
        amount: w.amount || 0,
        status: w.status,
        href: '/withdrawals',
        createdAt: w.createdAt,
      })),
    ]
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, perSource);

    // Drives the bell's badge — the work actually waiting on an admin.
    const pendingWithdrawals = await this.withdrawalModel.countDocuments({ status: 'pending' });

    return {
      message: 'Admin activity',
      data: { items, pendingWithdrawals },
    };
  }

  async getAnalytics(query: any, franchiseCity?: any) {
    // Prefer an explicit period filter (dateFrom/dateTo from the page's Period
    // filter); otherwise fall back to the legacy `period` window (used by the
    // dashboard charts, which still pass period=month).
    // Window resolution:
    //  - explicit dateFrom/dateTo (page Period filter) → that exact window
    //  - legacy `period` only (dashboard charts pass period=month) → last N days
    //  - neither (page "All time") → NO date bound, i.e. truly all-time
    const period = query?.period as string | undefined;
    const hasExplicit = !!(query?.dateFrom || query?.dateTo || query?.from || query?.to);
    const range = dateRangeFilter(query || {}) as { createdAt?: { $gte?: Date; $lte?: Date } };
    let startDate: Date | undefined;
    let endDate: Date | undefined;
    if (hasExplicit) {
      startDate = range.createdAt?.$gte;
      endDate = range.createdAt?.$lte;
    } else if (period) {
      const days = period === 'week' ? 7 : period === 'year' ? 365 : 30;
      startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    }
    const createdWindow: any =
      startDate || endDate
        ? { ...(startDate ? { $gte: startDate } : {}), ...(endDate ? { $lte: endDate } : {}) }
        : null;
    // Spread into a $match to bound by creation date (empty = all-time).
    const dateMatch: any = createdWindow ? { createdAt: createdWindow } : {};

    // Franchise scoping: users by city, requirements/revenue by this city's users.
    const ids = franchiseCity ? await this.cityUserIds(franchiseCity) : null;
    const uCity: any = franchiseCity ? { _id: { $in: ids } } : {};
    const owner: any = ids ? { postedBy: { $in: ids } } : {};

    const [userGrowth, requirementGrowth, revenueData, topCities, membershipBreakdown] = await Promise.all([
      this.userModel.aggregate([
        { $match: { ...dateMatch, ...uCity } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: AdminService.REPORT_TZ } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      this.requirementModel.aggregate([
        { $match: { ...dateMatch, isDeleted: false, ...owner } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: AdminService.REPORT_TZ } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Franchise revenue chart = plan/subscription purchases only (matches the card).
      this.razorpayDailyRevenue(startDate ?? new Date(0), ids, !!franchiseCity, endDate),
      this.requirementModel.aggregate([
        { $match: { isDeleted: false, ...owner, ...dateMatch } },
        { $group: { _id: '$pickupCity', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      this.userModel.aggregate([
        { $match: { ...uCity, ...dateMatch } },
        { $group: { _id: '$membershipType', count: { $sum: 1 } } },
      ]),
    ]);

    return {
      message: 'Analytics data',
      data: { userGrowth, requirementGrowth, revenueData, topCities, membershipBreakdown },
    };
  }

  // ── Revenue: only real Razorpay money counts ────────────────────────────────
  // A transaction is revenue only when it actually went through Razorpay (it has a
  // razorpayPaymentId): plan purchases + wallet top-ups. Admin wallet adjustments and
  // manual entries have no razorpayPaymentId, so they're excluded. Payment amounts are
  // stored in paise (÷100 → rupees); wallet amounts are already in rupees.
  private readonly _hasRazorpayId = { $exists: true, $nin: [null, ''] };

  /**
   * The timezone every report is bucketed by.
   *
   * `$dateToString` groups in UTC unless told otherwise, and the admin panel
   * renders the same timestamps in the browser's zone — IST. So a payment made
   * at 02:00 IST on the 3rd is stored as 20:30 UTC on the 2nd: the payments
   * table lists it under the 3rd and the revenue chart put it on the 2nd.
   * Measured on seven real payments totalling ₹398, all on one IST day: the
   * chart showed ₹60 for that day and quietly moved ₹338 to the day before.
   *
   * The business, its customers and its reporting are all in one zone, so this
   * is a constant rather than a setting.
   */
  private static readonly REPORT_TZ = 'Asia/Kolkata';

  /**
   * A plan payment that represents money actually collected.
   *
   * A card or UPI-intent purchase carries a `razorpayPaymentId`. A QR purchase
   * is created against a `razorpayQrId` and only gets a payment id if whoever
   * marked it credited bothered to look it up — and for a long time neither
   * reconcile path did (fixed in `subscriptions.service`). Those rows are
   * `status: success`, the membership was activated, the money is in the
   * Razorpay account — and matching on `razorpayPaymentId` alone left every
   * one of them out of the revenue figures.
   *
   * Still excludes the thing the id was there to exclude: admin wallet
   * adjustments and manual entries have neither id.
   *
   * It also excludes a rider's BOOKING ADVANCE, which shares this collection but
   * is not ours. A customer who prepays 10% or 100% of a fare is paying the
   * DRIVER through us: the whole amount is credited to the driver's wallet when
   * the trip completes, and our earning on that booking is the commission,
   * counted separately from `walletTransactions` (source 'settle'). Counting the
   * advance here would book someone else's money as our revenue — and book it
   * wrong, because `payments.amount` is paise for a plan but rupees for an
   * advance, so the sum below divided a rupee figure by 100.
   */
  private readonly _realPlanPayment = {
    $or: [{ razorpayPaymentId: this._hasRazorpayId }, { razorpayQrId: this._hasRazorpayId }],
    'metadata.purpose': { $ne: 'booking_advance' },
  };

  /**
   * One row of the Payments table, in the unit that table reads.
   *
   * `payments.amount` is not one unit. A plan purchase stores PAISE, mirroring
   * the Razorpay order it was created from; a booking advance stores RUPEES.
   * The admin table divides every row by 100, so a ₹11,536 advance printed as
   * ₹115.36 — and the "total collected" card above it added the same wrong
   * figure. Until the column is migrated to a single unit, scale the rupee rows
   * here, where the shape is already being normalised.
   *
   * It also names the row: an advance has no `planId`, so the Plan column was
   * blank and the method fell back to "razorpay" even when it was paid out of
   * the customer's wallet.
   */
  private static paymentRow(p: any) {
    const isAdvance = p?.metadata?.purpose === 'booking_advance';
    const rupeesPerUnit = isAdvance ? 100 : 1; // advance is in rupees, plans in paise
    return {
      _id: p._id,
      orderId: p.orderId,
      userId: p.userId,
      planId: isAdvance
        ? { name: `Booking Advance${p.metadata?.percent ? ` (${p.metadata.percent}%)` : ''}`, membershipType: 'booking' }
        : p.planId,
      amount: (Number(p.amount) || 0) * rupeesPerUnit,
      // An advance paid by card/UPI stores no `method`, and the old fallback
      // called it "razorpay" — which is what the Page Revenue card adds up. The
      // rider's advance is the driver's money, so it is named for what it is and
      // stays out of that total. The Razorpay ids are still on the row.
      method: p.method || (isAdvance ? 'advance' : 'razorpay'),
      status: p.status,
      createdAt: p.createdAt,
    };
  }

  // `plansOnly` counts only plan/subscription purchases (excludes wallet top-ups).
  // Used for the franchise dashboard, whose revenue = plan buys by its city's users.
  private async razorpayRevenue(since?: Date, userIds?: Types.ObjectId[] | null, plansOnly = false, until?: Date): Promise<number> {
    const pMatch: any = { status: 'success', ...this._realPlanPayment };
    const wMatch: any = { type: 'credit', status: 'success', razorpayPaymentId: this._hasRazorpayId };
    if (since || until) {
      const range: any = {};
      if (since) range.$gte = since;
      if (until) range.$lte = until;
      pMatch.createdAt = range;
      wMatch.createdAt = range;
    }
    if (userIds) {
      pMatch.userId = { $in: userIds };
      wMatch.userId = { $in: userIds };
    }
    const [p, w] = await Promise.all([
      this.paymentModel.aggregate([{ $match: pMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      plansOnly
        ? Promise.resolve([] as any[])
        : this.walletTxModel.aggregate([{ $match: wMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    const planRupees = (p[0]?.total || 0) / 100; // paise → rupees
    const walletRupees = w[0]?.total || 0; // already rupees
    return Math.round(planRupees + walletRupees);
  }

  private async razorpayDailyRevenue(since: Date, userIds?: Types.ObjectId[] | null, plansOnly = false, until?: Date) {
    const dateKey = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: AdminService.REPORT_TZ } };
    const createdAt: any = { $gte: since };
    if (until) createdAt.$lte = until;
    const pMatch: any = { status: 'success', ...this._realPlanPayment, createdAt };
    const wMatch: any = { type: 'credit', status: 'success', razorpayPaymentId: this._hasRazorpayId, createdAt };
    if (userIds) {
      pMatch.userId = { $in: userIds };
      wMatch.userId = { $in: userIds };
    }
    const [planDaily, walletDaily] = await Promise.all([
      this.paymentModel.aggregate([
        { $match: pMatch },
        { $group: { _id: dateKey, paise: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      plansOnly
        ? Promise.resolve([] as any[])
        : this.walletTxModel.aggregate([
            { $match: wMatch },
            { $group: { _id: dateKey, rupees: { $sum: '$amount' }, count: { $sum: 1 } } },
          ]),
    ]);
    const map = new Map<string, { revenue: number; count: number }>();
    for (const d of planDaily as any[]) map.set(d._id, { revenue: (d.paise || 0) / 100, count: d.count || 0 });
    for (const d of walletDaily as any[]) {
      const e = map.get(d._id) || { revenue: 0, count: 0 };
      e.revenue += d.rupees || 0;
      e.count += d.count || 0;
      map.set(d._id, e);
    }
    return [...map.entries()]
      .map(([_id, v]) => ({ _id, revenue: Math.round(v.revenue), count: v.count }))
      .sort((a, b) => a._id.localeCompare(b._id));
  }

  // Combined transaction history: subscription payments + wallet top-ups.
  async getUserRequirements(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const requirements = await this.requirementModel
      .find({ postedBy: new Types.ObjectId(userId), isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return { message: 'User requirements retrieved', data: requirements };
  }

  async getUserVehicles(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const vehicles = await this.vehicleModel
      .find({ postedBy: new Types.ObjectId(userId), isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return { message: 'User vehicles retrieved', data: vehicles };
  }

  async getUserPayments(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    // Subscription/plan payments
    const payments = await this.paymentModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('planId', 'name membershipType')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    // Wallet top-ups, admin adjustments, and both sides of a transfer — a transfer
    // credit is not a top-up, so it must not be labelled as one.
    const walletTxns = await this.walletTxModel
      .find({
        userId: new Types.ObjectId(userId),
        status: 'success',
        $or: [{ type: 'credit' }, { type: 'debit', source: 'transfer' }],
      })
      .populate('counterpartyId', 'fullName agencyName mobile')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    // Normalize both into the same shape
    const unified = [
      ...payments.map((p: any) => AdminService.paymentRow(p)),
      ...walletTxns.map((w: any) => {
        const isTransfer = w.source === 'transfer';
        // Name the other party, so a transfer says who the money went to / came from.
        const other = w.counterpartyId?.mobile ?? '';
        // A refund or a booking debit is not a top-up and never came through the
        // gateway, so it must not be labelled "Wallet Top-up / razorpay" — the
        // card above this table adds up exactly the razorpay rows.
        const label = isTransfer
          ? `Transfer ${w.type === 'debit' ? 'to' : 'from'}: ${other || 'user'}`
          : w.source === 'admin'
            ? 'Wallet Adjustment'
            : w.source === 'refund'
              ? 'Refund'
              : w.source === 'booking'
                ? 'Booking Payment'
                : 'Wallet Top-up';

        return {
          _id: w._id,
          orderId: w.razorpayOrderId || `WALLET-${w._id.toString().slice(-8).toUpperCase()}`,
          userId: w.userId,
          planId: { name: label, membershipType: 'wallet' },
          amount: (w.amount || 0) * 100,
          method: isTransfer
            ? 'transfer'
            : w.source === 'admin'
              ? 'admin'
              : ['refund', 'booking', 'hold', 'release', 'settle'].includes(w.source)
                ? w.source
                : 'razorpay',
          status: w.status,
          createdAt: w.createdAt,
        };
      }),
    ];

    // Sort by date descending
    unified.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return { message: 'User payments retrieved', data: unified };
  }

  async getUserWithdrawals(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const withdrawals = await this.withdrawalModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return { message: 'User withdrawals retrieved', data: withdrawals };
  }

  async getUserReviews(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    // Match by string form so it works whether ratedUser was stored as an ObjectId
    // or a plain string (legacy/seeded data).
    const reviews = await this.ratingModel
      .find({ $expr: { $eq: [{ $toString: '$ratedUser' }, userId] } })
      .populate('rater', 'fullName profileImage')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return { message: 'User reviews retrieved', data: reviews };
  }

  async updateReview(id: string, data: { stars?: number; review?: string }, franchiseCity?: any) {
    if (franchiseCity) {
      const existing = await this.ratingModel.findById(id).select('ratedUser').lean();
      if (!existing) throw new NotFoundException('Review not found');
      await this.assertUserInCity((existing as any).ratedUser?.toString(), franchiseCity);
    }
    const rating = await this.ratingModel.findByIdAndUpdate(id, data, { new: true }).populate('rater', 'fullName profileImage');
    if (!rating) throw new NotFoundException('Review not found');
    // Recompute rated user's average
    const agg = await this.ratingModel.aggregate([
      { $match: { ratedUser: rating.ratedUser } },
      { $group: { _id: null, avg: { $avg: '$stars' }, count: { $sum: 1 } } },
    ]);
    if (agg[0]) {
      await this.userModel.findByIdAndUpdate(rating.ratedUser, {
        rating: Math.round(agg[0].avg * 10) / 10,
        totalRatings: agg[0].count,
      });
    }
    return { message: 'Review updated', data: rating };
  }

  async deleteReview(id: string, franchiseCity?: any) {
    if (franchiseCity) {
      const existing = await this.ratingModel.findById(id).select('ratedUser').lean();
      if (!existing) throw new NotFoundException('Review not found');
      await this.assertUserInCity((existing as any).ratedUser?.toString(), franchiseCity);
    }
    const rating = await this.ratingModel.findByIdAndDelete(id);
    if (!rating) throw new NotFoundException('Review not found');
    // Recompute rated user's average
    const agg = await this.ratingModel.aggregate([
      { $match: { ratedUser: rating.ratedUser } },
      { $group: { _id: null, avg: { $avg: '$stars' }, count: { $sum: 1 } } },
    ]);
    await this.userModel.findByIdAndUpdate(rating.ratedUser, {
      rating: agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0,
      totalRatings: agg[0]?.count ?? 0,
    });
    return { message: 'Review deleted' };
  }

  async getUserSubscriptions(userId: string, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    const subscriptions = await this.subscriptionModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('planId', 'name membershipType duration durationDays')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return { message: 'User subscriptions retrieved', data: subscriptions };
  }

  async cancelSubscription(subscriptionId: string, franchiseCity?: any) {
    if (franchiseCity) {
      const existing = await this.subscriptionModel.findById(subscriptionId).select('userId').lean();
      if (!existing) throw new NotFoundException('Subscription not found');
      await this.assertUserInCity((existing as any).userId?.toString(), franchiseCity);
    }
    // Admin "Expire Plan": mark the plan EXPIRED (not just cancelled) and, unless
    // the user still has another active plan, drop them to the free NEW tier.
    const sub = await this.subscriptionModel.findByIdAndUpdate(
      subscriptionId,
      { status: SubscriptionStatus.EXPIRED },
      { new: true },
    );
    if (!sub) throw new NotFoundException('Subscription not found');
    const hasActive = await this.subscriptionModel.exists({
      userId: sub.userId,
      status: SubscriptionStatus.ACTIVE,
    });
    if (!hasActive) {
      await this.userModel.findByIdAndUpdate(sub.userId, {
        membershipType: MembershipType.NEW,
        isPremium: false,
        isGolden: false,
        membershipExpiresAt: null,
      });
    }
    return { message: 'Plan expired', data: sub };
  }

  async updateSubscriptionEndDate(subscriptionId: string, endDate: string, franchiseCity?: any) {
    if (franchiseCity) {
      const existing = await this.subscriptionModel.findById(subscriptionId).select('userId').lean();
      if (!existing) throw new NotFoundException('Subscription not found');
      await this.assertUserInCity((existing as any).userId?.toString(), franchiseCity);
    }
    // Reject a back-dated end date — you can only extend/keep it in the future,
    // else the plan would instantly count as expired.
    const parsed = new Date(endDate);
    if (isNaN(parsed.getTime())) throw new BadRequestException('Invalid end date');
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (parsed < startOfToday) {
      throw new BadRequestException("End date can't be in the past");
    }
    const sub = await this.subscriptionModel.findByIdAndUpdate(
      subscriptionId,
      { endDate: parsed },
      { new: true },
    );
    if (!sub) throw new NotFoundException('Subscription not found');
    // Sync membershipExpiresAt on user if this is the active subscription
    if (sub.status === SubscriptionStatus.ACTIVE) {
      await this.userModel.findByIdAndUpdate(sub.userId, { membershipExpiresAt: new Date(endDate) });
    }
    return { message: 'Subscription end date updated', data: sub };
  }

  async updateUserReferralCount(userId: string, delta: number, franchiseCity?: any) {
    await this.assertUserInCity(userId, franchiseCity);
    if (!Types.ObjectId.isValid(userId)) throw new NotFoundException('User not found');
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { $inc: { referralCount: delta } },
      { new: true },
    ).select('fullName referralCount');
    if (!user) throw new NotFoundException('User not found');
    return { message: `Referral count updated by ${delta}`, data: user };
  }

  async getPayments(query: any, franchiseCity?: any) {
    const { page, limit } = getPaginationParams(query);
    const search = (query.search || '').trim();
    const rx = search ? new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;

    // Franchise: only money moved by this city's users.
    const cityIds = franchiseCity ? await this.cityUserIds(franchiseCity) : null;

    const dateFilter = dateRangeFilter(query);
    const paymentFilter: any = { ...dateFilter };
    // Never show pending/incomplete payments — only settled ones (success or failed).
    // A specific status filter still wins, but 'pending' is never surfaced.
    if (query.status && query.status !== 'pending') {
      paymentFilter.status = query.status;
    } else {
      paymentFilter.status = { $ne: 'pending' };
    }
    if (rx) paymentFilter.$or = [{ orderId: rx }, { razorpayPaymentId: rx }];
    if (cityIds) paymentFilter.userId = { $in: cityIds };

    // Subscription/plan payments.
    const payments = await this.paymentModel
      .find(paymentFilter)
      .populate('userId', 'fullName email mobile')
      .populate('planId', 'name membershipType')
      .sort({ createdAt: -1 })
      .lean();

    // Wallet money: top-ups, admin adjustments, and BOTH sides of a transfer (the
    // sender's debit and the recipient's credit) so a transfer is never mistaken
    // for a top-up. Only included when the status filter allows a wallet credit.
    // A franchise's Payments page shows plan/subscription purchases ONLY — no wallet
    // top-ups or transfers — so wallet rows are excluded entirely for a franchise.
    const includeWallet = !franchiseCity && (!query.status || ['success', 'paid'].includes(query.status));
    const walletFilter: any = {
      status: 'success',
      $or: [{ type: 'credit' }, { type: 'debit', source: 'transfer' }],
      ...dateFilter,
    };
    if (rx) walletFilter.razorpayOrderId = rx;
    if (cityIds) walletFilter.userId = { $in: cityIds };
    const walletTxns = includeWallet
      ? await this.walletTxModel
          .find(walletFilter)
          .populate('userId', 'fullName email mobile')
          .populate('counterpartyId', 'fullName agencyName mobile')
          .sort({ createdAt: -1 })
          .lean()
      : [];

    // Normalize both into the payments-table shape. Wallet amounts are in rupees,
    // Payment amounts are in paise (the UI divides by 100), so scale wallet ×100.
    const unified = [
      ...payments.map((p: any) => AdminService.paymentRow(p)),
      ...walletTxns.map((w: any) => {
        const isTransfer = w.source === 'transfer';
        // Name the other party, so a transfer says who the money went to / came from.
        const other = w.counterpartyId?.mobile ?? '';
        // A refund or a booking debit is not a top-up and never came through the
        // gateway, so it must not be labelled "Wallet Top-up / razorpay" — the
        // card above this table adds up exactly the razorpay rows.
        const label = isTransfer
          ? `Transfer ${w.type === 'debit' ? 'to' : 'from'}: ${other || 'user'}`
          : w.source === 'admin'
            ? 'Wallet Adjustment'
            : w.source === 'refund'
              ? 'Refund'
              : w.source === 'booking'
                ? 'Booking Payment'
                : 'Wallet Top-up';

        return {
          _id: w._id,
          orderId: w.razorpayOrderId || `WALLET-${w._id.toString().slice(-8).toUpperCase()}`,
          userId: w.userId,
          planId: { name: label, membershipType: 'wallet' },
          amount: (w.amount || 0) * 100,
          method: isTransfer
            ? 'transfer'
            : w.source === 'admin'
              ? 'admin'
              : ['refund', 'booking', 'hold', 'release', 'settle'].includes(w.source)
                ? w.source
                : 'razorpay',
          status: w.status,
          createdAt: w.createdAt,
        };
      }),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = unified.length;
    const start = (page - 1) * limit;
    const paged = unified.slice(start, start + limit);

    return { message: 'Payments retrieved', data: buildPaginatedResult(paged, total, page, limit) };
  }
}
