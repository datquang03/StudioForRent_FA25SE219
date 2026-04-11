import Inquiry from '../models/Inquiry/inquiry.model.js';
import { sendEmail } from '../services/email.service.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';

export const submitInquiryController = async (req, res, next) => {
  try {
    const { fullName, email, phone, message } = req.body;
    
    if (!fullName || !email || !phone || !message) {
      throw new ValidationError('Vui lòng điền đầy đủ Họ tên, Email, Số điện thoại và Nội dung liên hệ.');
    }

    // Save to Database
    const inquiry = await Inquiry.create({
      fullName,
      email,
      phone,
      message
    });

    // Send Email to Admin
    const emailHtml = `
      <h2>Có khách hàng vừa liên hệ hệ thống!</h2>
      <p><strong>Họ và tên:</strong> ${fullName}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Số điện thoại:</strong> ${phone}</p>
      <p><strong>Nội dung:</strong></p>
      <div style="background:#f4f4f4; padding: 10px; border-radius: 5px;">
        ${message.replace(/\\n/g, '<br/>')}
      </div>
    `;

    // Assuming process.env.EMAIL_USER is the admin or organization receiver.
    // If there is an ADMIN_EMAIL target, we use it, otherwise EMAIL_USER as fallback.
    const adminEmailId = process.env.EMAIL_USER;
    if (adminEmailId) {
      await sendEmail(adminEmailId, `[Liên Hệ Mới] Từ ${fullName}`, emailHtml);
    }

    res.status(201).json({
      success: true,
      data: inquiry,
      message: 'Đã gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất.'
    });
  } catch (error) {
    next(error);
  }
};

export const getInquiriesController = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    
    const [inquiries, total] = await Promise.all([
      Inquiry.find(query).sort({ createdAt: -1 }).skip(parseInt(skip)).limit(parseInt(limit)),
      Inquiry.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: inquiries,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateInquiryStatusController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['unread', 'read', 'resolved'].includes(status)) {
      throw new ValidationError('Trạng thái không hợp lệ.');
    }

    const inquiry = await Inquiry.findByIdAndUpdate(id, { status }, { new: true });
    
    if (!inquiry) throw new NotFoundError('Không tìm thấy liên hệ.');

    res.status(200).json({
      success: true,
      data: inquiry,
      message: 'Cập nhật trạng thái thành công.'
    });
  } catch (error) {
    next(error);
  }
};
