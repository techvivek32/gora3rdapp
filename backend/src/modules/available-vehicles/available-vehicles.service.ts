import { Injectable, Logger, NotFoundException, ForbiddenException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AvailableVehicle, AvailableVehicleDocument } from '../../database/schemas/available-vehicle.schema';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { CreateAvailableVehicleDto } from './dto/create-available-vehicle.dto';
import { AvailabilityStatus } from '../../common/enums/vehicle-type.enum';
import { MembershipType } from '../../common/enums/user-role.enum';
import { generateVehicleListingId } from '../../common/utils/booking-id.util';
import { getPaginationParams, buildPaginatedResult } from '../../common/utils/pagination.util';
import { safeRegex } from '../../common/utils/regex.util';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AvailableVehiclesService implements OnModuleInit {
  private readonly logger = new Logger(AvailableVehiclesService.name);

  constructor(
    @InjectModel(AvailableVehicle.name) private vehicleModel: Model<AvailableVehicleDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private notificationsService: NotificationsService,
  ) {}

  /** Seed `bumpedAt` from `createdAt` on pre-existing rows — see RequirementsService. */
  async onModuleInit() {
    try {
      const res = await this.vehicleModel.updateMany(
        { bumpedAt: { $exists: false } },
        [{ $set: { bumpedAt: '$createdAt' } }] as any,
      );
      if (res.modifiedCount) {
        this.logger.log(`bumpedAt backfilled on ${res.modifiedCount} vehicle listings`);
      }
    } catch (e: any) {
      this.logger.warn(`bumpedAt backfill skipped: ${e?.message ?? e}`);
    }
  }

  async create(userId: string, dto: CreateAvailableVehicleDto) {
    const listing = await this.vehicleModel.create({
      ...dto,
      listingId: generateVehicleListingId(),
      postedBy: new Types.ObjectId(userId),
      status: AvailabilityStatus.AVAILABLE,
    });

    await this.userModel.findByIdAndUpdate(userId, { $inc: { vehiclesPosted: 1 } });

    // Loud alert (ring + popup card) to every opted-in user whose business city
    // and alert filters match this listing — same treatment a new requirement
    // gets. Fire-and-forget: never blocks posting.
    this.notificationsService.notifyNewVehicle(listing).catch(() => {});

    return { message: 'Vehicle listing posted successfully', data: listing };
  }

  /**
   * Records that a user has seen these listings in their feed. Each (user,
   * listing) pair counts once; the poster's own views are ignored.
   */
  async markViewed(userId: string, ids: string[]): Promise<{ updated: number }> {
    const uid = new Types.ObjectId(userId);
    const valid = (ids || [])
      .filter((id) => Types.ObjectId.isValid(id))
      .slice(0, 500)
      .map((id) => new Types.ObjectId(id));
    if (valid.length === 0) return { updated: 0 };

    const res = await this.vehicleModel.updateMany(
      { _id: { $in: valid }, postedBy: { $ne: uid }, viewedBy: { $ne: uid } },
      { $addToSet: { viewedBy: uid }, $inc: { viewCount: 1 } },
    );
    return { updated: res.modifiedCount ?? 0 };
  }

  async findAll(userId: string, query: any) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const user = await this.userModel.findById(userId);

    const filter: any = {
      isDeleted: false,
      status: { $in: [AvailabilityStatus.AVAILABLE, AvailabilityStatus.ON_HOLD, AvailabilityStatus.BOOKED, AvailabilityStatus.CANCELLED] },
    };

    // Same as the requirements feed: the "my cities" preference no longer has a
    // screen behind it, so it must not keep narrowing what people see. An
    // explicit ?currentCity= filter still works, just below.

    // Coerce to strings so a nested query object (e.g. ?vehicleType[$ne]=x) can't
    // inject a Mongo operator into the filter, and escape the regex input (ReDoS).
    if (query.currentCity) filter.currentCity = safeRegex(String(query.currentCity));
    if (query.vehicleType) filter.vehicleType = String(query.vehicleType);
    if (query.dateFrom) filter.availableDate = { $gte: new Date(String(query.dateFrom)) };

    // Same rule as the booking feed: an edited listing goes back to the top.
    const feedSort: Record<string, 1 | -1> = query.sortBy ? sort : { bumpedAt: -1 };

    const [vehicles, total] = await Promise.all([
      this.vehicleModel
        .find(filter)
        .populate('postedBy', 'fullName agencyName profileImage membershipType isVerified rating lastActive mobile')
        .sort(feedSort)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.vehicleModel.countDocuments(filter),
    ]);

    // Available Cabs contact details are open to everyone (no premium gate).
    return buildPaginatedResult(vehicles, total, page, limit);
  }

  async findOne(id: string, userId: string) {
    const vehicle = await this.vehicleModel
      .findById(id)
      .populate('postedBy', 'fullName agencyName profileImage membershipType isVerified rating lastActive mobile email city state')
      .populate('acceptedBy', 'fullName agencyName profileImage membershipType mobile email city state')
      .lean();

    if (!vehicle || vehicle.isDeleted) throw new NotFoundException('Vehicle listing not found');

    await this.vehicleModel.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });

    // Available Cabs contact details are open to everyone (no premium gate).
    await this.vehicleModel.findByIdAndUpdate(id, { $inc: { contactViewCount: 1 } });

    return { message: 'Vehicle listing found', data: vehicle };
  }

  /**
   * Look up a vehicle listing by its display code (listingId), e.g. "ID-CAB123456"
   * or "CAB123456". Used by the home-page ID search.
   */
  async lookupByCode(code: string, userId: string) {
    const raw = (code || '').trim().replace(/^ID-/i, '').trim();
    if (!raw) throw new NotFoundException('No vehicle found with this ID');
    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`^${escaped}$`, 'i');
    const doc = await this.vehicleModel
      .findOne({ isDeleted: { $ne: true }, listingId: rx })
      .select('_id')
      .lean();
    if (!doc) throw new NotFoundException('No vehicle found with this ID');
    return this.findOne(String(doc._id), userId);
  }

  async update(id: string, userId: string, dto: Partial<CreateAvailableVehicleDto>) {
    const vehicle = await this.vehicleModel.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle listing not found');
    if (vehicle.postedBy.toString() !== userId) throw new ForbiddenException('Unauthorized');

    // Back to the top of the feed, same as an edited booking.
    const updated = await this.vehicleModel.findByIdAndUpdate(id, { ...dto, bumpedAt: new Date() }, { new: true });
    return { message: 'Vehicle listing updated', data: updated };
  }

  // Owner-only status change (hold/unhold/mark-booked).
  async setStatus(id: string, userId: string, status: string) {
    const allowed = [AvailabilityStatus.AVAILABLE, AvailabilityStatus.ON_HOLD, AvailabilityStatus.BOOKED];
    if (!allowed.includes(status as AvailabilityStatus)) throw new ForbiddenException('Invalid status');
    const vehicle = await this.vehicleModel.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle listing not found');
    if (vehicle.postedBy.toString() !== userId) throw new ForbiddenException('Unauthorized');

    const updated = await this.vehicleModel.findByIdAndUpdate(id, { status }, { new: true });
    return { message: 'Status updated', data: updated };
  }

  async cancel(id: string, userId: string, reason: string) {
    const vehicle = await this.vehicleModel.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle listing not found');
    if (vehicle.postedBy.toString() !== userId) throw new ForbiddenException('Unauthorized');

    await this.vehicleModel.findByIdAndUpdate(id, {
      status: AvailabilityStatus.CANCELLED,
      cancellationReason: reason,
      cancelledAt: new Date(),
    });
    return { message: 'Vehicle listing cancelled' };
  }

  async remove(id: string, userId: string) {
    const vehicle = await this.vehicleModel.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle listing not found');
    if (vehicle.postedBy.toString() !== userId) throw new ForbiddenException('Unauthorized');

    await this.vehicleModel.findByIdAndUpdate(id, {
      isDeleted: true,
      status: AvailabilityStatus.EXPIRED,
    });

    return { message: 'Vehicle listing removed' };
  }

  async getMyVehicles(userId: string) {
    const vehicles = await this.vehicleModel
      .find({ postedBy: new Types.ObjectId(userId), isDeleted: false })
      .sort({ createdAt: -1 })
      .lean();

    return { message: 'My vehicle listings', data: vehicles };
  }

  async acceptVehicle(id: string, userId: string) {
    const vehicle = await this.vehicleModel.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle listing not found');

    if (vehicle.postedBy.toString() === userId) {
      return { message: 'You cannot accept your own vehicle listing' };
    }

    const isAlreadyAccepted = (vehicle as any).acceptedBy?.some(
      (uid: any) => uid.toString() === userId,
    );

    if (isAlreadyAccepted) {
      return { message: 'Already accepted this vehicle listing' };
    }

    await this.vehicleModel.findByIdAndUpdate(id, {
      $addToSet: { acceptedBy: new Types.ObjectId(userId) },
      status: AvailabilityStatus.BOOKED,
    });

    return { message: 'Vehicle listing accepted successfully' };
  }

  async getAcceptedByMe(userId: string) {
    const vehicles = await this.vehicleModel
      .find({
        acceptedBy: new Types.ObjectId(userId),
        postedBy: { $ne: new Types.ObjectId(userId) },
        isDeleted: false,
      })
      .populate('postedBy', 'fullName agencyName profileImage membershipType')
      .sort({ updatedAt: -1 })
      .lean();
    return { message: 'Accepted vehicle listings', data: vehicles };
  }
}
