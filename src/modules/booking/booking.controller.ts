import { NextFunction, Request, Response } from 'express';
import { bookingServices } from './booking.service';
import { notifyBookingCreated, notifyBookingStatusUpdated } from '../../utils/webhook';
import { logger } from '../../config/logger';
import { generateReceiptPDF } from '../../utils/pdf-generator';
import { getAllBookingQuerySchema } from './booking.schema';

export const bookingController = {
  async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const newBooking = await bookingServices.createBooking(data);

      // n8n
      const receiptUrl = `${process.env.API_BASE_URL}/api/booking/${newBooking.bookingCode}/receipt`;
      notifyBookingCreated({
        bookingCode: newBooking.bookingCode,
        customerName: newBooking.customerName,
        licensePlate: newBooking.licensePlate,
        serviceName: newBooking.serviceName,
        totalHarga: newBooking.totalHarga,
        bookingDate: newBooking.bookingDate,
        bookingTime: newBooking.bookingTime,
        waNumber: newBooking.waNumber,
        paymentMethod: newBooking.paymentMethod,
        receiptUrl,
      })
        .then(() => {
          logger.info('Webhook created successfully');
        })
        .catch((error) => logger.error(error, 'Error sending webhook'));
      return res.status(201).json({
        message: 'Booking berhasil dibuat',
        data: {
          ...newBooking,
          receiptUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async getReceipt(req: Request<{ bookingCode: string }>, res: Response, next: NextFunction) {
    try {
      const bookingCode = req.params.bookingCode;
      const booking = await bookingServices.getBookingByCode(bookingCode);
      const pdfBuffer = await generateReceiptPDF(booking);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${booking.bookingCode}.pdf"`);
      return res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  },

  async getAllBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = getAllBookingQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        return res.status(400).json({ errors: parsed.error.flatten() });
      }

      const result = await bookingServices.getAllBooking(parsed.data);
      return res.status(200).json({
        message: 'Booking berhasil diambil',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateBooking(req: Request<{ id: string }>, res: Response, next: NextFunction) {
    try {
      const id = req.params.id;
      const data = req.body;

      const updatedBooking = await bookingServices.updateBooking(id, data);

      // Kirim notifikasi WA jika bookingStatus berubah
      if (data.bookingStatus) {
        const detail = await bookingServices.getBookingByCode(updatedBooking.bookingCode);
        notifyBookingStatusUpdated({
          bookingCode: updatedBooking.bookingCode,
          customerName: detail.customerName,
          waNumber: detail.waNumber,
          bookingStatus: data.bookingStatus,
          serviceName: detail.serviceName,
          bookingDate: detail.bookingDate,
          bookingTime: detail.bookingTime,
        }).catch((error) => logger.error(error, 'Error sending status webhook'));
      }

      return res.status(200).json({
        message: 'Booking berhasil diupdate',
        data: updatedBooking,
      });
    } catch (error) {
      next(error);
    }
  },
};
