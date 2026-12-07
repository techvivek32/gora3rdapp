import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, HttpCode, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CustomerBookingsService } from './customer-bookings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, Public } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  CreateCustomerBookingDto,
  CreateGuestBookingDto,
  UpdateCustomerBookingDto,
  ApplyBookingDto,
  AcceptBookingDto,
  SelectOfferDto,
  CancelBookingDto,
  RateBookingDto,
} from './dto/customer-booking.dto';

@ApiTags('Customer Bookings')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('customer-bookings')
export class CustomerBookingsController {
  constructor(private readonly service: CustomerBookingsService) {}

  // ── Literal routes first (so they don't collide with :id) ──

  /**
   * Book from the website without signing in: name + mobile only.
   *
   * @Public, so it is reachable with no token — which is exactly why it is kept
   * narrow. It creates a booking and nothing else: no tokens are issued and no
   * account data is returned, so knowing someone's number can never be turned
   * into access to their account. The global per-IP throttler is the only thing
   * standing between this and spam, so it must stay enabled.
   */
  @Public()
  @Post('guest')
  @ApiOperation({ summary: 'Place a booking without signing in (name + mobile only)' })
  createGuest(@Body() dto: CreateGuestBookingDto) {
    return this.service.createGuestBooking(dto);
  }

  /**
   * Start a Razorpay order for a GUEST booking's advance.
   *
   * @Public, so ownership is proved by the pair the guest already has: the
   * booking reference AND the mobile they booked with. Knowing only one is not
   * enough, and the service still refuses if the two don't match.
   */
  @Public()
  @Post('guest/advance/order')
  @ApiOperation({ summary: 'Guest: create a Razorpay order for a booking advance' })
  guestAdvanceOrder(@Body() body: { bookingId: string; mobile: string; percent: number }) {
    return this.service.createGuestAdvanceOrder(body?.bookingId, body?.mobile, body?.percent);
  }

  /**
   * Verify a guest's advance payment. Safe to leave @Public: it is the HMAC of
   * (orderId|paymentId) that authorises this, not the caller — a forged call
   * without Razorpay's signature is rejected.
   */
  @Public()
  @Post('guest/advance/verify')
  @ApiOperation({ summary: 'Guest: verify an advance payment' })
  guestAdvanceVerify(@Body() data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) {
    return this.service.verifyAdvance('', data);
  }

  @Get('my')
  @ApiOperation({ summary: "Customer: my bookings (optional ?status=)" })
  getMyBookings(@CurrentUser('sub') userId: string, @Query('status') status?: string) {
    return this.service.getMyBookings(userId, status);
  }

  @Get('available')
  @ApiOperation({ summary: 'Driver/Vendor: open bookings I can apply to' })
  listAvailable(
    @CurrentUser('sub') userId: string,
    @Query('serviceType') serviceType?: string,
    @Query() query?: any,
  ) {
    return this.service.listAvailable(userId, serviceType, query);
  }

  @Get('my-applications')
  @ApiOperation({ summary: 'Driver/Vendor: bookings I applied to' })
  getMyApplications(@CurrentUser('sub') userId: string, @Query('serviceType') serviceType?: string) {
    return this.service.getMyApplications(userId, serviceType);
  }

  // ── Advance payment (literal routes before :id) ──

  @Get('advance/status/:paymentId')
  @ApiOperation({ summary: 'Poll an advance QR payment status' })
  advanceStatus(@CurrentUser('sub') userId: string, @Param('paymentId') paymentId: string) {
    return this.service.advancePaymentStatus(paymentId, userId);
  }

  @Post('advance/verify')
  @ApiOperation({ summary: 'Verify an in-app advance payment' })
  advanceVerify(@CurrentUser('sub') userId: string, @Body() data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) {
    return this.service.verifyAdvance(userId, data);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Admin: list all customer bookings (read-only)' })
  adminListAll(@Query('status') status?: string, @Query('serviceType') serviceType?: string) {
    return this.service.listAllForAdmin({ status, serviceType });
  }

  @Get('admin/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Admin: one booking with the full review of every accepted driver' })
  adminDetail(@Param('id') id: string) {
    return this.service.getAdminBookingDetail(id);
  }

  @Post('admin/:id/assign')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Admin: assign / reassign a driver (by offer or by phone number)' })
  adminAssign(
    @Param('id') id: string,
    @Body() body: { driverId?: string; driverPhone?: string; driverName?: string; vehicle?: string; vehicleNumber?: string },
  ) {
    return this.service.adminAssign(id, body);
  }

  // ── Customer actions ──

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Customer: create a booking request' })
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateCustomerBookingDto) {
    return this.service.create(userId, dto);
  }

  // Public PDF via a short-lived signed token — the app opens this URL in the
  // browser, so downloads work without native file plugins on the device.
  @Get('invoice-file/:token')
  @Public()
  @ApiOperation({ summary: 'Public: PDF invoice for a valid signed token' })
  async invoiceFile(@Param('token') token: string, @Res() res: Response) {
    const { buffer, filename } = await this.service.getInvoiceByToken(token);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Content-Length': String(buffer.length),
      'Cache-Control': 'private, no-store',
    });
    res.end(buffer);
  }

  @Get(':id/invoice-link')
  @ApiOperation({ summary: 'Get a short-lived tokenized link to open the invoice PDF' })
  invoiceLink(@CurrentUser('sub') userId: string, @CurrentUser('role') role: string, @Param('id') id: string) {
    return this.service.getInvoiceLink(userId, [role], id);
  }

  @Get(':id/invoice')
  @ApiOperation({ summary: 'Download the PDF invoice for a completed booking (customer, selected driver, or admin)' })
  async invoice(
    @CurrentUser('sub') userId: string,
    @CurrentUser('role') role: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.service.getInvoice(userId, [role], id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': String(buffer.length),
      'Cache-Control': 'private, no-store',
    });
    res.end(buffer);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Customer: booking detail with offers' })
  getOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.service.getBookingForCustomer(userId, id);
  }

  @Post(':id/select')
  @ApiOperation({ summary: 'Customer: select a driver/vendor offer' })
  select(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: SelectOfferDto) {
    return this.service.selectDriver(userId, id, dto.offerId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Customer: edit an OPEN booking (releases stale offers)' })
  update(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: UpdateCustomerBookingDto) {
    return this.service.updateByCustomer(userId, id, dto);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Customer: cancel booking (releases held offers)' })
  cancel(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: CancelBookingDto) {
    return this.service.cancelByCustomer(userId, id, dto.reason);
  }

  @Post(':id/rate')
  @ApiOperation({ summary: 'Customer: rate the driver after completion' })
  rate(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: RateBookingDto) {
    return this.service.rate(userId, id, dto);
  }

  @Post(':id/advance/order')
  @ApiOperation({ summary: 'Customer: create an in-app Razorpay order for the booking advance' })
  advanceOrder(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body('percent') percent: number) {
    return this.service.createAdvanceOrder(userId, id, percent);
  }

  @Post(':id/advance/qr')
  @ApiOperation({ summary: 'Customer: create a UPI QR for the booking advance' })
  advanceQr(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body('percent') percent: number) {
    return this.service.createAdvanceQr(userId, id, percent);
  }

  @Post(':id/advance/wallet')
  @ApiOperation({ summary: 'Customer: pay the booking advance from the customer wallet' })
  advanceFromWallet(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body('percent') percent: number) {
    return this.service.payAdvanceFromWallet(userId, id, percent);
  }

  // ── Driver/Vendor actions ──

  @Post(':id/apply')
  @ApiOperation({ summary: 'Driver/Vendor: apply/quote (no wallet hold)' })
  apply(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: ApplyBookingDto) {
    return this.service.apply(userId, id, dto);
  }

  @Post(':id/accept')
  @ApiOperation({ summary: 'Golden Driver/Vendor: accept a booking with a chosen vehicle + driver (registers interest; admin assigns)' })
  accept(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: AcceptBookingDto) {
    return this.service.acceptDirect(userId, id, dto);
  }

  @Post(':id/arrived')
  @ApiOperation({ summary: 'Driver: mark arriving at pickup (notifies customer)' })
  arrived(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.service.driverArrived(userId, id);
  }

  @Post(':id/trip/request-otp')
  @ApiOperation({ summary: 'Driver: request the start/end OTP (shown to the customer)' })
  requestTripOtp(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body('action') action: 'start' | 'end') {
    return this.service.requestTripOtp(userId, id, action);
  }

  @Post(':id/trip/verify-otp')
  @ApiOperation({ summary: 'Driver: verify the OTP the customer read out to start/end the trip' })
  verifyTripOtp(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body('action') action: 'start' | 'end',
    @Body('otp') otp: string,
    // Start-trip verification photos (car front + driver in car), URLs from /storage/upload.
    @Body('carPhoto') carPhoto?: string,
    @Body('driverPhoto') driverPhoto?: string,
  ) {
    return this.service.verifyTripOtp(userId, id, action, otp, { carPhoto, driverPhoto });
  }

  @Post(':id/track')
  @ApiOperation({ summary: 'Driver: report running GPS distance (km) during an ongoing trip' })
  track(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body('km') km: number) {
    return this.service.trackTrip(userId, id, km);
  }

  @Post(':id/trip/charges')
  @ApiOperation({ summary: 'Driver: record trip-end toll/parking/other charges on the final bill' })
  tripCharges(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: { toll?: number; parking?: number; other?: number },
  ) {
    return this.service.updateTripCharges(userId, id, dto);
  }

  @Post(':id/driver-cancel')
  @ApiOperation({ summary: 'Driver: cancel after being selected' })
  driverCancel(@CurrentUser('sub') userId: string, @Param('id') id: string, @Body() dto: CancelBookingDto) {
    return this.service.cancelByDriver(userId, id, dto.reason);
  }
}
